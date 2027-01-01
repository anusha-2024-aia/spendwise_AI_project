import { useState } from "react";
import { Plus, TrendingUp, BarChart3, Award } from "lucide-react";
import SummaryCard from "../components/dashboard/SummaryCard";
import SimpleBarChart from "../components/charts/SimpleBarChart";
import ProgressBar from "../components/common/ProgressBar";
import TransactionTable from "../components/transactions/TransactionTable";
import EmptyState from "../components/common/EmptyState";
import ConfirmDialog from "../components/common/ConfirmDialog";
import { INCOME_CATEGORIES, formatCurrency } from "../data/constants";
import {
  getCategoryTotals,
  getCurrentMonthKey,
  getMonthKey,
  getMonthlySeries,
} from "../utils/finance";

export default function IncomePage({
  transactions,
  settings,
  incomeCategories = INCOME_CATEGORIES,
  onAddTransaction,
  onEditTransaction,
  onDeleteTransaction,
}) {
  const [pendingDelete, setPendingDelete] = useState(null);

  const incomeTxs = [...transactions]
    .filter((tx) => tx.type === "income")
    .sort((a, b) => (b.date || "").localeCompare(a.date || ""));

  const totalIncome = incomeTxs.reduce((sum, tx) => sum + (Number(tx.amount) || 0), 0);
  const currentMonthKey = getCurrentMonthKey();
  const monthlyIncome = incomeTxs
    .filter((tx) => getMonthKey(tx.date) === currentMonthKey)
    .reduce((sum, tx) => sum + (Number(tx.amount) || 0), 0);

  const sources = getCategoryTotals(incomeTxs, "income");
  const primarySource = sources[0];
  const primaryPct =
    primarySource && totalIncome > 0
      ? Math.round((primarySource.amount / totalIncome) * 100)
      : 0;

  const monthlySeries = getMonthlySeries(transactions, 6).map((m) => ({
    label: m.label,
    value: m.income,
  }));

  return (
    <div className="stack-md">
      <div className="page-header" style={{ marginBottom: 4 }}>
        <div>
          <h2 className="page-heading">Income Management</h2>
          <p className="page-subtitle">
            Track salary, freelance projects, scholarships, business, and other earnings.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-income"
          onClick={() => onAddTransaction("income", "income")}
        >
          <Plus size={16} /> Add Income
        </button>
      </div>

      {/* KPI cards */}
      <div className="grid-3">
        <SummaryCard
          label="Total Income"
          value={formatCurrency(totalIncome, settings.currency)}
          valueTone="income"
          helper={`${incomeTxs.length} recorded entries`}
          icon={TrendingUp}
          tone="income"
        />
        <SummaryCard
          label="This Month Income"
          value={formatCurrency(monthlyIncome, settings.currency)}
          valueTone="income"
          helper="Current calendar month"
          icon={BarChart3}
          tone="income"
        />
        <SummaryCard
          label="Primary Source"
          value={primarySource ? `${primarySource.category} (${primaryPct}%)` : "None yet"}
          helper={
            primarySource
              ? formatCurrency(primarySource.amount, settings.currency)
              : "Add an income entry"
          }
          icon={Award}
          tone="neutral"
        />
      </div>

      {/* Charts & Income Sources */}
      <div className="grid-dashboard-charts">
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Income Trends (Last 6 Months)</h3>
              <p className="card-subtitle">Monthly earnings overview</p>
            </div>
          </div>
          {incomeTxs.length === 0 ? (
            <EmptyState
              compact
              icon={BarChart3}
              title="No income trends yet"
              description="Add income records to visualize your monthly earning patterns."
            />
          ) : (
            <SimpleBarChart
              data={monthlySeries}
              valueKey="value"
              color="var(--color-income-solid)"
              currency={settings.currency}
            />
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Income Sources</h3>
              <p className="card-subtitle">Distribution across categories</p>
            </div>
          </div>
          <div className="stack-sm">
            {incomeCategories.map((cat) => {
              const amount = sources.find((s) => s.category === cat)?.amount || 0;
              const pct = totalIncome > 0 ? Math.round((amount / totalIncome) * 100) : 0;
              return (
                <div key={cat}>
                  <div className="row-between text-sm mb-2">
                    <span className="font-semibold">{cat}</span>
                    <span className="text-muted">
                      {formatCurrency(amount, settings.currency)}
                    </span>
                  </div>
                  <ProgressBar percent={pct} tone="income" />
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Income History */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Income History</h3>
        </div>
        {incomeTxs.length === 0 ? (
          <EmptyState
            icon={TrendingUp}
            title="No income recorded yet"
            description="Start by adding your salary, scholarship, freelance, or other income."
            action={
              <button
                type="button"
                className="btn btn-income"
                onClick={() => onAddTransaction("income", "income")}
              >
                <Plus size={15} /> Add First Income
              </button>
            }
          />
        ) : (
          <TransactionTable
            transactions={incomeTxs}
            currency={settings.currency}
            dateFormat={settings.dateFormat}
            showTypeColumn={false}
            onEdit={(tx) => onEditTransaction(tx, "income")}
            onDelete={(tx) => setPendingDelete(tx)}
          />
        )}
      </div>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete Income Record"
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
