export default function Logo({ size = 48 }) {
  return (
    <div
      className="shrink-0 rounded-full overflow-hidden bg-white flex items-center justify-center"
      style={{ height: size, width: size }}
    >
      <img
        src="/logo.png"
        alt="DSCE"
        style={{ height: "100%", width: "100%", objectFit: "cover", transform: "scale(1.04)" }}
        onError={(e) => (e.currentTarget.style.display = "none")}
      />
    </div>
  );
}