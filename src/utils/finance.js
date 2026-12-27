// Pure JavaScript helper functions for all financial calculations.
// Keeping math outside components makes the React code easy to read and interview-ready.

import { formatCurrency } from "../data/constants.js";

export function getMonthKey(dateString) {
  if (!dateString) return "";
  return dateString.slice(0, 7); // "YYYY-MM"
}

export function getCurrentMonthKey() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

export function getMonthLabel(monthKey) {
  if (!monthKey) return "";
  const [y, m] = monthKey.split("-");
  const date = new Date(Number(y), Number(m) - 1, 1);
  return date.toLocaleString("en-IN", { month: "short" });
}

export function getFullMonthLabel(monthKey) {
  if (!monthKey) return "";
  const [y, m] = monthKey.split("-");
  const date = new Date(Number(y), Number(m) - 1, 1);
  return date.toLocaleString("en-IN", { month: "long", year: "numeric" });
}

// Filter transactions by date-range option ("this-month", "last-3", "last-6", "all")
export function filterByDateRange(transactions, range) {
  if (range === "all") return transactions;

  const now = new Date();
  const monthsBack = range === "this-month" ? 0 : range === "last-3" ? 2 : 5;
  const startDate = new Date(now.getFullYear(), now.getMonth() - monthsBack, 1);

  return transactions.filter((tx) => {
    const txDate = new Date(`${tx.date}T00:00:00`);
    return txDate >= startDate;
  });
}

export function calculateTotals(transactions) {
  let income = 0;
  let expenses = 0;

  transactions.forEach((tx) => {
    const amt = Number(tx.amount) || 0;
    if (tx.type === "income") income += amt;
    else expenses += amt;
  });

  return {
    income,
    expenses,
    balance: income - expenses,
  };
}

export function getCategoryTotals(transactions, type = "expense") {
  const map = {};
  transactions
    .filter((tx) => tx.type === type)
    .forEach((tx) => {
      map[tx.category] = (map[tx.category] || 0) + (Number(tx.amount) || 0);
    });

  return Object.entries(map)
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);
}

// Build series for the last N months (default 6 months)
export function getMonthlySeries(transactions, monthCount = 6) {
  const now = new Date();
  const result = [];

  for (let i = monthCount - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const label = d.toLocaleString("en-IN", { month: "short" });
    const monthTxs = transactions.filter((tx) => getMonthKey(tx.date) === key);
    const { income, expenses } = calculateTotals(monthTxs);
    result.push({ key, label, income, expenses });
  }

  return result;
}

export function getWeeklySpending(transactions, monthKey = getCurrentMonthKey()) {
  const weeks = [
    { label: "Wk 1", amount: 0 },
    { label: "Wk 2", amount: 0 },
    { label: "Wk 3", amount: 0 },
    { label: "Wk 4", amount: 0 },
  ];

  transactions
    .filter((tx) => tx.type === "expense" && getMonthKey(tx.date) === monthKey)
    .forEach((tx) => {
      const day = Number(tx.date.slice(8, 10)) || 1;
      const idx = day <= 7 ? 0 : day <= 14 ? 1 : day <= 21 ? 2 : 3;
      weeks[idx].amount += Number(tx.amount) || 0;
    });

  return weeks;
}

export function getBudgetStatus(spent, limit) {
  if (!limit || limit <= 0) return { label: "Not Set", tone: "neutral", percent: 0 };
  const percent = Math.round((spent / limit) * 100);
  if (percent > 100) return { label: "Budget Exceeded", tone: "expense", percent };
  if (percent >= 80) return { label: "Approaching Limit", tone: "warning", percent };
  return { label: "Within Limit", tone: "income", percent };
}

export function getGoalStatus(current, target) {
  if (!target || target <= 0) return { label: "Started", tone: "neutral", percent: 0 };
  const percent = Math.min(100, Math.round((current / target) * 100));
  if (percent >= 100) return { label: "Completed", tone: "income", percent: 100 };
  if (percent >= 80) return { label: "Almost Done", tone: "income", percent };
  if (percent >= 50) return { label: "On Track", tone: "primary", percent };
  if (percent >= 25) return { label: "In Progress", tone: "warning", percent };
  return { label: "Started", tone: "neutral", percent };
}

