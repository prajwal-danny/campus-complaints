const Notification = require("../models/Notification");
const User = require("../models/User");

// save a notification and push it live to each user
async function notifyUsers(io, userIds, message, complaintId, excludeId) {
  const ids = [...new Set(userIds.filter(Boolean).map(String))].filter(
    (id) => id !== String(excludeId)
  );
  for (const id of ids) {
    const n = await Notification.create({ user: id, message, complaint: complaintId });
    io.to(id).emit("notification", n);
  }
}

async function notifyRole(io, role, message, complaintId, excludeId) {
  const users = await User.find({ role }).select("_id");
  await notifyUsers(io, users.map((u) => u._id), message, complaintId, excludeId);
}

module.exports = { notifyUsers, notifyRole };