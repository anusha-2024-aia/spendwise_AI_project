import { Pencil, Trash2 } from "lucide-react";
import Badge from "../common/Badge";
import { formatCurrency, formatDate } from "../../data/constants";

export default function TransactionTable({
  transactions,
  currency,
  dateFormat,
  showTypeColumn = true,
  onEdit,
  onDelete,
}) {
  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th>Transaction</th>
            <th>Category</th>
            {showTypeColumn && <th>Type</th>}
            <th>Date</th>
            <th className="text-right">Amount</th>
            <th className="text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((tx) => (
            <tr key={tx.id}>
              <td>
                <div className="tx-title-cell">{tx.title}</div>
                {tx.paymentMethod && (
                  <div className="tx-note-sub">
                    {tx.paymentMethod}
                    {tx.description ? ` • ${tx.description}` : ""}
                  </div>
                )}
              </td>
              <td>
                <Badge tone={tx.type === "income" ? "income" : "neutral"}>
                  {tx.category}
                </Badge>
              </td>
              {showTypeColumn && (
                <td>
                  <Badge tone={tx.type === "income" ? "income" : "expense"}>
                    {tx.type === "income" ? "Income" : "Expense"}
                  </Badge>
                </td>
              )}
              <td className="text-muted">{formatDate(tx.date, dateFormat)}</td>
              <td
                className={`text-right ${
                  tx.type === "income" ? "amount-income" : "amount-expense"
                }`}
              >
                {tx.type === "income" ? "+" : "-"}
                {formatCurrency(tx.amount, currency)}
              </td>
              <td className="text-right">
                <div style={{ display: "inline-flex", gap: 4 }}>
                  <button
                    type="button"
                    className="action-icon-btn"
                    title="Edit transaction"
                    aria-label={`Edit ${tx.title}`}
                    onClick={() => onEdit(tx)}
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    type="button"
                    className="action-icon-btn danger"
                    title="Delete transaction"
                    aria-label={`Delete ${tx.title}`}
                    onClick={() => onDelete(tx)}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
