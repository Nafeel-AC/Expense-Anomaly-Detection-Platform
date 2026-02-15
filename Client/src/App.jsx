import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout/Layout";
import DashboardPage from "./components/Dashboard/DashboardPage";
import ExpensesPage from "./components/Expenses/ExpensesPage";
import AnomaliesPage from "./components/Anomalies/AnomaliesPage";
import AnalyticsPage from "./components/Analytics/AnalyticsPage";
import DepartmentsPage from "./components/Departments/DepartmentsPage";
import SettingsPage from "./components/Settings/SettingsPage";

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/expenses" element={<ExpensesPage />} />
        <Route path="/wallets" element={<AnomaliesPage />} />
        <Route path="/summary" element={<AnalyticsPage />} />
        <Route path="/accounts" element={<DepartmentsPage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Route>
    </Routes>
  );
}

export default App;
