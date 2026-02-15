import { useState, useEffect } from "react";
import { Building2 } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { fetchDepartments, fetchTransactions } from "../../services/api";

const DEPT_COLORS = { Marketing: "#6366f1", Engineering: "#8b5cf6", Sales: "#f43f5e", Finance: "#f59e0b", HR: "#10b981", Operations: "#3b82f6" };
const RISK_COLORS = { High: "#ef4444", Medium: "#f59e0b", Low: "#10b981" };

export default function DepartmentsPage() {
  const [departments, setDepartments] = useState([]);
  const [selectedDept, setSelectedDept] = useState(null);
  const [deptTxns, setDeptTxns] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchDepartments().then(d => { setDepartments(d); setLoading(false); }); }, []);

  async function selectDept(dept) {
    setSelectedDept(dept);
    const data = await fetchTransactions({ department: dept.name });
    setDeptTxns(data.transactions?.slice(0, 10) || []);
  }

  if (loading) return <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", padding: 80 }}>Loading...</div>;

  const chartData = departments.map(d => ({ name: d.name, total: Math.round(d.total_amount), color: DEPT_COLORS[d.name] || "#94a3b8" }));
  const maxTotal = Math.max(...departments.map(d => d.total_amount), 1);

  return (
    <div style={{ padding: "44px 48px", overflowY: "auto", height: "100%" }}>
      <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 6, color: "#1e293b" }}>Departments</h1>
      <p style={{ fontSize: 14, color: "#94a3b8", marginBottom: 30 }}>Department-level spending and risk analysis</p>

      <div style={{ background: "#fff", border: "1px solid #f0f0f0", borderRadius: 16, padding: "22px 24px", marginBottom: 30 }}>
        <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16, color: "#1e293b" }}>Comparison</h3>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={chartData}>
            <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#94a3b8" }} />
            <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} tickFormatter={v => `$${(v / 1000).toFixed(0)}k`} />
            <Tooltip formatter={v => `$${v.toLocaleString()}`} />
            <Bar dataKey="total" radius={[8, 8, 0, 0]} maxBarSize={50}>
              {chartData.map((e, i) => <Cell key={i} fill={e.color} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20, marginBottom: 30 }}>
        {departments.map(dept => (
          <div key={dept.name} onClick={() => selectDept(dept)} style={{ background: "#fff", border: selectedDept?.name === dept.name ? `2px solid ${DEPT_COLORS[dept.name] || "#6366f1"}` : "1px solid #f0f0f0", borderRadius: 16, padding: "22px 24px", cursor: "pointer", transition: "0.2s" }}>
            <div style={{ display: "flex", gap: 12, marginBottom: 16 }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: DEPT_COLORS[dept.name] || "#94a3b8", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff" }}>
                <Building2 size={20} />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 15, color: "#1e293b" }}>{dept.name}</div>
                <div style={{ fontSize: 12, color: "#94a3b8" }}>{dept.count} transactions</div>
              </div>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, marginBottom: 8 }}>
              <span style={{ color: "#94a3b8" }}>Spending</span>
              <span style={{ fontWeight: 700, color: "#1e293b" }}>${Math.round(dept.total_amount).toLocaleString()}</span>
            </div>
            <div style={{ height: 6, background: "#f1f5f9", borderRadius: 3, overflow: "hidden", marginBottom: 12 }}>
              <div style={{ height: "100%", borderRadius: 3, width: `${(dept.total_amount / maxTotal) * 100}%`, background: DEPT_COLORS[dept.name] || "#94a3b8" }} />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}>
              <span style={{ color: "#94a3b8" }}>Anomalies</span>
              <span style={{ fontWeight: 700, color: dept.anomalies > 5 ? "#ef4444" : "#1e293b" }}>{dept.anomalies}</span>
            </div>
          </div>
        ))}
      </div>

      {selectedDept && (
        <div style={{ background: "#fff", border: "1px solid #f0f0f0", borderRadius: 16, padding: "22px 24px", overflow: "hidden" }}>
          <div style={{ paddingBottom: 16, marginBottom: 16, borderBottom: "1px solid #f5f5f5", display: "flex", justifyContent: "space-between" }}>
            <h3 style={{ fontSize: 15, fontWeight: 600, color: "#1e293b" }}>{selectedDept.name} - Recent</h3>
            <span style={{ fontSize: 14, color: "#94a3b8" }}>{deptTxns.length} shown</span>
          </div>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid #f5f5f5" }}>
                {["Employee", "Type", "Vendor", "Amount", "Risk", "Date"].map(h => (
                  <th key={h} style={{ padding: "12px 20px", fontSize: 11, fontWeight: 600, color: "#94a3b8", textAlign: h === "Amount" ? "right" : "left", textTransform: "uppercase" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {deptTxns.map(t => (
                <tr key={t.id} style={{ borderBottom: "1px solid #fafafa" }}>
                  <td style={{ padding: "14px 20px", fontSize: 14, fontWeight: 500, color: "#1e293b" }}>{t.employee_name}</td>
                  <td style={{ padding: "14px 20px", fontSize: 14, color: "#94a3b8" }}>{t.expense_type}</td>
                  <td style={{ padding: "14px 20px", fontSize: 14, color: "#94a3b8" }}>{t.vendor}</td>
                  <td style={{ padding: "14px 20px", fontSize: 14, fontWeight: 700, textAlign: "right", color: "#1e293b" }}>${t.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                  <td style={{ padding: "14px 20px" }}>
                    <span style={{ padding: "3px 8px", borderRadius: 6, fontSize: 11, fontWeight: 700, color: RISK_COLORS[t.risk_level], background: `${RISK_COLORS[t.risk_level]}15` }}>{t.risk_level}</span>
                  </td>
                  <td style={{ padding: "14px 20px", fontSize: 14, color: "#94a3b8" }}>{t.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
