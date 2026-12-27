import { Wallet } from "lucide-react";

export default function Logo({ onClick }) {
  const content = (
    <span className="brand-logo">
      <span className="brand-icon-box" aria-hidden="true">
        <Wallet size={18} strokeWidth={2.2} />
      </span>
      <span>SpendWise AI</span>
    </span>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        style={{ background: "none", border: "none", padding: 0 }}
      >
        {content}
      </button>
    );
  }
  return content;
}
