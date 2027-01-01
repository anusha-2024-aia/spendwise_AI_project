// Server-side financial calculation helpers reused by analytics, budgets, and AI controllers

export const DEFAULT_INCOME_CATEGORIES = [
  "Salary",
  "Freelance",
  "Scholarship",
  "Business",
  "Other",
];

export const DEFAULT_EXPENSE_CATEGORIES = [
  "Food",
  "Shopping",
  "Travel",
  "Education",
  "Entertainment",
  "Healthcare",
  "Bills",
  "Others",
];

export function getMonthKey(dateString) {
  if (!dateString) return "";
  return String(dateString).slice(0, 7);
}

export function getCurrentMonthKey() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

export function getDateRangeStart(range) {
  if (!range || range === "all") return null;
  const now = new Date();
  const monthsBack = range === "this-month" ? 0 : range === "last-3" ? 2 : 5;
  const start = new Date(now.getFullYear(), now.getMonth() - monthsBack, 1);
  const y = start.getFullYear();
  const m = String(start.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}-01`;
}

export function calculateTotals(transactions) {
  let income = 0;
  let expenses = 0;
  transactions.forEach((tx) => {
    const amount = Number(tx.amount) || 0;
    if (tx.type === "income") income += amount;
    else expenses += amount;
  });
  return { income, expenses, balance: income - expenses };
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
      const day = Number(String(tx.date).slice(8, 10)) || 1;
      const idx = day <= 7 ? 0 : day <= 14 ? 1 : day <= 21 ? 2 : 3;
      weeks[idx].amount += Number(tx.amount) || 0;
    });
  return weeks;
}

export function buildInsightsData(transactions, budgets) {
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
    const previous = prevCatsMap[item.category] || 0;
    const changePct =
      previous > 0 ? Math.round(((item.amount - previous) / previous) * 100) : null;
    return { category: item.category, current: item.amount, previous, changePct };
  });

  const overallChangePct =
    prevTotals.expenses > 0
      ? Math.round(((currentTotals.expenses - prevTotals.expenses) / prevTotals.expenses) * 100)
      : null;

  const unusual = comparison.filter((c) => c.changePct !== null && c.changePct >= 20);
  const exceededBudgets = budgets
    .map((b) => {
      const spent = currentCats.find((c) => c.category === b.category)?.amount || 0;
      return { category: b.category, limit: b.limit, spent };
    })
    .filter((b) => b.spent > b.limit);

  const savingsRate =
    currentTotals.income > 0
      ? Math.round(((currentTotals.income - currentTotals.expenses) / currentTotals.income) * 100)
      : 0;

  return {
    currentMonth: currentKey,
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

export function buildPredictionData(transactions) {
  const series = getMonthlySeries(transactions, 6);
  const nonZeroMonths = series.filter((m) => m.expenses > 0);
  if (nonZeroMonths.length < 2) return null;

  const totalPast = nonZeroMonths.reduce((sum, m) => sum + m.expenses, 0);
  const avgMonthly = Math.round(totalPast / nonZeroMonths.length);
  const currentKey = getCurrentMonthKey();
  const currentSpent = series.find((m) => m.key === currentKey)?.expenses || 0;

  const now = new Date();
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const dayOfMonth = Math.max(1, now.getDate());
  const runRateProjection = Math.round((currentSpent / dayOfMonth) * daysInMonth);
  // Early in the month, rely more on historical average so 1-day spikes don't distort the forecast
  const avgWeight = dayOfMonth <= 5 ? 0.85 : 0.55;
  const estimatedEndOfMonth = Math.round(
    avgMonthly * avgWeight + runRateProjection * (1 - avgWeight)
  );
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
