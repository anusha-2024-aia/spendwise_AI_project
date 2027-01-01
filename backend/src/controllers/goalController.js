import SavingsGoal from "../models/SavingsGoal.js";
import Notification from "../models/Notification.js";

// GET /api/goals
export async function getGoals(req, res, next) {
  try {
    const goals = await SavingsGoal.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ goals });
  } catch (error) {
    next(error);
  }
}

// POST /api/goals
export async function createGoal(req, res, next) {
  try {
    const { name, targetAmount, currentAmount = 0, targetDate = "" } = req.body;
    const goal = await SavingsGoal.create({
      user: req.user._id,
      name,
      targetAmount: Number(targetAmount),
      currentAmount: Number(currentAmount),
      targetDate,
    });
    res.status(201).json({ goal });
  } catch (error) {
    next(error);
  }
}

// PUT /api/goals/:id
export async function updateGoal(req, res, next) {
  try {
    const goal = await SavingsGoal.findOne({ _id: req.params.id, user: req.user._id });
    if (!goal) {
      return res.status(404).json({ message: "Savings goal not found." });
    }

    if (req.body.name !== undefined) goal.name = req.body.name;
    if (req.body.targetAmount !== undefined) goal.targetAmount = Number(req.body.targetAmount);
    if (req.body.currentAmount !== undefined) goal.currentAmount = Number(req.body.currentAmount);
    if (req.body.targetDate !== undefined) goal.targetDate = req.body.targetDate;

    await goal.save();
    res.json({ goal });
  } catch (error) {
    next(error);
  }
}

// POST /api/goals/:id/contribute
export async function contributeToGoal(req, res, next) {
  try {
    const amount = Number(req.body.amount);
    if (Number.isNaN(amount) || amount <= 0) {
      return res.status(400).json({ message: "Contribution amount must be greater than 0." });
    }

    const goal = await SavingsGoal.findOne({ _id: req.params.id, user: req.user._id });
    if (!goal) {
      return res.status(404).json({ message: "Savings goal not found." });
    }

    const previousAmount = goal.currentAmount;
    goal.currentAmount += amount;
    await goal.save();

    // Notify once when a goal reaches its target for the first time
    if (previousAmount < goal.targetAmount && goal.currentAmount >= goal.targetAmount) {
      const symbol =
        req.user.settings?.currency === "USD"
          ? "$"
          : req.user.settings?.currency === "EUR"
          ? "€"
          : "₹";
      await Notification.create({
        user: req.user._id,
        type: "goal",
        title: `Goal Completed: ${goal.name}`,
        message: `Congratulations! You reached your target of ${symbol}${goal.targetAmount.toLocaleString("en-IN")}.`,
      });
    }

    res.json({ goal });
  } catch (error) {
    next(error);
  }
}

// DELETE /api/goals/:id
export async function deleteGoal(req, res, next) {
  try {
    const deleted = await SavingsGoal.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!deleted) {
      return res.status(404).json({ message: "Savings goal not found." });
    }
    res.json({ message: "Savings goal deleted.", id: req.params.id });
  } catch (error) {
    next(error);
  }
}
