# SpendWise AI — Frontend Implementation

Personal expense tracker and financial intelligence dashboard built with **React**, **JavaScript**, **HTML**, and **CSS** (Vite).

> **Note:** This repository contains the **frontend stage** only. Data is stored in browser memory / `localStorage` for demonstration purposes. MongoDB, Node/Express APIs, real authentication, and Gemini AI integration will be connected in the backend phase.

## Features Implemented (All 16 Screens)

1. Landing Page
2. Sign Up (validation + password visibility toggle)
3. Login (validation + remember me + forgot password notice)
4. Dashboard / Overview
5. Transactions (search, filters, sorting, pagination, edit/delete)
6. Add / Edit Transaction (dedicated form screen)
7. Income Management
8. Expense Management
9. Budget Management (overall + category budgets with status badges)
10. Analytics & Reports (charts + CSV export)
11. AI Financial Assistant (clearly labeled local demo chat)
12. AI Spending Insights (computed from real entered records)
13. Monthly Expense Prediction (requires 2+ months of history)
14. Savings Goals (progress tracking + contributions)
15. Notifications (dynamic alerts + mark as read)
16. Profile & Settings (currency, light/dark theme, date format, export, clear data)

## Clean Empty State & Sample Data Separation

- By default, the workspace starts **empty** with no copied dummy data.
- Optional temporary sample data lives strictly inside `src/data/sampleData.js` and can be toggled from the sidebar (**Try Sample Data** / **Clear Sample Data**).

## Run Locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```
