import { FiTool, FiZap, FiBookOpen, FiShield } from "react-icons/fi";
import SdgBadge from "./SdgBadge";

const points = [
  {
    goal: 9,
    icon: FiTool,
    title: "Resilient campus infrastructure",
    text: "Every broken fan, light or pipe is reported, prioritised and tracked until it is repaired.",
  },
  {
    goal: 9,
    icon: FiZap,
    title: "Innovation in maintenance",
    text: "Automatic priority scoring, real-time alerts and analytics replace slow paperwork.",
  },
  {
    goal: 4,
    icon: FiBookOpen,
    title: "Better learning spaces",
    text: "Classrooms, labs and libraries stay usable, supporting safe and effective learning.",
  },
  {
    goal: 4,
    icon: FiShield,
    title: "Safe and inclusive facilities",
    text: "Accessibility and safety concerns are raised early and reach the right team.",
  },
];

export default function SdgSection() {
  return (
    <section className="max-w-7xl mx-auto px-4 mt-12">
      <div className="rounded-3xl bg-white p-6 sm:p-10 shadow-[0_12px_34px_-22px_rgba(11,31,92,0.4)]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="flex items-center gap-3 text-xs tracking-widest text-[#0b1f5c]">
              <span className="h-px w-8 bg-[#d4a63a]" /> OUR PURPOSE
            </p>
            <h3 className="font-display text-2xl sm:text-3xl mt-1">
              Built for a sustainable campus
            </h3>
            <p className="text-slate-500 mt-1 max-w-xl">
              CampusVoice supports the United Nations Sustainable Development Goals by keeping
              campus infrastructure safe, working and accountable.
            </p>
          </div>
          <div className="flex flex-col gap-2">
            <SdgBadge goal={9} />
            <SdgBadge goal={4} />
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
          {points.map((p) => {
            const Icon = p.icon;
            return (
              <div key={p.title} className="rounded-2xl bg-[#f4f7fc] p-5">
                <div className="flex items-center justify-between">
                  <span className="h-10 w-10 rounded-full bg-white text-[#0b1f5c] flex items-center justify-center shadow-sm">
                    <Icon />
                  </span>
                  <SdgBadge goal={p.goal} showText={false} size={24} />
                </div>
                <h4 className="font-semibold mt-3">{p.title}</h4>
                <p className="text-sm text-slate-500 mt-1">{p.text}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}