// TEMPORARY DEMONSTRATION DATA ONLY.
// This file is strictly separated from real user records.
// It is NOT loaded automatically when a new user opens the app.
// Users can optionally load it using "Try Sample Data" to explore charts and interactions,
// and clear it at any time. Replace this with backend API calls when connecting Node/MongoDB.

function monthOffsetISO(monthsAgo, day) {
  const now = new Date();
  const target = new Date(now.getFullYear(), now.getMonth() - monthsAgo, Math.min(day, 28));
  const y = target.getFullYear();
  const m = String(target.getMonth() + 1).padStart(2, "0");
  const d = String(target.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function createDemoData() {
  return {
    transactions: [
      { id: "demo-1", title: "Sample Monthly Income", type: "income", category: "Salary", amount: 30000, date: monthOffsetISO(0, 1), paymentMethod: "Bank Transfer", description: "Temporary sample record" },
      { id: "demo-2", title: "Sample Freelance Project", type: "income", category: "Freelance", amount: 6500, date: monthOffsetISO(0, 10), paymentMethod: "UPI", description: "Temporary sample record" },
      { id: "demo-3", title: "Sample Grocery Run", type: "expense", category: "Food", amount: 2400, date: monthOffsetISO(0, 6), paymentMethod: "UPI", description: "Vegetables and pantry items" },
      { id: "demo-4", title: "Sample Utility Bills", type: "expense", category: "Bills", amount: 5800, date: monthOffsetISO(0, 8), paymentMethod: "Net Banking", description: "Rent share and electricity" },
      { id: "demo-5", title: "Sample Online Course", type: "expense", category: "Education", amount: 2900, date: monthOffsetISO(0, 12), paymentMethod: "Debit Card", description: "Learning subscription" },
      { id: "demo-6", title: "Sample Clothing Order", type: "expense", category: "Shopping", amount: 2600, date: monthOffsetISO(0, 15), paymentMethod: "Credit Card", description: "Seasonal apparel" },
      { id: "demo-7", title: "Sample Commute Pass", type: "expense", category: "Travel", amount: 1500, date: monthOffsetISO(0, 18), paymentMethod: "UPI", description: "Metro and local travel" },
      { id: "demo-8", title: "Sample Dining Out", type: "expense", category: "Food", amount: 1950, date: monthOffsetISO(0, 20), paymentMethod: "UPI", description: "Weekend meal" },
      { id: "demo-9", title: "Sample Movie Tickets", type: "expense", category: "Entertainment", amount: 850, date: monthOffsetISO(0, 22), paymentMethod: "Debit Card", description: "Weekend show" },
      { id: "demo-10", title: "Sample Monthly Income", type: "income", category: "Salary", amount: 30000, date: monthOffsetISO(1, 2), paymentMethod: "Bank Transfer", description: "Previous month sample" },
      { id: "demo-11", title: "Sample Utility Bills", type: "expense", category: "Bills", amount: 5600, date: monthOffsetISO(1, 7), paymentMethod: "Net Banking", description: "Previous month sample" },
      { id: "demo-12", title: "Sample Groceries", type: "expense", category: "Food", amount: 3300, date: monthOffsetISO(1, 14), paymentMethod: "UPI", description: "Previous month sample" },
      { id: "demo-13", title: "Sample Shopping", type: "expense", category: "Shopping", amount: 1800, date: monthOffsetISO(1, 19), paymentMethod: "Credit Card", description: "Previous month sample" },
      { id: "demo-14", title: "Sample Travel", type: "expense", category: "Travel", amount: 1750, date: monthOffsetISO(1, 21), paymentMethod: "UPI", description: "Previous month sample" },
      { id: "demo-15", title: "Sample Monthly Income", type: "income", category: "Salary", amount: 28000, date: monthOffsetISO(2, 2), paymentMethod: "Bank Transfer", description: "Two months ago sample" },
      { id: "demo-16", title: "Sample Expenses Mix", type: "expense", category: "Bills", amount: 5500, date: monthOffsetISO(2, 9), paymentMethod: "Net Banking", description: "Two months ago sample" },
      { id: "demo-17", title: "Sample Study Books", type: "expense", category: "Education", amount: 2100, date: monthOffsetISO(2, 16), paymentMethod: "Debit Card", description: "Two months ago sample" },
      { id: "demo-18", title: "Sample Food Spend", type: "expense", category: "Food", amount: 3100, date: monthOffsetISO(2, 20), paymentMethod: "UPI", description: "Two months ago sample" },
    ],
    overallBudgetLimit: 24000,
    budgets: [
      { id: "demo-b1", category: "Bills", limit: 7500 },
      { id: "demo-b2", category: "Food", limit: 5000 },
      { id: "demo-b3", category: "Shopping", limit: 2000 },
      { id: "demo-b4", category: "Education", limit: 4500 },
      { id: "demo-b5", category: "Travel", limit: 3000 },
    ],
    goals: [
      { id: "demo-g1", name: "Sample Emergency Fund", targetAmount: 50000, currentAmount: 31000, targetDate: monthOffsetISO(-10, 15) },
      { id: "demo-g2", name: "Sample Laptop Upgrade", targetAmount: 65000, currentAmount: 38000, targetDate: monthOffsetISO(-6, 20) },
      { id: "demo-g3", name: "Sample Course Fee", targetAmount: 15000, currentAmount: 13500, targetDate: monthOffsetISO(-2, 10) },
    ],
    notifications: [
      {
        id: "demo-n1",
        type: "budget",
        title: "Sample Alert: Shopping Budget Exceeded",
        message: "Sample spending in Shopping reached 130% of the sample ₹2,000 limit.",
        timestamp: new Date().toISOString(),
        read: false,
      },
      {
        id: "demo-n2",
        type: "insight",
        title: "Sample Insight: Food Spending Increased",
        message: "This is a demonstration notification created from temporary sample data.",
        timestamp: new Date(Date.now() - 86400000).toISOString(),
        read: false,
      },
    ],
  };
}
