import { useEffect, useState } from "react";
import { LineChart, TrendingUp, Info, Gauge } from "lucide-react";
import SummaryCard from "../components/dashboard/SummaryCard";
import SimpleLineChart from "../components/charts/SimpleLineChart";
import EmptyState from "../components/common/EmptyState";
import { formatCurrency } from "../data/constants";
import { analyticsApi } from "../services/api";
import { buildPrediction } from "../utils/finance";

export default function PredictionsPage({
  transactions,
  overallBudgetLimit,
  settings,
  isAuthenticated,
  onNavigate,
  onLoadDemo,
}) {
  const [serverPrediction, setServerPrediction] = useState(undefined);

  useEffect(() => {
    if (!isAuthenticated) {
      setServerPrediction(undefined);
      return;
    }
    let cancelled = false;
    analyticsApi
      .predictions()
      .then((data) => {
        if (!cancelled) {
          setServerPrediction(data?.hasEnoughData ? data.prediction : null);
        }
      })
      .catch(() => {
        if (!cancelled) setServerPrediction(undefined);
      });
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, transactions]);

  const prediction =
    isAuthenticated && serverPrediction !== undefined
      ? serverPrediction
      : buildPrediction(transactions);

  return (
    <div className="stack-md">
      <div className="page-header" style={{ marginBottom: 4 }}>
        <div>
          <h2 className="page-heading">Monthly Expense Prediction</h2>
          <p className="page-subtitle">
            Estimated end-of-month spending based on your historical recorded expenses.
          </p>
        </div>
        {prediction && <span className="badge badge-primary">Forecast estimates only</span>}
      </div>

      {!prediction ? (
        <div className="card">
          <EmptyState
            icon={LineChart}
            title="More historical data is needed for predictions"
            description="SpendWise AI requires expense entries from at least 2 different months before generating statistical estimates. No fabricated forecasts are shown."
            action={
              <div className="row-gap" style={{ justifyContent: "center" }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => onNavigate("transactions")}
                >
                  Add Historical Expenses
                </button>
                {!isAuthenticated && (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={onLoadDemo}
                  >
                    Preview with Sample Data
                  </button>
                )}
              </div>
            }
          />
        </div>
      ) : (
        <>
          <div className="grid-3">
            <SummaryCard
              label="Estimated End-of-Month Spend"
              value={`~${formatCurrency(prediction.estimatedEndOfMonth, settings.currency)}`}
              helper={
                overallBudgetLimit > 0
                  ? prediction.estimatedEndOfMonth <= overallBudgetLimit
                    ? `${formatCurrency(
                        overallBudgetLimit - prediction.estimatedEndOfMonth,
                        settings.currency
                      )} below monthly budget`
                    : `${formatCurrency(
                        prediction.estimatedEndOfMonth - overallBudgetLimit,
                        settings.currency
                      )} above monthly budget`
                  : `Avg monthly: ${formatCurrency(prediction.avgMonthly, settings.currency)}`
              }
              icon={LineChart}
              tone="neutral"
            />
            <SummaryCard
              label="Actual Spent (This Month)"
              value={formatCurrency(prediction.currentSpent, settings.currency)}
              valueTone="expense"
              helper={`${prediction.daysRemaining} day(s) remaining in month`}
              icon={TrendingUp}
              tone="expense"
            />
            <SummaryCard
              label="Model Confidence"
              value={prediction.confidence}
              helper={`Calculated from ${prediction.monthsCount} month(s) of records`}
              icon={Gauge}
              tone="neutral"
            />
          </div>

          <div className="grid-dashboard-charts">
            <div className="card">
              <div className="card-header">
                <div>
                  <h3 className="card-title">Historical Actual vs Estimated Spending</h3>
                  <p className="card-subtitle">
                    Solid line shows recorded spending; dashed line shows month-end estimate.
                  </p>
                </div>
              </div>
              <SimpleLineChart
                data={prediction.series}
                valueKey="expenses"
                color="var(--color-text)"
                predictedPoint={{
                  label: "Est.",
                  expenses: prediction.estimatedEndOfMonth,
                }}
                currency={settings.currency}
              />
            </div>

            <div className="card">
              <div className="card-header">
                <div>
                  <h3 className="card-title">Category-wise Estimates</h3>
                  <p className="card-subtitle">Average monthly spend per category</p>
                </div>
              </div>
              <div className="stack-sm">
                {prediction.categoryEstimates.slice(0, 6).map((item) => (
                  <div
                    key={item.category}
                    className="row-between text-sm"
                    style={{
                      padding: "8px 0",
                      borderBottom: "1px solid var(--color-border)",
                    }}
                  >
                    <span className="font-semibold">{item.category}</span>
                    <span className="text-muted">
                      ~{formatCurrency(item.estimated, settings.currency)} (Est.)
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="alert alert-info">
            <Info size={17} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>
              <strong>About Prediction Confidence & Limitations:</strong> These estimates use a
              simple statistical average combined with your current month's spending pace — they
              are not guaranteed outcomes. Sudden one-time expenses (travel, fees, medical bills)
              cannot be predicted from past averages. Machine-learning and Gemini AI enhancements
              can be connected in the backend phase.
            </span>
          </div>
        </>
      )}
    </div>
  );
}
