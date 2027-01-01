import { useState } from "react";
import { ArrowLeft, TrendingDown, TrendingUp, AlertCircle } from "lucide-react";
import Logo from "../components/common/Logo";
import {
  CURRENCIES,
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  PAYMENT_METHODS,
  getTodayISO,
} from "../data/constants";

export default function TransactionFormPage({
  initialTransaction,
  presetType = "expense",
  currency = "INR",
  incomeCategories = INCOME_CATEGORIES,
  expenseCategories = EXPENSE_CATEGORIES,
  onSave,
  onCancel,
}) {
  const isEditing = Boolean(initialTransaction);

  const [type, setType] = useState(initialTransaction?.type || presetType);
  const [title, setTitle] = useState(initialTransaction?.title || "");
  const [amount, setAmount] = useState(
    initialTransaction?.amount !== undefined ? String(initialTransaction.amount) : ""
  );
  const [date, setDate] = useState(initialTransaction?.date || getTodayISO());
  const [category, setCategory] = useState(
    initialTransaction?.category ||
      (presetType === "income" ? incomeCategories[0] : expenseCategories[0])
  );
  const [paymentMethod, setPaymentMethod] = useState(
    initialTransaction?.paymentMethod || PAYMENT_METHODS[0]
  );
  const [description, setDescription] = useState(initialTransaction?.description || "");
  const [errors, setErrors] = useState({});

  const categories = type === "income" ? incomeCategories : expenseCategories;
  const currencySymbol = (CURRENCIES[currency] || CURRENCIES.INR).symbol;

  function handleTypeChange(nextType) {
    setType(nextType);
    const nextList = nextType === "income" ? incomeCategories : expenseCategories;
    if (!nextList.includes(category)) {
      setCategory(nextList[0]);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    const nextErrors = {};

    if (!title.trim()) nextErrors.title = "Please enter a transaction title.";
    const numericAmount = Number(amount);
    if (!amount || Number.isNaN(numericAmount) || numericAmount <= 0) {
      nextErrors.amount = "Please enter a valid amount greater than 0.";
    }
    if (!date) nextErrors.date = "Please select a transaction date.";
    if (!category) nextErrors.category = "Please select a category.";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    onSave({
      id: initialTransaction?.id || `tx-${Date.now()}`,
      type,
      title: title.trim(),
      amount: numericAmount,
      date,
      category,
      paymentMethod,
      description: description.trim(),
    });
  }

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "var(--color-bg)" }}>
      <header className="standalone-header">
        <button type="button" className="standalone-back" onClick={onCancel}>
          <ArrowLeft size={18} />
          <span>{isEditing ? "Edit Transaction" : "Add Transaction"}</span>
        </button>
        <Logo />
      </header>

      <div className="standalone-body">
        <div className="tx-form-card">
          <h2 className="page-heading" style={{ fontSize: 22 }}>
            Transaction Details
          </h2>
          <p className="page-subtitle mb-3">
            Record a personal income or expense entry in {currency} ({currencySymbol}).
          </p>

          {Object.keys(errors).length > 0 && (
            <div className="alert alert-error mb-3" role="alert">
              <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>Please correct the highlighted fields before saving.</span>
            </div>
          )}

          <form className="stack-md" onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <span className="form-label">Transaction type</span>
              <div className="segmented-control">
                <button
                  type="button"
                  className={`segmented-btn ${type === "expense" ? "active-expense" : ""}`}
                  onClick={() => handleTypeChange("expense")}
                >
                  <TrendingDown size={15} /> Expense
                </button>
                <button
                  type="button"
                  className={`segmented-btn ${type === "income" ? "active-income" : ""}`}
                  onClick={() => handleTypeChange("income")}
                >
                  <TrendingUp size={15} /> Income
                </button>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="tx-title">
                Transaction title
              </label>
              <input
                id="tx-title"
                type="text"
                className={`form-input ${errors.title ? "error" : ""}`}
                placeholder={
                  type === "income"
                    ? "e.g., Monthly Salary, Freelance Work"
                    : "e.g., Grocery Shopping, Bus Pass"
                }
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              {errors.title && <span className="form-error">{errors.title}</span>}
            </div>

            <div className="form-row-2">
              <div className="form-group">
                <label className="form-label" htmlFor="tx-amount">
                  Amount ({currencySymbol})
                </label>
                <input
                  id="tx-amount"
                  type="number"
                  min="0"
                  step="any"
                  className={`form-input ${errors.amount ? "error" : ""}`}
                  placeholder="0"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
                {errors.amount && <span className="form-error">{errors.amount}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="tx-date">
                  Date
                </label>
                <input
                  id="tx-date"
                  type="date"
                  className={`form-input ${errors.date ? "error" : ""}`}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
                {errors.date && <span className="form-error">{errors.date}</span>}
              </div>
            </div>

            <div className="form-row-2">
              <div className="form-group">
                <label className="form-label" htmlFor="tx-category">
                  Category
                </label>
                <select
                  id="tx-category"
                  className={`form-select ${errors.category ? "error" : ""}`}
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="tx-payment">
                  Payment method
                </label>
                <select
                  id="tx-payment"
                  className="form-select"
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                >
                  {PAYMENT_METHODS.map((pm) => (
                    <option key={pm} value={pm}>
                      {pm}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="tx-desc">
                Description / Notes <span className="text-muted text-xs">(Optional)</span>
              </label>
              <textarea
                id="tx-desc"
                className="form-textarea"
                placeholder="Add any helpful details about this transaction..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="row-gap" style={{ justifyContent: "flex-end", marginTop: 6 }}>
              <button type="button" className="btn btn-secondary" onClick={onCancel}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                {isEditing ? "Update Transaction" : "Save Transaction"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
