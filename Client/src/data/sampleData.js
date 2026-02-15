// Sample data for frontend when backend is not available

const DEPARTMENTS = ["Marketing", "Engineering", "Sales", "Finance", "HR", "Operations"];
const EXPENSE_TYPES = ["Travel", "Office Supplies", "Software", "Consulting", "Meals", "Equipment", "Training", "Advertising"];
const VENDORS = [
  "Acme Corp", "GlobalTech", "OfficeMax", "TravelPro", "CloudSoft",
  "DataStream", "QuickServe", "PrimeParts", "NetWorks Inc", "BrightIdeas",
  "XYZ Consulting", "MegaTravel", "TechSupply Co", "FoodExpress",
  "PrintWorks", "SecureIT", "GreenEnergy", "UrbanLogistics"
];
const PAYMENT_METHODS = ["Corporate Card", "Reimbursement", "Wire Transfer", "Petty Cash"];
const LOCATIONS = ["New York", "London", "Dubai", "Singapore", "San Francisco", "Tokyo", "Berlin", "Sydney"];

const EMPLOYEE_DATA = [
  { id: "EMP-0001", name: "Sarah Johnson", dept: "Marketing" },
  { id: "EMP-0002", name: "Michael Chen", dept: "Engineering" },
  { id: "EMP-0003", name: "Emily Rodriguez", dept: "Sales" },
  { id: "EMP-0004", name: "James Wilson", dept: "Finance" },
  { id: "EMP-0005", name: "Priya Patel", dept: "HR" },
  { id: "EMP-0006", name: "David Kim", dept: "Engineering" },
  { id: "EMP-0007", name: "Laura Martinez", dept: "Operations" },
  { id: "EMP-0008", name: "Robert Taylor", dept: "Sales" },
  { id: "EMP-0009", name: "Anna Schmidt", dept: "Marketing" },
  { id: "EMP-0010", name: "Thomas Brown", dept: "Finance" },
  { id: "EMP-0011", name: "Jessica Lee", dept: "Engineering" },
  { id: "EMP-0012", name: "Daniel Garcia", dept: "HR" },
  { id: "EMP-0013", name: "Maria Hernandez", dept: "Operations" },
  { id: "EMP-0014", name: "Christopher Davis", dept: "Sales" },
  { id: "EMP-0015", name: "Sophie Miller", dept: "Marketing" },
];

function seededRandom(seed) {
  let s = seed;
  return function () {
    s = (s * 16807 + 0) % 2147483647;
    return s / 2147483647;
  };
}

function generateId(index) {
  return `txn-${String(index).padStart(6, "0")}`;
}

export function generateTransactions(count = 300) {
  const rand = seededRandom(42);
  const transactions = [];
  const baseDate = new Date(2025, 1, 1);

  const amountRanges = {
    Travel: [200, 3000],
    "Office Supplies": [20, 500],
    Software: [50, 2000],
    Consulting: [500, 5000],
    Meals: [15, 200],
    Equipment: [100, 3000],
    Training: [200, 2500],
    Advertising: [300, 5000],
  };

  for (let i = 0; i < count; i++) {
    const emp = EMPLOYEE_DATA[Math.floor(rand() * EMPLOYEE_DATA.length)];
    const expenseType = EXPENSE_TYPES[Math.floor(rand() * EXPENSE_TYPES.length)];
    const vendor = VENDORS[Math.floor(rand() * VENDORS.length)];
    const payment = PAYMENT_METHODS[Math.floor(rand() * PAYMENT_METHODS.length)];
    const location = LOCATIONS[Math.floor(rand() * LOCATIONS.length)];
    const daysOffset = Math.floor(rand() * 45);
    const date = new Date(baseDate);
    date.setDate(date.getDate() + daysOffset);

    const [low, high] = amountRanges[expenseType] || [50, 2000];
    let amount = Math.round((low + rand() * (high - low)) * 100) / 100;

    // Inject anomalies
    const isAnomaly = rand() < 0.10;
    let anomalyScore = Math.round(rand() * 0.35 * 1000) / 1000;
    let riskLevel = "Low";
    let explanation = [];

    if (isAnomaly) {
      const multiplier = 2.5 + rand() * 5.5;
      amount = Math.round(amount * multiplier * 100) / 100;
      anomalyScore = Math.round((0.5 + rand() * 0.5) * 1000) / 1000;

      if (anomalyScore >= 0.75) {
        riskLevel = "High";
        explanation = [
          `Amount is ${multiplier.toFixed(1)}x the employee's average spending`,
          "Unusual combination of transaction attributes detected",
        ];
      } else {
        riskLevel = "Medium";
        explanation = [`Amount is ${multiplier.toFixed(1)}x the department average`];
      }

      if (date.getDay() === 0 || date.getDay() === 6) {
        explanation.push("Transaction occurred on a weekend");
      }
    }

    transactions.push({
      id: generateId(i),
      employee_id: emp.id,
      employee_name: emp.name,
      department: emp.dept,
      amount,
      vendor,
      expense_type: expenseType,
      date: date.toISOString().split("T")[0],
      time: `${String(8 + Math.floor(rand() * 10)).padStart(2, "0")}:${String(Math.floor(rand() * 60)).padStart(2, "0")}`,
      payment_method: payment,
      location,
      description: `${expenseType} - ${vendor}`,
      anomaly_score: anomalyScore,
      risk_level: riskLevel,
      explanation,
    });
  }

  transactions.sort((a, b) => b.date.localeCompare(a.date));
  return transactions;
}

