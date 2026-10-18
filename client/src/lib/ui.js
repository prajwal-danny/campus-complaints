import {
  FiTool,
  FiDroplet,
  FiWifi,
  FiBookOpen,
  FiShield,
  FiTruck,
  FiMoreHorizontal,
  FiZap,
  FiBox,
  FiTrash2,
  FiHome,
} from "react-icons/fi";
import { MdAccessible } from "react-icons/md";

export const categoryOptions = [
  { key: "facilities", label: "Facilities", icon: FiTool },
  { key: "water", label: "Water & Sanitation", icon: FiDroplet },
  { key: "accessibility", label: "Accessibility", icon: MdAccessible },
  { key: "technology", label: "Technology", icon: FiWifi },
  { key: "classrooms", label: "Classrooms & Labs", icon: FiBookOpen },
  { key: "safety", label: "Safety & Security", icon: FiShield },
  { key: "transport", label: "Transport", icon: FiTruck },
  { key: "other", label: "Other", icon: FiMoreHorizontal },
];

const legacy = [
  { key: "electrical", label: "Electrical", icon: FiZap },
  { key: "plumbing", label: "Plumbing", icon: FiDroplet },
  { key: "furniture", label: "Furniture", icon: FiBox },
  { key: "network", label: "Network", icon: FiWifi },
  { key: "cleanliness", label: "Cleanliness", icon: FiTrash2 },
  { key: "building", label: "Building", icon: FiHome },
];

export const catInfo = (key) =>
  [...categoryOptions, ...legacy].find((c) => c.key === key) || {
    key,
    label: key,
    icon: FiMoreHorizontal,
  };

export const statusList = ["Submitted", "Under Review", "Assigned", "In Progress", "Resolved"];

export const statusStyle = {
  Submitted: "bg-slate-100 text-slate-700",
  "Under Review": "bg-amber-100 text-amber-800",
  Assigned: "bg-purple-100 text-purple-800",
  "In Progress": "bg-blue-100 text-blue-800",
  Resolved: "bg-emerald-100 text-emerald-800",
};

export const dotStyle = {
  Submitted: "bg-slate-400",
  "Under Review": "bg-amber-500",
  Assigned: "bg-purple-500",
  "In Progress": "bg-blue-500",
  Resolved: "bg-emerald-500",
};

export const priorityOf = (score) => {
  if (score >= 15) return { label: "Critical", pill: "bg-red-50 text-red-600" };
  if (score >= 10) return { label: "High", pill: "bg-orange-50 text-orange-600" };
  if (score >= 6) return { label: "Medium", pill: "bg-blue-50 text-blue-800" };
  return { label: "Low", pill: "bg-emerald-50 text-emerald-700" };
};

export const timeAgo = (date) => {
  const mins = Math.floor((Date.now() - new Date(date)) / 60000);
  if (mins < 60) return `${Math.max(mins, 1)}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
};

export const fullDate = (date) =>
  new Date(date).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

export const refOf = (id) => "CV-" + String(id).slice(-4).toUpperCase();

export const upvoteCount = (c) => (Array.isArray(c.upvotes) ? c.upvotes.length : c.upvotes || 0);