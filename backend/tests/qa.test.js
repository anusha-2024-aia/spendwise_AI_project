// Zero-dependency automated QA suite using Node.js built-in node:test + assert + fetch.
// Run while the backend is live on port 5000:
//   node --test tests/qa.test.js

import { describe, it, after } from "node:test";
import assert from "node:assert/strict";

const BASE = process.env.TEST_API_URL || "http://127.0.0.1:5000";
const stamp = Date.now();
const userAEmail = `qa_user_a_${stamp}@spendwise.test`;
const userBEmail = `qa_user_b_${stamp}@spendwise.test`;
const password = "QaPassword@123";

let tokenA = "";
let tokenB = "";
let txAId = "";
let budgetAId = "";
let goalAId = "";
let notifAId = "";

const today = new Date();
const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(
  today.getDate()
).padStart(2, "0")}`;

async function api(path, { method = "GET", token, body } = {}) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {}
  return { status: res.status, headers: res.headers, json, text };
}

// Always delete temporary test accounts from MongoDB Atlas after tests finish
after(async () => {
  if (tokenA) await api("/api/auth/account", { method: "DELETE", token: tokenA });
  if (tokenB) await api("/api/auth/account", { method: "DELETE", token: tokenB });
});

describe("1. Health, Headers & 404", () => {
  it("returns 200 and connected DB on GET /api/health with Helmet header", async () => {
    const r = await api("/api/health");
    assert.equal(r.status, 200);
    assert.equal(r.json?.database, "connected");
    assert.equal(r.headers.get("x-content-type-options"), "nosniff");
  });

  it("returns 404 JSON for unknown route", async () => {
    const r = await api("/api/nonexistent-endpoint-check");
    assert.equal(r.status, 404);
    assert.ok(r.json?.message);
  });
});

describe("2. Authentication & Security", () => {
  it("rejects missing required fields on register (400)", async () => {
    const r = await api("/api/auth/register", { method: "POST", body: { name: "Only Name" } });
    assert.equal(r.status, 400);
  });

  it("rejects short password on register (400)", async () => {
    const r = await api("/api/auth/register", {
      method: "POST",
      body: { name: "Short Pw", email: `short_${stamp}@spendwise.test`, password: "123" },
    });
    assert.equal(r.status, 400);
  });

  it("registers User A & User B cleanly without exposing passwords", async () => {
    const a = await api("/api/auth/register", {
      method: "POST",
      body: { name: "QA User A", email: userAEmail, password },
    });
    assert.equal(a.status, 201);
    assert.ok(a.json?.token);
    assert.equal("password" in a.json.user, false);
    tokenA = a.json.token;

    const b = await api("/api/auth/register", {
      method: "POST",
      body: { name: "QA User B", email: userBEmail, password },
    });
    assert.equal(b.status, 201);
    assert.ok(b.json?.token);
    tokenB = b.json.token;
  });

  it("rejects duplicate email registration (409)", async () => {
    const r = await api("/api/auth/register", {
      method: "POST",
      body: { name: "Dup", email: userAEmail, password },
    });
    assert.equal(r.status, 409);
  });

  it("rejects wrong password login (401)", async () => {
    const r = await api("/api/auth/login", {
      method: "POST",
      body: { email: userAEmail, password: "WrongPassword@999" },
    });
    assert.equal(r.status, 401);
  });

  it("rejects protected route with missing JWT (401)", async () => {
    const r = await api("/api/transactions");
    assert.equal(r.status, 401);
  });

  it("rejects protected route with tampered/invalid JWT (401)", async () => {
    const r = await api("/api/auth/me", { token: "invalid.jwt.token" });
    assert.equal(r.status, 401);
  });
});

describe("3. Validation & Query Safety", () => {
  it("rejects negative amount and invalid date on transaction create (400)", async () => {
    const r = await api("/api/transactions", {
      method: "POST",
      token: tokenA,
      body: { title: "Bad", type: "expense", category: "Food", amount: -100, date: "27-12-2026" },
    });
    assert.equal(r.status, 400);
  });

  it("rejects invalid transaction type enum (400)", async () => {
    const r = await api("/api/transactions", {
      method: "POST",
      token: tokenA,
      body: { title: "BadType", type: "transfer", category: "Food", amount: 100, date: todayStr },
    });
    assert.equal(r.status, 400);
  });

  it("rejects invalid MongoDB ObjectId cleanly (400)", async () => {
    const r = await api("/api/transactions/not-an-object-id", {
      method: "PUT",
      token: tokenA,
      body: { amount: 50 },
    });
    assert.equal(r.status, 400);
  });

  it("handles array search param safely without 500 crash", async () => {
    const r = await api("/api/transactions?search[]=a&search[]=b", { token: tokenA });
    assert.notEqual(r.status, 500, `Expected no 500 crash, got ${r.status}: ${r.text}`);
  });

  it("blocks NoSQL operator object in category query param", async () => {
    const r = await api("/api/transactions?category[$ne]=Food", { token: tokenA });
    assert.equal(r.status, 200);
    assert.equal(r.json?.transactions?.length, 0);
  });

  it("rejects oversized AI question (>500 chars) with 400", async () => {
    const r = await api("/api/ai/chat", {
      method: "POST",
      token: tokenA,
      body: { question: "a".repeat(501) },
    });
    assert.equal(r.status, 400);
  });
});

describe("4. Functional CRUD, Duplicate Alerts & 2-User Data Isolation", () => {
  it("creates budget & expense for User A and verifies live spent", async () => {
    const b = await api("/api/budgets", {
      method: "POST",
      token: tokenA,
      body: { category: "Food", limit: 1000 },
    });
    assert.equal(b.status, 201);
    budgetAId = b.json.budget.id;

    const tx = await api("/api/transactions", {
      method: "POST",
      token: tokenA,
      body: { title: "UserA Lunch", type: "expense", category: "Food", amount: 1200, date: todayStr },
    });
    assert.equal(tx.status, 201);
    txAId = tx.json.transaction.id;

    const bl = await api("/api/budgets", { token: tokenA });
    const food = bl.json.budgets.find((x) => x.category === "Food");
    assert.equal(food?.spent, 1200);
  });

  it("does NOT spam duplicate budget notification when only editing description", async () => {
    const before = await api("/api/notifications", { token: tokenA });
    const countBefore = before.json.notifications.length;
    notifAId = before.json.notifications[0]?.id || "";

    const upd = await api(`/api/transactions/${txAId}`, {
      method: "PUT",
      token: tokenA,
      body: { description: "Fixed typo only" },
    });
    assert.equal(upd.status, 200);

    const after = await api("/api/notifications", { token: tokenA });
    assert.equal(
      after.json.notifications.length,
      countBefore,
      `Duplicate alert created! Before=${countBefore}, After=${after.json.notifications.length}`
    );
  });

  it("creates a savings goal for User A", async () => {
    const g = await api("/api/goals", {
      method: "POST",
      token: tokenA,
      body: { name: "UserA Laptop", targetAmount: 40000, currentAmount: 5000 },
    });
    assert.equal(g.status, 201);
    goalAId = g.json.goal.id;
  });

  it("ISOLATES data: User B cannot read, edit, or delete User A's records", async () => {
    const listB = await api("/api/transactions", { token: tokenB });
    assert.equal(listB.json.transactions.length, 0);

    const editTx = await api(`/api/transactions/${txAId}`, {
      method: "PUT",
      token: tokenB,
      body: { title: "Hacked" },
    });
    assert.equal(editTx.status, 404);

    const delTx = await api(`/api/transactions/${txAId}`, { method: "DELETE", token: tokenB });
    assert.equal(delTx.status, 404);

    const delBudget = await api(`/api/budgets/${budgetAId}`, { method: "DELETE", token: tokenB });
    assert.equal(delBudget.status, 404);

    const delGoal = await api(`/api/goals/${goalAId}`, { method: "DELETE", token: tokenB });
    assert.equal(delGoal.status, 404);

    if (notifAId) {
      const readNotif = await api(`/api/notifications/${notifAId}/read`, {
        method: "PATCH",
        token: tokenB,
      });
      assert.equal(readNotif.status, 404);
    }
  });
});
