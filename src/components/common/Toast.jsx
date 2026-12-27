import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

export default function Toast({ toast, onClose }) {
  if (!toast) return null;

  const Icon =
    toast.type === "success"
      ? CheckCircle2
      : toast.type === "error"
      ? AlertCircle
      : Info;

  return (
    <div className={`toast ${toast.type || "info"}`} role="status" aria-live="polite">
      <Icon size={17} />
      <span style={{ flex: 1 }}>{toast.message}</span>
      <button
        type="button"
        onClick={onClose}
        aria-label="Dismiss notification"
        style={{ background: "none", border: "none", color: "inherit", display: "inline-flex" }}
      >
        <X size={15} />
      </button>
    </div>
  );
}
