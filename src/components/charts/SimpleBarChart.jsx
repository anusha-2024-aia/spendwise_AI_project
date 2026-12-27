import { formatCurrency } from "../../data/constants";

// Single-series bar chart (used for Income Trends & Weekly Spending Patterns)
export default function SimpleBarChart({
  data,
  valueKey = "value",
  color = "var(--color-income-solid)",
  highlightMax = false,
  currency = "INR",
}) {
  const width = 460;
  const height = 190;
  const padLeft = 40;
  const padRight = 14;
  const padTop = 18;
  const padBottom = 30;
  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;

  const values = data.map((d) => Number(d[valueKey]) || 0);
  const maxVal = Math.max(100, ...values);
  const slotW = innerW / Math.max(1, data.length);
  const barW = Math.min(34, slotW * 0.56);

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
          const val = Number(d[valueKey]) || 0;
          const barH = Math.max(val > 0 ? 4 : 0, (val / maxVal) * innerH);
          const x = padLeft + i * slotW + (slotW - barW) / 2;
          const y = padTop + innerH - barH;
          const fill = highlightMax && val === maxVal && val > 0 ? "var(--color-accent)" : color;

          return (
            <g key={d.label}>
              <rect x={x} y={y} width={barW} height={barH} rx="5" fill={fill}>
                <title>{`${d.label}: ${formatCurrency(val, currency)}`}</title>
              </rect>
              <text
                x={padLeft + i * slotW + slotW / 2}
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
