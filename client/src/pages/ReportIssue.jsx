import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  FiAlertTriangle,
  FiThumbsUp,
  FiArrowLeft,
  FiArrowRight,
  FiUploadCloud,
} from "react-icons/fi";
import API from "../api/axios";

const categories = ["electrical", "plumbing", "furniture", "network", "cleanliness", "building", "other"];
const severities = [
  { key: "low", cls: "border-emerald-500 bg-emerald-50 text-emerald-700" },
  { key: "medium", cls: "border-amber-500 bg-amber-50 text-amber-700" },
  { key: "high", cls: "border-orange-500 bg-orange-50 text-orange-700" },
  { key: "critical", cls: "border-red-500 bg-red-50 text-red-700" },
];

export default function ReportIssue() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: "",
    category: "electrical",
    location: "",
    description: "",
    severity: "medium",
    affectedUsers: 1,
  });
  const [similar, setSimilar] = useState([]);
  const [error, setError] = useState("");
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  // check for duplicates when category or location changes
  useEffect(() => {
    if (form.location.trim().length < 3) {
      setSimilar([]);
      return;
    }
    const t = setTimeout(() => {
      API.get("/complaints/check/duplicates", {
        params: { category: form.category, location: form.location },
      })
        .then((res) => setSimilar(res.data))
        .catch(() => setSimilar([]));
    }, 500);
    return () => clearTimeout(t);
  }, [form.category, form.location]);

  const upvote = async (id) => {
    try {
      await API.put(`/complaints/${id}/upvote`);
      alert("Upvoted! No need to create a new complaint.");
      navigate("/dashboard");
    } catch (err) {
      alert(err.response?.data?.message || "Could not upvote");
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    if (loading) return;
    setError("");
    setLoading(true);
    try {
      const data = new FormData();
      Object.entries(form).forEach(([k, v]) => data.append(k, v));
      if (file) data.append("image", file);
      await API.post("/complaints", data);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Could not submit");
      setLoading(false);
    }
  };

  const field =
    "w-full bg-[#f4f7fc] border border-slate-200 rounded-xl py-3 px-4 text-sm text-[#1a2547] placeholder-slate-400 outline-none focus:border-[#0b1f5c] focus:ring-2 focus:ring-[#0b1f5c]/15 transition";
  const label = "block text-sm font-medium text-[#0b1f5c] mb-2";

  return (
    <div className="min-h-screen bg-[#f4f7fc] font-sans text-[#1a2547]">
      {/* top bar */}
      <div className="bg-[#0b1f5c] text-white">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link to="/dashboard" className="flex items-center gap-2 text-sm hover:text-[#d4a63a] transition">
            <FiArrowLeft /> Back to dashboard
          </Link>
          <span className="text-[#d4a63a] text-xs tracking-widest">GRIEVANCE REDRESSAL CELL</span>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-10">
        <p className="flex items-center gap-3 text-xs tracking-widest text-[#0b1f5c]">
          <span className="h-px w-8 bg-slate-400" /> NEW COMPLAINT
        </p>
        <h1 className="font-display text-3xl sm:text-4xl mt-2">Report an issue</h1>
        <p className="text-slate-500 mt-2">
          Describe the problem clearly. A photo helps the team fix it faster.
        </p>

        <form
          onSubmit={submit}
          className="mt-8 space-y-6 rounded-3xl bg-white p-6 sm:p-10 shadow-[0_20px_60px_-30px_rgba(11,31,92,0.5)]"
        >
          <div>
            <label className={label}>Title</label>
            <input
              className={field}
              name="title"
              placeholder="e.g. Ceiling fan not working"
              value={form.title}
              onChange={change}
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-6">
            <div>
              <label className={label}>Category</label>
              <select className={field + " capitalize"} name="category" value={form.category} onChange={change}>
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={label}>Location</label>
              <input
                className={field}
                name="location"
                placeholder="e.g. Block A Room 101"
                value={form.location}
                onChange={change}
              />
            </div>
          </div>

          {similar.length > 0 && (
            <div className="rounded-2xl border border-amber-300 bg-amber-50 p-5">
              <p className="flex items-center gap-2 text-amber-800 text-sm font-medium mb-3">
                <FiAlertTriangle /> Similar complaints already exist. Upvote one instead?
              </p>
              {similar.map((s) => (
                <div
                  key={s._id}
                  className="flex items-center justify-between gap-3 text-sm py-3 border-t border-amber-200"
                >
                  <span className="min-w-0">
                    <span className="font-medium">{s.title}</span>{" "}
                    <span className="text-slate-500">· {s.status}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => upvote(s._id)}
                    className="flex items-center gap-2 rounded-full bg-white border border-slate-200 px-4 py-1.5 hover:border-[#0b1f5c] hover:text-[#0b1f5c] transition"
                  >
                    <FiThumbsUp /> {s.upvotes.length}
                  </button>
                </div>
              ))}
            </div>
          )}

          <div>
            <label className={label}>Description</label>
            <textarea
              className={field}
              rows={4}
              name="description"
              placeholder="Describe the problem"
              value={form.description}
              onChange={change}
            />
          </div>

          <div>
            <label className={label}>How serious is it?</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {severities.map((s) => (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => setForm({ ...form, severity: s.key })}
                  className={`rounded-xl py-3 text-sm capitalize border-2 transition ${
                    form.severity === s.key
                      ? s.cls
                      : "border-slate-200 text-slate-500 hover:border-slate-300"
                  }`}
                >
                  {s.key}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className={label}>How many people are affected?</label>
            <input
              className={field}
              type="number"
              min="1"
              name="affectedUsers"
              value={form.affectedUsers}
              onChange={change}
            />
          </div>

          <div>
            <label className={label}>Photo (optional)</label>
            <label className="flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-300 bg-[#f4f7fc] py-8 cursor-pointer hover:border-[#0b1f5c] transition">
              <FiUploadCloud size={28} className="text-[#0b1f5c]" />
              <span className="text-sm text-slate-500">
                {file ? file.name : "Click to choose a photo (max 5 MB)"}
              </span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => setFile(e.target.files[0] || null)}
              />
            </label>
            {file && (
              <img
                src={URL.createObjectURL(file)}
                alt="preview"
                className="mt-4 h-48 w-full rounded-2xl object-cover"
              />
            )}
          </div>

          {error && (
            <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-4 py-2">
              {error}
            </p>
          )}

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 flex items-center justify-center gap-2 rounded-xl py-3 font-medium text-[#0b1f5c] bg-[#d4a63a] hover:brightness-110 transition disabled:opacity-60"
            >
              {loading ? "Submitting..." : "Submit complaint"} {!loading && <FiArrowRight />}
            </button>
            <button
              type="button"
              onClick={() => navigate("/dashboard")}
              className="rounded-xl py-3 px-8 text-sm text-slate-500 border border-slate-200 hover:border-[#0b1f5c] hover:text-[#0b1f5c] transition"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}