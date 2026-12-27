import { ArrowLeftRight } from "lucide-react";
import Badge from "../common/Badge";
import EmptyState from "../common/EmptyState";
import { formatCurrency, formatDate } from "../../data/constants";

export default function RecentTransactionsCard({
  transactions,
  currency,
  dateFormat,
  onViewAll,
  onAddExpense,
}) {
  const recent = [...transactions]
    .sort((a, b) => (b.date || "").localeCompare(a.date || ""))
    .slice(0, 6);

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h3 className="card-title">Recent Transactions</h3>
          <p className="card-subtitle">Your latest recorded activity</p>
        </div>
        <button type="button" className="link-btn" onClick={onViewAll}>
          View All Transactions
        </button>
      </div>

      {recent.length === 0 ? (
        <EmptyState
          compact
          icon={ArrowLeftRight}
          title="No transactions yet"
          description="Add your first income or expense to start tracking your cashflow."
          action={
            <button type="button" className="btn btn-primary btn-sm" onClick={onAddExpense}>
              Add Transaction
            </button>
          }
        />
      ) : (
        <div className="table-wrap">
          <table className="data-table" style={{ minWidth: 440 }}>
            <thead>
              <tr>
                <th>Transaction</th>
                <th>Category</th>
                <th>Date</th>
                <th className="text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((tx) => (
                <tr key={tx.id}>
                  <td className="tx-title-cell">{tx.title}</td>
                  <td>
                    <Badge tone={tx.type === "income" ? "income" : "neutral"}>
                      {tx.category}
                    </Badge>
                  </td>
                  <td className="text-muted">{formatDate(tx.date, dateFormat)}</td>
                  <td
                    className={`text-right ${
                      tx.type === "income" ? "amount-income" : "amount-expense"
                    }`}
                  >
                    {tx.type === "income" ? "+" : "-"}
                    {formatCurrency(tx.amount, currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
