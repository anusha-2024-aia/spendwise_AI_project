import { useState } from "react";
import { Plus, Wallet, Pencil, Trash2 } from "lucide-react";
import Badge from "../components/common/Badge";
import ProgressBar from "../components/common/ProgressBar";
import EmptyState from "../components/common/EmptyState";
import Modal from "../components/common/Modal";
import ConfirmDialog from "../components/common/ConfirmDialog";
import { EXPENSE_CATEGORIES, CURRENCIES, formatCurrency } from "../data/constants";
import { getBudgetStatus, getCurrentMonthKey, getFullMonthLabel, getMonthKey } from "../utils/finance";

export default function BudgetsPage({
  transactions,
  budgets,
  overallBudgetLimit,
  settings,
  expenseCategories = EXPENSE_CATEGORIES,
  onSetOverallBudget,
  onSaveBudget,
  onDeleteBudget,
}) {
  const [overallModalOpen, setOverallModalOpen] = useState(false);
  const [overallInput, setOverallInput] = useState(String(overallBudgetLimit || ""));

  const [budgetModalOpen, setBudgetModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState(null);
  const [categoryInput, setCategoryInput] = useState(expenseCategories[0]);
  const [limitInput, setLimitInput] = useState("");
  const [formError, setFormError] = useState("");

  const [pendingDelete, setPendingDelete] = useState(null);

  const currencySymbol = (CURRENCIES[settings.currency] || CURRENCIES.INR).symbol;
  const currentMonthKey = getCurrentMonthKey();

  const currentExpenses = transactions.filter(
    (tx) => tx.type === "expense" && getMonthKey(tx.date) === currentMonthKey
  );
  const totalSpent = currentExpenses.reduce((sum, tx) => sum + (Number(tx.amount) || 0), 0);
  const categorySpentMap = {};
  currentExpenses.forEach((tx) => {
    categorySpentMap[tx.category] =
      (categorySpentMap[tx.category] || 0) + (Number(tx.amount) || 0);
  });

  const remaining = overallBudgetLimit - totalSpent;
  const overallStatus = getBudgetStatus(totalSpent, overallBudgetLimit);

  function openAddBudget() {
    setEditingBudget(null);
    const unusedCat =
      expenseCategories.find((cat) => !budgets.some((b) => b.category === cat)) ||
      expenseCategories[0];
    setCategoryInput(unusedCat);
    setLimitInput("");
    setFormError("");
    setBudgetModalOpen(true);
  }

  function openEditBudget(budget) {
    setEditingBudget(budget);
    setCategoryInput(budget.category);
    setLimitInput(String(budget.limit));
    setFormError("");
    setBudgetModalOpen(true);
  }

  function handleSaveCategoryBudget(e) {
    e.preventDefault();
    const num = Number(limitInput);
    if (!limitInput || Number.isNaN(num) || num <= 0) {
      setFormError("Please enter a valid budget amount greater than 0.");
      return;
    }
    if (!editingBudget && budgets.some((b) => b.category === categoryInput)) {
      setFormError(`A budget for ${categoryInput} already exists. Edit it instead.`);
      return;
    }

    onSaveBudget({
      id: editingBudget?.id || `budget-${Date.now()}`,
      category: categoryInput,
      limit: num,
    });
    setBudgetModalOpen(false);
  }

  function handleSaveOverall(e) {
    e.preventDefault();
    const num = Number(overallInput);
    if (!overallInput || Number.isNaN(num) || num < 0) return;
    onSetOverallBudget(num);
    setOverallModalOpen(false);
  }

  return (
    <div className="stack-md">
      <div className="page-header" style={{ marginBottom: 4 }}>
        <div>
          <h2 className="page-heading">Monthly Budget Management</h2>
          <p className="page-subtitle">
            {getFullMonthLabel(currentMonthKey)} • Track overall and category-wise spending limits.
          </p>
        </div>

        <div className="page-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              setOverallInput(String(overallBudgetLimit || ""));
              setOverallModalOpen(true);
            }}
          >
            {overallBudgetLimit > 0 ? "Edit Overall Budget" : "Set Overall Budget"}
          </button>
          <button type="button" className="btn btn-primary" onClick={openAddBudget}>
            <Plus size={16} /> Create Category Budget
          </button>
        </div>
      </div>

      {/* Overall Monthly Budget Card */}
      <div className="card">
        {overallBudgetLimit <= 0 ? (
          <div className="row-between">
            <div>
              <h3 className="card-title">Overall Monthly Budget</h3>
              <p className="text-muted text-sm mt-1">
                No overall monthly limit set yet. Set one to monitor remaining funds across all
                categories.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                setOverallInput("");
                setOverallModalOpen(true);
              }}
            >
              Set Overall Limit
            </button>
          </div>
        ) : (
          <>
            <div className="grid-3 mb-3">
              <div>
                <div className="text-xs text-muted font-semibold">Overall Monthly Budget</div>
                <div className="kpi-value mt-1">
                  {formatCurrency(overallBudgetLimit, settings.currency)}
                </div>
              </div>
              <div>
                <div className="text-xs text-muted font-semibold">Total Spent</div>
                <div className="kpi-value expense mt-1">
                  {formatCurrency(totalSpent, settings.currency)}
                </div>
              </div>
              <div>
                <div className="text-xs text-muted font-semibold">Remaining Budget</div>
                <div
                  className={`kpi-value mt-1 ${remaining < 0 ? "expense" : "income"}`}
                >
                  {remaining < 0 ? "-" : ""}
                  {formatCurrency(remaining, settings.currency)}
                </div>
              </div>
            </div>

            <div className="row-between text-sm mb-2">
              <span className="font-semibold">Overall Utilization</span>
              <span className="text-muted font-semibold">{overallStatus.percent}% used</span>
            </div>
            <ProgressBar
              percent={overallStatus.percent}
              tone={overallStatus.tone === "income" ? "primary" : overallStatus.tone}
              size="lg"
            />
          </>
        )}
      </div>

      {/* Category Budgets Grid */}
      {budgets.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={Wallet}
            title="Create your first category budget"
            description="Set monthly limits for Food, Bills, Shopping, Travel, or Education to receive clear utilization alerts."
            action={
              <button type="button" className="btn btn-primary" onClick={openAddBudget}>
                <Plus size={15} /> Create Budget
              </button>
            }
          />
        </div>
      ) : (
        <div className="grid-3">
          {budgets.map((budget) => {
            const spent =
              budget.spent !== undefined ? budget.spent : categorySpentMap[budget.category] || 0;
            const status = getBudgetStatus(spent, budget.limit);
            const diff = budget.limit - spent;

            return (
              <div key={budget.id} className="card">
                <div className="row-between mb-2">
                  <div>
                    <h3 className="card-title">{budget.category}</h3>
                    <p className="text-xs text-muted">
                      {formatCurrency(spent, settings.currency)} of{" "}
                      {formatCurrency(budget.limit, settings.currency)}
                    </p>
                  </div>
                  <Badge tone={status.tone}>{status.label}</Badge>
                </div>

                <div className="row-between text-xs mt-3 mb-2">
                  <span className="text-muted font-semibold">{status.percent}% used</span>
                  <span
                    className={
                      diff < 0
                        ? "text-expense font-semibold"
                        : status.tone === "warning"
                        ? "text-warning font-semibold"
                        : "text-muted font-semibold"
                    }
                  >
                    {diff < 0
                      ? `${formatCurrency(diff, settings.currency)} over`
                      : `${formatCurrency(diff, settings.currency)} left`}
                  </span>
                </div>
                <ProgressBar percent={status.percent} tone={status.tone} />

                <div className="row-gap mt-3" style={{ justifyContent: "flex-end" }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => openEditBudget(budget)}
                  >
                    <Pencil size={13} /> Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger-outline btn-sm"
                    onClick={() => setPendingDelete(budget)}
                  >
                    <Trash2 size={13} /> Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Overall Budget Modal */}
      <Modal
        open={overallModalOpen}
        title="Set Overall Monthly Budget"
        onClose={() => setOverallModalOpen(false)}
      >
        <form className="stack-md" onSubmit={handleSaveOverall}>
          <div className="form-group">
            <label className="form-label" htmlFor="overall-budget-input">
              Monthly Limit ({currencySymbol})
            </label>
            <input
              id="overall-budget-input"
              type="number"
              min="0"
              className="form-input"
              placeholder="e.g., 25000"
              value={overallInput}
              onChange={(e) => setOverallInput(e.target.value)}
              required
            />
          </div>
          <div className="modal-footer" style={{ marginTop: 8 }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setOverallModalOpen(false)}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Save Budget
            </button>
          </div>
        </form>
      </Modal>

      {/* Category Budget Modal */}
      <Modal
        open={budgetModalOpen}
        title={editingBudget ? "Edit Category Budget" : "Create Category Budget"}
        onClose={() => setBudgetModalOpen(false)}
      >
        <form className="stack-md" onSubmit={handleSaveCategoryBudget} noValidate>
          {formError && <div className="alert alert-error">{formError}</div>}
          <div className="form-group">
            <label className="form-label" htmlFor="budget-category">
              Category
            </label>
            <select
              id="budget-category"
              className="form-select"
              value={categoryInput}
              disabled={Boolean(editingBudget)}
              onChange={(e) => setCategoryInput(e.target.value)}
            >
              {expenseCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="budget-limit">
              Monthly Limit ({currencySymbol})
            </label>
            <input
              id="budget-limit"
              type="number"
              min="1"
              className="form-input"
              placeholder="e.g., 5000"
              value={limitInput}
              onChange={(e) => setLimitInput(e.target.value)}
            />
          </div>
          <div className="modal-footer" style={{ marginTop: 8 }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setBudgetModalOpen(false)}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {editingBudget ? "Update Budget" : "Create Budget"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete Category Budget"
        message={
          pendingDelete
            ? `Delete the monthly budget for "${pendingDelete.category}"? Your recorded transactions will not be affected.`
            : ""
        }
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          onDeleteBudget(pendingDelete.id);
          setPendingDelete(null);
        }}
      />
    </div>
  );
}
