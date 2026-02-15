import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";

export default function Layout() {
  return (
    <div style={{
      display: "flex",
      height: "100vh",
      width: "100vw",
      background: "#000000",
    }}>
      <Sidebar />
      <div style={{
        flex: 1,
        padding: "28px 28px 28px 0",
        height: "100vh",
        overflow: "hidden",
      }}>
        <div style={{
          background: "#ffffff",
          width: "100%",
          height: "100%",
          borderRadius: 36,
          overflow: "hidden",
        }}>
          <Outlet />
        </div>
      </div>
    </div>
  );
}
