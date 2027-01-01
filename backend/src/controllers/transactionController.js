import Transaction from "../models/Transaction.js";
import Budget from "../models/Budget.js";
import Notification from "../models/Notification.js";
import {
  getCurrentMonthKey,
  getDateRangeStart,
  getMonthKey,
} from "../utils/financeCalc.js";

// Check if saving an expense triggers a budget alert notification (80% or >100%)
async function checkBudgetAlert(user, tx) {
  if (!user.settings?.budgetAlerts) return;
  if (tx.type !== "expense") return;
  const currentMonth = getCurrentMonthKey();
  if (getMonthKey(tx.date) !== currentMonth) return;

  const budget = await Budget.findOne({ user: user._id, category: tx.category });
  if (!budget) return;

  const monthExpenses = await Transaction.find({
    user: user._id,
    type: "expense",
    category: tx.category,
    date: { $gte: `${currentMonth}-01`, $lte: `${currentMonth}-31` },
  });

  const spent = monthExpenses.reduce((sum, item) => sum + Number(item.amount), 0);
  const percent = Math.round((spent / budget.limit) * 100);
  const symbol = user.settings?.currency === "USD" ? "$" : user.settings?.currency === "EUR" ? "€" : "₹";

  if (percent > 100) {
    await Notification.create({
      user: user._id,
      type: "budget",
      title: `${tx.category} Budget Exceeded`,
      message: `You spent ${symbol}${spent.toLocaleString("en-IN")} against your ${symbol}${budget.limit.toLocaleString("en-IN")} limit (${percent}%).`,
    });
  } else if (percent >= 80) {
    await Notification.create({
      user: user._id,
      type: "budget",
      title: `${tx.category} Approaching Limit`,
      message: `You have used ${percent}% of your ${symbol}${budget.limit.toLocaleString("en-IN")} ${tx.category} budget.`,
    });
  }
}

// GET /api/transactions?search=&type=&category=&dateRange=&sort=&page=&limit=
export async function getTransactions(req, res, next) {
  try {
    const {
      search = "",
      type = "all",
      category = "all",
      dateRange = "all",
      sort = "date-desc",
      page = "1",
      limit = "0", // 0 returns all items so dashboards/charts get full dataset
    } = req.query;

    const filter = { user: req.user._id };

    if (type === "income" || type === "expense") {
      filter.type = type;
    }
    if (typeof category === "string" && category.trim() && category !== "all") {
      filter.category = category.trim();
    }

    const startDate = typeof dateRange === "string" ? getDateRangeStart(dateRange) : null;
    if (startDate) {
      filter.date = { $gte: startDate };
    }

    const safeSearch = typeof search === "string" ? search.trim() : "";
    if (safeSearch) {
      const regex = new RegExp(safeSearch.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [{ title: regex }, { category: regex }, { description: regex }];
    }

    const sortMap = {
      "date-desc": { date: -1, createdAt: -1 },
      "date-asc": { date: 1, createdAt: 1 },
      "amount-desc": { amount: -1 },
      "amount-asc": { amount: 1 },
    };
    const sortQuery = sortMap[sort] || sortMap["date-desc"];

    const total = await Transaction.countDocuments(filter);
    let query = Transaction.find(filter).sort(sortQuery);

    const parsedLimit = Math.max(0, Number(limit) || 0);
    const parsedPage = Math.max(1, Number(page) || 1);

    if (parsedLimit > 0) {
      query = query.skip((parsedPage - 1) * parsedLimit).limit(parsedLimit);
    }

    const transactions = await query;

    res.json({
      transactions,
      pagination: {
        total,
        page: parsedPage,
        limit: parsedLimit || total,
        totalPages: parsedLimit > 0 ? Math.max(1, Math.ceil(total / parsedLimit)) : 1,
      },
    });
  } catch (error) {
    next(error);
  }
}

// POST /api/transactions
export async function createTransaction(req, res, next) {
  try {
    const { title, type, category, amount, date, paymentMethod, description } = req.body;

    const transaction = await Transaction.create({
      user: req.user._id,
      title,
      type,
      category,
      amount: Number(amount),
      date,
      paymentMethod: paymentMethod || "UPI",
      description: description || "",
    });

    await checkBudgetAlert(req.user, transaction);

    res.status(201).json({ transaction });
  } catch (error) {
    next(error);
  }
}

// PUT /api/transactions/:id
export async function updateTransaction(req, res, next) {
  try {
    const tx = await Transaction.findOne({ _id: req.params.id, user: req.user._id });
    if (!tx) {
      return res.status(404).json({ message: "Transaction not found." });
    }

    const previousAmount = tx.amount;
    const previousType = tx.type;
    const previousCategory = tx.category;
    const previousDate = tx.date;

    const fields = ["title", "type", "category", "amount", "date", "paymentMethod", "description"];
    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        tx[field] = field === "amount" ? Number(req.body[field]) : req.body[field];
      }
    });

    await tx.save();

    // Only re-check budget alerts if a budget-relevant field actually changed
    const affectsBudget =
      tx.amount !== previousAmount ||
      tx.type !== previousType ||
      tx.category !== previousCategory ||
      tx.date !== previousDate;
    if (affectsBudget) {
      await checkBudgetAlert(req.user, tx);
    }

    res.json({ transaction: tx });
  } catch (error) {
    next(error);
  }
}

// DELETE /api/transactions/:id
export async function deleteTransaction(req, res, next) {
  try {
    const deleted = await Transaction.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!deleted) {
      return res.status(404).json({ message: "Transaction not found." });
    }

    res.json({ message: "Transaction deleted.", id: req.params.id });
  } catch (error) {
    next(error);
  }
}
