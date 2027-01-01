import { useState } from "react";
import { Plus, TrendingDown, LineChart, Tag } from "lucide-react";
import SummaryCard from "../components/dashboard/SummaryCard";
import SimpleLineChart from "../components/charts/SimpleLineChart";
import TransactionTable from "../components/transactions/TransactionTable";
import EmptyState from "../components/common/EmptyState";
import ConfirmDialog from "../components/common/ConfirmDialog";
import { EXPENSE_CATEGORIES, formatCurrency } from "../data/constants";
import {
  getCategoryTotals,
  getCurrentMonthKey,
  getMonthKey,
  getMonthlySeries,
} from "../utils/finance";

export default function ExpensesPage({
  transactions,
  overallBudgetLimit,
  settings,
  expenseCategories = EXPENSE_CATEGORIES,
  onAddTransaction,
  onEditTransaction,
  onDeleteTransaction,
}) {
  const [pendingDelete, setPendingDelete] = useState(null);

  const expenseTxs = [...transactions]
    .filter((tx) => tx.type === "expense")
    .sort((a, b) => (b.date || "").localeCompare(a.date || ""));

  const totalExpenses = expenseTxs.reduce((sum, tx) => sum + (Number(tx.amount) || 0), 0);
  const currentMonthKey = getCurrentMonthKey();
  const currentMonthTxs = expenseTxs.filter((tx) => getMonthKey(tx.date) === currentMonthKey);
  const monthlyExpenses = currentMonthTxs.reduce(
    (sum, tx) => sum + (Number(tx.amount) || 0),
    0
  );

  const categoryTotals = getCategoryTotals(currentMonthTxs, "expense");
  const highestCategory = categoryTotals[0];
  const monthlySeries = getMonthlySeries(transactions, 6);

  return (
    <div className="stack-md">
      <div className="page-header" style={{ marginBottom: 4 }}>
        <div>
          <h2 className="page-heading">Expense Management</h2>
          <p className="page-subtitle">
            Monitor category-wise spending and identify where your money goes.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => onAddTransaction("expense", "expenses")}
        >
          <Plus size={16} /> Add Expense
        </button>
      </div>

      {/* KPI cards */}
      <div className="grid-3">
        <SummaryCard
          label="Total Expenses"
          value={formatCurrency(totalExpenses, settings.currency)}
          valueTone="expense"
          helper={`${expenseTxs.length} recorded entries`}
          icon={TrendingDown}
          tone="expense"
        />
        <SummaryCard
          label="This Month Expenses"
          value={formatCurrency(monthlyExpenses, settings.currency)}
          valueTone="expense"
          helper={
            overallBudgetLimit > 0
              ? monthlyExpenses <= overallBudgetLimit
                ? `${formatCurrency(
                    overallBudgetLimit - monthlyExpenses,
                    settings.currency
                  )} under budget`
                : `${formatCurrency(
                    monthlyExpenses - overallBudgetLimit,
                    settings.currency
                  )} over budget`
              : "Current calendar month"
          }
          icon={LineChart}
          tone="expense"
        />
        <SummaryCard
          label="Highest Spending Category"
          value={highestCategory ? highestCategory.category : "None yet"}
          helper={
            highestCategory
              ? `${formatCurrency(highestCategory.amount, settings.currency)} (${Math.round(
                  (highestCategory.amount / Math.max(1, monthlyExpenses)) * 100
                )}% this month)`
              : "Add expenses this month"
          }
          icon={Tag}
          tone="neutral"
        />
      </div>

      {/* Category tiles + Trend chart */}
      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Category-wise Spending (This Month)</h3>
              <p className="card-subtitle">All 8 expense categories</p>
            </div>
          </div>

          <div className="category-mini-grid">
            {expenseCategories.map((cat) => {
              const amount = categoryTotals.find((c) => c.category === cat)?.amount || 0;
              return (
                <div key={cat} className="category-mini-tile">
                  <span className="font-semibold text-secondary">{cat}</span>
                  <span className={amount > 0 ? "text-expense font-bold" : "text-muted font-semibold"}>
                    {formatCurrency(amount, settings.currency)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Monthly Expense Trend</h3>
              <p className="card-subtitle">Last 6 months spending pattern</p>
            </div>
          </div>

          {expenseTxs.length === 0 ? (
            <EmptyState
              compact
              icon={LineChart}
              title="No expense trend yet"
              description="Your monthly trend line will appear once you add expenses."
            />
          ) : (
            <SimpleLineChart
              data={monthlySeries}
              valueKey="expenses"
              color="var(--color-expense-solid)"
              currency={settings.currency}
            />
          )}
        </div>
      </div>

      {/* Expense History */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Expense History</h3>
        </div>
        {expenseTxs.length === 0 ? (
          <EmptyState
            icon={TrendingDown}
            title="No expenses recorded yet"
            description="Add your daily expenses across Food, Bills, Travel, Education, and more."
            action={
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onAddTransaction("expense", "expenses")}
              >
                <Plus size={15} /> Add First Expense
              </button>
            }
          />
        ) : (
          <TransactionTable
            transactions={expenseTxs}
            currency={settings.currency}
            dateFormat={settings.dateFormat}
            showTypeColumn={false}
            onEdit={(tx) => onEditTransaction(tx, "expenses")}
            onDelete={(tx) => setPendingDelete(tx)}
          />
        )}
      </div>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete Expense Record"
        message={
          pendingDelete
            ? `Are you sure you want to delete "${pendingDelete.title}"?`
            : ""
        }
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          onDeleteTransaction(pendingDelete.id);
          setPendingDelete(null);
        }}
      />
    </div>
  );
}
