import { Link } from "react-router-dom";
import Logo from "./Logo";

export default function SiteFooter() {
  return (
    <footer className="bg-white border-t border-slate-200 mt-12">
      <div className="max-w-7xl mx-auto px-4 py-6 flex flex-wrap items-center justify-between gap-4 text-sm text-slate-500">
        <div className="flex items-center gap-3">
          <Logo size={38} />
          <div>
            <p className="font-display text-[#0b1f5c] leading-none">CampusVoice</p>
            <p className="text-xs mt-1">Grievance Redressal Cell</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-6">
          <Link to="/report" className="hover:text-[#0b1f5c]">Report a concern</Link>
          <Link to="/dashboard" className="hover:text-[#0b1f5c]">Track a complaint</Link>
          <Link to="/?tab=how" className="hover:text-[#0b1f5c]">Campus support</Link>
        </div>
        <p className="text-xs">© 2026 DSCE CampusVoice · A better campus, together</p>
      </div>
    </footer>
  );
}