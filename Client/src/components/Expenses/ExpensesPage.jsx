import { useState, useEffect, useRef } from "react";
import { BarChart, Bar, ResponsiveContainer, Cell } from "recharts";
import { Plus, MoreHorizontal } from "lucide-react";
import { fetchTransactions, fetchCategoryBreakdown } from "../../services/api";

/* ---- icon/color map matching the reference image ---- */
const TYPE_MAP = {
  Travel:           { emoji: "✈️", bg: "#3b82f6" },
  "Office Supplies": { emoji: "🛒", bg: "#6366f1" },
  Software:         { emoji: "💻", bg: "#8b5cf6" },
  Consulting:       { emoji: "👥", bg: "#14b8a6" },
  Meals:            { emoji: "🍔", bg: "#ef4444" },
  Equipment:        { emoji: "⚙️", bg: "#06b6d4" },
  Training:         { emoji: "📚", bg: "#a855f7" },
  Advertising:      { emoji: "📢", bg: "#f43f5e" },
};

const BAR_COLORS = ["#10b981", "#3b82f6", "#6366f1", "#14b8a6", "#06b6d4"];

/* ---- seed-based stable random so chart doesn't flicker ---- */
function stableRandom(seed) {
  let s = seed;
  return () => { s = (s * 16807 + 0) % 2147483647; return s / 2147483647; };
}

export default function ExpensesPage() {
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories]     = useState([]);
  const [loading, setLoading]           = useState(true);
  const rand = useRef(stableRandom(42)).current;

  useEffect(() => {
    (async () => {
      const [txns, cats] = await Promise.all([fetchTransactions(), fetchCategoryBreakdown()]);
      setTransactions(txns.transactions?.slice(0, 8) || []);
      setCategories(cats?.slice(0, 5) || []);
      setLoading(false);
    })();
  }, []);

  /* stable chart data */
  const chartData = useRef(
    Array.from({ length: 25 }, (_, i) => {
      const r = stableRandom(i + 99);
      return { day: i + 1, value: Math.floor(r() * 380) + 80, active: i === 22 };
    })
  ).current;

  if (loading)
    return <div style={{ display:"flex", alignItems:"center", justifyContent:"center", height:"100%" }}>Loading...</div>;

  const maxCat = categories[0]?.total || 1;
  const today  = transactions.slice(0, 3);
  const older  = transactions.slice(3, 5);

  /* ---- shared styles ---- */
  const txnRow = { display:"flex", alignItems:"center", marginBottom: 26 };
  const icon48 = (bg) => ({
    width: 46, height: 46, borderRadius: "50%", background: bg,
    display:"flex", alignItems:"center", justifyContent:"center",
    fontSize: 19, marginRight: 16, flexShrink: 0,
  });

  return (
    <div style={{ display:"flex", height:"100%" }}>

      {/* ===== LEFT COLUMN ===== */}
      <div style={{ flex:1, padding:"44px 52px", overflowY:"auto", borderRight:"1px solid #f2f2f2" }}>

        {/* header */}
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:6 }}>
          <h1 style={{ fontSize:30, fontWeight:700, color:"#1e293b" }}>Expenses</h1>
          <div style={{ display:"flex", alignItems:"center", gap:8 }}>
            <div style={{ display:"flex" }}>
              {[11,12,13].map((n,i) => (
                <img key={n} src={`https://i.pravatar.cc/100?img=${n}`} alt=""
                  style={{ width:32, height:32, borderRadius:"50%", border:"2px solid #fff",
                           marginLeft: i?-10:0, objectFit:"cover" }} />
              ))}
            </div>
            <button style={{
              width:32, height:32, borderRadius:"50%",
              border:"1.5px dashed #ccc", background:"#fff",
              display:"flex", alignItems:"center", justifyContent:"center",
              cursor:"pointer", color:"#bbb",
            }}><Plus size={14} /></button>
          </div>
        </div>

        <p style={{ fontSize:13, color:"#94a3b8", marginBottom:36 }}>01 – 25 March, 2020</p>

        {/* bar chart */}
        <div style={{ height:130, marginBottom:44 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} barGap={3} barCategoryGap={2}>
              <Bar dataKey="value" radius={[3,3,3,3]}>
                {chartData.map((e, i) => (
                  <Cell key={i} fill={e.active ? "#2563eb" : "#c7d7f5"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Today */}
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:22 }}>
          <span style={{ fontSize:15, fontWeight:600, color:"#334155" }}>Today</span>
          <MoreHorizontal size={16} color="#cbd5e1" style={{ cursor:"pointer" }} />
        </div>
        {today.map(t => {
          const m = TYPE_MAP[t.expense_type] || { emoji:"💳", bg:"#94a3b8" };
          return (
            <div key={t.id} style={txnRow}>
              <div style={icon48(m.bg)}>{m.emoji}</div>
              <div style={{ flex:1 }}>
                <div style={{ fontSize:14, fontWeight:600, color:"#1e293b", marginBottom:2 }}>{t.expense_type}</div>
                <div style={{ fontSize:11, color:"#94a3b8" }}>5:12 pm &bull; {t.vendor}</div>
              </div>
              <div style={{ fontSize:14, fontWeight:700, color:"#1e293b" }}>
                -{t.amount.toLocaleString(undefined,{minimumFractionDigits:3})}
              </div>
            </div>
          );
        })}

        {/* Older */}
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:22, marginTop:36 }}>
          <span style={{ fontSize:15, fontWeight:600, color:"#334155" }}>Monday, 23 March 2020</span>
          <MoreHorizontal size={16} color="#cbd5e1" style={{ cursor:"pointer" }} />
        </div>
        {older.map(t => {
          const m = TYPE_MAP[t.expense_type] || { emoji:"💳", bg:"#94a3b8" };
          return (
            <div key={t.id} style={txnRow}>
              <div style={icon48(m.bg)}>{m.emoji}</div>
              <div style={{ flex:1 }}>
                <div style={{ fontSize:14, fontWeight:600, color:"#1e293b", marginBottom:2 }}>{t.expense_type}</div>
                <div style={{ fontSize:11, color:"#94a3b8" }}>5:12 pm &bull; {t.vendor}</div>
              </div>
              <div style={{ fontSize:14, fontWeight:700, color:"#1e293b" }}>
                -{t.amount.toLocaleString(undefined,{minimumFractionDigits:3})}
              </div>
            </div>
          );
        })}
      </div>

      {/* ===== RIGHT COLUMN ===== */}
      <div style={{ width:260, padding:"38px 26px", overflowY:"auto", display:"flex", flexDirection:"column" }}>

        <h3 style={{ fontSize:15, fontWeight:700, color:"#1e293b", marginBottom:22 }}>Where your money go?</h3>

        <div style={{ display:"flex", flexDirection:"column", gap:20, marginBottom:32 }}>
          {categories.map((cat, i) => (
            <div key={cat.name}>
              <div style={{ display:"flex", justifyContent:"space-between", fontSize:12, fontWeight:600, marginBottom:7 }}>
                <span style={{ color:"#334155" }}>{cat.name}</span>
                <span style={{ fontWeight:800, color:"#1e293b" }}>
                  {cat.total.toLocaleString(undefined,{minimumFractionDigits:3})}
                </span>
              </div>
              <div style={{ height:4, background:"#f1f5f9", borderRadius:2, overflow:"hidden" }}>
                <div style={{
                  height:"100%", borderRadius:2,
                  width:`${(cat.total/maxCat)*100}%`,
                  background: BAR_COLORS[i % BAR_COLORS.length],
                }} />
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
