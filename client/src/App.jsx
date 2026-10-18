import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import ReportIssue from "./pages/ReportIssue";
import Analytics from "./pages/Analytics";
import Users from "./pages/Users";

// faint college logo behind every page
function Watermark() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none select-none"
    >
      <img
        src="/watermark.jpg"
        alt=""
        onError={(e) => (e.currentTarget.style.display = "none")}
        style={{
          width: "min(55vw, 520px)",
          opacity: 0.05,
          mixBlendMode: "multiply",
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Watermark />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/report" element={<ReportIssue />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/users" element={<Users />} />
      </Routes>
    </BrowserRouter>
  );
}