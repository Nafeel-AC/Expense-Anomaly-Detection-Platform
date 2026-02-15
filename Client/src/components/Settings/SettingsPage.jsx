import { useState } from "react";
import { Database, Bell, Palette, Save, Check } from "lucide-react";

function Toggle({ value, onChange }) {
  return (
    <button onClick={onChange} style={{ width: 44, height: 24, borderRadius: 12, border: "none", background: value ? "#6366f1" : "#e2e8f0", position: "relative", cursor: "pointer", transition: "0.3s", flexShrink: 0 }}>
      <span style={{ width: 20, height: 20, background: "#fff", borderRadius: "50%", position: "absolute", top: 2, left: value ? 22 : 2, transition: "0.3s", boxShadow: "0 1px 3px rgba(0,0,0,0.2)" }} />
    </button>
  );
}

export default function SettingsPage() {
  const [saved, setSaved] = useState(false);
  const [settings, setSettings] = useState({ threshold: 0.5, emailAlerts: true, highRisk: true, weekly: true, autoFlag: true, dark: false, compact: false });
  const toggle = k => setSettings(s => ({ ...s, [k]: !s[k] }));
  const handleSave = () => { setSaved(true); setTimeout(() => setSaved(false), 2000); };

  const card = { background: "#fff", border: "1px solid #f0f0f0", borderRadius: 16, overflow: "hidden", marginBottom: 20 };
  const header = { padding: "24px 28px", display: "flex", gap: 16, borderBottom: "1px solid #f9f9f9" };
  const iconBox = (bg, color) => ({ width: 44, height: 44, borderRadius: 12, background: bg, display: "flex", alignItems: "center", justifyContent: "center", color });
  const body = { padding: "20px 28px" };
  const row = { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 0", borderTop: "1px solid #f9f9f9" };

  return (
    <div style={{ padding: "44px 48px", overflowY: "auto", height: "100%", maxWidth: 750 }}>
      <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 6, color: "#1e293b" }}>Settings</h1>
      <p style={{ fontSize: 14, color: "#94a3b8", marginBottom: 30 }}>Configure anomaly detection and notifications</p>

      <div style={card}>
        <div style={header}>
          <div style={iconBox("#e0e7ff", "#6366f1")}><Database size={20} /></div>
          <div><div style={{ fontWeight: 700, fontSize: 15, color: "#1e293b" }}>ML Configuration</div><div style={{ fontSize: 13, color: "#94a3b8" }}>Anomaly detection settings</div></div>
        </div>
        <div style={body}>
          <div style={{ marginBottom: 16 }}>
            <label style={{ fontSize: 14, fontWeight: 500, display: "block", marginBottom: 8, color: "#1e293b" }}>Threshold</label>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <input type="range" min="0.1" max="0.9" step="0.05" value={settings.threshold} onChange={e => setSettings(s => ({ ...s, threshold: Number(e.target.value) }))} style={{ flex: 1, accentColor: "#6366f1" }} />
              <span style={{ fontWeight: 700, background: "#f1f5f9", padding: "4px 12px", borderRadius: 8, fontSize: 14 }}>{settings.threshold.toFixed(2)}</span>
            </div>
          </div>
          <div style={row}>
            <div><div style={{ fontSize: 14, fontWeight: 500, color: "#1e293b" }}>Auto-flag high risk</div><div style={{ fontSize: 12, color: "#94a3b8" }}>Auto flag score &gt; 0.75</div></div>
            <Toggle value={settings.autoFlag} onChange={() => toggle("autoFlag")} />
          </div>
        </div>
      </div>

      <div style={card}>
        <div style={header}>
          <div style={iconBox("#fef3c7", "#d97706")}><Bell size={20} /></div>
          <div><div style={{ fontWeight: 700, fontSize: 15, color: "#1e293b" }}>Notifications</div><div style={{ fontSize: 13, color: "#94a3b8" }}>Alert preferences</div></div>
        </div>
        <div style={body}>
          {[{ k: "emailAlerts", l: "Email Alerts", d: "Email for new anomalies" }, { k: "highRisk", l: "High Risk Alerts", d: "Push notifications" }, { k: "weekly", l: "Weekly Reports", d: "Weekly digest" }].map(({ k, l, d }) => (
            <div key={k} style={row}>
              <div><div style={{ fontSize: 14, fontWeight: 500, color: "#1e293b" }}>{l}</div><div style={{ fontSize: 12, color: "#94a3b8" }}>{d}</div></div>
              <Toggle value={settings[k]} onChange={() => toggle(k)} />
            </div>
          ))}
        </div>
      </div>

      <div style={card}>
        <div style={header}>
          <div style={iconBox("#f3e8ff", "#9333ea")}><Palette size={20} /></div>
          <div><div style={{ fontWeight: 700, fontSize: 15, color: "#1e293b" }}>Appearance</div><div style={{ fontSize: 13, color: "#94a3b8" }}>Display preferences</div></div>
        </div>
        <div style={body}>
          {[{ k: "dark", l: "Dark Mode", d: "Dark theme" }, { k: "compact", l: "Compact View", d: "More per page" }].map(({ k, l, d }) => (
            <div key={k} style={row}>
              <div><div style={{ fontSize: 14, fontWeight: 500, color: "#1e293b" }}>{l}</div><div style={{ fontSize: 12, color: "#94a3b8" }}>{d}</div></div>
              <Toggle value={settings[k]} onChange={() => toggle(k)} />
            </div>
          ))}
        </div>
      </div>

      <button onClick={handleSave} style={{ padding: "12px 24px", borderRadius: 12, fontWeight: 600, fontSize: 14, border: "none", display: "flex", alignItems: "center", gap: 8, background: saved ? "#10b981" : "#6366f1", color: "#fff", cursor: "pointer" }}>
        {saved ? <Check size={18} /> : <Save size={18} />}
        {saved ? "Saved!" : "Save Settings"}
      </button>
    </div>
  );
}
