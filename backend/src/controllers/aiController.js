import Transaction from "../models/Transaction.js";
import Budget from "../models/Budget.js";
import { buildInsightsData } from "../utils/financeCalc.js";

// Helper that calls Google Gemini REST API strictly from the backend.
// The GEMINI_API_KEY never touches frontend code or browser network responses.
async function callGemini(promptText) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    const err = new Error(
      "GEMINI_API_KEY is not configured in backend/.env yet. Add your key to enable live AI responses."
    );
    err.statusCode = 503;
    throw err;
  }

  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);

  let response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: promptText }] }],
        generationConfig: { temperature: 0.4, maxOutputTokens: 500 },
      }),
    });
  } catch (networkErr) {
    const err = new Error(
      networkErr.name === "AbortError"
        ? "Gemini AI timed out. Please try again shortly."
        : "Gemini AI service is currently unreachable."
    );
    err.statusCode = 504;
    throw err;
  } finally {
    clearTimeout(timeout);
  }

  if (!response.ok) {
    console.error(`Gemini API returned status ${response.status}`);
    const err = new Error("Gemini AI service could not process your request right now.");
    err.statusCode = 502;
    throw err;
  }

  const data = await response.json();
  const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!reply) {
    throw new Error("Gemini returned an empty response.");
  }
  return reply.trim();
}

// POST /api/ai/chat
export async function chatWithAssistant(req, res, next) {
  try {
    const question = (req.body.question || "").trim();
    if (!question) {
      return res.status(400).json({ message: "Please enter a question." });
    }
    if (question.length > 500) {
      return res.status(400).json({ message: "Question must be 500 characters or fewer." });
    }

    const [transactions, budgets] = await Promise.all([
      Transaction.find({ user: req.user._id }).sort({ date: -1 }).limit(100),
      Budget.find({ user: req.user._id }),
    ]);

    const insights = buildInsightsData(transactions, budgets);
    const currency = req.user.settings?.currency || "INR";

    const contextSummary = JSON.stringify({
      currency,
      overallMonthlyBudget: req.user.overallBudgetLimit || 0,
      transactionCount: transactions.length,
      currentMonthTotals: insights.currentTotals,
      previousMonthTotals: insights.prevTotals,
      topCategories: insights.currentCats.slice(0, 6),
      categoryBudgets: budgets.map((b) => ({ category: b.category, limit: b.limit })),
      exceededBudgets: insights.exceededBudgets,
    });

    const prompt = [
      "You are SpendWise AI, a helpful personal finance assistant.",
      "Answer strictly based on the user's real MongoDB financial summary below.",
      "Be concise, practical, and friendly. Use plain text (no heavy markdown tables).",
      "If there is not enough data, tell the user clearly instead of guessing numbers.",
      `Financial Summary JSON: ${contextSummary}`,
      `User Question: ${question}`,
    ].join("\n\n");

    const reply = await callGemini(prompt);
    res.json({ reply, source: "gemini" });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ message: error.message });
    }
    next(error);
  }
}

// GET /api/ai/insights
export async function generateAiInsights(req, res, next) {
  try {
    const [transactions, budgets] = await Promise.all([
      Transaction.find({ user: req.user._id }).sort({ date: -1 }).limit(100),
      Budget.find({ user: req.user._id }),
    ]);

    if (transactions.length === 0) {
      return res.json({
        hasData: false,
        summary: null,
        message: "Add transactions first to generate personalized Gemini insights.",
      });
    }

    const insights = buildInsightsData(transactions, budgets);
    const currency = req.user.settings?.currency || "INR";

    const prompt = [
      "You are SpendWise AI. Based ONLY on this user's real spending summary, write 3 short, practical bullet-point recommendations to improve their budget and savings habits.",
      `Currency: ${currency}`,
      `Summary JSON: ${JSON.stringify(insights)}`,
    ].join("\n");

    const aiSummary = await callGemini(prompt);
    res.json({ hasData: true, insights, aiSummary, source: "gemini" });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ message: error.message });
    }
    next(error);
  }
}
