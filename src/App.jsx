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

import { DEFAULT_SETTINGS, formatCurrency } from "./data/constants";
import { createDemoData } from "./data/sampleData";
import { clearLocalState, loadLocalState, saveLocalState } from "./data/storage";
import { getCurrentMonthKey, getMonthKey } from "./utils/finance";

export default function App() {
  // Restore previous local demo session if the user saved entries earlier
  const saved = loadLocalState();

  const [currentPage, setCurrentPage] = useState("landing");
  const [user, setUser] = useState(saved?.user || { name: "", email: "" });
  const [transactions, setTransactions] = useState(saved?.transactions || []);
  const [budgets, setBudgets] = useState(saved?.budgets || []);
  const [overallBudgetLimit, setOverallBudgetLimit] = useState(saved?.overallBudgetLimit || 0);
  const [goals, setGoals] = useState(saved?.goals || []);
  const [notifications, setNotifications] = useState(saved?.notifications || []);
  const [settings, setSettings] = useState({ ...DEFAULT_SETTINGS, ...(saved?.settings || {}) });
  const [isDemoMode, setIsDemoMode] = useState(Boolean(saved?.isDemoMode));

  // State used when opening the standalone Add / Edit Transaction screen
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [presetType, setPresetType] = useState("expense");
  const [returnPage, setReturnPage] = useState("overview");

  // Toast feedback message
  const [toast, setToast] = useState(null);

  function showToast(message, type = "info") {
    setToast({ message, type });
  }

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

  // Save current frontend state locally so browser refreshes preserve user work
  useEffect(() => {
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
  }, [user, transactions, budgets, overallBudgetLimit, goals, notifications, settings, isDemoMode]);

  // Helper to create real notifications only when user actions trigger a condition
  function pushNotification(type, title, message) {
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

  // Auth handlers (local frontend demonstration only)
  function handleSignup({ name, email }) {
    setUser({ name, email });
    setCurrentPage("overview");
    showToast(`Welcome to SpendWise AI, ${name}!`, "success");
  }

  function handleLogin({ email }) {
    setUser((prev) => ({
      name: prev.name || email.split("@")[0],
      email,
    }));
    setCurrentPage("overview");
    showToast("Signed in to your local workspace.", "success");
  }

  function handleLogout() {
    setCurrentPage("landing");
  }

  // Open standalone Add / Edit Transaction view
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

  // Save new or edited transaction + check budget alerts
  function handleSaveTransaction(tx) {
    const isEdit = transactions.some((item) => item.id === tx.id);
    const updatedList = isEdit
      ? transactions.map((item) => (item.id === tx.id ? tx : item))
      : [tx, ...transactions];

    setTransactions(updatedList);
    setCurrentPage(returnPage);
    showToast(isEdit ? "Transaction updated." : "Transaction added.", "success");

    // Check category budget alert if an expense was added for the current month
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
          pushNotification(
            "budget",
            `${tx.category} Budget Exceeded`,
            `You have spent ${formatCurrency(spent, settings.currency)} against your ${formatCurrency(
              catBudget.limit,
              settings.currency
            )} limit (${pct}%).`
          );
        } else if (pct >= 80) {
          pushNotification(
            "budget",
            `${tx.category} Approaching Limit`,
            `You have used ${pct}% of your ${formatCurrency(
              catBudget.limit,
              settings.currency
            )} ${tx.category} budget.`
          );
        }
      }
    }
  }

  function handleDeleteTransaction(id) {
    setTransactions((prev) => prev.filter((item) => item.id !== id));
    showToast("Transaction deleted.", "success");
  }

  // Budget handlers
  function handleSaveBudget(budget) {
    const exists = budgets.some((b) => b.id === budget.id);
    setBudgets((prev) =>
      exists ? prev.map((b) => (b.id === budget.id ? budget : b)) : [...prev, budget]
    );
    showToast(exists ? "Budget updated." : "Budget created.", "success");
  }

  function handleDeleteBudget(id) {
    setBudgets((prev) => prev.filter((b) => b.id !== id));
    showToast("Budget deleted.", "success");
  }

  function handleSetOverallBudget(limit) {
    setOverallBudgetLimit(limit);
    showToast("Overall monthly budget updated.", "success");
  }

  // Savings goal handlers
  function handleSaveGoal(goal) {
    const exists = goals.some((g) => g.id === goal.id);
    setGoals((prev) => (exists ? prev.map((g) => (g.id === goal.id ? goal : g)) : [...prev, goal]));
    showToast(exists ? "Savings goal updated." : "Savings goal created.", "success");
  }

  function handleDeleteGoal(id) {
    setGoals((prev) => prev.filter((g) => g.id !== id));
    showToast("Savings goal deleted.", "success");
  }

  function handleContributeGoal(id, amount) {
    setGoals((prev) =>
      prev.map((goal) => {
        if (goal.id !== id) return goal;
        const nextAmount = goal.currentAmount + amount;
        if (goal.currentAmount < goal.targetAmount && nextAmount >= goal.targetAmount) {
          pushNotification(
            "goal",
            `Goal Completed: ${goal.name}`,
            `Congratulations! You reached your target of ${formatCurrency(
              goal.targetAmount,
              settings.currency
            )}.`
          );
        }
        return { ...goal, currentAmount: nextAmount };
      })
    );
    showToast(`Added ${formatCurrency(amount, settings.currency)} to savings goal.`, "success");
  }

  // Notifications handlers
  function handleMarkAsRead(id) {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }

  function handleMarkAllRead() {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    showToast("All notifications marked as read.", "success");
  }

  // Optional demonstration data toggle (never loaded by default)
  function handleLoadDemo() {
    const demo = createDemoData();
    setTransactions(demo.transactions);
    setBudgets(demo.budgets);
    setOverallBudgetLimit(demo.overallBudgetLimit);
    setGoals(demo.goals);
    setNotifications(demo.notifications);
    setIsDemoMode(true);
    showToast("Temporary sample data loaded for preview.", "info");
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

  function handleDeleteAllData() {
    clearLocalState();
    setUser({ name: "", email: "" });
    setTransactions([]);
    setBudgets([]);
    setOverallBudgetLimit(0);
    setGoals([]);
    setNotifications([]);
    setSettings(DEFAULT_SETTINGS);
    setIsDemoMode(false);
    setCurrentPage("landing");
    showToast("All local data has been deleted.", "success");
  }

  const unreadCount = notifications.filter((n) => !n.read).length;

  // Render public / standalone routes without sidebar shell
  if (currentPage === "landing") {
    return (
      <>
        <LandingPage
          onNavigate={setCurrentPage}
          onOpenDemoApp={() => setCurrentPage("overview")}
        />
        <Toast toast={toast} onClose={() => setToast(null)} />
      </>
    );
  }

  if (currentPage === "signup") {
    return (
      <>
        <SignupPage onSignup={handleSignup} onNavigate={setCurrentPage} />
        <Toast toast={toast} onClose={() => setToast(null)} />
      </>
    );
  }

  if (currentPage === "login") {
    return (
      <>
        <LoginPage onLogin={handleLogin} onNavigate={setCurrentPage} />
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
            onAddTransaction={openAddTransaction}
            onNavigate={setCurrentPage}
            onLoadDemo={handleLoadDemo}
          />
        );
      case "transactions":
        return (
          <TransactionsPage
            transactions={transactions}
            settings={settings}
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
            onNavigate={setCurrentPage}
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
            onNavigate={setCurrentPage}
          />
        );
      case "ai-insights":
        return (
          <AiInsightsPage
            transactions={transactions}
            budgets={budgets}
            settings={settings}
            onNavigate={setCurrentPage}
          />
        );
      case "predictions":
        return (
          <PredictionsPage
            transactions={transactions}
            overallBudgetLimit={overallBudgetLimit}
            settings={settings}
            onNavigate={setCurrentPage}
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
            onUpdateProfile={(updates) => setUser((prev) => ({ ...prev, ...updates }))}
            onUpdateSettings={(updates) => setSettings((prev) => ({ ...prev, ...updates }))}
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
        onNavigate={setCurrentPage}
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
