// Shared constants for categories, payment methods, navigation, and formatting.

export const INCOME_CATEGORIES = [
  "Salary",
  "Freelance",
  "Scholarship",
  "Business",
  "Other",
];

export const EXPENSE_CATEGORIES = [
  "Food",
  "Shopping",
  "Travel",
  "Education",
  "Entertainment",
  "Healthcare",
  "Bills",
  "Others",
];

export const PAYMENT_METHODS = [
  "UPI",
  "Debit Card",
  "Credit Card",
  "Cash",
  "Net Banking",
  "Bank Transfer",
];

export const CHART_COLORS = [
  "#047857",
  "#4338ca",
  "#d97706",
  "#dc2626",
  "#0891b2",
  "#7c3aed",
  "#db2777",
  "#64748b",
];

export const NAV_ITEMS = [
  { id: "overview", label: "Overview", icon: "LayoutDashboard" },
  { id: "transactions", label: "Transactions", icon: "ArrowLeftRight" },
  { id: "income", label: "Income", icon: "TrendingUp" },
  { id: "expenses", label: "Expenses", icon: "TrendingDown" },
  { id: "budgets", label: "Budgets", icon: "Wallet" },
  { id: "analytics", label: "Analytics", icon: "BarChart3" },
  { id: "ai-assistant", label: "AI Financial Assistant", icon: "Sparkles" },
  { id: "ai-insights", label: "AI Spending Insights", icon: "Lightbulb" },
  { id: "predictions", label: "Expense Prediction", icon: "LineChart" },
  { id: "goals", label: "Savings Goals", icon: "Target" },
  { id: "notifications", label: "Notifications", icon: "Bell" },
  { id: "settings", label: "Settings", icon: "Settings" },
];

export const CURRENCIES = {
  INR: { symbol: "₹", locale: "en-IN", label: "INR (₹)" },
  USD: { symbol: "$", locale: "en-US", label: "USD ($)" },
  EUR: { symbol: "€", locale: "de-DE", label: "EUR (€)" },
};

export const DATE_FORMATS = ["DD MMM YYYY", "DD/MM/YYYY", "YYYY-MM-DD"];

export const DEFAULT_SETTINGS = {
  currency: "INR",
  theme: "light",
  dateFormat: "DD MMM YYYY",
  budgetAlerts: true,
  weeklySummary: true,
};

export function formatCurrency(amount, currency = "INR") {
  const cfg = CURRENCIES[currency] || CURRENCIES.INR;
  const numeric = Number(amount) || 0;
  return `${cfg.symbol}${Math.abs(numeric).toLocaleString(cfg.locale, {
    maximumFractionDigits: 0,
  })}`;
}

export function formatDate(dateString, format = "DD MMM YYYY") {
  if (!dateString) return "—";
  const date = new Date(`${dateString}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateString;

  const day = String(date.getDate()).padStart(2, "0");
  const monthNum = String(date.getMonth() + 1).padStart(2, "0");
  const monthShort = date.toLocaleString("en-IN", { month: "short" });
  const year = date.getFullYear();

  if (format === "DD/MM/YYYY") return `${day}/${monthNum}/${year}`;
  if (format === "YYYY-MM-DD") return `${year}-${monthNum}-${day}`;
  return `${day} ${monthShort} ${year}`;
}

export function getTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getInitials(name) {
  if (!name || !name.trim()) return "U";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
