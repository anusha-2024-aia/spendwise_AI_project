export default function ProgressBar({ percent = 0, tone = "primary", size = "md" }) {
  const safePercent = Math.max(0, Math.min(100, Number(percent) || 0));
  return (
    <div className={`progress-track ${size === "lg" ? "lg" : ""}`}>
      <div
        className={`progress-fill ${tone}`}
        style={{ width: `${safePercent}%` }}
      />
    </div>
  );
}
