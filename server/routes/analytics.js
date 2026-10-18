const express = require("express");
const Complaint = require("../models/Complaint");
const { verifyToken, allowRoles } = require("../middleware/auth");

const router = express.Router();

router.get("/", verifyToken, allowRoles("admin"), async (req, res) => {
  try {
    const total = await Complaint.countDocuments();
    const resolved = await Complaint.countDocuments({ status: "Resolved" });
    const pending = total - resolved;

    const byCategory = await Complaint.aggregate([
      { $group: { _id: "$category", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);
    const bySeverity = await Complaint.aggregate([
      { $group: { _id: "$severity", count: { $sum: 1 } } },
    ]);
    const byStatus = await Complaint.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);
    const topLocations = await Complaint.aggregate([
      { $group: { _id: "$location", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
    ]);

    // average time from submission to resolution, in hours
    const resolvedList = await Complaint.find({ status: "Resolved" }).select("createdAt history");
    let totalHours = 0;
    let counted = 0;
    resolvedList.forEach((c) => {
      const entry = c.history.find((h) => h.status === "Resolved");
      if (entry) {
        totalHours += (entry.date - c.createdAt) / (1000 * 60 * 60);
        counted++;
      }
    });
    const avgResolutionHours = counted ? Math.round((totalHours / counted) * 10) / 10 : 0;

    // average feedback rating
    const ratingAgg = await Complaint.aggregate([
      { $match: { "feedback.rating": { $exists: true } } },
      { $group: { _id: null, avg: { $avg: "$feedback.rating" } } },
    ]);
    const avgRating = ratingAgg.length ? Math.round(ratingAgg[0].avg * 10) / 10 : 0;

    // complaints per month, last 6 months
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setDate(1);
      d.setMonth(d.getMonth() - i);
      months.push({
        y: d.getFullYear(),
        m: d.getMonth(),
        label: d.toLocaleString("en-US", { month: "short" }),
        count: 0,
      });
    }
    const since = new Date(months[0].y, months[0].m, 1);
    const recent = await Complaint.find({ createdAt: { $gte: since } }).select("createdAt");
    recent.forEach((c) => {
      const slot = months.find(
        (x) => x.y === c.createdAt.getFullYear() && x.m === c.createdAt.getMonth()
      );
      if (slot) slot.count++;
    });
    const byMonth = months.map((x) => ({ label: x.label, count: x.count }));

    res.json({
      total,
      pending,
      resolved,
      byCategory,
      bySeverity,
      byStatus,
      topLocations,
      avgResolutionHours,
      avgRating,
      byMonth,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;