// Compute simple month-over-month spending insights when enough data exists
export function buildInsights(transactions, budgets) {
  const currentKey = getCurrentMonthKey();
  const now = new Date();
  const prevDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const prevKey = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, "0")}`;

  const currentTxs = transactions.filter((tx) => getMonthKey(tx.date) === currentKey);
  const prevTxs = transactions.filter((tx) => getMonthKey(tx.date) === prevKey);

  const currentTotals = calculateTotals(currentTxs);
  const prevTotals = calculateTotals(prevTxs);
  const currentCats = getCategoryTotals(currentTxs, "expense");
  const prevCatsMap = {};
  getCategoryTotals(prevTxs, "expense").forEach((c) => {
    prevCatsMap[c.category] = c.amount;
  });

  const comparison = currentCats.map((item) => {
    const prev = prevCatsMap[item.category] || 0;
    const changePct = prev > 0 ? Math.round(((item.amount - prev) / prev) * 100) : null;
    return { category: item.category, current: item.amount, previous: prev, changePct };
  });

  const overallChangePct =
    prevTotals.expenses > 0
      ? Math.round(((currentTotals.expenses - prevTotals.expenses) / prevTotals.expenses) * 100)
      : null;

  const unusual = comparison.filter((c) => c.changePct !== null && c.changePct >= 20);
  const exceededBudgets = budgets
    .map((b) => {
      const spent = currentCats.find((c) => c.category === b.category)?.amount || 0;
      return { ...b, spent };
    })
    .filter((b) => b.spent > b.limit);

  const savingsRate =
    currentTotals.income > 0
      ? Math.round(((currentTotals.income - currentTotals.expenses) / currentTotals.income) * 100)
      : 0;

  return {
    currentTotals,
    prevTotals,
    currentCats,
    comparison,
    overallChangePct,
    unusual,
    exceededBudgets,
    savingsRate,
    topCategory: currentCats[0] || null,
  };
}

// Compute simple statistical expense forecast from recorded monthly history
export function buildPrediction(transactions) {
  const series = getMonthlySeries(transactions, 6);
  const nonZeroMonths = series.filter((m) => m.expenses > 0);

  if (nonZeroMonths.length < 2) {
    return null;
  }

  const totalPast = nonZeroMonths.reduce((sum, m) => sum + m.expenses, 0);
  const avgMonthly = Math.round(totalPast / nonZeroMonths.length);

  const currentKey = getCurrentMonthKey();
  const currentSpent = series.find((m) => m.key === currentKey)?.expenses || 0;
  const now = new Date();
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const dayOfMonth = Math.max(1, now.getDate());
  const runRateProjection = Math.round((currentSpent / dayOfMonth) * daysInMonth);

  const estimatedEndOfMonth = Math.round(avgMonthly * 0.55 + runRateProjection * 0.45);
  const confidence = nonZeroMonths.length >= 4 ? "Moderate (78%)" : "Low (55%)";

  const categoryMap = {};
  transactions
    .filter((tx) => tx.type === "expense")
    .forEach((tx) => {
      categoryMap[tx.category] = (categoryMap[tx.category] || 0) + (Number(tx.amount) || 0);
    });

  const categoryEstimates = Object.entries(categoryMap)
    .map(([category, sum]) => ({
      category,
      estimated: Math.round(sum / nonZeroMonths.length),
    }))
    .sort((a, b) => b.estimated - a.estimated);

  return {
    series,
    monthsCount: nonZeroMonths.length,
    currentSpent,
    daysRemaining: Math.max(0, daysInMonth - dayOfMonth),
    estimatedEndOfMonth: Math.max(currentSpent, estimatedEndOfMonth),
    avgMonthly,
    confidence,
    categoryEstimates,
  };
}

// Simple frontend demonstration responder for the AI Assistant.
// Clearly labelled in the UI as a local demo — NOT connected to Gemini API yet.
export function generateDemoAiReply(question, transactions, budgets, overallBudgetLimit, currency) {
  const q = question.toLowerCase();
  const fmt = (v) => formatCurrency(v, currency);

  if (transactions.length === 0) {
    return "You haven't recorded any transactions yet. Add your first income or expense (or try the optional sample data) and this demonstration assistant will summarize it using your local frontend state.";
  }

  const currentKey = getCurrentMonthKey();
  const monthTxs = transactions.filter((tx) => getMonthKey(tx.date) === currentKey);
  const { income, expenses } = calculateTotals(monthTxs);
  const cats = getCategoryTotals(monthTxs, "expense");
  const topCat = cats[0];

  if (q.includes("how much") || q.includes("spend this month")) {
    return `Based on your currently loaded records for ${getFullMonthLabel(currentKey)}, your total expenses are ${fmt(expenses)} against ${fmt(income)} in income.${
      overallBudgetLimit > 0
        ? ` That is ${Math.round((expenses / overallBudgetLimit) * 100)}% of your ${fmt(overallBudgetLimit)} monthly budget.`
        : " You have not set an overall monthly budget yet."
    }`;
  }

  if (q.includes("highest") || q.includes("top category")) {
    if (!topCat) return "No expense entries were found for the current month.";
    return `Your highest spending category this month is ${topCat.category} at ${fmt(topCat.amount)}, accounting for ${Math.round(
      (topCat.amount / Math.max(1, expenses)) * 100
    )}% of this month's expenses.`;
  }

  if (q.includes("compare") || q.includes("last month")) {
    const insights = buildInsights(transactions, budgets);
    if (insights.prevTotals.expenses === 0) {
      return "There are no expenses recorded for last month yet, so a month-over-month comparison isn't available yet.";
    }
    const direction = insights.overallChangePct >= 0 ? "higher" : "lower";
    return `Your spending this month (${fmt(expenses)}) is ${Math.abs(insights.overallChangePct)}% ${direction} than last month (${fmt(
      insights.prevTotals.expenses
    )}).`;
  }

  if (q.includes("budget")) {
    if (overallBudgetLimit <= 0 && budgets.length === 0) {
      return "You haven't created any budgets yet. Head to the Budgets page to set an overall monthly limit and category budgets.";
    }
    const remaining = overallBudgetLimit - expenses;
    if (overallBudgetLimit > 0) {
      return remaining >= 0
        ? `You are within your overall monthly budget with ${fmt(remaining)} remaining out of ${fmt(overallBudgetLimit)}.`
        : `You have exceeded your overall monthly budget by ${fmt(Math.abs(remaining))}.`;
    }
    return `You have ${budgets.length} category budget(s) configured. Visit the Budgets page to review each utilization bar.`;
  }

  if (q.includes("reduce") || q.includes("habits")) {
    if (!topCat) return "Add a few expense entries across categories so I can highlight your main spending areas.";
    return `Focus first on ${topCat.category} (${fmt(topCat.amount)} this month), which is your largest expense category. Setting a dedicated category budget in SpendWise AI can help keep discretionary spending on track.`;
  }

  return `Demo summary: You have ${transactions.length} recorded transaction(s), ${fmt(income)} income, and ${fmt(expenses)} expenses this month. (Note: Live Gemini AI answers will be connected in the backend phase.)`;
}

// Export transactions to a downloadable CSV report
export function downloadTransactionsCsv(transactions) {
  const headers = ["Date", "Title", "Type", "Category", "Payment Method", "Amount", "Description"];
  const rows = transactions.map((tx) => [
    tx.date,
    `"${String(tx.title || "").replace(/"/g, '""')}"`,
    tx.type,
    tx.category,
    tx.paymentMethod || "",
    tx.amount,
    `"${String(tx.description || "").replace(/"/g, '""')}"`,
  ]);

  const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `spendwise-report-${getCurrentMonthKey()}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
