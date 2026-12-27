import { formatCurrency } from "../../data/constants";

export default function TopCategoriesCard({ categories, currency }) {
  const top = categories.slice(0, 4);

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h3 className="card-title">Top Spending Categories</h3>
          <p className="card-subtitle">Highest expense areas in selected range</p>
        </div>
      </div>

      {top.length === 0 ? (
        <p className="text-muted text-sm" style={{ padding: "10px 0" }}>
          Add expense entries to see your top spending categories.
        </p>
      ) : (
        <div className="stack-sm">
          {top.map((item) => (
            <div
              key={item.category}
              className="row-between"
              style={{
                padding: "10px 12px",
                borderRadius: "8px",
                backgroundColor: "var(--color-bg)",
                border: "1px solid var(--color-border)",
              }}
            >
              <span className="text-sm font-semibold">{item.category}</span>
              <span className="text-sm font-bold">{formatCurrency(item.amount, currency)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
