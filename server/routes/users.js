const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const { verifyToken, allowRoles } = require("../middleware/auth");

const router = express.Router();

// ADMIN: list staff (for the assign dropdown)
router.get("/staff", verifyToken, allowRoles("admin"), async (req, res) => {
  try {
    const staff = await User.find({ role: "staff" }).select("name email");
    res.json(staff);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ADMIN: list all users
router.get("/", verifyToken, allowRoles("admin"), async (req, res) => {
  try {
    const users = await User.find().select("name email role createdAt").sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ADMIN: create a staff or admin account
router.post("/", verifyToken, allowRoles("admin"), async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Please fill all fields" });
    }
    if (!["student", "teacher", "staff", "admin"].includes(role)) {
      return res.status(400).json({ message: "Invalid role" });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) return res.status(400).json({ message: "Email already registered" });

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashed, role });

    res.status(201).json({ _id: user._id, name: user.name, email: user.email, role: user.role });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ADMIN: delete a user (not yourself)
router.delete("/:id", verifyToken, allowRoles("admin"), async (req, res) => {
  try {
    if (String(req.params.id) === String(req.user.id)) {
      return res.status(400).json({ message: "You cannot delete your own account" });
    }
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ message: "User deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;