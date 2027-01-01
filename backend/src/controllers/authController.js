import User from "../models/User.js";
import Transaction from "../models/Transaction.js";
import Category from "../models/Category.js";
import Budget from "../models/Budget.js";
import SavingsGoal from "../models/SavingsGoal.js";
import Notification from "../models/Notification.js";
import { generateToken } from "../utils/generateToken.js";
import {
  DEFAULT_EXPENSE_CATEGORIES,
  DEFAULT_INCOME_CATEGORIES,
} from "../utils/financeCalc.js";

// Seed default income & expense categories for every newly registered user
async function seedDefaultCategories(userId) {
  const docs = [
    ...DEFAULT_INCOME_CATEGORIES.map((name) => ({
      user: userId,
      name,
      type: "income",
      isDefault: true,
    })),
    ...DEFAULT_EXPENSE_CATEGORIES.map((name) => ({
      user: userId,
      name,
      type: "expense",
      isDefault: true,
    })),
  ];
  await Category.insertMany(docs, { ordered: false });
}

// POST /api/auth/register
export async function registerUser(req, res, next) {
  try {
    const { name, email, password } = req.body;

    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({ message: "Name, email, and password are required." });
    }
    if (password.length < 8) {
      return res.status(400).json({ message: "Password must be at least 8 characters long." });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ message: "An account with this email already exists." });
    }

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
    });

    await seedDefaultCategories(user._id);

    const token = generateToken(user._id, true);
    res.status(201).json({ token, user: user.toSafeObject() });
  } catch (error) {
    next(error);
  }
}

// POST /api/auth/login
export async function loginUser(req, res, next) {
  try {
    const { email, password, rememberMe = true } = req.body;

    if (!email?.trim() || !password) {
      return res.status(400).json({ message: "Email and password are required." });
    }

    // Explicitly include password because schema sets select: false
    const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+password");
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const token = generateToken(user._id, rememberMe);
    res.json({ token, user: user.toSafeObject() });
  } catch (error) {
    next(error);
  }
}

// GET /api/auth/me
export async function getMe(req, res) {
  res.json({ user: req.user.toSafeObject() });
}

// PUT /api/auth/profile
export async function updateProfile(req, res, next) {
  try {
    const { name, email } = req.body;
    const user = await User.findById(req.user._id);

    if (name !== undefined && name.trim()) user.name = name.trim();
    if (email !== undefined && email.trim()) {
      user.email = email.trim().toLowerCase();
    }

    await user.save();
    res.json({ user: user.toSafeObject() });
  } catch (error) {
    next(error);
  }
}

// PUT /api/auth/settings
export async function updateSettings(req, res, next) {
  try {
    const allowedKeys = ["currency", "theme", "dateFormat", "budgetAlerts", "weeklySummary"];
    const user = await User.findById(req.user._id);

    allowedKeys.forEach((key) => {
      if (req.body[key] !== undefined) {
        user.settings[key] = req.body[key];
      }
    });

    await user.save();
    res.json({ user: user.toSafeObject() });
  } catch (error) {
    next(error);
  }
}

// PUT /api/auth/password
export async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword || newPassword.length < 8) {
      return res.status(400).json({
        message: "Provide your current password and a new password (8+ characters).",
      });
    }

    const user = await User.findById(req.user._id).select("+password");
    if (!(await user.matchPassword(currentPassword))) {
      return res.status(401).json({ message: "Current password is incorrect." });
    }

    user.password = newPassword;
    await user.save(); // Pre-save hook hashes the new password
    res.json({ message: "Password updated successfully." });
  } catch (error) {
    next(error);
  }
}

// DELETE /api/auth/account
export async function deleteAccount(req, res, next) {
  try {
    const userId = req.user._id;
    await Promise.all([
      Transaction.deleteMany({ user: userId }),
      Category.deleteMany({ user: userId }),
      Budget.deleteMany({ user: userId }),
      SavingsGoal.deleteMany({ user: userId }),
      Notification.deleteMany({ user: userId }),
      User.findByIdAndDelete(userId),
    ]);

    res.json({ message: "Account and all associated data deleted." });
  } catch (error) {
    next(error);
  }
}
