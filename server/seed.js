require("dns").setServers(["8.8.8.8", "8.8.4.4"]);
require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);

  const users = [
    { name: "Admin", email: "admin@campus.com", password: "admin123", role: "admin" },
    { name: "Staff One", email: "staff@campus.com", password: "staff123", role: "staff" },
  ];

  for (const u of users) {
    const exists = await User.findOne({ email: u.email });
    if (!exists) {
      u.password = await bcrypt.hash(u.password, 10);
      await User.create(u);
      console.log("Created", u.role);
    } else {
      console.log("Already exists:", u.email);
    }
  }

  await mongoose.disconnect();
  console.log("Done");
}

seed();