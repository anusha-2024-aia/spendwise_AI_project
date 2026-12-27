import { formatCurrency } from "../../data/constants";

// Grouped bar chart comparing monthly Income vs Expenses
export default function MonthlyComparisonChart({ data, currency = "INR" }) {
  const width = 520;
  const height = 205;
  const padLeft = 44;
  const padRight = 14;
  const padTop = 18;
  const padBottom = 30;
  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;

  const maxVal = Math.max(
    1000,
    ...data.map((d) => Math.max(d.income || 0, d.expenses || 0))
  );
  const slotW = innerW / Math.max(1, data.length);
  const barW = Math.min(18, slotW * 0.28);

  return (
    <div className="chart-container">
      <svg viewBox={`0 0 ${width} ${height}`} className="chart-svg" role="img">
        {[0, 0.5, 1].map((t) => {
          const val = Math.round(maxVal * t);
          const y = padTop + innerH - t * innerH;
          return (
            <g key={t}>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke="var(--color-border)"
                strokeDasharray="3 3"
              />
              <text
                x={padLeft - 6}
                y={y + 4}
                textAnchor="end"
                fontSize="10"
                fill="var(--color-text-muted)"
              >
                {val >= 1000 ? `${Math.round(val / 1000)}k` : val}
              </text>
            </g>
          );
        })}

        {data.map((d, i) => {
          const cx = padLeft + i * slotW + slotW / 2;
          const incH = (d.income / maxVal) * innerH;
          const expH = (d.expenses / maxVal) * innerH;
          return (
            <g key={d.key || d.label}>
              <rect
                x={cx - barW - 2}
                y={padTop + innerH - incH}
                width={barW}
                height={Math.max(d.income > 0 ? 3 : 0, incH)}
                rx="4"
                fill="var(--color-income-solid)"
              >
                <title>{`${d.label} Income: ${formatCurrency(d.income, currency)}`}</title>
              </rect>
              <rect
                x={cx + 2}
                y={padTop + innerH - expH}
                width={barW}
                height={Math.max(d.expenses > 0 ? 3 : 0, expH)}
                rx="4"
                fill="var(--color-expense-solid)"
              >
                <title>{`${d.label} Expenses: ${formatCurrency(d.expenses, currency)}`}</title>
              </rect>
              <text
                x={cx}
                y={height - 8}
                textAnchor="middle"
                fontSize="11"
                fill="var(--color-text-muted)"
              >
                {d.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
