import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import { motion, AnimatePresence } from "framer-motion";
import { FiBell, FiMessageSquare, FiX } from "react-icons/fi";
import API from "../api/axios";
import { timeAgo } from "../lib/ui";

export default function NotificationBell({ onNotify }) {
  const [list, setList] = useState([]);
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const wrapRef = useRef(null);
  const onNotifyRef = useRef(onNotify);
  onNotifyRef.current = onNotify;

  const unread = list.filter((n) => !n.read).length;

  useEffect(() => {
    API.get("/notifications")
      .then((res) => setList(res.data))
      .catch(() => {});

    const socket = io(import.meta.env.VITE_API_URL || "http://localhost:5000", {
      auth: { token: localStorage.getItem("token") },
    });

    socket.on("notification", (n) => {
      setList((prev) => [n, ...prev]);
      setToast(n.message);
      setTimeout(() => setToast(null), 4000);
      if (onNotifyRef.current) onNotifyRef.current();
    });

    return () => socket.disconnect();
  }, []);

  // closing the panel removes everything you have seen
  const closePanel = () => {
    setOpen(false);
    setList([]);
    API.put("/notifications/read-all").catch(() => {});
  };

  useEffect(() => {
    if (!open) return;
    const handler = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) closePanel();
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const toggle = () => {
    if (open) {
      closePanel();
      return;
    }
    setOpen(true);
    setList((prev) => prev.map((n) => ({ ...n, read: true })));
    API.put("/notifications/read-all").catch(() => {});
  };

  return (
    <div className="relative" ref={wrapRef}>
      <button
        onClick={toggle}
        className="relative p-2.5 rounded-full hover:bg-white/10 text-white transition"
      >
        <FiBell size={18} />
        {unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 flex items-center justify-center rounded-full bg-[#d4a63a] text-[#0b1f5c] text-[10px] font-bold animate-pulse">
            {unread}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="absolute right-0 mt-3 w-[88vw] max-w-sm rounded-2xl border border-slate-200 bg-white text-[#1a2547] shadow-2xl z-50"
          >
            <div className="flex items-center justify-between px-5 py-4">
              <p className="font-display text-lg text-[#0b1f5c]">Notifications</p>
              <button onClick={closePanel} className="text-slate-400 hover:text-[#0b1f5c]">
                <FiX size={18} />
              </button>
            </div>

            <div className="px-4 space-y-2 max-h-72 overflow-y-auto">
              {list.length === 0 && (
                <p className="py-4 text-sm text-slate-400 text-center">You're all caught up.</p>
              )}
              {list.map((n) => (
                <div key={n._id} className="flex gap-3 rounded-xl bg-[#e9f0fb] p-3">
                  <span className="h-8 w-8 shrink-0 rounded-full bg-white text-[#0b1f5c] flex items-center justify-center">
                    <FiMessageSquare size={14} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm text-slate-700">{n.message}</p>
                    <p className="text-xs text-slate-400 mt-1">
                      {timeAgo(n.createdAt)} · CampusVoice
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-4">
              <button
                onClick={closePanel}
                className="w-full rounded-full border border-slate-200 py-2 text-sm hover:border-[#0b1f5c] hover:text-[#0b1f5c] transition"
              >
                Mark all as read
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, x: 60 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 60 }}
            className="fixed top-6 right-6 z-[80] max-w-sm rounded-2xl border-l-4 border-[#d4a63a] bg-white text-[#1a2547] px-5 py-4 text-sm shadow-2xl"
          >
            <span className="mr-2">🔔</span>
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}