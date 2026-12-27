export default function SummaryCard({
  label,
  value,
  helper,
  icon: Icon,
  tone = "neutral",
  valueTone = "default",
}) {
  return (
    <div className="kpi-card">
      <div className="kpi-top">
        <span className="kpi-label">{label}</span>
        {Icon && (
          <span className={`kpi-icon ${tone}`} aria-hidden="true">
            <Icon size={16} />
          </span>
        )}
      </div>
      <div className={`kpi-value ${valueTone !== "default" ? valueTone : ""}`}>
        {value}
      </div>
      {helper && <span className="kpi-helper">{helper}</span>}
    </div>
  );
}
