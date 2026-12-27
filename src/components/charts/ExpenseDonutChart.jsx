import { CHART_COLORS, formatCurrency } from "../../data/constants";

// Lightweight responsive SVG donut chart using stroke-dasharray segments
export default function ExpenseDonutChart({ data, currency = "INR" }) {
  const total = data.reduce((sum, item) => sum + item.amount, 0);
  const size = 148;
  const stroke = 20;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;

  let cumulativeOffset = 0;

  return (
    <div className="donut-layout">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        role="img"
        aria-label="Expense category breakdown donut chart"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--color-surface-alt)"
          strokeWidth={stroke}
        />
        {total > 0 &&
          data.map((item, idx) => {
            const fraction = item.amount / total;
            const segLength = fraction * circumference;
            const dashOffset = -cumulativeOffset;
            cumulativeOffset += segLength;
            return (
              <circle
                key={item.category}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={CHART_COLORS[idx % CHART_COLORS.length]}
                strokeWidth={stroke}
                strokeDasharray={`${segLength} ${circumference}`}
                strokeDashoffset={dashOffset}
                transform={`rotate(-90 ${size / 2} ${size / 2})`}
              >
                <title>
                  {`${item.category}: ${formatCurrency(item.amount, currency)} (${Math.round(
                    fraction * 100
                  )}%)`}
                </title>
              </circle>
            );
          })}
        <text
          x="50%"
          y="47%"
          textAnchor="middle"
          fontSize="15"
          fontWeight="700"
          fill="var(--color-text)"
        >
          {formatCurrency(total, currency)}
        </text>
        <text
          x="50%"
          y="60%"
          textAnchor="middle"
          fontSize="10.5"
          fill="var(--color-text-muted)"
        >
          Total
        </text>
      </svg>

      <div className="donut-list">
        {data.slice(0, 5).map((item, idx) => {
          const pct = total > 0 ? Math.round((item.amount / total) * 100) : 0;
          return (
            <div key={item.category} className="donut-list-item">
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                <span
                  className="legend-dot"
                  style={{
                    backgroundColor: CHART_COLORS[idx % CHART_COLORS.length],
                    marginRight: 0,
                  }}
                />
                <span>{item.category}</span>
              </span>
              <span className="font-semibold">
                {formatCurrency(item.amount, currency)}{" "}
                <span className="text-muted text-xs">({pct}%)</span>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
