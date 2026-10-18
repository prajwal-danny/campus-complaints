const express = require("express");
const multer = require("multer");
const Complaint = require("../models/Complaint");
const User = require("../models/User");
const cloudinary = require("../config/cloudinary");
const { verifyToken, allowRoles } = require("../middleware/auth");
const { notifyUsers, notifyRole } = require("../utils/notify");
const { calcPriority } = require("../utils/priority");

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) cb(null, true);
    else cb(new Error("Only image files are allowed"));
  },
});

const uploadToCloudinary = (buffer) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: "campus-complaints" },
      (err, result) => (err ? reject(err) : resolve(result))
    );
    stream.end(buffer);
  });

const severityPoints = { low: 1, medium: 2, high: 3, critical: 4 };

// REPORT a complaint (student or teacher), with optional photo
router.post(
  "/",
  verifyToken,
  allowRoles("student", "teacher"),
  upload.single("image"),
  async (req, res) => {
    try {
      const { title, category, location, description, severity } = req.body;
            const affectedUsers = Math.max(1, parseInt(req.body.affectedUsers) || 1);

      if (!title || !category || !location || !description) {
        return res.status(400).json({ message: "Please fill all fields" });
      }

      let image = "";
      if (req.file) {
        const result = await uploadToCloudinary(req.file.buffer);
        image = result.secure_url;
      }

      const complaint = await Complaint.create({
        title,
        category,
        location,
        description,
        severity,
        image,
        reportedBy: req.user.id,
        
               priorityScore: calcPriority({ severity, upvotes: [], affectedUsers, createdAt: new Date() }),
        history: [{ status: "Submitted", note: "Complaint submitted", by: req.user.id }],
      });
      await notifyRole(
        req.app.get("io"),
        "admin",
        `New complaint: "${title}" at ${location}`,
        complaint._id
      );

      res.status(201).json(complaint);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

// GET all complaints, highest priority first
router.get("/", verifyToken, async (req, res) => {
  try {
    const complaints = await Complaint.find()
      .populate("reportedBy", "name role")
      .sort({ priorityScore: -1, createdAt: -1 });
    res.json(complaints);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// CHECK for similar complaints (same category and location, not resolved)
router.get("/check/duplicates", verifyToken, async (req, res) => {
  try {
    const { category, location } = req.query;
    if (!category || !location) {
      return res.status(400).json({ message: "category and location are required" });
    }

    const escaped = location.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    const similar = await Complaint.find({
      category,
      location: { $regex: escaped, $options: "i" },
      status: { $ne: "Resolved" },
    })
      .select("title location status upvotes priorityScore")
      .sort({ priorityScore: -1 });

    res.json(similar);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// MY complaints
router.get("/mine/list", verifyToken, async (req, res) => {
  try {
    const complaints = await Complaint.find({ reportedBy: req.user.id })
      .populate("assignedTo", "name")
      .sort({ createdAt: -1 });
    res.json(complaints);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ASSIGNED to the logged-in staff
router.get("/assigned/list", verifyToken, allowRoles("staff"), async (req, res) => {
  try {
    const complaints = await Complaint.find({ assignedTo: req.user.id })
      .populate("reportedBy", "name")
      .sort({ priorityScore: -1 });
    res.json(complaints);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
// PUBLIC: latest complaints for the home page (no login needed)
router.get("/public/latest", async (req, res) => {
  try {
    const list = await Complaint.find()
      .select("title category location description image status priorityScore upvotes affectedUsers createdAt")
      .sort({ createdAt: -1 })
      .limit(30);

    res.json(
      list.map((c) => ({
        _id: c._id,
        title: c.title,
        category: c.category,
        location: c.location,
        description: c.description,
        image: c.image,
        status: c.status,
        priorityScore: c.priorityScore,
        affectedUsers: c.affectedUsers || 1,
        upvotes: c.upvotes.length,
        createdAt: c.createdAt,
      }))
    );
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
// GET one complaint
router.get("/:id", verifyToken, async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id)
      .populate("reportedBy", "name role")
      .populate("assignedTo", "name");
    if (!complaint) return res.status(404).json({ message: "Complaint not found" });
    res.json(complaint);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ADMIN: assign complaint to staff
router.put("/:id/assign", verifyToken, allowRoles("admin"), async (req, res) => {
  try {
    const { staffId } = req.body;
    const staff = await User.findOne({ _id: staffId, role: "staff" });
    if (!staff) return res.status(400).json({ message: "Staff user not found" });

    const complaint = await Complaint.findById(req.params.id);
        if (!complaint) return res.status(404).json({ message: "Complaint not found" });

    if (String(complaint.assignedTo) === String(staff._id)) {
      return res.status(400).json({ message: "Already assigned to this staff member" });
    }

    complaint.assignedTo = staff._id;
    complaint.status = "Assigned";
    complaint.history.push({ status: "Assigned", note: `Assigned to ${staff.name}`, by: req.user.id });
    await complaint.save();

    const io = req.app.get("io");
    await notifyUsers(io, [staff._id], `New task assigned: "${complaint.title}"`, complaint._id, req.user.id);
    await notifyUsers(
      io,
      [complaint.reportedBy],
      `Your complaint "${complaint.title}" was assigned to ${staff.name}`,
      complaint._id,
      req.user.id
    );

    res.json(complaint);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// STAFF or ADMIN: update status
router.put("/:id/status", verifyToken, allowRoles("staff", "admin"), async (req, res) => {
  try {
    const { status, note } = req.body;
    const allowed = ["Under Review", "Assigned", "In Progress", "Resolved"];
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ message: "Complaint not found" });

    if (req.user.role === "staff" && String(complaint.assignedTo) !== req.user.id) {
      return res.status(403).json({ message: "This complaint is not assigned to you" });
    }

    complaint.status = status;
    complaint.history.push({ status, note: note || "", by: req.user.id });
    await complaint.save();

    const message =
      status === "Resolved"
        ? `Your complaint "${complaint.title}" has been resolved. Please rate it!`
        : `Your complaint "${complaint.title}" is now ${status}`;
    await notifyUsers(req.app.get("io"), [complaint.reportedBy], message, complaint._id, req.user.id);

    res.json(complaint);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// UPVOTE a complaint (one vote per user)
router.put("/:id/upvote", verifyToken, allowRoles("student", "teacher"), async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ message: "Complaint not found" });

    if (complaint.status === "Resolved") {
      return res.status(400).json({ message: "This complaint is already resolved" });
    }

    const already = complaint.upvotes.map(String).includes(String(req.user.id));
    if (already) {
      return res.status(400).json({ message: "You already upvoted this complaint" });
    }

    complaint.upvotes.push(req.user.id);

    complaint.priorityScore = calcPriority(complaint);
    complaint.history.push({
      status: complaint.status,
      note: "Upvoted by a user",
      by: req.user.id,
    });

    await complaint.save();

    const io = req.app.get("io");
    await notifyUsers(
      io,
      [complaint.reportedBy],
      `Your complaint "${complaint.title}" got an upvote. Priority is now ${complaint.priorityScore}`,
      complaint._id,
      req.user.id
    );
    if (complaint.assignedTo) {
      await notifyUsers(
        io,
        [complaint.assignedTo],
        `Priority of "${complaint.title}" changed to ${complaint.priorityScore}`,
        complaint._id,
        req.user.id
      );
    }

    res.json(complaint);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// FEEDBACK after resolution (only the person who reported it)
router.put("/:id/feedback", verifyToken, allowRoles("student", "teacher"), async (req, res) => {
  try {
    const { rating, comment } = req.body;
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ message: "Rating must be 1 to 5" });
    }

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ message: "Complaint not found" });

    if (complaint.status !== "Resolved") {
      return res.status(400).json({ message: "Feedback is allowed only after resolution" });
    }
    if (String(complaint.reportedBy) !== String(req.user.id)) {
      return res.status(403).json({ message: "Only the person who reported it can give feedback" });
    }
    if (complaint.feedback && complaint.feedback.rating) {
      return res.status(400).json({ message: "Feedback already given" });
    }

    complaint.feedback = { rating, comment: comment || "", by: req.user.id, date: new Date() };
    complaint.history.push({
      status: complaint.status,
      note: `Feedback given: ${rating}/5`,
      by: req.user.id,
    });

    await complaint.save();
    res.json(complaint);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;