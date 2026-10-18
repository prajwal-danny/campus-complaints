import { motion } from "framer-motion";

// Soft drifting light orbs that sit behind page content for depth.
export default function AuroraBackground({ className = "" }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 -z-10 overflow-hidden ${className}`}
    >
      <motion.div
        className="absolute -top-40 -left-32 h-[28rem] w-[28rem] rounded-full blur-[110px]"
        style={{ background: "radial-gradient(circle, rgba(124,92,255,0.55), transparent 70%)" }}
        animate={{ x: [0, 60, -20, 0], y: [0, 40, 80, 0] }}
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute top-1/3 -right-40 h-[30rem] w-[30rem] rounded-full blur-[120px]"
        style={{ background: "radial-gradient(circle, rgba(212,175,55,0.35), transparent 70%)" }}
        animate={{ x: [0, -50, 20, 0], y: [0, -60, 30, 0] }}
        transition={{ duration: 26, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute -bottom-52 left-1/3 h-[32rem] w-[32rem] rounded-full blur-[130px]"
        style={{ background: "radial-gradient(circle, rgba(56,110,220,0.4), transparent 70%)" }}
        animate={{ x: [0, 40, -40, 0], y: [0, -30, -70, 0] }}
        transition={{ duration: 30, repeat: Infinity, ease: "easeInOut" }}
      />
    </div>
  );
}
