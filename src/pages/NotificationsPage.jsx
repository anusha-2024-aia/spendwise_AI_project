import { Bell, AlertTriangle, Lightbulb, Target, Check } from "lucide-react";
import EmptyState from "../components/common/EmptyState";

function formatTimestamp(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function NotificationsPage({
  notifications,
  onMarkAsRead,
  onMarkAllRead,
}) {
  const unreadCount = notifications.filter((n) => !n.read).length;

  function renderIcon(type) {
    if (type === "budget" || type === "unusual") {
      return (
        <span className="notif-icon" style={{ backgroundColor: "var(--color-expense-soft)", color: "var(--color-expense)" }}>
          <AlertTriangle size={16} />
        </span>
      );
    }
    if (type === "goal") {
      return (
        <span className="notif-icon" style={{ backgroundColor: "var(--color-income-soft)", color: "var(--color-income)" }}>
          <Target size={16} />
        </span>
      );
    }
    return (
      <span className="notif-icon" style={{ backgroundColor: "var(--color-info-soft)", color: "var(--color-info)" }}>
        <Lightbulb size={16} />
      </span>
    );
  }

  return (
    <div className="stack-md">
      <div className="page-header" style={{ marginBottom: 4 }}>
        <div>
          <h2 className="page-heading">Notifications</h2>
          <p className="page-subtitle">
            Budget alerts, unusual spending notices, insights, and savings goal reminders.
          </p>
        </div>

        {notifications.length > 0 && unreadCount > 0 && (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onMarkAllRead}
          >
            <Check size={14} /> Mark All as Read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={Bell}
            title="No notifications yet"
            description="Alerts will appear automatically when you exceed a budget threshold or reach a savings goal milestone."
          />
        </div>
      ) : (
        <div className="stack-sm">
          {notifications.map((n) => (
            <div key={n.id} className={`notif-item ${!n.read ? "unread" : ""}`}>
              <div style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
                {renderIcon(n.type)}
                <div>
                  <div className="font-semibold text-sm">
                    {n.title}
                    {!n.read && (
                      <span
                        style={{
                          display: "inline-block",
                          width: 7,
                          height: 7,
                          borderRadius: "50%",
                          backgroundColor: "var(--color-primary)",
                          marginLeft: 7,
                          verticalAlign: "middle",
                        }}
                      />
                    )}
                  </div>
                  <p className="text-secondary text-sm mt-1">{n.message}</p>
                  <div className="text-xs text-muted mt-1">{formatTimestamp(n.timestamp)}</div>
                </div>
              </div>

              {!n.read ? (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => onMarkAsRead(n.id)}
                >
                  Mark as read
                </button>
              ) : (
                <span className="text-xs text-muted font-semibold" style={{ paddingTop: 4 }}>
                  Read
                </span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
