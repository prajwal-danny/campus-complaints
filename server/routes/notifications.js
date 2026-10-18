const express = require("express");
const Notification = require("../models/Notification");
const { verifyToken } = require("../middleware/auth");

const router = express.Router();

// my latest notifications
router.get("/", verifyToken, async (req, res) => {
  try {
const list = await Notification.find({ user: req.user.id, read: false })
  .sort({ createdAt: -1 })
  .limit(30);
    res.json(list);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// mark all as read
router.put("/read-all", verifyToken, async (req, res) => {
  try {
    await Notification.updateMany({ user: req.user.id, read: false }, { read: true });
    res.json({ message: "Marked as read" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;