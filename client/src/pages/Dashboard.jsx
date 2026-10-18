import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiClipboard,
  FiClock,
  FiActivity,
  FiCheckCircle,
  FiSearch,
  FiFilter,
  FiPlusCircle,
  FiUsers,
  FiTrendingUp,
  FiArrowRight,
} from "react-icons/fi";
import API from "../api/axios";
import Layout from "../components/Layout";
import ComplaintCard from "../components/ComplaintCard";
import ComplaintModal from "../components/ComplaintModal";
import { categoryOptions, catInfo, priorityOf, refOf, statusList, statusStyle } from "../lib/ui";

export default function Dashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const role = user?.role;
  const [complaints, setComplaints] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [openId, setOpenId] = useState(null);
  const [f, setF] = useState({ status: "all", category: "all", priority: "all", q: "" });

  const load = () => {
    const url = role === "staff" ? "/complaints/assigned/list" : "/complaints";
    API.get(url)
      .then((res) => setComplaints(res.data))
      .catch(() => {});
  };

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    load();
    if (role === "admin") {
      API.get("/users/staff")
        .then((res) => setStaffList(res.data))
        .catch(() => {});
    }
    const refresh = () => load();
    window.addEventListener("campus:refresh", refresh);
    return () => window.removeEventListener("campus:refresh", refresh);
  }, []);

  const run = async (request, failMessage) => {
    try {
      await request();
      load();
    } catch (err) {
      alert(err.response?.data?.message || failMessage);
    }
  };

  const upvote = (id) => run(() => API.put(`/complaints/${id}/upvote`), "Could not upvote");
  const assign = (id, staffId) =>
    run(() => API.put(`/complaints/${id}/assign`, { staffId }), "Could not assign");
  const updateStatus = (id, status, note) =>
    run(() => API.put(`/complaints/${id}/status`, { status, note }), "Could not update");
  const giveFeedback = (id, rating, comment) =>
    run(() => API.put(`/complaints/${id}/feedback`, { rating, comment }), "Could not submit feedback");

  const total = complaints.length;
  const resolved = complaints.filter((c) => c.status === "Resolved").length;
  const inProgress = complaints.filter((c) => c.status === "In Progress").length;
  const pending = total - resolved - inProgress;

  const stats = [
    { icon: FiClipboard, value: total, label: "Total concerns", sub: "Across our campus" },
    { icon: FiClock, value: pending, label: "Pending review", sub: "Awaiting next action" },
    { icon: FiActivity, value: inProgress, label: "In progress", sub: "With our campus team" },
    { icon: FiCheckCircle, value: resolved, label: "Resolved", sub: "Closed with care" },
  ];

  const categoryKeys = [
    ...new Set([...categoryOptions.map((c) => c.key), ...complaints.map((c) => c.category)]),
  ];

  const shown = complaints.filter((c) => {
    if (f.status !== "all" && c.status !== f.status) return false;
    if (f.category !== "all" && c.category !== f.category) return false;
    if (f.priority !== "all" && priorityOf(c.priorityScore).label !== f.priority) return false;
    const q = f.q.trim().toLowerCase();
    if (q && !`${c.title} ${c.location} ${refOf(c._id)}`.toLowerCase().includes(q)) return false;
    return true;
  });

  const heading =
    role === "admin"
      ? ["ADMINISTRATION", "Complaint management", "Review incoming concerns, assign campus teams, and keep every status current."]
      : role === "staff"
      ? ["TEAM WORKSPACE", "Assigned to you", "Update each concern as the work moves toward resolution."]
      : ["COMMUNITY VOICE", "My campus complaints", "Follow every concern from the first report through a transparent, timely resolution."];

  const select =
    "rounded-xl border border-slate-300 bg-white py-2.5 px-3 text-sm text-[#1a2547] outline-none focus:border-[#0b1f5c]";
  const openComplaint = complaints.find((c) => c._id === openId);

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 pt-8">
        <p className="flex items-center gap-3 text-xs tracking-widest text-[#0b1f5c]">
          <span className="h-px w-8 bg-[#d4a63a]" /> {heading[0]}
        </p>
        <h1 className="font-display text-3xl sm:text-4xl mt-2">{heading[1]}</h1>
        <p className="text-slate-500 mt-1">{heading[2]}</p>

        {role === "admin" && (
          <div className="flex flex-wrap gap-3 mt-5">
            <button
              onClick={() => navigate("/users")}
              className="flex items-center gap-2 rounded-full bg-[#0b1f5c] text-white px-5 py-2.5 text-sm hover:bg-[#12308a] transition"
            >
              <FiUsers /> Manage users
            </button>
            <button
              onClick={() => navigate("/analytics")}
              className="flex items-center gap-2 rounded-full bg-white border border-slate-200 px-5 py-2.5 text-sm hover:border-[#0b1f5c] hover:text-[#0b1f5c] transition"
            >
              <FiTrendingUp /> View analytics
            </button>
          </div>
        )}

        {role !== "admin" && (
          <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
            {stats.map((s) => {
              const Icon = s.icon;
              return (
                <div
                  key={s.label}
                  className="rounded-2xl bg-white p-5 shadow-[0_12px_34px_-22px_rgba(11,31,92,0.4)] border-t-[3px] border-[#d4a63a]"
                >
                  <div className="flex items-start justify-between">
                    <span className="h-10 w-10 rounded-full bg-[#e6eefb] text-[#0b1f5c] flex items-center justify-center">
                      <Icon />
                    </span>
                    <span className="text-[10px] rounded-full bg-amber-50 text-amber-700 px-2 py-0.5">
                      Campus
                    </span>
                  </div>
                  <p className="font-display text-3xl text-[#0b1f5c] mt-3">{s.value}</p>
                  <p className="text-sm font-medium mt-1">{s.label}</p>
                  <p className="text-xs text-slate-500">{s.sub}</p>
                </div>
              );
            })}
          </section>
        )}

        {role !== "admin" && (
          <div className="flex flex-wrap items-end justify-between gap-3 mt-8">
            <div>
              <h2 className="font-display text-2xl">Campus concerns</h2>
              <p className="text-sm text-slate-500">{shown.length} records in this view</p>
            </div>
            {["student", "teacher"].includes(role) && (
              <button
                onClick={() => navigate("/report")}
                className="flex items-center gap-2 rounded-full bg-[#0b1f5c] text-white px-5 py-2.5 text-sm hover:bg-[#12308a] transition"
              >
                <FiPlusCircle /> Report an issue
              </button>
            )}
          </div>
        )}

        {/* filters */}
        <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-white p-3 shadow-sm mt-4">
          {role !== "admin" && (
            <span className="flex items-center gap-2 text-sm text-slate-500 px-2">
              <FiFilter /> Filter by
            </span>
          )}
          <div className="flex items-center gap-2 flex-1 min-w-[200px] rounded-xl border border-slate-300 px-3">
            <FiSearch className="text-slate-400" />
            <input
              className="w-full py-2.5 text-sm outline-none bg-transparent"
              placeholder={
                role === "admin" ? "Search by title, location, or reference" : "Search complaints"
              }
              value={f.q}
              onChange={(e) => setF({ ...f, q: e.target.value })}
            />
          </div>
          <select className={select} value={f.status} onChange={(e) => setF({ ...f, status: e.target.value })}>
            <option value="all">All statuses</option>
            {statusList.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <select className={select} value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}>
            <option value="all">All categories</option>
            {categoryKeys.map((k) => (
              <option key={k} value={k}>
                {catInfo(k).label}
              </option>
            ))}
          </select>
          {role !== "admin" && (
            <select className={select} value={f.priority} onChange={(e) => setF({ ...f, priority: e.target.value })}>
              <option value="all">All priorities</option>
              {["Critical", "High", "Medium", "Low"].map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          )}
        </div>

        {/* admin table */}
        {role === "admin" ? (
          <div className="mt-4 rounded-2xl bg-white shadow-[0_12px_34px_-22px_rgba(11,31,92,0.4)] overflow-x-auto">
            <table className="w-full text-sm min-w-[860px]">
              <thead>
                <tr className="bg-[#eef3fb] text-left text-xs tracking-wider text-slate-500">
                  {["COMPLAINT", "PRIORITY", "STATUS", "ASSIGN TO STAFF", "ACTIONS"].map((h) => (
                    <th key={h} className="px-5 py-3 font-medium">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {shown.map((c) => {
                  const p = priorityOf(c.priorityScore);
                  const assignedId = c.assignedTo ? String(c.assignedTo._id || c.assignedTo) : "";
                  return (
                    <tr key={c._id}>
                      <td className="px-5 py-4">
                        <p className="font-medium">{c.title}</p>
                        <p className="text-xs text-slate-500">
                          {refOf(c._id)} · {c.location}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`text-[11px] font-medium rounded-full px-2.5 py-1 ${p.pill}`}>
                          {p.label} priority
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <select
                          className={select + " py-2"}
                          value={c.status}
                          onChange={(e) => updateStatus(c._id, e.target.value, "")}
                        >
                          {statusList.map((s) => (
                            <option key={s} value={s} disabled={s === "Submitted" && c.status !== "Submitted"}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-5 py-4">
                        <select
                          className={select + " py-2"}
                          value={assignedId}
                          disabled={c.status === "Resolved"}
                          onChange={(e) => e.target.value && assign(c._id, e.target.value)}
                        >
                          <option value="">Unassigned</option>
                          {staffList.map((s) => (
                            <option key={s._id} value={s._id}>
                              {s.name}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-5 py-4">
                        <button
                          onClick={() => setOpenId(c._id)}
                          className="flex items-center gap-2 rounded-full border border-slate-200 px-4 py-1.5 text-sm hover:border-[#0b1f5c] hover:text-[#0b1f5c] transition"
                        >
                          Open <FiArrowRight />
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {shown.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-5 py-8 text-center text-slate-500">
                      No complaints to show.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4 mt-5">
            {shown.map((c) => (
              <ComplaintCard
                key={c._id}
                complaint={c}
                role={role}
                userId={user?.id}
                staffList={staffList}
                onUpvote={upvote}
                onAssign={assign}
                onStatus={updateStatus}
                onFeedback={giveFeedback}
              />
            ))}
            {shown.length === 0 && (
              <p className="text-slate-500 md:col-span-2 xl:col-span-3">No complaints to show.</p>
            )}
          </div>
        )}
      </div>

      {openComplaint && (
        <ComplaintModal
          complaint={openComplaint}
          role={role}
          userId={user?.id}
          staffList={staffList}
          onClose={() => setOpenId(null)}
          onUpvote={upvote}
          onAssign={assign}
          onStatus={updateStatus}
          onFeedback={giveFeedback}
        />
      )}
    </Layout>
  );
}