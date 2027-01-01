import { useEffect, useState } from "react";
import AppLayout from "./layouts/AppLayout";
import Toast from "./components/common/Toast";

// Public & standalone pages
import LandingPage from "./pages/LandingPage";
import SignupPage from "./pages/SignupPage";
import LoginPage from "./pages/LoginPage";
import TransactionFormPage from "./pages/TransactionFormPage";

// Sidebar application pages
import DashboardPage from "./pages/DashboardPage";
import TransactionsPage from "./pages/TransactionsPage";
import IncomePage from "./pages/IncomePage";
import ExpensesPage from "./pages/ExpensesPage";
import BudgetsPage from "./pages/BudgetsPage";
import AnalyticsPage from "./pages/AnalyticsPage";
import AiAssistantPage from "./pages/AiAssistantPage";
import AiInsightsPage from "./pages/AiInsightsPage";
import PredictionsPage from "./pages/PredictionsPage";
import SavingsGoalsPage from "./pages/SavingsGoalsPage";
import NotificationsPage from "./pages/NotificationsPage";
import SettingsPage from "./pages/SettingsPage";

import {
  DEFAULT_SETTINGS,
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  formatCurrency,
} from "./data/constants";
import { createDemoData } from "./data/sampleData";
import { clearLocalState, loadLocalState, saveLocalState } from "./data/storage";
import { getCurrentMonthKey, getMonthKey } from "./utils/finance";
import {
  authApi,
  budgetsApi,
  categoriesApi,
  getAuthToken,
  goalsApi,
  notificationsApi,
  setAuthToken,
  transactionsApi,
} from "./services/api";

const PUBLIC_PAGES = ["landing", "login", "signup"];

