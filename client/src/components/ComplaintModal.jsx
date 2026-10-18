import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { FiThumbsUp, FiMapPin, FiX, FiArrowRight } from "react-icons/fi";
import StarRating, { ratingLabels } from "./StarRating";
import {
  catInfo,
  dotStyle,
  fullDate,
  priorityOf,
  refOf,
  statusStyle,
  timeAgo,
  upvoteCount,
} from "../lib/ui";

export default function ComplaintModal({
  complaint,
  role,
  userId,
  staffList = [],
  publicView = false,
  onClose,
  onUpvote,
  onAssign,
  onStatus,
  onFeedback,
}) {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const p = priorityOf(complaint.priorityScore);
  const cat = catInfo(complaint.category);
  const CatIcon = cat.icon;
  const assignedId = complaint.assignedTo
    ? String(complaint.assignedTo._id || complaint.assignedTo)
    : "";

  const [staffId, setStaffId] = useState(assignedId);
  const [status, setStatus] = useState("In Progress");
  const [note, setNote] = useState("");
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");

  const canUpvote = ["student", "teacher"].includes(role);
  const open = complaint.status !== "Resolved";
  const resolved = !open;
  const hasFeedback = complaint.feedback && complaint.feedback.rating;
  const reporterId = complaint.reportedBy?._id || complaint.reportedBy;
  const isReporter = userId && String(reporterId) === String(userId);
  const canGiveFeedback = resolved && !hasFeedback && canUpvote && isReporter;
  const history = complaint.history || [];

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const small =
    "bg-[#f4f7fc] border border-slate-200 rounded-lg py-2 px-3 text-sm text-[#1a2547] outline-none focus:border-[#0b1f5c]";
  const navyBtn =
    "px-4 py-2 rounded-lg text-sm font-medium text-white bg-[#0b1f5c] hover:bg-[#12308a] transition disabled:opacity-40";

  return createPortal(
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/60"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white text-[#1a2547] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute right-4 top-4 z-10 h-9 w-9 flex items-center justify-center rounded-full bg-white/90 shadow text-[#0b1f5c] hover:text-red-600 transition"
        >
          <FiX size={18} />
        </button>

        {complaint.image ? (
          <img src={complaint.image} alt="" className="w-full max-h-72 object-cover" />
        ) : (
          <div className="h-28 bg-gradient-to-br from-[#0b1f5c] to-[#12308a]" />
        )}

        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`text-xs font-medium rounded-full px-3 py-1 ${statusStyle[complaint.status]}`}>
              {complaint.status}
            </span>
            <span className={`text-xs font-medium rounded-full px-3 py-1 ${p.pill}`}>
              {p.label} priority
            </span>
            <span className="flex items-center gap-1 text-xs text-slate-500">
              <CatIcon /> {cat.label}
            </span>
            <span className="text-xs text-slate-400">{refOf(complaint._id)}</span>
          </div>

          <h2 className="font-display text-2xl sm:text-3xl mt-3">{complaint.title}</h2>
          <p className="flex items-center gap-1 text-sm text-slate-500 mt-1">
            <FiMapPin /> {complaint.location}
          </p>
          <p className="text-slate-700 mt-4">{complaint.description}</p>

          <div className="grid grid-cols-3 gap-3 mt-5 text-center">
            {[
              ["Affected", complaint.affectedUsers || 1],
              ["Reported", timeAgo(complaint.createdAt)],
              ["Upvotes", upvoteCount(complaint)],
            ].map(([label, value]) => (
              <div key={label} className="rounded-xl bg-[#f4f7fc] py-3">
                <p className="font-display text-xl text-[#0b1f5c]">{value}</p>
                <p className="text-xs text-slate-500">{label}</p>
              </div>
            ))}
          </div>

          {canUpvote && open && onUpvote && (
            <button
              onClick={() => onUpvote(complaint._id)}
              className="mt-5 flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-2.5 text-sm hover:border-[#0b1f5c] hover:text-[#0b1f5c] transition"
            >
              <FiThumbsUp /> I face this problem too
            </button>
          )}

          {history.length > 0 && (
            <div className="mt-6 pt-6 border-t border-slate-100">
              <h3 className="font-display text-lg mb-4">History</h3>
              <ol className="ml-2 border-l-2 border-slate-200 space-y-4">
                {history.map((h, i) => (
                  <li key={h._id || i} className="relative pl-5">
                    <span
                      className={`absolute -left-[7px] top-1.5 h-3 w-3 rounded-full ring-4 ring-white ${
                        dotStyle[h.status] || "bg-slate-400"
                      }`}
                    />
                    <p className="text-sm font-medium">{h.status}</p>
                    {h.note && <p className="text-sm text-slate-500">{h.note}</p>}
                    <p className="text-xs text-slate-400 mt-0.5">{fullDate(h.date)}</p>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {role === "admin" && open && onAssign && (
            <div className="mt-6 pt-6 border-t border-slate-100">
              <h3 className="font-display text-lg mb-3">Assign to staff</h3>
              <div className="flex gap-2">
                <select
                  className={small + " flex-1"}
                  value={staffId}
                  onChange={(e) => setStaffId(e.target.value)}
                >
                  <option value="">Choose staff...</option>
                  {staffList.map((s) => (
                    <option key={s._id} value={s._id}>
                      {s.name}
                    </option>
                  ))}
                </select>
                <button
                  className={navyBtn}
                  disabled={!staffId || staffId === assignedId}
                  onClick={() => onAssign(complaint._id, staffId)}
                >
                  {assignedId ? "Reassign" : "Assign"}
                </button>
              </div>
            </div>
          )}

          {role === "staff" && open && onStatus && (
            <div className="mt-6 pt-6 border-t border-slate-100 space-y-2">
              <h3 className="font-display text-lg mb-1">Update status</h3>
              <div className="flex gap-2">
                <select
                  className={small + " flex-1"}
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  {["Under Review", "In Progress", "Resolved"].map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <button
                  className={navyBtn}
                  onClick={() => {
                    onStatus(complaint._id, status, note);
                    setNote("");
                  }}
                >
                  Update
                </button>
              </div>
              <input
                className={small + " w-full"}
                placeholder="Note (optional)"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>
          )}

          {canGiveFeedback && onFeedback && (
            <div className="mt-6 pt-6 border-t border-slate-100">
              <h3 className="font-display text-lg mb-2">How was the resolution?</h3>
              <div className="flex items-center gap-3">
                <StarRating value={rating} onChange={setRating} />
                <span className="text-sm text-slate-500 min-w-[80px]">{ratingLabels[rating]}</span>
              </div>
              <textarea
                className={small + " w-full mt-3"}
                rows={2}
                placeholder="Tell us more (optional)"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
              <button
                className={navyBtn + " mt-3"}
                disabled={!rating}
                onClick={() => onFeedback(complaint._id, rating, comment)}
              >
                Submit feedback
              </button>
            </div>
          )}

          {resolved && hasFeedback && (
            <div className="mt-6 pt-6 border-t border-slate-100">
              <h3 className="font-display text-lg mb-2">Feedback</h3>
              <div className="flex items-center gap-3">
                <StarRating value={complaint.feedback.rating} readOnly size={20} />
                <span className="text-sm text-slate-500">
                  {complaint.feedback.rating}/5 · {ratingLabels[complaint.feedback.rating]}
                </span>
              </div>
              {complaint.feedback.comment && (
                <p className="text-sm text-slate-500 italic mt-2">"{complaint.feedback.comment}"</p>
              )}
            </div>
          )}

          {publicView && (
            <button
              onClick={() => navigate(user ? "/dashboard" : "/login")}
              className="mt-6 w-full flex items-center justify-center gap-2 rounded-xl py-3 font-medium text-[#0b1f5c] bg-[#d4a63a] hover:brightness-110 transition"
            >
              {user ? "Open my dashboard" : "Sign in to upvote or track"} <FiArrowRight />
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}