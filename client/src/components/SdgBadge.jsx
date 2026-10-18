const SDG = {
  9: { color: "#F36D25", short: "Industry, Innovation & Infrastructure" },
  4: { color: "#C5192D", short: "Quality Education" },
};

export default function SdgBadge({ goal, showText = true, size = 28 }) {
  const g = SDG[goal];
  return (
    <span className="inline-flex items-center gap-2" title={`SDG ${goal}: ${g.short}`}>
      <span
        className="flex items-center justify-center rounded-md font-bold text-white shrink-0"
        style={{ background: g.color, height: size, width: size, fontSize: size * 0.5 }}
      >
        {goal}
      </span>
      {showText && <span className="text-xs text-slate-600">{g.short}</span>}
    </span>
  );
}