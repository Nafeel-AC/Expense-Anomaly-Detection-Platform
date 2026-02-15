import axios from "axios";
import {
  generateTransactions,
  getSummaryStats,
  getDailyExpenses,
  getCategoryBreakdown,
  getRiskDistribution,
  getDepartmentStats,
} from "../data/sampleData";

const API_BASE = "/api";
let USE_MOCK = true;

// Cache for mock data
let mockTransactions = null;

function getMockTransactions() {
  if (!mockTransactions) {
    mockTransactions = generateTransactions(300);
  }
  return mockTransactions;
}

const api = axios.create({
  baseURL: API_BASE,
  timeout: 10000,
});

// Check if backend is available
api.interceptors.response.use(
  (response) => {
    USE_MOCK = false;
    return response;
  },
  (error) => {
    if (error.code === "ERR_NETWORK" || error.code === "ECONNABORTED") {
      USE_MOCK = true;
    }
    return Promise.reject(error);
  }
);

export async function fetchTransactions(filters = {}) {
  if (USE_MOCK) {
    let data = getMockTransactions();
    if (filters.department) data = data.filter((t) => t.department === filters.department);
    if (filters.risk_level) data = data.filter((t) => t.risk_level === filters.risk_level);
    if (filters.employee_id) data = data.filter((t) => t.employee_id === filters.employee_id);
    if (filters.search) {
      const s = filters.search.toLowerCase();
      data = data.filter(
        (t) =>
          t.employee_name.toLowerCase().includes(s) ||
          t.vendor.toLowerCase().includes(s) ||
          t.expense_type.toLowerCase().includes(s) ||
          t.department.toLowerCase().includes(s)
      );
    }
    return { transactions: data, total: data.length };
  }
  const { data } = await api.get("/transactions", { params: filters });
  return data;
}

export async function fetchSummary() {
  if (USE_MOCK) {
    return getSummaryStats(getMockTransactions());
  }
  const { data } = await api.get("/summary");
  return data;
}

export async function fetchAnomalies(minScore = 0.5) {
  if (USE_MOCK) {
    const anomalies = getMockTransactions().filter((t) => t.anomaly_score >= minScore);
    anomalies.sort((a, b) => b.anomaly_score - a.anomaly_score);
    return {
      anomalies,
      total: anomalies.length,
      high_risk: anomalies.filter((a) => a.risk_level === "High").length,
      medium_risk: anomalies.filter((a) => a.risk_level === "Medium").length,
    };
  }
  const { data } = await api.get("/anomalies", { params: { min_score: minScore } });
  return data;
}

export async function fetchDailyExpenses() {
  if (USE_MOCK) {
    return getDailyExpenses(getMockTransactions());
  }
  const { data } = await api.get("/daily-expenses");
  return data;
}

export async function fetchCategoryBreakdown() {
  if (USE_MOCK) {
    return getCategoryBreakdown(getMockTransactions());
  }
  const { data } = await api.get("/category-breakdown");
  return data;
}

export async function fetchRiskDistribution() {
  if (USE_MOCK) {
    return getRiskDistribution(getMockTransactions());
  }
  const { data } = await api.get("/risk-distribution");
  return data;
}

export async function fetchDepartments() {
  if (USE_MOCK) {
    return getDepartmentStats(getMockTransactions());
  }
  const { data } = await api.get("/departments");
  return data;
}

export async function fetchReport(transactionId) {
  if (USE_MOCK) {
    const t = getMockTransactions().find((tx) => tx.id === transactionId);
    if (!t) return null;
    return {
      transaction_id: transactionId,
      summary: `Transaction by ${t.employee_name} in ${t.department} for $${t.amount.toLocaleString()} to ${t.vendor}.`,
      risk_assessment: `Risk Level: ${t.risk_level} (Score: ${t.anomaly_score.toFixed(2)})`,
      flags: t.explanation,
      recommendation:
        t.risk_level === "High"
          ? "Immediate investigation required. Escalate to compliance team."
          : t.risk_level === "Medium"
          ? "Review recommended. Flag for next audit cycle."
          : "No action required. Transaction appears normal.",
      transaction: t,
    };
  }
  const { data } = await api.get(`/report/${transactionId}`);
  return data;
}
