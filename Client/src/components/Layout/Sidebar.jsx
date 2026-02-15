import { NavLink } from "react-router-dom";

const PROFILE_IMG = "https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80";

const navItems = [
  { to: "/", label: "Dashboard" },
  { to: "/expenses", label: "Expenses" },
  { to: "/wallets", label: "Wallets" },
  { to: "/summary", label: "Summary" },
  { to: "/accounts", label: "Accounts" },
  { to: "/settings", label: "Settings" },
];

export default function Sidebar() {
  return (
    <div style={{
      width: 320,
      flexShrink: 0,
      display: "flex",
      flexDirection: "column",
      padding: "52px 50px",
      color: "white",
    }}>
      {/* Avatar */}
      <div style={{ position: "relative", width: 80, height: 80, marginBottom: 22 }}>
        <img
          src={PROFILE_IMG}
          alt="Samantha"
          style={{ width: "100%", height: "100%", borderRadius: 24, objectFit: "cover" }}
        />
        <div style={{
          position: "absolute", top: -4, right: -4,
          background: "#ef4444", color: "white",
          width: 26, height: 26, borderRadius: "50%",
          fontSize: 12, fontWeight: 800,
          display: "flex", alignItems: "center", justifyContent: "center",
          border: "3px solid #000",
        }}>4</div>
      </div>

      {/* Name */}
      <div style={{ fontSize: 24, fontWeight: 700, color: "#fff", marginBottom: 5 }}>Samantha</div>
      <div style={{ fontSize: 15, color: "#666", marginBottom: 64 }}>samantha@email.com</div>

      {/* Nav */}
      <nav style={{ display: "flex", flexDirection: "column", gap: 38 }}>
        {navItems.map(({ to, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            style={({ isActive }) => ({
              textDecoration: "none",
              fontSize: 22,
              fontWeight: isActive ? 800 : 500,
              color: isActive ? "#ffffff" : "#555555",
              transition: "color 0.2s",
            })}
          >
            {label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
