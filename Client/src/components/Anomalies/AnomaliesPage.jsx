import { useState, useEffect } from "react";
import { ShieldAlert, AlertTriangle, TrendingUp, Eye, X, FileText, Shield } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, ScatterChart, Scatter, ZAxis, Cell } from "recharts";
import { fetchAnomalies, fetchReport } from "../../services/api";

const RISK_COLORS = { High: "#ef4444", Medium: "#f59e0b", Low: "#10b981" };

export default function AnomaliesPage() {
  const [anomalies, setAnomalies] = useState([]);
  const [stats, setStats] = useState({ total: 0, high_risk: 0, medium_risk: 0 });
  const [loading, setLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState(null);
  const [minScore, setMinScore] = useState(0.5);

  useEffect(() => { loadData(); }, [minScore]);
  async function loadData() {
    setLoading(true);
    const data = await fetchAnomalies(minScore);
    setAnomalies(data.anomalies || []);
    setStats({ total: data.total, high_risk: data.high_risk, medium_risk: data.medium_risk });
    setLoading(false);
  }
  async function viewReport(txn) {
    const report = await fetchReport(txn.id);
    setSelectedReport(report);
  }

  const scoreRanges = [{ range: "0.5-0.6", count: 0 }, { range: "0.6-0.7", count: 0 }, { range: "0.7-0.8", count: 0 }, { range: "0.8-0.9", count: 0 }, { range: "0.9-1.0", count: 0 }];
  anomalies.forEach(a => { const idx = Math.min(Math.floor((a.anomaly_score - 0.5) * 10), 4); if (idx >= 0) scoreRanges[idx].count++; });
  const scatterData = anomalies.map(a => ({ amount: a.amount, score: a.anomaly_score, risk: a.risk_level }));

  if (loading) return <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", padding: 80, fontSize: 13, color: "#1e293b" }}>Loading...</div>;

  return (
    <div style={{ padding: "44px 48px", overflowY: "auto", height: "100%" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 30 }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 6, color: "#1e293b" }}>Anomaly Detection</h1>
          <p style={{ fontSize: 13, color: "#94a3b8" }}>AI-powered fraud and anomaly monitoring</p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 13, color: "#64748b" }}>Min Score:</span>
          <select value={minScore} onChange={e => setMinScore(Number(e.target.value))} style={{ padding: "8px 12px", border: "1px solid #e2e8f0", borderRadius: 8, outline: "none", fontSize: 13, color: "#1e293b" }}>
            <option value={0.3}>0.30+</option>
            <option value={0.5}>0.50+</option>
            <option value={0.6}>0.60+</option>
            <option value={0.75}>0.75+</option>
          </select>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20, marginBottom: 30 }}>
        {[
          { icon: ShieldAlert, label: "High Risk", value: stats.high_risk, color: "#ef4444", bg: "#fef2f2" },
          { icon: AlertTriangle, label: "Medium Risk", value: stats.medium_risk, color: "#f59e0b", bg: "#fffbeb" },
          { icon: TrendingUp, label: "Total Flagged", value: stats.total, color: "#6366f1", bg: "#e0e7ff" },
        ].map(({ icon: Icon, label, value, color, bg }) => (
          <div key={label} style={{ background: "#fff", border: "1px solid #f0f0f0", borderRadius: 16, padding: "22px 24px" }}>
            <div style={{ display: "flex", gap: 12, marginBottom: 12 }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: bg, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Icon size={20} color={color} />
              </div>
              <div>
                <div style={{ fontSize: 24, fontWeight: 700, color: "#1e293b" }}>{value}</div>
                <div style={{ fontSize: 13, color: "#64748b" }}>{label}</div>
              </div>
            </div>
            <div style={{ height: 5, background: "#f1f5f9", borderRadius: 3, overflow: "hidden" }}>
              <div style={{ height: "100%", borderRadius: 3, background: color, width: `${stats.total ? (value / stats.total) * 100 : 0}%` }} />
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 30 }}>
        <div style={{ background: "#fff", border: "1px solid #f0f0f0", borderRadius: 16, padding: "22px 24px" }}>
          <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16, color: "#1e293b" }}>Score Distribution</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={scoreRanges}>
              <XAxis dataKey="range" tick={{ fontSize: 10, fill: "#94a3b8" }} />
              <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} />
              <Tooltip />
              <Bar dataKey="count" fill="#ef4444" radius={[6, 6, 0, 0]} maxBarSize={36} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div style={{ background: "#fff", border: "1px solid #f0f0f0", borderRadius: 16, padding: "22px 24px" }}>
          <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16, color: "#1e293b" }}>Amount vs Score</h3>
          <ResponsiveContainer width="100%" height={220}>
            <ScatterChart>
              <XAxis dataKey="amount" tick={{ fontSize: 10, fill: "#94a3b8" }} tickFormatter={v => `$${(v / 1000).toFixed(0)}k`} />
              <YAxis dataKey="score" tick={{ fontSize: 10, fill: "#94a3b8" }} domain={[0.4, 1]} />
              <ZAxis range={[30, 120]} />
              <Tooltip />
              <Scatter data={scatterData}>
                {scatterData.map((e, i) => <Cell key={i} fill={RISK_COLORS[e.risk]} fillOpacity={0.7} />)}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Modal */}
      {selectedReport && (
        <div onClick={() => setSelectedReport(null)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 200 }}>
          <div onClick={e => e.stopPropagation()} style={{ background: "#fff", borderRadius: 16, width: 480, maxHeight: "80vh", overflow: "auto", padding: 30, border: "1px solid #f0f0f0" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 20 }}>
              <h3 style={{ fontSize: 15, fontWeight: 600, color: "#1e293b" }}>Investigation Report</h3>
              <button onClick={() => setSelectedReport(null)} style={{ background: "none", border: "none", cursor: "pointer" }}><X size={18} /></button>
            </div>
            <p style={{ fontSize: 13, marginBottom: 16, color: "#1e293b" }}>{selectedReport.summary}</p>
            <p style={{ fontSize: 13, fontWeight: 600, marginBottom: 16, color: "#1e293b" }}>{selectedReport.risk_assessment}</p>
            {selectedReport.flags?.map((f, i) => (
              <div key={i} style={{ display: "flex", gap: 8, background: "#fef2f2", padding: "8px 12px", borderRadius: 8, marginBottom: 8, fontSize: 13, color: "#b91c1c" }}>
                <AlertTriangle size={14} style={{ flexShrink: 0, marginTop: 2 }} /> {f}
              </div>
            ))}
            <p style={{ fontSize: 13, color: "#64748b", marginTop: 16 }}>{selectedReport.recommendation}</p>
          </div>
        </div>
      )}

      {/* Table */}
      <div style={{ background: "#fff", border: "1px solid #f0f0f0", borderRadius: 16, overflow: "hidden", padding: "22px 24px" }}>
        <div style={{ marginBottom: 16 }}>
          <h3 style={{ fontSize: 15, fontWeight: 600, color: "#1e293b" }}>Flagged Transactions</h3>
        </div>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ borderBottom: "1px solid #f5f5f5" }}>
              {["Employee", "Department", "Vendor", "Amount", "Score", "Risk", ""].map(h => (
                <th key={h} style={{ padding: "12px 20px", fontSize: 13, fontWeight: 600, color: "#64748b", textTransform: "uppercase", textAlign: h === "Amount" ? "right" : "left" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {anomalies.slice(0, 15).map(a => (
              <tr key={a.id} style={{ borderBottom: "1px solid #fafafa" }}>
                <td style={{ padding: "14px 20px", fontSize: 13, color: "#1e293b" }}>
                  <div style={{ fontWeight: 500 }}>{a.employee_name}</div>
                  <div style={{ fontSize: 13, color: "#94a3b8" }}>{a.employee_id}</div>
                </td>
                <td style={{ padding: "14px 20px", fontSize: 13, color: "#64748b" }}>{a.department}</td>
                <td style={{ padding: "14px 20px", fontSize: 13, color: "#64748b" }}>{a.vendor}</td>
                <td style={{ padding: "14px 20px", fontSize: 13, fontWeight: 700, textAlign: "right", color: "#1e293b" }}>${a.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                <td style={{ padding: "14px 20px" }}>
                  <span style={{ display: "inline-block", padding: "3px 10px", borderRadius: 12, fontSize: 13, fontWeight: 700, color: RISK_COLORS[a.risk_level], background: `${RISK_COLORS[a.risk_level]}15` }}>
                    {a.anomaly_score.toFixed(2)}
                  </span>
                </td>
                <td style={{ padding: "14px 20px" }}>
                  <span style={{ display: "inline-block", padding: "3px 10px", borderRadius: 6, fontSize: 13, fontWeight: 700, textTransform: "uppercase", color: RISK_COLORS[a.risk_level], background: `${RISK_COLORS[a.risk_level]}15`, border: `1px solid ${RISK_COLORS[a.risk_level]}30` }}>
                    {a.risk_level}
                  </span>
                </td>
                <td style={{ padding: "14px 20px" }}>
                  <button onClick={() => viewReport(a)} style={{ padding: "6px 12px", border: "none", background: "none", color: "#6366f1", fontSize: 13, fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", gap: 4 }}>
                    <Eye size={13} /> Report
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
