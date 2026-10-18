import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bar, Doughnut, Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  BarElement,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
} from "chart.js";
import { FiClipboard, FiClock, FiStar, FiTrendingUp } from "react-icons/fi";
import API from "../api/axios";
import Layout from "../components/Layout";
import { catInfo, statusList } from "../lib/ui";

ChartJS.register(
  ArcElement,
  BarElement,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend
);
ChartJS.defaults.color = "#64748b";
ChartJS.defaults.font.family = "Inter, sans-serif";

const statusColors = ["#0b1f5c", "#d4a63a", "#2f9e6e", "#e08a1e", "#64748b"];

export default function Analytics() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (user?.role !== "admin") {
      navigate("/dashboard");
      return;
    }
    API.get("/analytics")
      .then((res) => setData(res.data))
      .catch((err) => setError(err.response?.data?.message || "Could not load analytics"));
  }, []);

  if (error)
    return (
      <Layout>
        <p className="p-10 text-red-600">{error}</p>
      </Layout>
    );
  if (!data)
    return (
      <Layout>
        <p className="p-10 text-slate-500">Loading...</p>
      </Layout>
    );

  const statusCounts = statusList.map((s) => data.byStatus.find((x) => x._id === s)?.count || 0);
  const rate = data.total ? Math.round((data.resolved / data.total) * 100) : 0;

  const stats = [
    { icon: FiClipboard, value: data.total, label: "Reports this term", sub: "Current sample" },
    { icon: FiClock, value: `${(data.avgResolutionHours / 24).toFixed(1)} days`, label: "Avg. resolution", sub: "For resolved reports" },
    { icon: FiStar, value: data.avgRating ? data.avgRating.toFixed(1) : "-", label: "Average rating", sub: "Student feedback" },
    { icon: FiTrendingUp, value: `${rate}%`, label: "Resolution rate", sub: "Marked resolved" },
  ];

  const barOptions = {
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { display: false } },
      y: { grid: { color: "rgba(0,0,0,0.06)" }, beginAtZero: true, ticks: { precision: 0 } },
    },
  };

  const card = "rounded-2xl bg-white p-6 shadow-[0_12px_34px_-22px_rgba(11,31,92,0.4)]";

  return (
    <Layout>
      <div className="max-w-6xl mx-auto px-4 pt-8">
        <p className="flex items-center gap-3 text-xs tracking-widest text-[#0b1f5c]">
          <span className="h-px w-8 bg-[#d4a63a]" /> CAMPUS INSIGHTS
        </p>
        <h1 className="font-display text-3xl sm:text-4xl mt-2">Infrastructure analytics</h1>
        <p className="text-slate-500 mt-1">
          A clear view of the concerns raised and how our campus is responding.
        </p>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
          {stats.map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.label} className={card + " border-t-[3px] border-[#d4a63a]"}>
                <span className="h-10 w-10 rounded-full bg-[#e6eefb] text-[#0b1f5c] flex items-center justify-center">
                  <Icon />
                </span>
                <p className="font-display text-3xl text-[#0b1f5c] mt-3">{s.value}</p>
                <p className="text-sm font-medium mt-1">{s.label}</p>
                <p className="text-xs text-slate-500">{s.sub}</p>
              </div>
            );
          })}
        </div>

        <div className="grid lg:grid-cols-2 gap-5 mt-5">
          <div className={card}>
            <h3 className="font-display text-xl">Reports by category</h3>
            <p className="text-xs text-slate-500 mb-4">Where concerns are being raised</p>
            <Bar
              options={barOptions}
              data={{
                labels: data.byCategory.map((c) => catInfo(c._id).label),
                datasets: [
                  {
                    data: data.byCategory.map((c) => c.count),
                    backgroundColor: "#12286b",
                    borderRadius: 6,
                  },
                ],
              }}
            />
          </div>

          <div className={card}>
            <h3 className="font-display text-xl">Status distribution</h3>
            <p className="text-xs text-slate-500 mb-4">Progress across the complaint lifecycle</p>
            <div className="relative max-w-[280px] mx-auto">
              <Doughnut
                options={{
                  cutout: "68%",
                  plugins: {
                    legend: { display: false },
                  },
                }}
                data={{
                  labels: statusList,
                  datasets: [
                    { data: statusCounts, backgroundColor: statusColors, borderWidth: 3, borderColor: "#fff" },
                  ],
                }}
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="font-display text-3xl text-[#0b1f5c]">{data.total}</span>
                <span className="text-xs text-slate-500">reports</span>
              </div>
            </div>
            <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 mt-4 text-xs text-slate-600">
              {statusList.map((s, i) => (
                <span key={s} className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full" style={{ background: statusColors[i] }} />
                  {s}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className={card + " mt-5"}>
          <h3 className="font-display text-xl">Monthly reporting trend</h3>
          <p className="text-xs text-slate-500 mb-4">Submitted concerns over the last six months</p>
          <Line
            options={{
              plugins: { legend: { display: false } },
              scales: {
                x: { grid: { display: false } },
                y: { grid: { color: "rgba(0,0,0,0.06)" }, beginAtZero: true, ticks: { precision: 0 } },
              },
            }}
            data={{
              labels: data.byMonth.map((m) => m.label),
              datasets: [
                {
                  data: data.byMonth.map((m) => m.count),
                  borderColor: "#d4a63a",
                  backgroundColor: "rgba(212,166,58,0.12)",
                  fill: true,
                  tension: 0.4,
                  pointBackgroundColor: "#0b1f5c",
                  pointRadius: 4,
                },
              ],
            }}
          />
        </div>

        <div className={card + " mt-5"}>
          <h3 className="font-display text-xl">Most affected locations</h3>
          <p className="text-xs text-slate-500 mb-4">Where complaints are reported most often</p>
          <Bar
            options={barOptions}
            data={{
              labels: data.topLocations.map((l) => l._id),
              datasets: [
                {
                  data: data.topLocations.map((l) => l.count),
                  backgroundColor: "#d4a63a",
                  borderRadius: 6,
                },
              ],
            }}
          />
        </div>
      </div>
    </Layout>
  );
}