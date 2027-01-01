import { useEffect, useState } from "react";
import { Download, BarChart3, Percent, Calendar, Tag, Award } from "lucide-react";
import SummaryCard from "../components/dashboard/SummaryCard";
import MonthlyComparisonChart from "../components/charts/MonthlyComparisonChart";
import SimpleBarChart from "../components/charts/SimpleBarChart";
import ExpenseDonutChart from "../components/charts/ExpenseDonutChart";
import SimpleLineChart from "../components/charts/SimpleLineChart";
import ProgressBar from "../components/common/ProgressBar";
import EmptyState from "../components/common/EmptyState";
import { formatCurrency } from "../data/constants";
import { analyticsApi } from "../services/api";
import {
  calculateTotals,
  downloadTransactionsCsv,
  filterByDateRange,
  getCategoryTotals,
  getMonthlySeries,
  getWeeklySpending,
} from "../utils/finance";

export default function AnalyticsPage({
  transactions,
  settings,
  isAuthenticated,
  onNavigate,
  onNotify,
}) {
  const [dateRange, setDateRange] = useState("last-6");
  const [serverSummary, setServerSummary] = useState(null);

  useEffect(() => {
    if (!isAuthenticated) {
      setServerSummary(null);
      return;
    }
    let cancelled = false;
    analyticsApi
      .summary(dateRange)
      .then((data) => {
        if (!cancelled) setServerSummary(data);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, dateRange, transactions]);

  const filtered = filterByDateRange(transactions, dateRange);
  const localTotals = calculateTotals(filtered);
  const { income, expenses } = serverSummary?.totals || localTotals;
  const savingsRate =
    serverSummary?.savingsRate !== undefined
      ? serverSummary.savingsRate
      : income > 0
      ? Math.round(((income - expenses) / income) * 100)
      : 0;

  const daysDivisor = Math.max(1, new Date().getDate());
  const avgDailyExpense = Math.round(expenses / (dateRange === "this-month" ? daysDivisor : 30));

  const expenseCats = serverSummary?.expenseCategories || getCategoryTotals(filtered, "expense");
  const incomeCats = serverSummary?.incomeCategories || getCategoryTotals(filtered, "income");
  const highestExpenseCat = expenseCats[0];
  const primaryIncomeCat = incomeCats[0];
  const primaryIncomePct =
    primaryIncomeCat && income > 0
      ? Math.round((primaryIncomeCat.amount / income) * 100)
      : 0;

  const monthCount = dateRange === "last-3" ? 3 : 6;
  const monthlySeries = serverSummary?.monthlySeries || getMonthlySeries(transactions, monthCount);
  const weeklyData = (serverSummary?.weeklySpending || getWeeklySpending(transactions)).map(
    (w) => ({
      label: w.label,
      value: w.amount,
    })
  );

  function handleDownload() {
    if (filtered.length === 0) {
      onNotify("Add transactions before downloading a report.", "error");
      return;
    }
    downloadTransactionsCsv(filtered);
    onNotify("CSV financial report downloaded.", "success");
  }

  return (
    <div className="stack-md">
      <div className="page-header" style={{ marginBottom: 4 }}>
        <div>
          <h2 className="page-heading">Analytics & Financial Reports</h2>
          <p className="page-subtitle">
            Deep dive into savings rate, weekly patterns, and category performance.
          </p>
        </div>

        <div className="page-actions">
          <select
            className="form-select filter-select"
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            aria-label="Analytics date range"
          >
            <option value="this-month">This Month</option>
            <option value="last-3">Last 3 Months</option>
            <option value="last-6">Last 6 Months</option>
            <option value="all">All Time</option>
          </select>
          <button type="button" className="btn btn-primary" onClick={handleDownload}>
            <Download size={15} /> Download Report (CSV)
          </button>
        </div>
      </div>

      {/* Sub-navigation matching Stitch design */}
      <div className="tab-bar">
        <button type="button" className="tab-btn active">
          Reports & Trends
        </button>
        <button type="button" className="tab-btn" onClick={() => onNavigate("ai-insights")}>
          AI Spending Insights
        </button>
        <button type="button" className="tab-btn" onClick={() => onNavigate("predictions")}>
          Monthly Expense Prediction
        </button>
      </div>

      {transactions.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={BarChart3}
            title="Analytics will appear after transactions are added"
            description="Record income and expenses to unlock monthly comparisons, weekly spending patterns, category breakdowns, and savings rate metrics."
            action={
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onNavigate("transactions")}
              >
                Go to Transactions
              </button>
            }
          />
        </div>
      ) : (
        <>
          <div className="grid-4">
            <SummaryCard
              label="Savings Rate"
              value={`${savingsRate}%`}
              valueTone={savingsRate >= 0 ? "income" : "expense"}
              helper={`${formatCurrency(income - expenses, settings.currency)} net saved`}
              icon={Percent}
              tone="income"
            />
            <SummaryCard
              label="Average Daily Expense"
              value={formatCurrency(avgDailyExpense, settings.currency)}
              helper="Based on selected range"
              icon={Calendar}
              tone="neutral"
            />
            <SummaryCard
              label="Highest Expense Category"
              value={highestExpenseCat ? highestExpenseCat.category : "None"}
              valueTone="expense"
              helper={
                highestExpenseCat
                  ? `${formatCurrency(highestExpenseCat.amount, settings.currency)} total`
                  : "No expenses in range"
              }
              icon={Tag}
              tone="expense"
            />
            <SummaryCard
              label="Primary Income Share"
              value={primaryIncomeCat ? `${primaryIncomeCat.category} (${primaryIncomePct}%)` : "None"}
              helper={
                primaryIncomeCat
                  ? formatCurrency(primaryIncomeCat.amount, settings.currency)
                  : "No income in range"
              }
              icon={Award}
              tone="neutral"
            />
          </div>

          <div className="grid-dashboard-charts">
            <div className="card">
              <div className="card-header">
                <div>
                  <h3 className="card-title">Monthly Income vs Expense Comparison</h3>
                  <p className="card-subtitle">Side-by-side cashflow bars</p>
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
              <MonthlyComparisonChart data={monthlySeries} currency={settings.currency} />
            </div>

            <div className="card">
              <div className="card-header">
                <div>
                  <h3 className="card-title">Weekly Spending Patterns</h3>
                  <p className="card-subtitle">Current month by week</p>
                </div>
              </div>
              <SimpleBarChart
                data={weeklyData}
                valueKey="value"
                color="var(--color-primary)"
                highlightMax
                currency={settings.currency}
              />
            </div>
          </div>

          <div className="grid-2">
            <div className="card">
              <div className="card-header">
                <div>
                  <h3 className="card-title">Category-wise Expense Breakdown</h3>
                  <p className="card-subtitle">Selected range distribution</p>
                </div>
              </div>
              {expenseCats.length === 0 ? (
                <p className="text-muted text-sm">No expenses in selected range.</p>
              ) : (
                <ExpenseDonutChart data={expenseCats} currency={settings.currency} />
              )}
            </div>

            <div className="card">
              <div className="card-header">
                <div>
                  <h3 className="card-title">Monthly Spending Trend</h3>
                  <p className="card-subtitle">Track how expenses move over time</p>
                </div>
              </div>
              <SimpleLineChart
                data={monthlySeries}
                valueKey="expenses"
                color="var(--color-expense-solid)"
                currency={settings.currency}
              />
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <div>
                <h3 className="card-title">Income Source Distribution</h3>
                <p className="card-subtitle">Share of total earnings in selected range</p>
              </div>
            </div>
            {incomeCats.length === 0 ? (
              <p className="text-muted text-sm">No income entries in selected range.</p>
            ) : (
              <div className="stack-sm">
                {incomeCats.map((item) => {
                  const pct = income > 0 ? Math.round((item.amount / income) * 100) : 0;
                  return (
                    <div key={item.category}>
                      <div className="row-between text-sm mb-2">
                        <span className="font-semibold">{item.category}</span>
                        <span className="text-muted">
                          {formatCurrency(item.amount, settings.currency)} ({pct}%)
                        </span>
                      </div>
                      <ProgressBar percent={pct} tone="income" />
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
