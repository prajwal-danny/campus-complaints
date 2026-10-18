import { Link } from "react-router-dom";
import { FaGraduationCap } from "react-icons/fa";
import Logo from "./Logo";
import SdgBadge from "./SdgBadge";

export default function SiteHeader() {
  return (
    <header className="bg-white">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-3">
          <Logo size={52} />
          <div>
            <h1 className="font-display text-2xl sm:text-3xl text-[#0b1f5c] leading-none">
              CampusVoice
            </h1>
            <p className="text-[11px] tracking-widest text-slate-500 mt-1">
              CAMPUS INFRASTRUCTURE MANAGEMENT
            </p>
          </div>
        </Link>

        <div className="hidden lg:flex items-center gap-3 border-l border-slate-200 pl-4">
          <SdgBadge goal={9} showText={false} size={30} />
          <SdgBadge goal={4} showText={false} size={30} />
          <p className="text-[11px] leading-tight text-slate-500 max-w-[130px]">
            Supporting UN Sustainable Development Goals 9 and 4
          </p>
        </div>

        <div className="hidden md:flex items-center gap-4">
          <div className="text-right leading-tight">
            <p className="font-semibold text-[#0b1f5c] inline-block border-b-2 border-[#d4a63a] pb-0.5">
              Dr. B G Prasad
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Principal · Dayananda Sagar College of Engineering (DSCE)
            </p>
          </div>
          <span className="h-11 w-11 rounded-full bg-[#e6eefb] text-[#0b1f5c] flex items-center justify-center">
            <FaGraduationCap size={20} />
          </span>
        </div>
      </div>
    </header>
  );
}