export default function App() {
  const savedToken = getAuthToken();
  const savedLocal = !savedToken ? loadLocalState() : null;

  const [currentPage, setCurrentPage] = useState("landing");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(Boolean(savedToken));
  const [user, setUser] = useState(savedLocal?.user || { name: "", email: "" });
  const [transactions, setTransactions] = useState(savedLocal?.transactions || []);
  const [categories, setCategories] = useState([]);
  const [budgets, setBudgets] = useState(savedLocal?.budgets || []);
  const [overallBudgetLimit, setOverallBudgetLimit] = useState(savedLocal?.overallBudgetLimit || 0);
  const [goals, setGoals] = useState(savedLocal?.goals || []);
  const [notifications, setNotifications] = useState(savedLocal?.notifications || []);
  const [settings, setSettings] = useState({ ...DEFAULT_SETTINGS, ...(savedLocal?.settings || {}) });
  const [isDemoMode, setIsDemoMode] = useState(Boolean(savedLocal?.isDemoMode));

  // State used when opening the standalone Add / Edit Transaction screen
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [presetType, setPresetType] = useState("expense");
  const [returnPage, setReturnPage] = useState("overview");

  const [toast, setToast] = useState(null);

  function showToast(message, type = "info") {
    setToast({ message, type });
  }

  // Fetch all user records from MongoDB once authenticated
  async function loadUserWorkspace() {
    const [txRes, catRes, budgetRes, goalRes, notifRes] = await Promise.all([
      transactionsApi.list(),
      categoriesApi.list(),
      budgetsApi.list(),
      goalsApi.list(),
      notificationsApi.list(),
    ]);
    setTransactions(txRes.transactions || []);
    setCategories(catRes.categories || []);
    setBudgets(budgetRes.budgets || []);
    setOverallBudgetLimit(budgetRes.overallBudgetLimit || 0);
    setGoals(goalRes.goals || []);
    setNotifications(notifRes.notifications || []);
    setIsDemoMode(false);
  }

  // Centralized navigation guard: prevents accessing protected pages while logged out
  function handleNavigate(pageId) {
    if (!isAuthenticated && !PUBLIC_PAGES.includes(pageId)) {
      setCurrentPage("login");
      showToast("Please log in to access your workspace.", "info");
      return;
    }
    setCurrentPage(pageId);
  }

  // Restore real JWT session on page refresh if a token exists
  useEffect(() => {
    if (!savedToken) {
      setIsCheckingAuth(false);
      return;
    }
    authApi
      .me()
      .then(async ({ user: serverUser }) => {
        setUser({ name: serverUser.name, email: serverUser.email });
        setSettings({ ...DEFAULT_SETTINGS, ...(serverUser.settings || {}) });
        setOverallBudgetLimit(serverUser.overallBudgetLimit || 0);
        setIsAuthenticated(true);
        await loadUserWorkspace();
        setCurrentPage("overview");
      })
      .catch((err) => {
        setAuthToken(null);
        setIsAuthenticated(false);
        setUser({ name: "", email: "" });
        setTransactions([]);
        setCategories([]);
        setBudgets([]);
        setOverallBudgetLimit(0);
        setGoals([]);
        setNotifications([]);
        setCurrentPage("login");
        showToast(
          err?.status === 401
            ? "Your session expired. Please log in again."
            : err?.message || "Could not verify your session. Please log in.",
          "error"
        );
      })
      .finally(() => {
        setIsCheckingAuth(false);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-hide toast after 3.2 seconds
  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  // Apply light/dark theme attribute on root element
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", settings.theme);
  }, [settings.theme]);

  // Save locally ONLY when user is in unauthenticated guest preview mode
  useEffect(() => {
    if (isAuthenticated) return;
    saveLocalState({
      user,
      transactions,
      budgets,
      overallBudgetLimit,
      goals,
      notifications,
      settings,
      isDemoMode,
    });
  }, [
    isAuthenticated,
    user,
    transactions,
    budgets,
    overallBudgetLimit,
    goals,
    notifications,
    settings,
    isDemoMode,
  ]);

  function pushLocalNotification(type, title, message) {
    if (!settings.budgetAlerts && type === "budget") return;
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        type,
        title,
        message,
        timestamp: new Date().toISOString(),
        read: false,
      },
      ...prev,
    ]);
  }

  // Real backend authentication handlers
  async function handleSignup({ name, email, password }) {
    const { token, user: newUser } = await authApi.register({ name, email, password });
    setAuthToken(token);
    setUser({ name: newUser.name, email: newUser.email });
    setSettings({ ...DEFAULT_SETTINGS, ...(newUser.settings || {}) });
    setIsAuthenticated(true);
    await loadUserWorkspace();
    setCurrentPage("overview");
    showToast(`Welcome to SpendWise AI, ${newUser.name}!`, "success");
  }

  async function handleLogin({ email, password, rememberMe }) {
    const { token, user: loggedUser } = await authApi.login({ email, password, rememberMe });
    setAuthToken(token);
    setUser({ name: loggedUser.name, email: loggedUser.email });
    setSettings({ ...DEFAULT_SETTINGS, ...(loggedUser.settings || {}) });
    setIsAuthenticated(true);
    await loadUserWorkspace();
    setCurrentPage("overview");
    showToast(`Welcome back, ${loggedUser.name}!`, "success");
  }

  function handleLogout() {
    setAuthToken(null);
    setIsAuthenticated(false);
    setUser({ name: "", email: "" });
    setTransactions([]);
    setCategories([]);
    setBudgets([]);
    setOverallBudgetLimit(0);
    setGoals([]);
    setNotifications([]);
    setSettings(DEFAULT_SETTINGS);
    setIsDemoMode(false);
    setEditingTransaction(null);
    setPresetType("expense");
    setReturnPage("overview");
    setCurrentPage("landing");
    showToast("Signed out successfully.", "info");
  }

  // Standalone Add / Edit Transaction navigation
  function openAddTransaction(type = "expense", fromPage = "overview") {
    setEditingTransaction(null);
    setPresetType(type);
    setReturnPage(fromPage);
    setCurrentPage("transaction-form");
  }

  function openEditTransaction(tx, fromPage = "transactions") {
    setEditingTransaction(tx);
    setPresetType(tx.type);
    setReturnPage(fromPage);
    setCurrentPage("transaction-form");
  }

  // Save new or edited transaction (MongoDB when authenticated, local state in guest mode)
  async function handleSaveTransaction(tx) {
    const isEdit = transactions.some((item) => item.id === tx.id);

    if (isAuthenticated) {
      try {
        if (isEdit) {
          const { transaction } = await transactionsApi.update(tx.id, tx);
          setTransactions((prev) => prev.map((item) => (item.id === tx.id ? transaction : item)));
        } else {
          const { transaction } = await transactionsApi.create(tx);
          setTransactions((prev) => [transaction, ...prev]);
        }
        // Refresh server-generated budget notifications and live spent totals
        const [notifRes, budgetRes] = await Promise.all([
          notificationsApi.list(),
          budgetsApi.list(),
        ]);
        setNotifications(notifRes.notifications || []);
        setBudgets(budgetRes.budgets || []);
        setCurrentPage(returnPage);
        showToast(isEdit ? "Transaction saved to database." : "Transaction added to database.", "success");
      } catch (err) {
        showToast(err.message || "Could not save transaction.", "error");
      }
      return;
    }

    const updatedList = isEdit
      ? transactions.map((item) => (item.id === tx.id ? tx : item))
      : [tx, ...transactions];

    setTransactions(updatedList);
    setCurrentPage(returnPage);
    showToast(isEdit ? "Transaction updated locally." : "Transaction added locally.", "success");

    if (tx.type === "expense" && getMonthKey(tx.date) === getCurrentMonthKey()) {
      const catBudget = budgets.find((b) => b.category === tx.category);
      if (catBudget) {
        const spent = updatedList
          .filter(
            (item) =>
              item.type === "expense" &&
              item.category === tx.category &&
              getMonthKey(item.date) === getCurrentMonthKey()
          )
          .reduce((sum, item) => sum + Number(item.amount), 0);
        const pct = Math.round((spent / catBudget.limit) * 100);
        if (pct > 100) {
          pushLocalNotification(
            "budget",
            `${tx.category} Budget Exceeded`,
            `You have spent ${formatCurrency(spent, settings.currency)} against your ${formatCurrency(catBudget.limit, settings.currency)} limit (${pct}%).`
          );
        } else if (pct >= 80) {
          pushLocalNotification(
            "budget",
            `${tx.category} Approaching Limit`,
            `You have used ${pct}% of your ${formatCurrency(catBudget.limit, settings.currency)} ${tx.category} budget.`
          );
        }
      }
    }
  }

  async function handleDeleteTransaction(id) {
    if (isAuthenticated) {
      try {
        await transactionsApi.remove(id);
        setTransactions((prev) => prev.filter((item) => item.id !== id));
        const budgetRes = await budgetsApi.list();
        setBudgets(budgetRes.budgets || []);
        showToast("Transaction deleted from database.", "success");
      } catch (err) {
        showToast(err.message || "Could not delete transaction.", "error");
      }
      return;
    }
    setTransactions((prev) => prev.filter((item) => item.id !== id));
    showToast("Transaction deleted.", "success");
  }

  // Category handlers (MongoDB custom categories)
  async function handleCreateCategory({ name, type }) {
    if (!isAuthenticated) return;
    const { category } = await categoriesApi.create({ name, type });
    setCategories((prev) => [...prev, category]);
    showToast(`Category "${category.name}" added.`, "success");
  }

  async function handleDeleteCategory(id) {
    if (!isAuthenticated) return;
    try {
      await categoriesApi.remove(id);
      setCategories((prev) => prev.filter((c) => c.id !== id));
      showToast("Custom category deleted.", "success");
    } catch (err) {
      showToast(err.message || "Could not delete category.", "error");
    }
  }

  // Budget handlers
  async function handleSaveBudget(budget) {
    const exists = budgets.some((b) => b.id === budget.id);
    if (isAuthenticated) {
      try {
        if (exists) {
          const { budget: updated } = await budgetsApi.update(budget.id, { limit: budget.limit });
          setBudgets((prev) => prev.map((b) => (b.id === budget.id ? updated : b)));
        } else {
          const { budget: created } = await budgetsApi.create({
            category: budget.category,
            limit: budget.limit,
          });
          setBudgets((prev) => [...prev, created]);
        }
        showToast(exists ? "Budget updated." : "Budget created.", "success");
      } catch (err) {
        showToast(err.message || "Could not save budget.", "error");
      }
      return;
    }
    setBudgets((prev) =>
      exists ? prev.map((b) => (b.id === budget.id ? budget : b)) : [...prev, budget]
    );
    showToast(exists ? "Budget updated." : "Budget created.", "success");
  }

  async function handleDeleteBudget(id) {
    if (isAuthenticated) {
      try {
        await budgetsApi.remove(id);
        setBudgets((prev) => prev.filter((b) => b.id !== id));
        showToast("Budget deleted.", "success");
      } catch (err) {
        showToast(err.message || "Could not delete budget.", "error");
      }
      return;
    }
    setBudgets((prev) => prev.filter((b) => b.id !== id));
    showToast("Budget deleted.", "success");
  }

  async function handleSetOverallBudget(limit) {
    if (isAuthenticated) {
      try {
        const res = await budgetsApi.setOverall(limit);
        setOverallBudgetLimit(res.overallBudgetLimit);
        showToast("Overall monthly budget updated.", "success");
      } catch (err) {
        showToast(err.message || "Could not update overall budget.", "error");
      }
      return;
    }
    setOverallBudgetLimit(limit);
    showToast("Overall monthly budget updated.", "success");
  }

  // Savings goal handlers
  async function handleSaveGoal(goal) {
    const exists = goals.some((g) => g.id === goal.id);
    if (isAuthenticated) {
      try {
        if (exists) {
          const { goal: updated } = await goalsApi.update(goal.id, goal);
          setGoals((prev) => prev.map((g) => (g.id === goal.id ? updated : g)));
        } else {
          const { goal: created } = await goalsApi.create(goal);
          setGoals((prev) => [created, ...prev]);
        }
        showToast(exists ? "Savings goal updated." : "Savings goal created.", "success");
      } catch (err) {
        showToast(err.message || "Could not save savings goal.", "error");
      }
      return;
    }
    setGoals((prev) => (exists ? prev.map((g) => (g.id === goal.id ? goal : g)) : [...prev, goal]));
    showToast(exists ? "Savings goal updated." : "Savings goal created.", "success");
  }

  async function handleDeleteGoal(id) {
    if (isAuthenticated) {
      try {
        await goalsApi.remove(id);
        setGoals((prev) => prev.filter((g) => g.id !== id));
        showToast("Savings goal deleted.", "success");
      } catch (err) {
        showToast(err.message || "Could not delete goal.", "error");
      }
      return;
    }
    setGoals((prev) => prev.filter((g) => g.id !== id));
    showToast("Savings goal deleted.", "success");
  }

  async function handleContributeGoal(id, amount) {
    if (isAuthenticated) {
      try {
        const { goal: updated } = await goalsApi.contribute(id, amount);
        setGoals((prev) => prev.map((g) => (g.id === id ? updated : g)));
        const notifRes = await notificationsApi.list();
        setNotifications(notifRes.notifications || []);
        showToast(`Added ${formatCurrency(amount, settings.currency)} to savings goal.`, "success");
      } catch (err) {
        showToast(err.message || "Could not add contribution.", "error");
      }
      return;
    }

    setGoals((prev) =>
      prev.map((goal) => {
        if (goal.id !== id) return goal;
        const nextAmount = goal.currentAmount + amount;
        if (goal.currentAmount < goal.targetAmount && nextAmount >= goal.targetAmount) {
          pushLocalNotification(
            "goal",
            `Goal Completed: ${goal.name}`,
            `Congratulations! You reached your target of ${formatCurrency(goal.targetAmount, settings.currency)}.`
          );
        }
        return { ...goal, currentAmount: nextAmount };
      })
    );
    showToast(`Added ${formatCurrency(amount, settings.currency)} to savings goal.`, "success");
  }

  // Notifications handlers
  async function handleMarkAsRead(id) {
    if (isAuthenticated) {
      try {
        await notificationsApi.markRead(id);
      } catch {
        // Keep optimistic UI consistent only if API succeeds
        return;
      }
    }
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }

  async function handleMarkAllRead() {
    if (isAuthenticated) {
      try {
        await notificationsApi.markAllRead();
      } catch (err) {
        showToast(err.message || "Could not update notifications.", "error");
        return;
      }
    }
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    showToast("All notifications marked as read.", "success");
  }

  // Profile & settings handlers
  async function handleUpdateProfile(updates) {
    if (isAuthenticated) {
      try {
        const { user: updated } = await authApi.updateProfile(updates);
        setUser({ name: updated.name, email: updated.email });
        showToast("Profile updated in database.", "success");
        return true;
      } catch (err) {
        showToast(err.message || "Could not update profile.", "error");
        return false;
      }
    }
    setUser((prev) => ({ ...prev, ...updates }));
    showToast("Profile updated locally.", "success");
    return true;
  }

  async function handleUpdateSettings(updates) {
    const nextSettings = { ...settings, ...updates };
    setSettings(nextSettings);
    if (isAuthenticated) {
      try {
        await authApi.updateSettings(updates);
      } catch (err) {
        showToast(err.message || "Could not save preferences.", "error");
      }
    }
  }

  async function handleChangePassword(payload) {
    await authApi.changePassword(payload);
    showToast("Password changed successfully.", "success");
  }

  // Optional demo data toggle (available in guest preview mode only)
  function handleLoadDemo() {
    if (isAuthenticated) {
      showToast("Demo data is disabled while signed into your real account.", "info");
      return;
    }
    const demo = createDemoData();
    setTransactions(demo.transactions);
    setBudgets(demo.budgets);
    setOverallBudgetLimit(demo.overallBudgetLimit);
    setGoals(demo.goals);
    setNotifications(demo.notifications);
    setIsDemoMode(true);
    showToast("Temporary sample data loaded for guest preview.", "info");
  }

  function handleClearDemo() {
    setTransactions([]);
    setBudgets([]);
    setOverallBudgetLimit(0);
    setGoals([]);
    setNotifications([]);
    setIsDemoMode(false);
    showToast("Sample data cleared. Workspace reset to empty.", "success");
  }

  async function handleDeleteAllData() {
    if (isAuthenticated) {
      try {
        await authApi.deleteAccount();
        setAuthToken(null);
        setIsAuthenticated(false);
      } catch (err) {
        showToast(err.message || "Could not delete account.", "error");
        return;
      }
    }
    clearLocalState();
    setUser({ name: "", email: "" });
    setTransactions([]);
    setCategories([]);
    setBudgets([]);
    setOverallBudgetLimit(0);
    setGoals([]);
    setNotifications([]);
    setSettings(DEFAULT_SETTINGS);
    setIsDemoMode(false);
    setCurrentPage("landing");
    showToast("Account data deleted.", "success");
  }

  const incomeCategories =
    categories.filter((c) => c.type === "income").length > 0
      ? categories.filter((c) => c.type === "income").map((c) => c.name)
      : INCOME_CATEGORIES;
  const expenseCategories =
    categories.filter((c) => c.type === "expense").length > 0
      ? categories.filter((c) => c.type === "expense").map((c) => c.name)
      : EXPENSE_CATEGORIES;

  const unreadCount = notifications.filter((n) => !n.read).length;

  // Prevent landing page flash while verifying an existing JWT session on refresh
  if (isCheckingAuth) {
    return (
      <div className="auth-page" role="status" aria-live="polite">
        <div className="auth-card" style={{ textAlign: "center", padding: "32px 24px" }}>
          <h2 className="card-title" style={{ marginBottom: 8 }}>
            Restoring your session...
          </h2>
          <p className="text-muted text-sm">
            Verifying your account with SpendWise AI.
          </p>
        </div>
      </div>
    );
  }

  if (currentPage === "landing") {
    return (
      <>
        <LandingPage
          onNavigate={handleNavigate}
          onOpenDemoApp={() => handleNavigate("overview")}
        />
        <Toast toast={toast} onClose={() => setToast(null)} />
      </>
    );
  }

  if (currentPage === "signup") {
    return (
      <>
        <SignupPage onSignup={handleSignup} onNavigate={handleNavigate} />
        <Toast toast={toast} onClose={() => setToast(null)} />
      </>
    );
  }

  if (currentPage === "login") {
    return (
      <>
        <LoginPage onLogin={handleLogin} onNavigate={handleNavigate} />
        <Toast toast={toast} onClose={() => setToast(null)} />
      </>
    );
  }

  // Final safety guard so protected views never render without authentication
  if (!isAuthenticated) {
    return (
      <>
        <LoginPage onLogin={handleLogin} onNavigate={handleNavigate} />
        <Toast toast={toast} onClose={() => setToast(null)} />
      </>
    );
  }

  if (currentPage === "transaction-form") {
    return (
      <>
        <TransactionFormPage
          initialTransaction={editingTransaction}
          presetType={presetType}
          currency={settings.currency}
          incomeCategories={incomeCategories}
          expenseCategories={expenseCategories}
          onSave={handleSaveTransaction}
          onCancel={() => setCurrentPage(returnPage)}
        />
        <Toast toast={toast} onClose={() => setToast(null)} />
      </>
    );
  }

  function renderMainPage() {
    switch (currentPage) {
      case "overview":
        return (
          <DashboardPage
            user={user}
            transactions={transactions}
            budgets={budgets}
            overallBudgetLimit={overallBudgetLimit}
            settings={settings}
            isAuthenticated={isAuthenticated}
            onAddTransaction={openAddTransaction}
            onNavigate={handleNavigate}
            onLoadDemo={handleLoadDemo}
          />
        );
      case "transactions":
        return (
          <TransactionsPage
            transactions={transactions}
            settings={settings}
            isAuthenticated={isAuthenticated}
            incomeCategories={incomeCategories}
            expenseCategories={expenseCategories}
            onAddTransaction={openAddTransaction}
            onEditTransaction={openEditTransaction}
            onDeleteTransaction={handleDeleteTransaction}
          />
        );
      case "income":
        return (
          <IncomePage
            transactions={transactions}
            settings={settings}
            incomeCategories={incomeCategories}
            onAddTransaction={openAddTransaction}
            onEditTransaction={openEditTransaction}
            onDeleteTransaction={handleDeleteTransaction}
          />
        );
      case "expenses":
        return (
          <ExpensesPage
            transactions={transactions}
            overallBudgetLimit={overallBudgetLimit}
            settings={settings}
            expenseCategories={expenseCategories}
            onAddTransaction={openAddTransaction}
            onEditTransaction={openEditTransaction}
            onDeleteTransaction={handleDeleteTransaction}
          />
        );
      case "budgets":
        return (
          <BudgetsPage
            transactions={transactions}
            budgets={budgets}
            overallBudgetLimit={overallBudgetLimit}
            settings={settings}
            expenseCategories={expenseCategories}
            onSetOverallBudget={handleSetOverallBudget}
            onSaveBudget={handleSaveBudget}
            onDeleteBudget={handleDeleteBudget}
          />
        );
      case "analytics":
        return (
          <AnalyticsPage
            transactions={transactions}
            settings={settings}
            isAuthenticated={isAuthenticated}
            onNavigate={handleNavigate}
            onNotify={showToast}
          />
        );
      case "ai-assistant":
        return (
          <AiAssistantPage
            transactions={transactions}
            budgets={budgets}
            overallBudgetLimit={overallBudgetLimit}
            settings={settings}
            isAuthenticated={isAuthenticated}
            onNavigate={handleNavigate}
          />
        );
      case "ai-insights":
        return (
          <AiInsightsPage
            transactions={transactions}
            budgets={budgets}
            settings={settings}
            isAuthenticated={isAuthenticated}
            onNavigate={handleNavigate}
          />
        );
      case "predictions":
        return (
          <PredictionsPage
            transactions={transactions}
            overallBudgetLimit={overallBudgetLimit}
            settings={settings}
            isAuthenticated={isAuthenticated}
            onNavigate={handleNavigate}
            onLoadDemo={handleLoadDemo}
          />
        );
      case "goals":
        return (
          <SavingsGoalsPage
            goals={goals}
            settings={settings}
            onSaveGoal={handleSaveGoal}
            onDeleteGoal={handleDeleteGoal}
            onContributeGoal={handleContributeGoal}
          />
        );
      case "notifications":
        return (
          <NotificationsPage
            notifications={notifications}
            onMarkAsRead={handleMarkAsRead}
            onMarkAllRead={handleMarkAllRead}
          />
        );
      case "settings":
        return (
          <SettingsPage
            user={user}
            settings={settings}
            transactions={transactions}
            categories={categories}
            isAuthenticated={isAuthenticated}
            onCreateCategory={handleCreateCategory}
            onDeleteCategory={handleDeleteCategory}
            onUpdateProfile={handleUpdateProfile}
            onUpdateSettings={handleUpdateSettings}
            onChangePassword={handleChangePassword}
            onLogout={handleLogout}
            onDeleteAllData={handleDeleteAllData}
            onNotify={showToast}
          />
        );
      default:
        return null;
    }
  }

  return (
    <>
      <AppLayout
        currentPage={currentPage}
        onNavigate={handleNavigate}
        user={user}
        unreadCount={unreadCount}
        isDemoMode={isDemoMode}
        onLoadDemo={handleLoadDemo}
        onClearDemo={handleClearDemo}
        onLogout={handleLogout}
      >
        {renderMainPage()}
      </AppLayout>
      <Toast toast={toast} onClose={() => setToast(null)} />
    </>
  );
}