export function getSummaryStats(transactions) {
  const totalAmount = transactions.reduce((s, t) => s + t.amount, 0);
  const avgAmount = totalAmount / transactions.length;
  const highRisk = transactions.filter((t) => t.risk_level === "High").length;
  const mediumRisk = transactions.filter((t) => t.risk_level === "Medium").length;
  const lowRisk = transactions.filter((t) => t.risk_level === "Low").length;

  const monthly = {};
  transactions.forEach((t) => {
    const month = t.date.slice(0, 7);
    if (!monthly[month]) monthly[month] = { month, total: 0, count: 0, anomalies: 0 };
    monthly[month].total += t.amount;
    monthly[month].count += 1;
    if (t.risk_level !== "Low") monthly[month].anomalies += 1;
  });

  const vendorTotals = {};
  transactions.forEach((t) => {
    vendorTotals[t.vendor] = (vendorTotals[t.vendor] || 0) + t.amount;
  });
  const topVendors = Object.entries(vendorTotals)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([vendor, total]) => ({ vendor, total: Math.round(total * 100) / 100 }));

  return {
    total_transactions: transactions.length,
    total_amount: Math.round(totalAmount * 100) / 100,
    average_amount: Math.round(avgAmount * 100) / 100,
    high_risk_count: highRisk,
    medium_risk_count: mediumRisk,
    low_risk_count: lowRisk,
    anomaly_rate: Math.round(((highRisk + mediumRisk) / transactions.length) * 1000) / 10,
    monthly_trend: Object.values(monthly).sort((a, b) => a.month.localeCompare(b.month)),
    top_vendors: topVendors,
  };
}

export function getDailyExpenses(transactions) {
  const daily = {};
  transactions.forEach((t) => {
    if (!daily[t.date]) daily[t.date] = { date: t.date, total: 0, count: 0, anomalies: 0 };
    daily[t.date].total += t.amount;
    daily[t.date].count += 1;
    if (t.risk_level !== "Low") daily[t.date].anomalies += 1;
  });
  return Object.values(daily).sort((a, b) => a.date.localeCompare(b.date));
}

export function getCategoryBreakdown(transactions) {
  const cats = {};
  transactions.forEach((t) => {
    if (!cats[t.expense_type]) cats[t.expense_type] = { name: t.expense_type, total: 0, count: 0 };
    cats[t.expense_type].total += t.amount;
    cats[t.expense_type].count += 1;
  });
  return Object.values(cats).sort((a, b) => b.total - a.total);
}

export function getRiskDistribution(transactions) {
  const dist = { Low: 0, Medium: 0, High: 0 };
  transactions.forEach((t) => {
    dist[t.risk_level] = (dist[t.risk_level] || 0) + 1;
  });
  return dist;
}

export function getDepartmentStats(transactions) {
  const deps = {};
  transactions.forEach((t) => {
    if (!deps[t.department]) deps[t.department] = { name: t.department, total_amount: 0, count: 0, anomalies: 0 };
    deps[t.department].total_amount += t.amount;
    deps[t.department].count += 1;
    if (t.risk_level !== "Low") deps[t.department].anomalies += 1;
  });
  return Object.values(deps);
}
