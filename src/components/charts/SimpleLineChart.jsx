import { formatCurrency } from "../../data/constants";

// Simple single-line chart with optional dashed forecast segment
export default function SimpleLineChart({
  data,
  valueKey = "expenses",
  color = "var(--color-expense-solid)",
  predictedPoint = null,
  currency = "INR",
}) {
  const width = 520;
  const height = 190;
  const padLeft = 44;
  const padRight = 22;
  const padTop = 18;
  const padBottom = 30;
  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;

  const pointsList = predictedPoint ? [...data, predictedPoint] : data;
  const maxVal = Math.max(
    1000,
    ...pointsList.map((d) => Number(d[valueKey]) || 0)
  );

  const xFor = (i) =>
    pointsList.length <= 1
      ? padLeft + innerW / 2
      : padLeft + (i * innerW) / (pointsList.length - 1);
  const yFor = (val) => padTop + innerH - (val / maxVal) * innerH;

  const actualLine = data
    .map((d, i) => `${xFor(i)},${yFor(Number(d[valueKey]) || 0)}`)
    .join(" ");

  return (
    <div className="chart-container">
      <svg viewBox={`0 0 ${width} ${height}`} className="chart-svg" role="img">
        {[0, 0.5, 1].map((t) => {
          const val = Math.round(maxVal * t);
          const y = yFor(val);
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

        <polyline
          fill="none"
          stroke={color}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={actualLine}
        />

        {predictedPoint && data.length > 0 && (
          <line
            x1={xFor(data.length - 1)}
            y1={yFor(Number(data[data.length - 1][valueKey]) || 0)}
            x2={xFor(data.length)}
            y2={yFor(Number(predictedPoint[valueKey]) || 0)}
            stroke="var(--color-accent)"
            strokeWidth="2.5"
            strokeDasharray="5 5"
          />
        )}

        {pointsList.map((d, i) => {
          const isPredicted = predictedPoint && i === pointsList.length - 1;
          const val = Number(d[valueKey]) || 0;
          return (
            <g key={`${d.label}-${i}`}>
              <circle
                cx={xFor(i)}
                cy={yFor(val)}
                r={isPredicted ? "4.5" : "3.5"}
                fill={isPredicted ? "var(--color-accent)" : color}
              >
                <title>{`${d.label}: ${formatCurrency(val, currency)}`}</title>
              </circle>
              <text
                x={xFor(i)}
                y={height - 8}
                textAnchor="middle"
                fontSize="10.5"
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
