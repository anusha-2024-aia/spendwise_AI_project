import Transaction from "../models/Transaction.js";
import Budget from "../models/Budget.js";
import {
  buildInsightsData,
  buildPredictionData,
  calculateTotals,
  getCategoryTotals,
  getDateRangeStart,
  getMonthlySeries,
  getWeeklySpending,
} from "../utils/financeCalc.js";

// GET /api/analytics/summary?dateRange=this-month
export async function getAnalyticsSummary(req, res, next) {
  try {
    const { dateRange = "this-month" } = req.query;
    const startDate = getDateRangeStart(dateRange);

    const allTransactions = await Transaction.find({ user: req.user._id }).sort({ date: -1 });
    const filtered = startDate
      ? allTransactions.filter((tx) => tx.date >= startDate)
      : allTransactions;

    const totals = calculateTotals(filtered);
    const expenseCategories = getCategoryTotals(filtered, "expense");
    const incomeCategories = getCategoryTotals(filtered, "income");
    const monthCount = dateRange === "last-3" ? 3 : 6;
    const monthlySeries = getMonthlySeries(allTransactions, monthCount);
    const weeklySpending = getWeeklySpending(allTransactions);
    const savingsRate =
      totals.income > 0
        ? Math.round(((totals.income - totals.expenses) / totals.income) * 100)
        : 0;

    res.json({
      dateRange,
      totals,
      savingsRate,
      expenseCategories,
      incomeCategories,
      monthlySeries,
      weeklySpending,
    });
  } catch (error) {
    next(error);
  }
}

// GET /api/analytics/insights
export async function getAnalyticsInsights(req, res, next) {
  try {
    const [transactions, budgets] = await Promise.all([
      Transaction.find({ user: req.user._id }),
      Budget.find({ user: req.user._id }),
    ]);

    if (transactions.length === 0) {
      return res.json({ hasData: false, insights: null });
    }

    res.json({
      hasData: true,
      insights: buildInsightsData(transactions, budgets),
    });
  } catch (error) {
    next(error);
  }
}

// GET /api/analytics/predictions
export async function getAnalyticsPredictions(req, res, next) {
  try {
    const transactions = await Transaction.find({ user: req.user._id });
    const prediction = buildPredictionData(transactions);

    if (!prediction) {
      return res.json({
        hasEnoughData: false,
        message: "At least 2 months of expense history is needed for predictions.",
        prediction: null,
      });
    }

    res.json({ hasEnoughData: true, prediction });
  } catch (error) {
    next(error);
  }
}
