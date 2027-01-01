import Budget from "../models/Budget.js";
import Transaction from "../models/Transaction.js";
import User from "../models/User.js";
import { getCurrentMonthKey } from "../utils/financeCalc.js";

// GET /api/budgets (returns overall limit + category budgets with live spent amounts)
export async function getBudgets(req, res, next) {
  try {
    const currentMonth = getCurrentMonthKey();
    const [budgets, monthExpenses] = await Promise.all([
      Budget.find({ user: req.user._id }).sort({ category: 1 }),
      Transaction.find({
        user: req.user._id,
        type: "expense",
        date: { $gte: `${currentMonth}-01`, $lte: `${currentMonth}-31` },
      }),
    ]);

    const spentByCategory = {};
    let totalSpent = 0;
    monthExpenses.forEach((tx) => {
      const amt = Number(tx.amount) || 0;
      totalSpent += amt;
      spentByCategory[tx.category] = (spentByCategory[tx.category] || 0) + amt;
    });

    const enriched = budgets.map((b) => {
      const obj = b.toJSON();
      obj.spent = spentByCategory[obj.category] || 0;
      return obj;
    });

    res.json({
      overallBudgetLimit: req.user.overallBudgetLimit || 0,
      totalSpent,
      budgets: enriched,
    });
  } catch (error) {
    next(error);
  }
}

// PUT /api/budgets/overall
export async function updateOverallBudget(req, res, next) {
  try {
    const limit = Number(req.body.limit);
    if (Number.isNaN(limit) || limit < 0) {
      return res.status(400).json({ message: "Budget limit must be 0 or greater." });
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { overallBudgetLimit: limit },
      { returnDocument: "after" }
    );
    res.json({ overallBudgetLimit: user.overallBudgetLimit });
  } catch (error) {
    next(error);
  }
}

// POST /api/budgets
export async function createBudget(req, res, next) {
  try {
    const { category, limit } = req.body;
    const budget = await Budget.create({
      user: req.user._id,
      category,
      limit: Number(limit),
    });
    res.status(201).json({ budget });
  } catch (error) {
    next(error);
  }
}

// PUT /api/budgets/:id
export async function updateBudget(req, res, next) {
  try {
    const budget = await Budget.findOne({ _id: req.params.id, user: req.user._id });
    if (!budget) {
      return res.status(404).json({ message: "Budget not found." });
    }

    if (req.body.limit !== undefined) budget.limit = Number(req.body.limit);
    await budget.save();
    res.json({ budget });
  } catch (error) {
    next(error);
  }
}

// DELETE /api/budgets/:id
export async function deleteBudget(req, res, next) {
  try {
    const deleted = await Budget.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!deleted) {
      return res.status(404).json({ message: "Budget not found." });
    }
    res.json({ message: "Budget deleted.", id: req.params.id });
  } catch (error) {
    next(error);
  }
}
