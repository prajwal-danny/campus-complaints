import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { FiEye, FiEyeOff, FiArrowRight } from "react-icons/fi";
import API from "../api/axios";
import AuthShell from "../components/AuthShell";

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "student" });
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    setError("");
    setLoading(true);
    try {
      await API.post("/auth/register", form);
      navigate("/login");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
      setLoading(false);
    }
  };

  const input =
    "w-full bg-white border border-slate-300 rounded-xl py-3 px-4 text-sm text-[#1a2547] placeholder-slate-400 outline-none focus:border-[#0b1f5c] focus:ring-2 focus:ring-[#0b1f5c]/15 transition";
  const label = "block text-sm font-medium text-[#1a2547] mb-1.5";

  return (
    <AuthShell text="Join your campus community to report issues, support others, and follow every step.">
      <p className="text-xs tracking-widest text-[#0b1f5c]">GET STARTED</p>
      <h1 className="font-display text-3xl text-[#0b1f5c] mt-2">Create your account</h1>
      <p className="text-slate-500 text-sm mt-1 mb-6">
        Students and teachers can report campus issues.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className={label}>
            Full name <span className="text-red-500">*</span>
          </label>
          <input className={input} name="name" placeholder="Your full name" value={form.name} onChange={change} />
        </div>

        <div>
          <label className={label}>
            Campus email <span className="text-red-500">*</span>
          </label>
          <input
            className={input}
            name="email"
            type="email"
            placeholder="you@campus.edu"
            value={form.email}
            onChange={change}
          />
        </div>

        <div>
          <label className={label}>
            Password <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <input
              className={input + " pr-12"}
              name="password"
              type={showPassword ? "text" : "password"}
              placeholder="At least 6 characters"
              value={form.password}
              onChange={change}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#0b1f5c] transition"
            >
              {showPassword ? <FiEyeOff /> : <FiEye />}
            </button>
          </div>
        </div>

        <div>
          <label className={label}>I am a</label>
          <div className="flex gap-2">
            {["student", "teacher"].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setForm({ ...form, role: r })}
                className={`rounded-full px-5 py-1.5 text-xs capitalize transition ${
                  form.role === r ? "bg-[#0b1f5c] text-white" : "bg-[#e6eefb] text-[#0b1f5c]"
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-4 py-2">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 rounded-full py-3 font-medium text-white bg-[#0b1f5c] hover:bg-[#12308a] transition disabled:opacity-60"
        >
          {loading ? "Creating account..." : "Create account"} {!loading && <FiArrowRight />}
        </button>
      </form>

      <p className="text-center text-slate-500 text-sm mt-6">
        Already have an account?{" "}
        <Link to="/login" className="text-[#0b1f5c] font-medium hover:underline">
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}