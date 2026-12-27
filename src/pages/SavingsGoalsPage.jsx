import { useState } from "react";
import { Plus, Target, Pencil, Trash2 } from "lucide-react";
import Badge from "../components/common/Badge";
import ProgressBar from "../components/common/ProgressBar";
import EmptyState from "../components/common/EmptyState";
import Modal from "../components/common/Modal";
import ConfirmDialog from "../components/common/ConfirmDialog";
import { CURRENCIES, formatCurrency, formatDate } from "../data/constants";
import { getGoalStatus } from "../utils/finance";

export default function SavingsGoalsPage({
  goals,
  settings,
  onSaveGoal,
  onDeleteGoal,
  onContributeGoal,
}) {
  const [goalModalOpen, setGoalModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [name, setName] = useState("");
  const [targetAmount, setTargetAmount] = useState("");
  const [currentAmount, setCurrentAmount] = useState("");
  const [targetDate, setTargetDate] = useState("");
  const [formError, setFormError] = useState("");

  const [contribGoal, setContribGoal] = useState(null);
  const [contribAmount, setContribAmount] = useState("");
  const [pendingDelete, setPendingDelete] = useState(null);

  const currencySymbol = (CURRENCIES[settings.currency] || CURRENCIES.INR).symbol;

  function openCreate() {
    setEditingGoal(null);
    setName("");
    setTargetAmount("");
    setCurrentAmount("0");
    setTargetDate("");
    setFormError("");
    setGoalModalOpen(true);
  }

  function openEdit(goal) {
    setEditingGoal(goal);
    setName(goal.name);
    setTargetAmount(String(goal.targetAmount));
    setCurrentAmount(String(goal.currentAmount));
    setTargetDate(goal.targetDate || "");
    setFormError("");
    setGoalModalOpen(true);
  }

  function handleSave(e) {
    e.preventDefault();
    const targetNum = Number(targetAmount);
    const currentNum = Number(currentAmount) || 0;

    if (!name.trim()) {
      setFormError("Please enter a goal name.");
      return;
    }
    if (!targetAmount || Number.isNaN(targetNum) || targetNum <= 0) {
      setFormError("Please enter a valid target amount greater than 0.");
      return;
    }
    if (currentNum < 0) {
      setFormError("Saved amount cannot be negative.");
      return;
    }

    onSaveGoal({
      id: editingGoal?.id || `goal-${Date.now()}`,
      name: name.trim(),
      targetAmount: targetNum,
      currentAmount: currentNum,
      targetDate,
    });
    setGoalModalOpen(false);
  }

  function handleContribute(e) {
    e.preventDefault();
    const num = Number(contribAmount);
    if (!contribAmount || Number.isNaN(num) || num <= 0) return;
    onContributeGoal(contribGoal.id, num);
    setContribGoal(null);
    setContribAmount("");
  }

  return (
    <div className="stack-md">
      <div className="page-header" style={{ marginBottom: 4 }}>
        <div>
          <h2 className="page-heading">Savings Goals</h2>
          <p className="page-subtitle">
            Set target milestones and track contributions toward what matters.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          <Plus size={16} /> Create Savings Goal
        </button>
      </div>

      {goals.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={Target}
            title="Create your first savings goal"
            description="Plan an emergency fund, laptop purchase, tuition fee, or trip and monitor every contribution."
            action={
              <button type="button" className="btn btn-primary" onClick={openCreate}>
                <Plus size={15} /> Create First Goal
              </button>
            }
          />
        </div>
      ) : (
        <div className="grid-2">
          {goals.map((goal) => {
            const status = getGoalStatus(goal.currentAmount, goal.targetAmount);
            const remaining = Math.max(0, goal.targetAmount - goal.currentAmount);

            return (
              <div key={goal.id} className="card">
                <div className="row-between mb-2">
                  <div>
                    <h3 className="card-title">{goal.name}</h3>
                    <p className="text-xs text-muted">
                      Target Date:{" "}
                      {goal.targetDate ? formatDate(goal.targetDate, settings.dateFormat) : "Not set"}
                    </p>
                  </div>
                  <Badge tone={status.tone}>{status.label}</Badge>
                </div>

                <div className="row-between text-sm mt-3 mb-2">
                  <span className="font-bold">
                    {formatCurrency(goal.currentAmount, settings.currency)} saved
                  </span>
                  <span className="text-muted">
                    Target: {formatCurrency(goal.targetAmount, settings.currency)}
                  </span>
                </div>

                <ProgressBar
                  percent={status.percent}
                  tone={status.percent >= 80 ? "income" : "primary"}
                  size="lg"
                />

                <div className="row-between text-xs text-muted mt-2">
                  <span>{status.percent}% funded</span>
                  <span>
                    {remaining === 0
                      ? "Goal achieved!"
                      : `${formatCurrency(remaining, settings.currency)} remaining`}
                  </span>
                </div>

                <div className="row-gap mt-3" style={{ justifyContent: "flex-end" }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => openEdit(goal)}
                  >
                    <Pencil size={13} /> Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger-outline btn-sm"
                    onClick={() => setPendingDelete(goal)}
                  >
                    <Trash2 size={13} /> Delete
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => {
                      setContribGoal(goal);
                      setContribAmount("");
                    }}
                  >
                    Add Contribution
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create/Edit Goal Modal */}
      <Modal
        open={goalModalOpen}
        title={editingGoal ? "Edit Savings Goal" : "Create Savings Goal"}
        onClose={() => setGoalModalOpen(false)}
      >
        <form className="stack-md" onSubmit={handleSave} noValidate>
          {formError && <div className="alert alert-error">{formError}</div>}
          <div className="form-group">
            <label className="form-label" htmlFor="goal-name">
              Goal Name
            </label>
            <input
              id="goal-name"
              type="text"
              className="form-input"
              placeholder="e.g., Emergency Fund, New Laptop"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="form-row-2">
            <div className="form-group">
              <label className="form-label" htmlFor="goal-target">
                Target Amount ({currencySymbol})
              </label>
              <input
                id="goal-target"
                type="number"
                min="1"
                className="form-input"
                placeholder="50000"
                value={targetAmount}
                onChange={(e) => setTargetAmount(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="goal-current">
                Current Saved ({currencySymbol})
              </label>
              <input
                id="goal-current"
                type="number"
                min="0"
                className="form-input"
                placeholder="0"
                value={currentAmount}
                onChange={(e) => setCurrentAmount(e.target.value)}
              />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="goal-date">
              Target Date <span className="text-muted text-xs">(Optional)</span>
            </label>
            <input
              id="goal-date"
              type="date"
              className="form-input"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
            />
          </div>
          <div className="modal-footer" style={{ marginTop: 8 }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setGoalModalOpen(false)}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {editingGoal ? "Update Goal" : "Create Goal"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Add Contribution Modal */}
      <Modal
        open={Boolean(contribGoal)}
        title={contribGoal ? `Add Contribution to ${contribGoal.name}` : "Add Contribution"}
        onClose={() => setContribGoal(null)}
      >
        <form className="stack-md" onSubmit={handleContribute}>
          <div className="form-group">
            <label className="form-label" htmlFor="contrib-amount">
              Contribution Amount ({currencySymbol})
            </label>
            <input
              id="contrib-amount"
              type="number"
              min="1"
              className="form-input"
              placeholder="e.g., 2000"
              value={contribAmount}
              onChange={(e) => setContribAmount(e.target.value)}
              required
            />
          </div>
          <div className="modal-footer" style={{ marginTop: 8 }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setContribGoal(null)}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-income">
              Add Savings
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete Savings Goal"
        message={
          pendingDelete
            ? `Are you sure you want to delete "${pendingDelete.name}"?`
            : ""
        }
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          onDeleteGoal(pendingDelete.id);
          setPendingDelete(null);
        }}
      />
    </div>
  );
}
