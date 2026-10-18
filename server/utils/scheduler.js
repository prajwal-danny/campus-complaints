const cron = require("node-cron");
const Complaint = require("../models/Complaint");
const { calcPriority } = require("./priority");

// recalculate the priority of every open complaint
async function recalculateAll() {
  const open = await Complaint.find({ status: { $ne: "Resolved" } });
  let changed = 0;
  for (const c of open) {
    const score = calcPriority(c);
    if (score !== c.priorityScore) {
      c.priorityScore = score;
      await c.save();
      changed++;
    }
  }
  console.log(`Priority recalculated: ${changed} of ${open.length} complaints changed`);
  return { total: open.length, changed };
}

// every day at midnight (India time)
function startScheduler() {
  cron.schedule("0 0 * * *", recalculateAll, { timezone: "Asia/Kolkata" });
  console.log("Daily priority scheduler started");
}

module.exports = { recalculateAll, startScheduler };