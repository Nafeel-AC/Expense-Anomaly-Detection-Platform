import { useState, useEffect } from "react";
import { DollarSign, Activity, AlertTriangle, ShieldCheck, ArrowUpRight } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { fetchSummary, fetchDailyExpenses, fetchCategoryBreakdown } from "../../services/api";
const CAT_CLR = ["#6366f1","#8b5cf6","#ec4899","#f43f5e","#f59e0b","#10b981","#3b82f6","#06b6d4"];

function Stat({ icon:Icon, label, value, pct, iconBg, iconClr }) {
  return (
    <div style={{ background:"#fff", border:"1px solid #f0f0f0", borderRadius:16, padding:"22px 24px" }}>
      <div style={{ width:42, height:42, borderRadius:12, background:iconBg, display:"flex", alignItems:"center", justifyContent:"center", marginBottom:12 }}>
        <Icon size={20} color={iconClr} />
      </div>
      <div style={{ display:"flex", alignItems:"center", gap:6, marginBottom:6 }}>
        <ArrowUpRight size={13} color="#10b981" />
        <span style={{ fontSize:11, fontWeight:600, color:"#10b981" }}>{pct}</span>
      </div>
      <div style={{ fontSize:26, fontWeight:700, color:"#1e293b", marginBottom:3 }}>{value}</div>
      <div style={{ fontSize:13, color:"#94a3b8" }}>{label}</div>
    </div>
  );
}

