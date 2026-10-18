import { useState } from "react";
import { FiThumbsUp, FiMapPin, FiUsers, FiClock, FiStar } from "react-icons/fi";
import ComplaintModal from "./ComplaintModal";
import { catInfo, priorityOf, statusStyle, timeAgo, upvoteCount } from "../lib/ui";

export default function ComplaintCard({
  complaint,
  role,
  userId,
  staffList = [],
  publicView = false,
  onUpvote,
  onAssign,
  onStatus,
  onFeedback,
}) {
  const [open, setOpen] = useState(false);
  const p = priorityOf(complaint.priorityScore);
  const cat = catInfo(complaint.category);
  const CatIcon = cat.icon;
  const canUpvote = ["student", "teacher"].includes(role) && onUpvote;
  const isOpen = complaint.status !== "Resolved";
  const rating = complaint.feedback?.rating;

  return (
    <>
      <article
        onClick={() => setOpen(true)}
        className="cursor-pointer rounded-2xl bg-white border border-slate-100 p-4 shadow-[0_12px_34px_-22px_rgba(11,31,92,0.4)] hover:-translate-y-0.5 hover:shadow-lg transition"
      >
        <div className="flex gap-4">
          <div className="h-24 w-24 shrink-0 rounded-xl overflow-hidden bg-gradient-to-br from-[#0b1f5c] to-[#12308a]">
            {complaint.image && (
              <img src={complaint.image} alt="" className="h-full w-full object-cover" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-xs text-slate-500 min-w-0">
                <span className="h-6 w-6 shrink-0 rounded-full bg-[#e6eefb] text-[#0b1f5c] flex items-center justify-center">
                  <CatIcon size={12} />
                </span>
                <span className="truncate">{cat.label}</span>
              </span>
              <span
                className={`text-[11px] font-medium rounded-full px-2.5 py-0.5 whitespace-nowrap ${p.pill}`}
              >
                {p.label} priority
              </span>
            </div>
            <h3 className="font-semibold text-[#1a2547] leading-snug mt-1.5 line-clamp-2">
              {complaint.title}
            </h3>
            <p className="flex items-center gap-1 text-xs text-slate-500 mt-0.5 truncate">
              <FiMapPin className="shrink-0" /> {complaint.location}
            </p>
            <span
              className={`inline-block mt-1.5 text-[11px] font-medium rounded-full px-2.5 py-0.5 ${statusStyle[complaint.status]}`}
            >
              {complaint.status}
            </span>
          </div>
        </div>

        <p className="text-sm text-slate-600 mt-3 line-clamp-2">{complaint.description}</p>

        <div className="flex items-center justify-between gap-2 mt-3 pt-3 border-t border-slate-100 text-xs text-slate-500">
          <span className="flex items-center gap-1">
            <FiUsers /> {complaint.affectedUsers || 1} affected
          </span>
          <span className="flex items-center gap-1">
            <FiClock /> {timeAgo(complaint.createdAt)}
          </span>
          {rating ? (
            <span className="flex items-center gap-1 text-[#d4a63a]">
              <FiStar /> {rating.toFixed(1)}
            </span>
          ) : null}
          {canUpvote && isOpen ? (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onUpvote(complaint._id);
              }}
              className="flex items-center gap-1 rounded-full border border-slate-200 px-3 py-1 hover:border-[#0b1f5c] hover:text-[#0b1f5c] transition"
            >
              <FiThumbsUp /> {upvoteCount(complaint)}
            </button>
          ) : (
            <span className="flex items-center gap-1 rounded-full border border-slate-200 px-3 py-1">
              <FiThumbsUp /> {upvoteCount(complaint)}
            </span>
          )}
        </div>
      </article>

      {open && (
        <ComplaintModal
          complaint={complaint}
          role={role}
          userId={userId}
          staffList={staffList}
          publicView={publicView}
          onClose={() => setOpen(false)}
          onUpvote={onUpvote}
          onAssign={onAssign}
          onStatus={onStatus}
          onFeedback={onFeedback}
        />
      )}
    </>
  );
}