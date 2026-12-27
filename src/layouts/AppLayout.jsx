import { useState } from "react";
import {
  LayoutDashboard,
  ArrowLeftRight,
  TrendingUp,
  TrendingDown,
  Wallet,
  BarChart3,
  Sparkles,
  Lightbulb,
  LineChart,
  Target,
  Bell,
  Settings,
  Menu,
  X,
  Database,
  LogOut,
} from "lucide-react";
import Logo from "../components/common/Logo";
import { NAV_ITEMS, getInitials } from "../data/constants";

const ICON_MAP = {
  LayoutDashboard,
  ArrowLeftRight,
  TrendingUp,
  TrendingDown,
  Wallet,
  BarChart3,
  Sparkles,
  Lightbulb,
  LineChart,
  Target,
  Bell,
  Settings,
};

export default function AppLayout({
  currentPage,
  onNavigate,
  user,
  unreadCount,
  isDemoMode,
  onLoadDemo,
  onClearDemo,
  onLogout,
  children,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const activeNav = NAV_ITEMS.find((item) => item.id === currentPage);
  const displayName = user?.name?.trim() || "Guest User";

  function handleNavClick(pageId) {
    onNavigate(pageId);
    setSidebarOpen(false);
  }

  return (
    <div className="app-shell">
      {/* Mobile backdrop overlay */}
      <div
        className={`sidebar-overlay ${sidebarOpen ? "open" : ""}`}
        onClick={() => setSidebarOpen(false)}
      />

      {/* Persistent sidebar */}
      <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="sidebar-brand">
          <Logo onClick={() => handleNavClick("overview")} />
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Main Navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = ICON_MAP[item.icon] || LayoutDashboard;
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`sidebar-link ${isActive ? "active" : ""}`}
                onClick={() => handleNavClick(item.id)}
              >
                <Icon size={17} />
                <span>{item.label}</span>
                {item.id === "notifications" && unreadCount > 0 && (
                  <span className="sidebar-badge">{unreadCount}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer stack-sm">
          {!isDemoMode ? (
            <button
              type="button"
              className="btn btn-secondary btn-sm btn-block"
              onClick={onLoadDemo}
              title="Load temporary sample data to preview charts and interactions"
            >
              <Database size={14} />
              Try Sample Data
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-danger-outline btn-sm btn-block"
              onClick={onClearDemo}
            >
              Clear Sample Data
            </button>
          )}
          <button
            type="button"
            className="sidebar-link"
            onClick={onLogout}
          >
            <LogOut size={16} />
            <span>Back to Landing / Log out</span>
          </button>
        </div>
      </aside>

      {/* Main area */}
      <div className="app-main">
        <header className="top-header">
          <div className="header-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={19} />
            </button>
            <h1 className="header-title">{activeNav?.label || "SpendWise AI"}</h1>
          </div>

          <div className="header-right">
            <button
              type="button"
              className="icon-btn"
              aria-label="Open notifications"
              onClick={() => handleNavClick("notifications")}
            >
              <Bell size={19} />
              {unreadCount > 0 && <span className="notif-dot" />}
            </button>

            <button
              type="button"
              className="header-profile"
              onClick={() => handleNavClick("settings")}
              aria-label="Open profile and settings"
            >
              <span className="avatar-circle">{getInitials(displayName)}</span>
              <span className="header-profile-name">{displayName}</span>
            </button>
          </div>
        </header>

        <main className="page-content">
          {isDemoMode && (
            <div className="demo-banner" role="alert">
              <span>
                <strong>Demonstration Mode:</strong> Temporary sample records from{" "}
                <code>src/data/sampleData.js</code> are loaded so you can preview charts and
                interactions. They are not real user data.
              </span>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={onClearDemo}
              >
                Reset to Empty
              </button>
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
