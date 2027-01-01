import { useEffect, useState } from "react";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  ShieldCheck,
  Plus,
  PieChart,
  LineChart,
} from "lucide-react";
import SummaryCard from "../components/dashboard/SummaryCard";
import RecentTransactionsCard from "../components/dashboard/RecentTransactionsCard";
import BudgetProgressCard from "../components/dashboard/BudgetProgressCard";
import TopCategoriesCard from "../components/dashboard/TopCategoriesCard";
import IncomeExpenseLineChart from "../components/charts/IncomeExpenseLineChart";
import ExpenseDonutChart from "../components/charts/ExpenseDonutChart";
import EmptyState from "../components/common/EmptyState";
import { formatCurrency } from "../data/constants";
import { analyticsApi } from "../services/api";
import {
  calculateTotals,
  filterByDateRange,
  getCategoryTotals,
  getCurrentMonthKey,
  getMonthKey,
  getMonthlySeries,
} from "../utils/finance";

export default function DashboardPage({
  user,
  transactions,
  budgets,
  overallBudgetLimit,
  settings,
  isAuthenticated,
  onAddTransaction,
  onNavigate,
  onLoadDemo,
}) {
  const [dateRange, setDateRange] = useState("this-month");
  const [serverSummary, setServerSummary] = useState(null);
  const [isLoadingSummary, setIsLoadingSummary] = useState(false);
  const [summaryError, setSummaryError] = useState("");

  // Fetch dashboard summary & chart data from Express + MongoDB when signed in
  useEffect(() => {
    if (!isAuthenticated) {
      setServerSummary(null);
      setSummaryError("");
      return;
    }

    let cancelled = false;
    setIsLoadingSummary(true);
    setSummaryError("");

    analyticsApi
      .summary(dateRange)
      .then((data) => {
        if (!cancelled) setServerSummary(data);
      })
      .catch((err) => {
        if (!cancelled) {
          setSummaryError(err.message || "Could not load dashboard summary.");
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoadingSummary(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, dateRange, transactions]);

  const filtered = filterByDateRange(transactions, dateRange);
  const localTotals = calculateTotals(filtered);
  const localCategories = getCategoryTotals(filtered, "expense");
  const localSeries = getMonthlySeries(transactions, 6);

  // Prefer backend-calculated analytics whenever available for real accounts
  const { income, expenses, balance } = serverSummary?.totals || localTotals;
  const categoryTotals = serverSummary?.expenseCategories || localCategories;
  const monthlySeries = serverSummary?.monthlySeries || localSeries;

  // Budget progress is always calculated against the current calendar month
  const currentMonthKey = getCurrentMonthKey();
  const currentMonthExpenses = transactions.filter(
    (tx) => tx.type === "expense" && getMonthKey(tx.date) === currentMonthKey
  );
  const currentMonthSpent = currentMonthExpenses.reduce(
    (sum, tx) => sum + (Number(tx.amount) || 0),
    0
  );
  const categorySpentMap = {};
  currentMonthExpenses.forEach((tx) => {
    categorySpentMap[tx.category] =
      (categorySpentMap[tx.category] || 0) + (Number(tx.amount) || 0);
  });

  const remainingBudget =
    overallBudgetLimit > 0 ? overallBudgetLimit - currentMonthSpent : null;
  const usedPct =
    overallBudgetLimit > 0
      ? Math.round((currentMonthSpent / overallBudgetLimit) * 100)
      : 0;

  const firstName = user?.name?.trim()?.split(/\s+/)[0] || "there";
  const todayFormatted = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="stack-md">
      {/* Welcome header & quick actions */}
      <div className="page-header" style={{ marginBottom: 4 }}>
        <div>
          <h2 className="page-heading">Welcome back, {firstName}</h2>
          <p className="page-subtitle">{todayFormatted} • Personal Finance Summary</p>
        </div>

        <div className="page-actions">
          <select
            className="form-select filter-select"
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            aria-label="Filter dashboard date range"
          >
            <option value="this-month">This Month</option>
            <option value="last-3">Last 3 Months</option>
            <option value="last-6">Last 6 Months</option>
            <option value="all">All Time</option>
          </select>

          <button
            type="button"
            className="btn btn-income"
            onClick={() => onAddTransaction("income", "overview")}
          >
            <Plus size={16} /> Add Income
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onAddTransaction("expense", "overview")}
          >
            <Plus size={16} /> Add Expense
          </button>
        </div>
      </div>

      {/* Backend loading/error status (non-intrusive) */}
      {summaryError && (
        <div className="alert alert-error" role="alert">
          <span>{summaryError}</span>
        </div>
      )}

      {/* Empty welcome banner for brand-new users */}
      {transactions.length === 0 && !isLoadingSummary && (
        <div className="alert alert-info row-between">
          <span>
            Your dashboard is clean and ready. Start by adding your first income or expense
            {!isAuthenticated && ", or optionally load temporary sample data to explore charts"}.
          </span>
          {!isAuthenticated && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onLoadDemo}
            >
              Try Sample Data
            </button>
          )}
        </div>
      )}

      {/* 4 Financial Summary KPI Cards */}
      <div className="grid-4">
        <SummaryCard
          label="Total Balance"
          value={
            balance < 0
              ? `-${formatCurrency(balance, settings.currency)}`
              : formatCurrency(balance, settings.currency)
          }
          valueTone={balance < 0 ? "expense" : "default"}
          helper={
            filtered.length === 0
              ? "No transactions recorded yet"
              : `${income - expenses >= 0 ? "+" : "-"}${formatCurrency(
                  income - expenses,
                  settings.currency
                )} net in selected range`
          }
          icon={Wallet}
          tone="neutral"
        />
        <SummaryCard
          label="Total Income"
          value={formatCurrency(income, settings.currency)}
          valueTone="income"
          helper={
            income === 0
              ? "Add your first income source"
              : `${filtered.filter((t) => t.type === "income").length} income entries`
          }
          icon={TrendingUp}
          tone="income"
        />
        <SummaryCard
          label="Total Expenses"
          value={formatCurrency(expenses, settings.currency)}
          valueTone="expense"
          helper={
            expenses === 0
              ? "No expenses recorded"
              : `Across ${categoryTotals.length} categories`
          }
          icon={TrendingDown}
          tone="expense"
        />
        <SummaryCard
          label="Remaining Budget"
          value={
            remainingBudget === null
              ? "Not Set"
              : remainingBudget < 0
              ? `-${formatCurrency(remainingBudget, settings.currency)}`
              : formatCurrency(remainingBudget, settings.currency)
          }
          valueTone={
            remainingBudget === null
              ? "default"
              : remainingBudget < 0
              ? "expense"
              : "default"
          }
          helper={
            overallBudgetLimit > 0
              ? `${usedPct}% of ${formatCurrency(overallBudgetLimit, settings.currency)} used`
              : "Set a monthly budget in Budgets"
          }
          icon={ShieldCheck}
          tone="neutral"
        />
      </div>

      {/* Charts row */}
      <div className="grid-dashboard-charts">
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Income vs Expenses</h3>
              <p className="card-subtitle">6-month cashflow trend</p>
            </div>
            <div className="chart-legend">
              <span>
                <span className="legend-dot" style={{ backgroundColor: "var(--color-income-solid)" }} />
                Income
              </span>
              <span>
                <span className="legend-dot" style={{ backgroundColor: "var(--color-expense-solid)" }} />
                Expenses
              </span>
            </div>
          </div>

          {transactions.length === 0 ? (
            <EmptyState
              compact
              icon={LineChart}
              title="No trend data yet"
              description="Monthly cashflow trends will appear once you add transactions."
            />
          ) : (
            <IncomeExpenseLineChart data={monthlySeries} currency={settings.currency} />
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Expense Breakdown</h3>
              <p className="card-subtitle">Category distribution</p>
            </div>
          </div>

          {categoryTotals.length === 0 ? (
            <EmptyState
              compact
              icon={PieChart}
              title="No expenses to break down"
              description="Add expense entries to visualize where your money goes."
            />
          ) : (
            <ExpenseDonutChart data={categoryTotals} currency={settings.currency} />
          )}
        </div>
      </div>

      {/* Bottom row: Recent transactions + Budget progress & Top categories */}
      <div className="grid-dashboard-bottom">
        <RecentTransactionsCard
          transactions={filtered}
          currency={settings.currency}
          dateFormat={settings.dateFormat}
          onViewAll={() => onNavigate("transactions")}
          onAddExpense={() => onAddTransaction("expense", "overview")}
        />

        <div className="stack-md">
          <BudgetProgressCard
            overallBudgetLimit={overallBudgetLimit}
            overallSpent={currentMonthSpent}
            budgets={budgets}
            categorySpentMap={categorySpentMap}
            currency={settings.currency}
            onManage={() => onNavigate("budgets")}
          />
          <TopCategoriesCard categories={categoryTotals} currency={settings.currency} />
        </div>
      </div>
    </div>
  );
}
