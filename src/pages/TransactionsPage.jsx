import { useEffect, useState } from "react";
import { Plus, Search, ArrowLeftRight } from "lucide-react";
import TransactionTable from "../components/transactions/TransactionTable";
import EmptyState from "../components/common/EmptyState";
import ConfirmDialog from "../components/common/ConfirmDialog";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from "../data/constants";
import { transactionsApi } from "../services/api";
import { filterByDateRange } from "../utils/finance";

const PAGE_SIZE = 6;

export default function TransactionsPage({
  transactions,
  settings,
  isAuthenticated,
  incomeCategories = INCOME_CATEGORIES,
  expenseCategories = EXPENSE_CATEGORIES,
  onAddTransaction,
  onEditTransaction,
  onDeleteTransaction,
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [dateRange, setDateRange] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [sortBy, setSortBy] = useState("date-desc");
  const [currentPage, setCurrentPage] = useState(1);
  const [pendingDelete, setPendingDelete] = useState(null);

  const [serverResult, setServerResult] = useState(null);
  const [listError, setListError] = useState("");

  // Query MongoDB directly with search, filters, sorting, and pagination when signed in
  useEffect(() => {
    if (!isAuthenticated) {
      setServerResult(null);
      setListError("");
      return;
    }

    let cancelled = false;
    setListError("");

    transactionsApi
      .list({
        search: searchQuery.trim(),
        type: typeFilter,
        category: categoryFilter,
        dateRange,
        sort: sortBy,
        page: String(currentPage),
        limit: String(PAGE_SIZE),
      })
      .then((data) => {
        if (!cancelled) setServerResult(data);
      })
      .catch((err) => {
        if (!cancelled) setListError(err.message || "Could not load transactions.");
      });

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, transactions, searchQuery, typeFilter, categoryFilter, dateRange, sortBy, currentPage]);

  const allCategories = Array.from(new Set([...incomeCategories, ...expenseCategories]));

  // Local fallback used only in guest mode or before first server response
  const filtered = filterByDateRange(transactions, dateRange).filter((tx) => {
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      tx.title.toLowerCase().includes(q) ||
      (tx.description || "").toLowerCase().includes(q) ||
      tx.category.toLowerCase().includes(q);
    const matchesCategory = categoryFilter === "all" || tx.category === categoryFilter;
    const matchesType = typeFilter === "all" || tx.type === typeFilter;
    return matchesSearch && matchesCategory && matchesType;
  });

  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === "date-asc") return (a.date || "").localeCompare(b.date || "");
    if (sortBy === "amount-desc") return Number(b.amount) - Number(a.amount);
    if (sortBy === "amount-asc") return Number(a.amount) - Number(b.amount);
    return (b.date || "").localeCompare(a.date || "");
  });

  const useServer = Boolean(isAuthenticated && serverResult);
  const totalCount = useServer ? serverResult.pagination.total : sorted.length;
  const totalPages = useServer
    ? serverResult.pagination.totalPages
    : Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const pageItems = useServer
    ? serverResult.transactions
    : sorted.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  function resetFilters() {
    setSearchQuery("");
    setDateRange("all");
    setCategoryFilter("all");
    setTypeFilter("all");
    setSortBy("date-desc");
    setCurrentPage(1);
  }

  return (
    <div className="stack-md">
      <div className="page-header" style={{ marginBottom: 4 }}>
        <div>
          <h2 className="page-heading">All Transactions</h2>
          <p className="page-subtitle">
            Search, filter, sort, and manage your recorded income and expenses.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => onAddTransaction("expense", "transactions")}
        >
          <Plus size={16} /> Add Transaction
        </button>
      </div>

      <div className="card">
        {/* Filter bar */}
        <div className="filter-bar mb-3">
          <div className="input-wrapper filter-search">
            <span className="input-leading-icon">
              <Search size={15} />
            </span>
            <input
              type="text"
              className="form-input has-leading"
              placeholder="Search by transaction name, category, or note..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>

          <select
            className="form-select filter-select"
            value={dateRange}
            onChange={(e) => {
              setDateRange(e.target.value);
              setCurrentPage(1);
            }}
            aria-label="Filter by date range"
          >
            <option value="all">All Dates</option>
            <option value="this-month">This Month</option>
            <option value="last-3">Last 3 Months</option>
            <option value="last-6">Last 6 Months</option>
          </select>

          <select
            className="form-select filter-select"
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setCurrentPage(1);
            }}
            aria-label="Filter by category"
          >
            <option value="all">All Categories</option>
            {allCategories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            className="form-select filter-select"
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value);
              setCurrentPage(1);
            }}
            aria-label="Filter by transaction type"
          >
            <option value="all">All Types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>

          <select
            className="form-select filter-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort transactions"
          >
            <option value="date-desc">Sort: Newest First</option>
            <option value="date-asc">Sort: Oldest First</option>
            <option value="amount-desc">Sort: Highest Amount</option>
            <option value="amount-asc">Sort: Lowest Amount</option>
          </select>
        </div>

        {listError && (
          <div className="alert alert-error mb-3" role="alert">
            <span>{listError}</span>
          </div>
        )}

        {/* Empty state vs No search results vs Table */}
        {transactions.length === 0 ? (
          <EmptyState
            icon={ArrowLeftRight}
            title="No transactions yet"
            description="Record your first income or expense to build your personal finance ledger."
            action={
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onAddTransaction("expense", "transactions")}
              >
                <Plus size={15} /> Add First Transaction
              </button>
            }
          />
        ) : totalCount === 0 ? (
          <EmptyState
            icon={Search}
            title="No matching transactions found"
            description="Try adjusting your search keywords or clearing your active filters."
            action={
              <button type="button" className="btn btn-secondary btn-sm" onClick={resetFilters}>
                Clear Filters
              </button>
            }
          />
        ) : (
          <>
            <TransactionTable
              transactions={pageItems}
              currency={settings.currency}
              dateFormat={settings.dateFormat}
              onEdit={(tx) => onEditTransaction(tx, "transactions")}
              onDelete={(tx) => setPendingDelete(tx)}
            />

            {/* Pagination */}
            <div className="pagination">
              <span>
                Showing {(safePage - 1) * PAGE_SIZE + 1}–
                {Math.min(safePage * PAGE_SIZE, totalCount)} of {totalCount} transactions
              </span>
              <div className="pagination-controls">
                <button
                  type="button"
                  className="page-btn"
                  disabled={safePage === 1}
                  onClick={() => setCurrentPage(safePage - 1)}
                >
                  Previous
                </button>
                {Array.from({ length: totalPages }).map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className={`page-btn ${safePage === idx + 1 ? "active" : ""}`}
                    onClick={() => setCurrentPage(idx + 1)}
                  >
                    {idx + 1}
                  </button>
                ))}
                <button
                  type="button"
                  className="page-btn"
                  disabled={safePage === totalPages}
                  onClick={() => setCurrentPage(safePage + 1)}
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete Transaction"
        message={
          pendingDelete
            ? `Are you sure you want to delete "${pendingDelete.title}"? This will update your balances and budget progress immediately.`
            : ""
        }
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          onDeleteTransaction(pendingDelete.id);
          setPendingDelete(null);
        }}
      />
    </div>
  );
}
