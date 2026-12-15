require("dns").setServers(["8.8.8.8", "8.8.4.4"]);
require("dotenv").config();
const http = require("http");
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const { Server } = require("socket.io");
const { verifyToken, allowRoles } = require("./middleware/auth");
const { recalculateAll, startScheduler } = require("./utils/scheduler");

const app = express();
app.use(cors());
app.use(express.json());

// Socket.IO setup
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });
app.set("io", io);

// only logged-in users can connect
io.use((socket, next) => {
  try {
    socket.user = jwt.verify(socket.handshake.auth.token, process.env.JWT_SECRET);
    next();
  } catch (err) {
    next(new Error("Unauthorized"));
  }
});

// each user joins a private room named after their id
io.on("connection", (socket) => {
  socket.join(String(socket.user.id));
});

app.use("/api/auth", require("./routes/auth"));
app.use("/api/complaints", require("./routes/complaints"));
app.use("/api/users", require("./routes/users"));
app.use("/api/analytics", require("./routes/analytics"));
app.use("/api/notifications", require("./routes/notifications"));

app.get("/api/me", verifyToken, (req, res) => {
  res.json({ message: "You are logged in", user: req.user });
});

// ADMIN: run the priority recalculation by hand (for testing)
app.post("/api/admin/recalculate", verifyToken, allowRoles("admin"), async (req, res) => {
  try {
    res.json(await recalculateAll());
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    startScheduler();
  })
  .catch((err) => console.log(err));

app.get("/", (req, res) => {
  res.send("Campus Complaint API is running");
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});