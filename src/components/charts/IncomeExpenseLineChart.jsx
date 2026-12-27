import { formatCurrency } from "../../data/constants";

// Lightweight responsive SVG dual-line chart for Income vs Expenses
export default function IncomeExpenseLineChart({ data, currency = "INR" }) {
  const width = 560;
  const height = 210;
  const padLeft = 48;
  const padRight = 18;
  const padTop = 18;
  const padBottom = 30;
  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;

  const maxVal = Math.max(
    1000,
    ...data.map((d) => Math.max(d.income || 0, d.expenses || 0))
  );
  const steps = 4;

  const xFor = (i) =>
    data.length <= 1 ? padLeft + innerW / 2 : padLeft + (i * innerW) / (data.length - 1);
  const yFor = (val) => padTop + innerH - (val / maxVal) * innerH;

  const incomePoints = data.map((d, i) => `${xFor(i)},${yFor(d.income)}`).join(" ");
  const expensePoints = data.map((d, i) => `${xFor(i)},${yFor(d.expenses)}`).join(" ");

  return (
    <div className="chart-container">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="chart-svg"
        role="img"
        aria-label="Income versus Expenses line chart"
      >
        {/* Horizontal grid lines */}
        {Array.from({ length: steps + 1 }).map((_, idx) => {
          const val = Math.round((maxVal / steps) * (steps - idx));
          const y = yFor(val);
          return (
            <g key={idx}>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke="var(--color-border)"
                strokeDasharray="3 3"
              />
              <text
                x={padLeft - 8}
                y={y + 4}
                textAnchor="end"
                fontSize="10.5"
                fill="var(--color-text-muted)"
              >
                {val >= 1000 ? `${Math.round(val / 1000)}k` : val}
              </text>
            </g>
          );
        })}

        {/* Lines */}
        <polyline
          fill="none"
          stroke="var(--color-income-solid)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={incomePoints}
        />
        <polyline
          fill="none"
          stroke="var(--color-expense-solid)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={expensePoints}
        />

        {/* Data points & X labels */}
        {data.map((d, i) => (
          <g key={d.key || d.label}>
            <circle cx={xFor(i)} cy={yFor(d.income)} r="3.5" fill="var(--color-income-solid)">
              <title>{`${d.label} Income: ${formatCurrency(d.income, currency)}`}</title>
            </circle>
            <circle cx={xFor(i)} cy={yFor(d.expenses)} r="3.5" fill="var(--color-expense-solid)">
              <title>{`${d.label} Expenses: ${formatCurrency(d.expenses, currency)}`}</title>
            </circle>
            <text
              x={xFor(i)}
              y={height - 8}
              textAnchor="middle"
              fontSize="11"
              fill="var(--color-text-muted)"
            >
              {d.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
