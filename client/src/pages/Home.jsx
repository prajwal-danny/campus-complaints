import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  FiFileText,
  FiClipboard,
  FiShield,
  FiArrowRight,
  FiMessageSquare,
  FiGrid,
  FiHelpCircle,
  FiChevronRight,
  FiX,
} from "react-icons/fi";
import API from "../api/axios";
import Layout from "../components/Layout";
import Logo from "../components/Logo";
import ComplaintCard from "../components/ComplaintCard";
import { categoryOptions, catInfo, upvoteCount } from "../lib/ui";
import SdgSection from "../components/SdgSection";

const tabs = [
  { key: "latest", label: "Latest complaints", icon: FiMessageSquare },
  { key: "categories", label: "Categories", icon: FiGrid },
  { key: "how", label: "How it works", icon: FiHelpCircle },
];

const steps = [
  ["01", "Tell us what happened", "Share the location, details, and priority of your concern."],
  ["02", "Follow every step", "Our campus team reviews, assigns, and updates each report."],
  ["03", "Help close the loop", "Support shared concerns and leave feedback after resolution."],
];

export default function Home() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const [list, setList] = useState([]);
  const [sort, setSort] = useState("upvoted");
  const [cat, setCat] = useState(null);

  const tab = params.get("tab") || "latest";
  const setTab = (t) => setParams({ tab: t });

  useEffect(() => {
    API.get("/complaints/public/latest")
      .then((res) => setList(res.data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (params.get("tab")) {
      document.getElementById("updates")?.scrollIntoView({ behavior: "smooth" });
    }
  }, [tab]);

  const shown = [...list]
    .filter((c) => (cat ? c.category === cat : true))
    .sort((a, b) =>
      sort === "upvoted"
        ? upvoteCount(b) - upvoteCount(a)
        : new Date(b.createdAt) - new Date(a.createdAt)
    )
    .slice(0, 9);

  const goReport = () => navigate(user ? "/report" : "/login");
  const goTrack = () => navigate(user ? "/dashboard" : "/login");

  const quick = [
    { icon: FiFileText, title: "Report a new issue", sub: "Submit with a photo and location", act: goReport },
    { icon: FiClipboard, title: "Track my complaints", sub: "Check status and history", act: goTrack },
    { icon: FiShield, title: "Staff / Admin login", sub: "Manage and resolve complaints", act: () => navigate("/login") },
  ];

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 pt-6">
        {/* hero */}
        <section className="rounded-3xl bg-gradient-to-br from-[#07153f] via-[#0b1f5c] to-[#12308a] text-white overflow-hidden shadow-xl">
          <div className="grid md:grid-cols-[1.4fr_1fr] gap-6 items-center p-6 sm:p-10">
            <div>
              <p className="flex items-center gap-3 text-[#d4a63a] text-xs tracking-widest">
                <span className="h-px w-10 bg-[#d4a63a]" />
                A STRONGER CAMPUS BEGINS WITH YOUR VOICE
              </p>
              <h2 className="font-display text-4xl sm:text-6xl font-semibold mt-4 leading-tight">
                Campus Complaint <span className="text-[#d4a63a]">&amp;</span>
                <br />
                <span className="text-[#d4a63a]">Priority</span> Portal
              </h2>
              <div className="flex items-center gap-3 mt-5 max-w-sm">
                <span className="h-px flex-1 bg-[#d4a63a]/70" />
                <span className="text-[#d4a63a] text-xs">◆</span>
                <span className="h-px flex-1 bg-[#d4a63a]/70" />
              </div>
              <p className="mt-5 text-white/80 max-w-md">
                A thoughtful, transparent way to share concerns and make our campus better for
                everyone.
              </p>
              <div className="flex flex-wrap gap-3 mt-6">
                <button
                  onClick={goReport}
                  className="flex items-center gap-2 rounded-xl bg-[#d4a63a] text-[#0b1f5c] font-medium px-6 py-3 hover:brightness-110 transition"
                >
                  Raise a concern <FiArrowRight />
                </button>
                <button
                  onClick={goTrack}
                  className="rounded-xl border border-white/30 px-6 py-3 hover:bg-white/10 transition"
                >
                  Track a report
                </button>
              </div>
            </div>
            <div className="flex justify-center">
              <div className="rounded-full shadow-2xl shadow-black/40">
                <Logo size={230} />
              </div>
            </div>
          </div>
          <p className="border-t border-white/10 px-6 sm:px-10 py-3 text-sm text-white/70">
            <span className="text-[#d4a63a]">◆</span> Every concern is heard. Every action is
            accountable.
          </p>
        </section>

        {/* quick actions */}
        <section className="mt-6 grid md:grid-cols-3 rounded-2xl bg-white shadow-[0_12px_34px_-22px_rgba(11,31,92,0.4)] divide-y md:divide-y-0 md:divide-x divide-slate-100 overflow-hidden">
          {quick.map((q) => {
            const Icon = q.icon;
            return (
              <button
                key={q.title}
                onClick={q.act}
                className="flex items-center gap-4 p-5 text-left hover:bg-[#f4f7fc] transition"
              >
                <span className="h-12 w-12 rounded-full bg-[#e6eefb] text-[#0b1f5c] flex items-center justify-center text-lg">
                  <Icon />
                </span>
                <span className="flex-1">
                  <span className="block font-semibold">{q.title}</span>
                  <span className="block text-sm text-slate-500">{q.sub}</span>
                </span>
                <span className="h-9 w-9 rounded-full border border-slate-200 flex items-center justify-center">
                  <FiArrowRight />
                </span>
              </button>
            );
          })}
        </section>

        {/* campus updates */}
        <section id="updates" className="mt-10 scroll-mt-20">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-3">
            <div>
              <p className="flex items-center gap-3 text-xs tracking-widest text-[#0b1f5c]">
                <span className="h-px w-8 bg-[#d4a63a]" /> CAMPUS UPDATES
              </p>
              <h3 className="font-display text-2xl sm:text-3xl mt-1">A campus that listens</h3>
            </div>
            <div className="flex rounded-xl bg-[#e6eefb] p-1 overflow-x-auto">
              {tabs.map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.key}
                    onClick={() => setTab(t.key)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm whitespace-nowrap transition ${
                      tab === t.key ? "bg-[#0b1f5c] text-white" : "text-slate-600"
                    }`}
                  >
                    <Icon /> {t.label}
                  </button>
                );
              })}
            </div>
          </div>

          {tab === "latest" && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 mt-4">
                <p className="text-slate-500">
                  Together, we're making meaningful progress.
                  {cat && (
                    <button
                      onClick={() => setCat(null)}
                      className="ml-3 inline-flex items-center gap-1 rounded-full bg-[#e6eefb] text-[#0b1f5c] px-3 py-1 text-xs"
                    >
                      {catInfo(cat).label} <FiX />
                    </button>
                  )}
                </p>
                <div className="flex rounded-full bg-[#e6eefb] p-1">
                  {[
                    ["upvoted", "Most upvoted"],
                    ["recent", "Recently reported"],
                  ].map(([key, label]) => (
                    <button
                      key={key}
                      onClick={() => setSort(key)}
                      className={`px-4 py-1.5 rounded-full text-sm transition ${
                        sort === key ? "bg-[#0b1f5c] text-white" : "text-slate-600"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4 mt-5">
                {shown.map((c) => (
                  <ComplaintCard key={c._id} complaint={c} publicView />
                ))}
                {shown.length === 0 && (
                  <p className="text-slate-500 md:col-span-2 xl:col-span-3">
                    No complaints to show yet.
                  </p>
                )}
              </div>

              <div className="flex justify-center mt-6">
                <button
                  onClick={goTrack}
                  className="flex items-center gap-2 rounded-full bg-white border border-slate-200 px-6 py-2.5 text-sm shadow-sm hover:border-[#0b1f5c] hover:text-[#0b1f5c] transition"
                >
                  View all complaints <FiArrowRight />
                </button>
              </div>
            </>
          )}

          {tab === "categories" && (
            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4 mt-5">
              {categoryOptions.map((c) => {
                const Icon = c.icon;
                const count = list.filter((x) => x.category === c.key).length;
                return (
                  <button
                    key={c.key}
                    onClick={() => {
                      setCat(c.key);
                      setTab("latest");
                    }}
                    className="flex items-center gap-4 rounded-2xl bg-white border border-slate-100 p-5 text-left shadow-[0_12px_34px_-22px_rgba(11,31,92,0.4)] hover:-translate-y-0.5 hover:shadow-lg transition"
                  >
                    <span className="h-12 w-12 rounded-full bg-[#e6eefb] text-[#0b1f5c] flex items-center justify-center text-lg">
                      <Icon />
                    </span>
                    <span className="flex-1">
                      <span className="block font-semibold">{c.label}</span>
                      <span className="block text-sm text-slate-500">
                        {count} reports this term
                      </span>
                    </span>
                    <FiChevronRight className="text-slate-400" />
                  </button>
                );
              })}
            </div>
          )}

          {tab === "how" && (
            <>
              <div className="grid md:grid-cols-3 gap-4 mt-5">
                {steps.map(([n, title, text]) => (
                  <div
                    key={n}
                    className="rounded-2xl bg-white border border-slate-100 p-6 shadow-[0_12px_34px_-22px_rgba(11,31,92,0.4)]"
                  >
                    <p className="font-display text-3xl text-[#d4a63a]">{n}</p>
                    <h4 className="font-display text-xl mt-3">{title}</h4>
                    <p className="text-sm text-slate-500 mt-2">{text}</p>
                  </div>
                ))}
              </div>
              <div className="mt-5 rounded-2xl bg-[#12286b] text-white p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h4 className="font-display text-2xl">Your voice matters.</h4>
                  <p className="text-white/70 text-sm mt-1">
                    Start a report whenever something needs attention.
                  </p>
                </div>
                <button
                  onClick={goReport}
                  className="flex items-center gap-2 rounded-xl bg-[#d4a63a] text-[#0b1f5c] font-medium px-6 py-3 hover:brightness-110 transition"
                >
                  Start a report <FiArrowRight />
                </button>
              </div>
            </>
          )}
        </section>
      </div>
          <SdgSection />
    </Layout>
  );
}