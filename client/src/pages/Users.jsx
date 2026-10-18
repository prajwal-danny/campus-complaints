import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiTrash2, FiUserPlus } from "react-icons/fi";
import API from "../api/axios";
import Layout from "../components/Layout";

const roleColor = {
  student: "bg-blue-100 text-blue-800",
  teacher: "bg-purple-100 text-purple-800",
  staff: "bg-amber-100 text-amber-800",
  admin: "bg-[#0b1f5c] text-white",
};

export default function Users() {
  const navigate = useNavigate();
  const me = JSON.parse(localStorage.getItem("user") || "null");
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "staff" });
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");

  const load = () => {
    API.get("/users")
      .then((res) => setUsers(res.data))
      .catch(() => {});
  };

  useEffect(() => {
    if (me?.role !== "admin") {
      navigate("/dashboard");
      return;
    }
    load();
  }, []);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const create = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await API.post("/users", form);
      setForm({ name: "", email: "", password: "", role: "staff" });
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not create user");
    }
  };

  const remove = async (u) => {
    if (!window.confirm(`Delete ${u.name} (${u.role})?`)) return;
    try {
      await API.delete(`/users/${u._id}`);
      load();
    } catch (err) {
      alert(err.response?.data?.message || "Could not delete");
    }
  };

  const field =
    "w-full bg-white border border-slate-300 rounded-xl py-3 px-4 text-sm text-[#1a2547] placeholder-slate-400 outline-none focus:border-[#0b1f5c] focus:ring-2 focus:ring-[#0b1f5c]/15 transition";

  const shown = filter === "all" ? users : users.filter((u) => u.role === filter);

  return (
    <Layout>
      <div className="max-w-5xl mx-auto px-4 pt-8">
        <p className="flex items-center gap-3 text-xs tracking-widest text-[#0b1f5c]">
          <span className="h-px w-8 bg-[#d4a63a]" /> ADMINISTRATION
        </p>
        <h1 className="font-display text-3xl sm:text-4xl mt-2">Manage users</h1>
        <p className="text-slate-500 mt-1">Create staff and admin accounts, or remove users.</p>

        <form
          onSubmit={create}
          className="rounded-2xl bg-white p-6 sm:p-8 mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 shadow-[0_12px_34px_-22px_rgba(11,31,92,0.4)]"
        >
          <h3 className="font-display text-xl sm:col-span-2 flex items-center gap-2 text-[#0b1f5c]">
            <FiUserPlus className="text-[#d4a63a]" /> Create an account
          </h3>
          <input className={field} name="name" placeholder="Full name" value={form.name} onChange={change} />
          <input className={field} name="email" type="email" placeholder="Email" value={form.email} onChange={change} />
          <input className={field} name="password" type="password" placeholder="Password (min 6)" value={form.password} onChange={change} />
          <select className={field + " capitalize"} name="role" value={form.role} onChange={change}>
            {["staff", "admin", "teacher", "student"].map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
          {error && (
            <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-4 py-2 sm:col-span-2">
              {error}
            </p>
          )}
          <button
            type="submit"
            className="sm:col-span-2 rounded-full py-3 font-medium text-white bg-[#0b1f5c] hover:bg-[#12308a] transition"
          >
            Create user
          </button>
        </form>

        <div className="flex flex-wrap gap-2 mt-6 mb-4">
          {["all", "student", "teacher", "staff", "admin"].map((r) => (
            <button
              key={r}
              onClick={() => setFilter(r)}
              className={`px-5 py-2 rounded-full text-sm capitalize transition ${
                filter === r
                  ? "bg-[#0b1f5c] text-white"
                  : "bg-white text-slate-500 hover:text-[#0b1f5c] shadow-sm"
              }`}
            >
              {r}
            </button>
          ))}
        </div>

        <div className="rounded-2xl bg-white divide-y divide-slate-100 shadow-[0_12px_34px_-22px_rgba(11,31,92,0.4)]">
          {shown.map((u) => (
            <div key={u._id} className="flex items-center justify-between gap-3 p-4 sm:p-5">
              <div className="min-w-0">
                <p className="truncate font-medium">{u.name}</p>
                <p className="text-slate-500 text-sm truncate">{u.email}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className={`text-xs px-3 py-1 rounded-full capitalize ${roleColor[u.role]}`}>
                  {u.role}
                </span>
                {String(u._id) !== String(me?.id) && (
                  <button
                    onClick={() => remove(u)}
                    className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition"
                  >
                    <FiTrash2 />
                  </button>
                )}
              </div>
            </div>
          ))}
          {shown.length === 0 && <p className="p-6 text-slate-500">No users.</p>}
        </div>
      </div>
    </Layout>
  );
}