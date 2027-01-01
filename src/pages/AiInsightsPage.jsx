import { useEffect, useState } from "react";
import { Lightbulb, AlertTriangle, Sparkles, TrendingUp } from "lucide-react";
import Badge from "../components/common/Badge";
import EmptyState from "../components/common/EmptyState";
import { formatCurrency } from "../data/constants";
import { aiApi, analyticsApi } from "../services/api";
import { buildInsights, getCurrentMonthKey, getFullMonthLabel } from "../utils/finance";

export default function AiInsightsPage({
  transactions,
  budgets,
  settings,
  isAuthenticated,
  onNavigate,
}) {
  const [serverInsights, setServerInsights] = useState(null);
  const [aiSummary, setAiSummary] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");

  useEffect(() => {
    if (!isAuthenticated || transactions.length === 0) {
      setServerInsights(null);
      setAiSummary("");
      setAiError("");
      return;
    }

    let cancelled = false;
    analyticsApi
      .insights()
      .then((data) => {
        if (!cancelled && data?.insights) setServerInsights(data.insights);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, transactions, budgets]);

  async function handleGenerateGeminiInsights() {
    setAiLoading(true);
    setAiError("");
    try {
      const data = await aiApi.insights();
      if (data?.insights) setServerInsights(data.insights);
      setAiSummary(data?.aiSummary || "");
    } catch (err) {
      setAiError(err.message || "Could not generate Gemini insights right now.");
    } finally {
      setAiLoading(false);
    }
  }

  const insights = serverInsights || buildInsights(transactions, budgets);
  const currentLabel = getFullMonthLabel(getCurrentMonthKey());

  return (
    <div className="stack-md">
      <div className="page-header" style={{ marginBottom: 4 }}>
        <div>
          <h2 className="page-heading">AI Spending Insights</h2>
          <p className="page-subtitle">
            Automated summaries and recommendations computed from your recorded data.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => onNavigate("ai-assistant")}
        >
          <Sparkles size={15} /> Ask AI Assistant
        </button>
      </div>

      {transactions.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={Lightbulb}
            title="Insights will unlock once you add transactions"
            description="Record at least a few expenses and income entries so SpendWise AI can analyze your spending habits, detect unusual jumps, and compare month-over-month totals."
            action={
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onNavigate("transactions")}
              >
                Add Transactions
              </button>
            }
          />
        </div>
      ) : (
        <>
          <div className="card">
            <div className="row-between mb-2">
              <div className="row-gap">
                <span className="kpi-icon neutral">
                  <Sparkles size={16} />
                </span>
                <div>
                  <h3 className="card-title">Personalized Gemini AI Recommendations</h3>
                  <p className="text-xs text-muted">
                    {isAuthenticated
                      ? "Generated on demand from your live MongoDB spending data."
                      : "Sign in to generate live recommendations with Gemini API."}
                  </p>
                </div>
              </div>
              {isAuthenticated && (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={aiLoading}
                  onClick={handleGenerateGeminiInsights}
                >
                  {aiLoading ? "Generating..." : aiSummary ? "Refresh AI Advice" : "Generate AI Advice"}
                </button>
              )}
            </div>
            {aiError && <div className="alert alert-error mt-2">{aiError}</div>}
            {aiSummary ? (
              <div
                className="text-secondary text-sm mt-2"
                style={{ whiteSpace: "pre-line", lineHeight: 1.65 }}
              >
                {aiSummary}
              </div>
            ) : (
              <p className="text-muted text-sm mt-2">
                Click <strong>Generate AI Advice</strong> to receive 3 practical suggestions based on
                your real spending and budgets.
              </p>
            )}
          </div>

          {/* Monthly summary banner */}
          <div className="card">
            <div className="row-between">
              <div>
                <div className="text-xs font-semibold text-muted">{currentLabel} Summary</div>
                <h3 className="page-heading mt-1" style={{ fontSize: 19 }}>
                  {insights.overallChangePct === null
                    ? `Total spending this month is ${formatCurrency(
                        insights.currentTotals.expenses,
                        settings.currency
                      )}.`
                    : `Your overall spending is ${Math.abs(insights.overallChangePct)}% ${
                        insights.overallChangePct >= 0 ? "higher" : "lower"
                      } than last month.`}
                </h3>
                <p className="text-secondary text-sm mt-1">
                  Income: {formatCurrency(insights.currentTotals.income, settings.currency)} •
                  Expenses: {formatCurrency(insights.currentTotals.expenses, settings.currency)} •
                  Savings rate: {insights.savingsRate}%
                </p>
              </div>
              <Badge tone={insights.savingsRate >= 20 ? "income" : "warning"}>
                {insights.savingsRate >= 20 ? "Healthy Cashflow" : "Watch Spending"}
              </Badge>
            </div>
          </div>

          {/* Insight cards */}
          <div className="grid-2">
            <div className="card">
              <div className="row-gap mb-2">
                <span className="kpi-icon warning">
                  <AlertTriangle size={16} />
                </span>
                <h3 className="card-title">Unusual Expense Indicators</h3>
              </div>
              {insights.unusual.length === 0 ? (
                <p className="text-secondary text-sm">
                  No major category spikes (20%+ month-over-month) were detected in your current
                  data.
                </p>
              ) : (
                <div className="stack-sm">
                  {insights.unusual.map((item) => (
                    <div
                      key={item.category}
                      className="alert alert-warning row-between"
                    >
                      <span>
                        <strong>{item.category}</strong> spending increased by{" "}
                        <strong>+{item.changePct}%</strong> vs last month.
                      </span>
                      <span className="font-bold">
                        {formatCurrency(item.current, settings.currency)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="card">
              <div className="row-gap mb-2">
                <span className="kpi-icon neutral">
                  <TrendingUp size={16} />
                </span>
                <h3 className="card-title">Budget Recommendations</h3>
              </div>
              {insights.exceededBudgets.length > 0 ? (
                <div className="stack-sm">
                  {insights.exceededBudgets.map((b) => (
                    <div key={b.id} className="alert alert-error">
                      <span>
                        <strong>{b.category}</strong> exceeded its budget (
                        {formatCurrency(b.spent, settings.currency)} of{" "}
                        {formatCurrency(b.limit, settings.currency)}). Consider pausing non-essential
                        purchases in this category.
                      </span>
                    </div>
                  ))}
                </div>
              ) : insights.topCategory ? (
                <p className="text-secondary text-sm">
                  Your largest expense category this month is{" "}
                  <strong>{insights.topCategory.category}</strong> (
                  {formatCurrency(insights.topCategory.amount, settings.currency)}). Keeping a
                  dedicated monthly budget for it helps prevent end-of-month surprises.
                </p>
              ) : (
                <p className="text-secondary text-sm">
                  Add expense entries this month to generate category-wise budget recommendations.
                </p>
              )}
            </div>
          </div>

          {/* Comparison table & habit analysis */}
          <div className="grid-2">
            <div className="card">
              <h3 className="card-title mb-3">Spending Habit Analysis</h3>
              <div className="stack-sm">
                <div
                  style={{
                    padding: 12,
                    borderRadius: 8,
                    backgroundColor: "var(--color-bg)",
                    border: "1px solid var(--color-border)",
                  }}
                >
                  <div className="font-semibold text-sm">Top Category Concentration</div>
                  <p className="text-muted text-xs mt-1">
                    {insights.topCategory
                      ? `${insights.topCategory.category} represents ${Math.round(
                          (insights.topCategory.amount /
                            Math.max(1, insights.currentTotals.expenses)) *
                            100
                        )}% of your spending this month.`
                      : "Add expenses to calculate category concentration."}
                  </p>
                </div>
                <div
                  style={{
                    padding: 12,
                    borderRadius: 8,
                    backgroundColor: "var(--color-bg)",
                    border: "1px solid var(--color-border)",
                  }}
                >
                  <div className="font-semibold text-sm">Savings Habit Check</div>
                  <p className="text-muted text-xs mt-1">
                    {insights.currentTotals.income === 0
                      ? "Add your monthly income to compute your savings ratio."
                      : `You are currently saving ${insights.savingsRate}% of your recorded income this month.`}
                  </p>
                </div>
              </div>
            </div>

            <div className="card">
              <h3 className="card-title mb-3">Comparison with Previous Month</h3>
              {insights.comparison.length === 0 ? (
                <p className="text-muted text-sm">
                  Add expenses for this month and last month to compare categories side-by-side.
                </p>
              ) : (
                <div className="stack-sm">
                  {insights.comparison.map((row) => (
                    <div
                      key={row.category}
                      className="row-between text-sm"
                      style={{
                        padding: "8px 0",
                        borderBottom: "1px solid var(--color-border)",
                      }}
                    >
                      <span className="font-semibold">{row.category}</span>
                      <span>
                        <strong>{formatCurrency(row.current, settings.currency)}</strong>{" "}
                        {row.changePct !== null ? (
                          <span
                            className={
                              row.changePct > 0
                                ? "text-expense text-xs font-semibold"
                                : "text-income text-xs font-semibold"
                            }
                          >
                            ({row.changePct > 0 ? "+" : ""}
                            {row.changePct}%)
                          </span>
                        ) : (
                          <span className="text-muted text-xs">(new)</span>
                        )}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
