import { useState, useEffect } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell,
  AreaChart, Area, LineChart, Line, Legend,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
} from "recharts";
import { fetchSummary, fetchDailyExpenses, fetchDepartments, fetchCategoryBreakdown } from "../../services/api";

const COLORS = ["#6366f1", "#8b5cf6", "#ec4899", "#f43f5e", "#f59e0b", "#10b981", "#3b82f6", "#06b6d4"];

export default function AnalyticsPage() {
  const [summary, setSummary] = useState(null);
  const [daily, setDaily] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [sum, d, dept, cats] = await Promise.all([fetchSummary(), fetchDailyExpenses(), fetchDepartments(), fetchCategoryBreakdown()]);
      setSummary(sum);
      setDaily(d.map(x => ({ ...x, date: new Date(x.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }), total: Math.round(x.total) })));
      setDepartments(dept);
      setCategories(cats);
      setLoading(false);
    }
    load();
  }, []);

  if (loading) return <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", padding: 80 }}>Loading...</div>;

  const deptData = departments.map(d => ({ name: d.name, total: Math.round(d.total_amount) }));
  const catPie = categories.slice(0, 8).map(c => ({ name: c.name, value: Math.round(c.total) }));
  const radarData = departments.map(d => ({ subject: d.name, spending: Math.round(d.total_amount / 1000), anomalies: d.anomalies * 10 }));

  const card = { background: "#fff", border: "1px solid #f0f0f0", borderRadius: 16, padding: "22px 24px" };

  return (
    <div style={{ padding: "44px 48px", overflowY: "auto", height: "100%" }}>
      <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 6, color: "#1e293b" }}>Analytics</h1>
      <p style={{ fontSize: 14, color: "#94a3b8", marginBottom: 30 }}>Deep dive into expense patterns and trends</p>

      {/* Spending Trend */}
      <div style={{ ...card, marginBottom: 24 }}>
        <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16, color: "#1e293b" }}>Spending Trend</h3>
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={daily}>
            <defs><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#6366f1" stopOpacity={0.2} /><stop offset="100%" stopColor="#6366f1" stopOpacity={0} /></linearGradient></defs>
            <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#94a3b8" }} tickLine={false} />
            <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} tickLine={false} tickFormatter={v => `$${(v / 1000).toFixed(0)}k`} />
            <Tooltip />
            <Area type="monotone" dataKey="total" stroke="#6366f1" strokeWidth={2} fill="url(#g1)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 24 }}>
        <div style={card}>
          <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16, color: "#1e293b" }}>Department Spending</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={deptData} layout="vertical">
              <XAxis type="number" tick={{ fontSize: 10, fill: "#94a3b8" }} tickFormatter={v => `$${(v / 1000).toFixed(0)}k`} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: "#64748b" }} width={85} />
              <Tooltip />
              <Bar dataKey="total" fill="#6366f1" radius={[0, 6, 6, 0]} maxBarSize={20} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div style={card}>
          <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16, color: "#1e293b" }}>Expense Categories</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={catPie} cx="50%" cy="50%" outerRadius={90} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                {catPie.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        <div style={card}>
          <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16, color: "#1e293b" }}>Risk Radar</h3>
          <ResponsiveContainer width="100%" height={260}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#e2e8f0" />
              <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fill: "#64748b" }} />
              <Radar name="Spending ($K)" dataKey="spending" stroke="#6366f1" fill="#6366f1" fillOpacity={0.15} />
              <Radar name="Anomalies" dataKey="anomalies" stroke="#ef4444" fill="#ef4444" fillOpacity={0.1} />
              <Legend />
            </RadarChart>
          </ResponsiveContainer>
        </div>
        <div style={card}>
          <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16, color: "#1e293b" }}>Monthly Overview</h3>
          {summary?.monthly_trend && (
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={summary.monthly_trend.map(m => ({ ...m, total: Math.round(m.total) }))}>
                <XAxis dataKey="month" tick={{ fontSize: 10, fill: "#94a3b8" }} />
                <YAxis yAxisId="left" tick={{ fontSize: 10, fill: "#94a3b8" }} tickFormatter={v => `$${(v / 1000).toFixed(0)}k`} />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 10, fill: "#94a3b8" }} />
                <Tooltip />
                <Legend />
                <Line yAxisId="left" type="monotone" dataKey="total" name="Spending" stroke="#6366f1" strokeWidth={2} dot={{ r: 3 }} />
                <Line yAxisId="right" type="monotone" dataKey="anomalies" name="Anomalies" stroke="#ef4444" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
