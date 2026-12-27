import { Wallet } from "lucide-react";
import ProgressBar from "../common/ProgressBar";
import EmptyState from "../common/EmptyState";
import { formatCurrency } from "../../data/constants";
import { getBudgetStatus } from "../../utils/finance";

export default function BudgetProgressCard({
  overallBudgetLimit,
  overallSpent,
  budgets,
  categorySpentMap,
  currency,
  onManage,
}) {
  const hasAnyBudget = overallBudgetLimit > 0 || budgets.length > 0;

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h3 className="card-title">Budget Progress</h3>
          <p className="card-subtitle">Monthly utilization snapshot</p>
        </div>
        <button type="button" className="link-btn" onClick={onManage}>
          Manage
        </button>
      </div>

      {!hasAnyBudget ? (
        <EmptyState
          compact
          icon={Wallet}
          title="No budgets created yet"
          description="Set a monthly spending limit to track your progress here."
          action={
            <button type="button" className="btn btn-secondary btn-sm" onClick={onManage}>
              Create First Budget
            </button>
          }
        />
      ) : (
        <div className="stack-md">
          {overallBudgetLimit > 0 && (() => {
            const st = getBudgetStatus(overallSpent, overallBudgetLimit);
            return (
              <div>
                <div className="row-between text-sm mb-2">
                  <span className="font-semibold">Overall Monthly Budget</span>
                  <span className="text-muted">
                    {formatCurrency(overallSpent, currency)} /{" "}
                    {formatCurrency(overallBudgetLimit, currency)}
                  </span>
                </div>
                <ProgressBar
                  percent={st.percent}
                  tone={st.tone === "income" ? "primary" : st.tone}
                />
              </div>
            );
          })()}

          {budgets.slice(0, 4).map((b) => {
            const spent = categorySpentMap[b.category] || 0;
            const st = getBudgetStatus(spent, b.limit);
            return (
              <div key={b.id}>
                <div className="row-between text-sm mb-2">
                  <span className="font-semibold">{b.category}</span>
                  <span
                    className={
                      st.tone === "expense"
                        ? "text-expense font-semibold"
                        : st.tone === "warning"
                        ? "text-warning font-semibold"
                        : "text-muted"
                    }
                  >
                    {formatCurrency(spent, currency)} / {formatCurrency(b.limit, currency)} ({st.percent}%)
                  </span>
                </div>
                <ProgressBar percent={st.percent} tone={st.tone} />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
