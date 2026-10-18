import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { FiEye, FiEyeOff, FiArrowRight } from "react-icons/fi";
import API from "../api/axios";
import AuthShell from "../components/AuthShell";

const roles = ["student", "teacher", "staff", "admin"];

export default function Login() {
  const [role, setRole] = useState("student");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    setError("");
    setLoading(true);
    try {
      const { data } = await API.post("/auth/login", { email, password });
      if (data.user.role !== role) {
        const r = data.user.role;
        setError(`This account is registered as ${r}. Choose "${r}" above to sign in.`);
        setLoading(false);
        return;
      }
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
      setLoading(false);
    }
  };

  const input =
    "w-full bg-white border border-slate-300 rounded-xl py-3 px-4 text-sm text-[#1a2547] placeholder-slate-400 outline-none focus:border-[#0b1f5c] focus:ring-2 focus:ring-[#0b1f5c]/15 transition";
  const label = "block text-sm font-medium text-[#1a2547] mb-1.5";

  return (
    <AuthShell text="Sign in to follow concerns, support your community, and help make change happen.">
      <p className="text-xs tracking-widest text-[#0b1f5c]">WELCOME BACK</p>
      <h1 className="font-display text-3xl text-[#0b1f5c] mt-2">Sign in to CampusVoice</h1>
      <p className="text-slate-500 text-sm mt-1 mb-6">Continue to your campus workspace.</p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className={label}>Your role</label>
          <div className="flex flex-wrap gap-2">
            {roles.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRole(r)}
                className={`rounded-full px-4 py-1.5 text-xs capitalize transition ${
                  role === r ? "bg-[#0b1f5c] text-white" : "bg-[#e6eefb] text-[#0b1f5c]"
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className={label}>
            Campus email <span className="text-red-500">*</span>
          </label>
          <input
            className={input}
            type="email"
            placeholder="you@campus.edu"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div>
          <label className={label}>
            Password <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <input
              className={input + " pr-12"}
              type={showPassword ? "text" : "password"}
              placeholder="At least 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#0b1f5c] transition"
            >
              {showPassword ? <FiEyeOff /> : <FiEye />}
            </button>
          </div>
          <div className="text-right mt-2">
            <button
              type="button"
              onClick={() => alert("Please contact the administrator to reset your password.")}
              className="text-xs text-[#0b1f5c] hover:underline"
            >
              Forgot password?
            </button>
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
          {loading ? "Signing in..." : "Sign in"} {!loading && <FiArrowRight />}
        </button>
      </form>

      <p className="text-center text-slate-500 text-sm mt-6">
        New to CampusVoice?{" "}
        <Link to="/register" className="text-[#0b1f5c] font-medium hover:underline">
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}