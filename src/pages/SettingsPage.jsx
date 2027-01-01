import { useState } from "react";
import { Download, ShieldCheck, LogOut, Trash2, Lock, Plus, Tag, X } from "lucide-react";
import ConfirmDialog from "../components/common/ConfirmDialog";
import { CURRENCIES, DATE_FORMATS, getInitials } from "../data/constants";
import { downloadTransactionsCsv } from "../utils/finance";

export default function SettingsPage({
  user,
  settings,
  transactions,
  categories = [],
  isAuthenticated,
  onCreateCategory,
  onDeleteCategory,
  onUpdateProfile,
  onUpdateSettings,
  onChangePassword,
  onLogout,
  onDeleteAllData,
  onNotify,
}) {
  const [editingProfile, setEditingProfile] = useState(false);
  const [nameInput, setNameInput] = useState(user?.name || "");
  const [emailInput, setEmailInput] = useState(user?.email || "");

  const [currentPwd, setCurrentPwd] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [confirmPwd, setConfirmPwd] = useState("");
  const [pwdMsg, setPwdMsg] = useState("");
  const [pwdError, setPwdError] = useState("");

  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const [newCatName, setNewCatName] = useState("");
  const [newCatType, setNewCatType] = useState("expense");
  const [catError, setCatError] = useState("");

  const customCategories = categories.filter((c) => !c.isDefault);

  async function handleAddCategory(e) {
    e.preventDefault();
    setCatError("");
    const trimmed = newCatName.trim();
    if (!trimmed) {
      setCatError("Please enter a category name.");
      return;
    }
    try {
      await onCreateCategory({ name: trimmed, type: newCatType });
      setNewCatName("");
    } catch (err) {
      setCatError(err.message || "Could not add category.");
    }
  }

  const displayName = user?.name?.trim() || "Guest User";
  const displayEmail = user?.email?.trim() || "Not signed in yet";

  async function handleSaveProfile(e) {
    e.preventDefault();
    const ok = await onUpdateProfile({ name: nameInput.trim(), email: emailInput.trim() });
    if (ok !== false) setEditingProfile(false);
  }

  async function handlePasswordSubmit(e) {
    e.preventDefault();
    setPwdMsg("");
    setPwdError("");
    if (!currentPwd || newPwd.length < 8) {
      setPwdError("Enter your current password and a new password (8+ characters).");
      return;
    }
    if (newPwd !== confirmPwd) {
      setPwdError("New password and confirmation do not match.");
      return;
    }
    if (!isAuthenticated) {
      setPwdMsg("Sign in with a real account to update your password in MongoDB.");
      return;
    }
    try {
      await onChangePassword({ currentPassword: currentPwd, newPassword: newPwd });
      setPwdMsg("Password updated securely in the database.");
      setCurrentPwd("");
      setNewPwd("");
      setConfirmPwd("");
    } catch (err) {
      setPwdError(err.message || "Unable to update password.");
    }
  }

  function handleExportData() {
    if (transactions.length === 0) {
      onNotify("No transactions available to export yet.", "error");
      return;
    }
    downloadTransactionsCsv(transactions);
    onNotify("Your data was exported as CSV.", "success");
  }

  return (
    <div className="stack-md">
      <div className="page-header" style={{ marginBottom: 4 }}>
        <div>
          <h2 className="page-heading">User Profile & Settings</h2>
          <p className="page-subtitle">
            Manage your personal details, preferences, security, and data privacy.
          </p>
        </div>
      </div>

      {/* Profile Section */}
      <div className="card">
        <div className="row-between mb-3">
          <div className="row-gap">
            <span className="avatar-circle avatar-lg">{getInitials(displayName)}</span>
            <div>
              <h3 className="card-title" style={{ fontSize: 17 }}>
                {displayName}
              </h3>
              <p className="text-muted text-sm">{displayEmail}</p>
            </div>
          </div>

          {!editingProfile && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setNameInput(user?.name || "");
                setEmailInput(user?.email || "");
                setEditingProfile(true);
              }}
            >
              Edit Profile
            </button>
          )}
        </div>

        <form onSubmit={handleSaveProfile}>
          <div className="form-row-2">
            <div className="form-group">
              <label className="form-label" htmlFor="profile-name">
                Full Name
              </label>
              <input
                id="profile-name"
                type="text"
                className="form-input"
                placeholder="Enter your name"
                value={editingProfile ? nameInput : user?.name || ""}
                disabled={!editingProfile}
                onChange={(e) => setNameInput(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="profile-email">
                Email Address
              </label>
              <input
                id="profile-email"
                type="email"
                className="form-input"
                placeholder="you@example.com"
                value={editingProfile ? emailInput : user?.email || ""}
                disabled={!editingProfile}
                onChange={(e) => setEmailInput(e.target.value)}
              />
            </div>
          </div>

          {editingProfile && (
            <div className="row-gap mt-3" style={{ justifyContent: "flex-end" }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setEditingProfile(false)}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary btn-sm">
                Save Changes
              </button>
            </div>
          )}
        </form>
      </div>

      {/* Preferences Section */}
      <div className="card">
        <h3 className="card-title mb-3">Preferences</h3>

        <div className="grid-3 mb-3">
          <div className="form-group">
            <label className="form-label" htmlFor="pref-currency">
              Currency
            </label>
            <select
              id="pref-currency"
              className="form-select"
              value={settings.currency}
              onChange={(e) => onUpdateSettings({ currency: e.target.value })}
            >
              {Object.entries(CURRENCIES).map(([code, cfg]) => (
                <option key={code} value={code}>
                  {cfg.label}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="pref-theme">
              Theme
            </label>
            <select
              id="pref-theme"
              className="form-select"
              value={settings.theme}
              onChange={(e) => onUpdateSettings({ theme: e.target.value })}
            >
              <option value="light">Light (Default)</option>
              <option value="dark">Dark</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="pref-date">
              Date Format
            </label>
            <select
              id="pref-date"
              className="form-select"
              value={settings.dateFormat}
              onChange={(e) => onUpdateSettings({ dateFormat: e.target.value })}
            >
              {DATE_FORMATS.map((fmt) => (
                <option key={fmt} value={fmt}>
                  {fmt}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="stack-sm">
          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={settings.budgetAlerts}
              onChange={(e) => onUpdateSettings({ budgetAlerts: e.target.checked })}
            />
            <span>Budget threshold alerts (80% & 100%)</span>
          </label>
          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={settings.weeklySummary}
              onChange={(e) => onUpdateSettings({ weeklySummary: e.target.checked })}
            />
            <span>Weekly spending summary reminders</span>
          </label>
        </div>
      </div>

      {/* Security Section */}
      <div className="card">
        <div className="row-gap mb-3">
          <Lock size={17} className="text-secondary" />
          <h3 className="card-title">Security</h3>
        </div>

        {pwdError && <div className="alert alert-error mb-3">{pwdError}</div>}
        {pwdMsg && <div className="alert alert-success mb-3">{pwdMsg}</div>}

        <form className="grid-3 mb-3" onSubmit={handlePasswordSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="sec-current">
              Current Password
            </label>
            <input
              id="sec-current"
              type="password"
              className="form-input"
              placeholder="Current password"
              value={currentPwd}
              onChange={(e) => setCurrentPwd(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="sec-new">
              New Password
            </label>
            <input
              id="sec-new"
              type="password"
              className="form-input"
              placeholder="At least 8 characters"
              value={newPwd}
              onChange={(e) => setNewPwd(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="sec-confirm">
              Confirm Password
            </label>
            <input
              id="sec-confirm"
              type="password"
              className="form-input"
              placeholder="Re-enter new password"
              value={confirmPwd}
              onChange={(e) => setConfirmPwd(e.target.value)}
            />
          </div>
          <div>
            <button type="submit" className="btn btn-primary btn-sm">
              Update Password
            </button>
          </div>
        </form>

        <div className="divider" />

        <div className="row-between">
          <div>
            <div className="font-semibold text-sm">Session</div>
            <p className="text-muted text-xs">Return to the landing page or sign out locally.</p>
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onLogout}>
            <LogOut size={14} /> Log Out
          </button>
        </div>
      </div>

      {/* Custom Categories (MongoDB) */}
      {isAuthenticated && (
        <div className="card">
          <div className="row-gap mb-3">
            <Tag size={17} className="text-secondary" />
            <div>
              <h3 className="card-title">Custom Categories</h3>
              <p className="text-muted text-xs">
                Add your own income or expense categories. Default categories are protected.
              </p>
            </div>
          </div>

          {catError && <div className="alert alert-error mb-3">{catError}</div>}

          <form className="filter-bar mb-3" onSubmit={handleAddCategory}>
            <input
              type="text"
              className="form-input filter-search"
              placeholder="e.g., Subscriptions, Pet Care, Bonus..."
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
            />
            <select
              className="form-select filter-select"
              value={newCatType}
              onChange={(e) => setNewCatType(e.target.value)}
              aria-label="Category type"
            >
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
            <button type="submit" className="btn btn-primary btn-sm">
              <Plus size={14} /> Add Category
            </button>
          </form>

          {customCategories.length === 0 ? (
            <p className="text-muted text-sm">
              No custom categories yet. All 13 default categories are already loaded from MongoDB.
            </p>
          ) : (
            <div className="row-gap">
              {customCategories.map((cat) => (
                <span
                  key={cat.id}
                  className={`badge ${cat.type === "income" ? "badge-income" : "badge-neutral"}`}
                  style={{ padding: "5px 10px" }}
                >
                  {cat.name} ({cat.type})
                  <button
                    type="button"
                    aria-label={`Delete ${cat.name}`}
                    onClick={() => onDeleteCategory(cat.id)}
                    style={{
                      background: "none",
                      border: "none",
                      color: "inherit",
                      display: "inline-flex",
                      padding: 0,
                      marginLeft: 4,
                    }}
                  >
                    <X size={12} />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Privacy & Data Controls */}
      <div className="card">
        <div className="row-gap mb-2">
          <ShieldCheck size={18} className="text-income" />
          <h3 className="card-title">Privacy & Data Controls</h3>
        </div>
        <p className="text-secondary text-sm mb-3">
          Your account, transactions, categories, budgets, goals, and notifications are stored
          securely in MongoDB Atlas behind JWT authentication. API keys stay strictly on the server.
        </p>

        <div className="row-gap">
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleExportData}>
            <Download size={14} /> Export Transactions (CSV)
          </button>
          <button
            type="button"
            className="btn btn-danger-outline btn-sm"
            onClick={() => setConfirmDeleteOpen(true)}
          >
            <Trash2 size={14} /> Delete All Local Data
          </button>
        </div>
      </div>

      <ConfirmDialog
        open={confirmDeleteOpen}
        title="Delete All Local Data & Reset Account"
        message="This will permanently remove all transactions, budgets, savings goals, notifications, and profile info stored in this browser. This action cannot be undone."
        confirmLabel="Delete Everything"
        onCancel={() => setConfirmDeleteOpen(false)}
        onConfirm={() => {
          setConfirmDeleteOpen(false);
          onDeleteAllData();
        }}
      />
    </div>
  );
}
