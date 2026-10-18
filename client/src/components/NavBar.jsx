import { useNavigate, useLocation } from "react-router-dom";
import {
  FiHome,
  FiList,
  FiFileText,
  FiGrid,
  FiBarChart2,
  FiUsers,
  FiPlusCircle,
  FiLogOut,
  FiArrowRight,
} from "react-icons/fi";
import NotificationBell from "./NotificationBell";

export default function NavBar() {
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const role = user?.role;
  const current = pathname + search;

  const items = [
    { icon: FiHome, label: "Home", to: "/" },
    role
      ? {
          icon: FiList,
          label: role === "admin" ? "Admin panel" : role === "staff" ? "My tasks" : "My complaints",
          to: "/dashboard",
        }
      : { icon: FiFileText, label: "Complaints", to: "/?tab=latest" },
        { icon: FiGrid, label: "Categories", to: "/?tab=categories" },    ...(role === "admin"
      ? [
          { icon: FiBarChart2, label: "Analytics", to: "/analytics" },
          { icon: FiUsers, label: "Users", to: "/users" },
        ]
      : []),
    ...(!role || role === "student" || role === "teacher"
      ? [{ icon: FiPlusCircle, label: "Report issue", to: role ? "/report" : "/login" }]
      : []),
  ];

  const logout = () => {
    localStorage.clear();
    navigate("/");
    window.location.reload();
  };

  return (
    <nav className="bg-[#0b1f5c] text-white sticky top-0 z-40 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 flex items-center justify-between">
        <div className="flex items-center overflow-x-auto">
          {items.map((it) => {
            const Icon = it.icon;
            const active = it.to === current;
            return (
              <button
                key={it.label}
                onClick={() => navigate(it.to)}
                className={`flex items-center gap-2 px-4 py-3.5 whitespace-nowrap text-sm transition hover:text-[#d4a63a] ${
                  active ? "text-[#d4a63a]" : ""
                }`}
              >
                <Icon /> {it.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1 pl-2">
          {user ? (
            <>
              <span className="hidden md:block text-sm text-white/70 mr-2 whitespace-nowrap">
                {user.name} · <span className="capitalize">{user.role}</span>
              </span>
              <NotificationBell
                onNotify={() => window.dispatchEvent(new Event("campus:refresh"))}
              />
              <button
                onClick={logout}
                className="flex items-center gap-2 px-3 py-2 text-sm hover:text-[#d4a63a] transition"
              >
                <FiLogOut /> <span className="hidden sm:inline">Logout</span>
              </button>
            </>
          ) : (
            <button
              onClick={() => navigate("/login")}
              className="flex items-center gap-2 px-3 py-2 text-sm hover:text-[#d4a63a] transition whitespace-nowrap"
            >
              Sign in <FiArrowRight />
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}