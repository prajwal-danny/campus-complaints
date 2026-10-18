const mongoose = require("mongoose");

const complaintSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      required: true,
enum: [
  "facilities", "water", "accessibility", "technology", "classrooms", "safety", "transport", "other",
  "electrical", "plumbing", "furniture", "network", "cleanliness", "building",
],
    },
    location: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    severity: {
      type: String,
      enum: ["low", "medium", "high", "critical"],
      default: "medium",
    },
    image: { type: String, default: "" },
    status: {
      type: String,
      enum: ["Submitted", "Under Review", "Assigned", "In Progress", "Resolved"],
      default: "Submitted",
    },
    priorityScore: { type: Number, default: 0 },
    reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    upvotes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    affectedUsers: { type: Number, default: 1, min: 1 },
    
        feedback: {
      rating: { type: Number, min: 1, max: 5 },
      comment: { type: String, default: "" },
      by: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      date: { type: Date },
    },
    history: [
      {
        status: String,
        note: String,
        by: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        date: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Complaint", complaintSchema);