export default function DashboardPage() {
  const [sum, setSum] = useState(null);
  const [daily, setDaily] = useState([]);
  const [cats, setCats] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [s,d,c] = await Promise.all([fetchSummary(),fetchDailyExpenses(),fetchCategoryBreakdown()]);
      setSum(s);
      setDaily(d.map(x=>({...x, date:new Date(x.date).toLocaleDateString("en-US",{month:"short",day:"numeric"}), total:Math.round(x.total)})));
      setCats(c);
      setLoading(false);
    })();
  }, []);

  if (loading) return <div style={{display:"flex",alignItems:"center",justifyContent:"center",height:"100%"}}>Loading...</div>;

  const maxCat = cats[0]?.total || 1;

  return (
    <div style={{ display:"flex", height:"100%" }}>
      {/* Left */}
      <div style={{ flex:1, padding:"44px 48px", overflowY:"auto", borderRight:"1px solid #f2f2f2" }}>
        <div style={{ marginBottom:28 }}>
          <h1 style={{ fontSize:28, fontWeight:700, color:"#1e293b", marginBottom:4 }}>Dashboard</h1>
          <p style={{ fontSize:13, color:"#94a3b8" }}>Expense anomaly detection overview</p>
        </div>

        {/* Stats */}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:16, marginBottom:28 }}>
          <Stat icon={DollarSign} label="Total Expenses" value={`$${sum?.total_amount?.toLocaleString()||0}`} pct="12.5%" iconBg="#eef2ff" iconClr="#4f46e5" />
          <Stat icon={Activity} label="Total Transactions" value={sum?.total_transactions||0} pct="8.2%" iconBg="#eff6ff" iconClr="#2563eb" />
          <Stat icon={AlertTriangle} label="High Risk Alerts" value={sum?.high_risk_count||0} pct={`${sum?.anomaly_rate||0}%`} iconBg="#fef2f2" iconClr="#dc2626" />
          <Stat icon={ShieldCheck} label="Clean Transactions" value={sum?.low_risk_count||0} pct="94%" iconBg="#ecfdf5" iconClr="#059669" />
        </div>

        {/* Chart */}
        <div style={{ background:"#fff", border:"1px solid #f0f0f0", borderRadius:16, padding:"22px 24px", marginBottom:28 }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:18 }}>
            <div>
              <h3 style={{ fontSize:15, fontWeight:600 }}>Daily Expenses</h3>
              <p style={{ fontSize:12, color:"#94a3b8" }}>Feb 1 - Mar 17, 2025</p>
            </div>
            <div style={{ display:"flex", gap:14, fontSize:11, color:"#94a3b8" }}>
              <span style={{ display:"flex", alignItems:"center", gap:5 }}>
                <span style={{ width:7, height:7, borderRadius:"50%", background:"#6366f1" }} /> Expenses
              </span>
              <span style={{ display:"flex", alignItems:"center", gap:5 }}>
                <span style={{ width:7, height:7, borderRadius:"50%", background:"#ef4444" }} /> Anomalies
              </span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={daily} barGap={2}>
              <XAxis dataKey="date" tick={{fontSize:9,fill:"#94a3b8"}} tickLine={false} axisLine={false} />
              <YAxis tick={{fontSize:9,fill:"#94a3b8"}} tickLine={false} axisLine={false} tickFormatter={v=>`$${(v/1000).toFixed(0)}k`} />
              <Tooltip contentStyle={{borderRadius:10,border:"1px solid #eee",fontSize:12}} formatter={v=>`$${v.toLocaleString()}`} />
              <Bar dataKey="total" name="Total" fill="#6366f1" radius={[3,3,0,0]} maxBarSize={12} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Top Vendors */}
        <div style={{ background:"#fff", border:"1px solid #f0f0f0", borderRadius:16, padding:"22px 24px" }}>
          <h3 style={{ fontSize:15, fontWeight:600, marginBottom:4 }}>Top Vendors</h3>
          <p style={{ fontSize:12, color:"#94a3b8", marginBottom:18 }}>Highest spending vendors</p>
          {sum?.top_vendors?.slice(0,6).map((v,i) => (
            <div key={v.vendor} style={{ display:"flex", alignItems:"center", gap:12, padding:"9px 0", borderBottom: i<5?"1px solid #fafafa":"none" }}>
              <span style={{ fontSize:11, color:"#bbb", width:18 }}>#{i+1}</span>
              <div style={{ width:34, height:34, borderRadius:10, background:CAT_CLR[i%CAT_CLR.length], display:"flex", alignItems:"center", justifyContent:"center", color:"#fff", fontSize:10, fontWeight:700 }}>
                {v.vendor.slice(0,2).toUpperCase()}
              </div>
              <div style={{ flex:1, fontSize:13, fontWeight:500, color:"#1e293b" }}>{v.vendor}</div>
              <div style={{ fontSize:13, fontWeight:700, color:"#1e293b" }}>${v.total.toLocaleString()}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Right */}
      <div style={{ width:260, padding:"38px 26px", overflowY:"auto", display:"flex", flexDirection:"column" }}>
        {/* Categories */}
        <h3 style={{ fontSize:15, fontWeight:700, marginBottom:22 }}>Where your money go?</h3>
        <div style={{ display:"flex", flexDirection:"column", gap:20, marginBottom:28 }}>
          {cats.slice(0,5).map((c,i) => (
            <div key={c.name}>
              <div style={{ display:"flex", justifyContent:"space-between", fontSize:12, fontWeight:600, marginBottom:7 }}>
                <span style={{ color:"#334155" }}>{c.name}</span>
                <span style={{ fontWeight:800, color:"#1e293b" }}>{Math.round(c.total).toLocaleString()}</span>
              </div>
              <div style={{ height:4, background:"#f1f5f9", borderRadius:2, overflow:"hidden" }}>
                <div style={{ height:"100%", borderRadius:2, width:`${(c.total/maxCat)*100}%`, background:CAT_CLR[i%CAT_CLR.length] }} />
              </div>
            </div>
          ))}
        </div>

        {/* Save more money card */}
        <div style={{
          background:"#edf2fa", borderRadius:16,
          marginTop:"auto", overflow:"hidden",
        }}>
          <div style={{
            display:"flex", justifyContent:"center", alignItems:"flex-end",
            gap:12, padding:"22px 20px 0", height:105,
          }}>
            <img src="/Illustration2.png" alt="" style={{ height:80, objectFit:"contain" }} />
            <img src="/Illustration.png" alt="" style={{ height:70, objectFit:"contain" }} />
          </div>
          <div style={{ padding:"14px 20px 20px" }}>
            <h4 style={{ fontSize:14, fontWeight:800, color:"#1e293b", marginBottom:6 }}>Save more money</h4>
            <p style={{ fontSize:11, color:"#7a8ba5", lineHeight:1.6, marginBottom:16 }}>
              eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim.
            </p>
            <button style={{
              width:"100%", padding:"11px 0",
              background:"#17171b", color:"#fff", border:"none",
              borderRadius:10, fontSize:10, fontWeight:700,
              letterSpacing:1, cursor:"pointer", textTransform:"uppercase",
            }}>VIEW TIPS</button>
          </div>
        </div>
      </div>
    </div>
  );
}
