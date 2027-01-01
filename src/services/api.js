// Centralized HTTP client using native Fetch API.
// In dev, Vite proxies /api/* to http://localhost:5000.
// In production, set VITE_API_URL in your frontend .env file.

const API_BASE = import.meta.env.VITE_API_URL || "/api";
const TOKEN_KEY = "spendwise_auth_token";

export function getAuthToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAuthToken(token) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // Ignore storage errors
  }
}

async function request(endpoint, options = {}) {
  const token = getAuthToken();
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  let response;
  try {
    response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
    });
  } catch {
    const err = new Error(
      "Cannot reach the backend server. Make sure the Express API is running on port 5000."
    );
    err.isNetworkError = true;
    throw err;
  }

  const contentType = response.headers.get("content-type") || "";
  const data = contentType.includes("application/json")
    ? await response.json()
    : { message: await response.text() };

  if (!response.ok) {
    const err = new Error(data?.message || `Request failed (${response.status})`);
    err.status = response.status;
    throw err;
  }

  return data;
}

export const authApi = {
  register: (payload) =>
    request("/auth/register", { method: "POST", body: JSON.stringify(payload) }),
  login: (payload) =>
    request("/auth/login", { method: "POST", body: JSON.stringify(payload) }),
  me: () => request("/auth/me"),
  updateProfile: (payload) =>
    request("/auth/profile", { method: "PUT", body: JSON.stringify(payload) }),
  updateSettings: (payload) =>
    request("/auth/settings", { method: "PUT", body: JSON.stringify(payload) }),
  changePassword: (payload) =>
    request("/auth/password", { method: "PUT", body: JSON.stringify(payload) }),
  deleteAccount: () => request("/auth/account", { method: "DELETE" }),
};

export const transactionsApi = {
  list: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/transactions${qs ? `?${qs}` : ""}`);
  },
  create: (payload) =>
    request("/transactions", { method: "POST", body: JSON.stringify(payload) }),
  update: (id, payload) =>
    request(`/transactions/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  remove: (id) => request(`/transactions/${id}`, { method: "DELETE" }),
};

export const categoriesApi = {
  list: (type) => request(`/categories${type ? `?type=${type}` : ""}`),
  create: (payload) =>
    request("/categories", { method: "POST", body: JSON.stringify(payload) }),
  remove: (id) => request(`/categories/${id}`, { method: "DELETE" }),
};

export const budgetsApi = {
  list: () => request("/budgets"),
  setOverall: (limit) =>
    request("/budgets/overall", { method: "PUT", body: JSON.stringify({ limit }) }),
  create: (payload) =>
    request("/budgets", { method: "POST", body: JSON.stringify(payload) }),
  update: (id, payload) =>
    request(`/budgets/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  remove: (id) => request(`/budgets/${id}`, { method: "DELETE" }),
};

export const goalsApi = {
  list: () => request("/goals"),
  create: (payload) =>
    request("/goals", { method: "POST", body: JSON.stringify(payload) }),
  update: (id, payload) =>
    request(`/goals/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  contribute: (id, amount) =>
    request(`/goals/${id}/contribute`, { method: "POST", body: JSON.stringify({ amount }) }),
  remove: (id) => request(`/goals/${id}`, { method: "DELETE" }),
};

export const notificationsApi = {
  list: () => request("/notifications"),
  markRead: (id) => request(`/notifications/${id}/read`, { method: "PATCH" }),
  markAllRead: () => request("/notifications/read-all", { method: "PATCH" }),
};

export const analyticsApi = {
  summary: (dateRange = "this-month") =>
    request(`/analytics/summary?dateRange=${dateRange}`),
  insights: () => request("/analytics/insights"),
  predictions: () => request("/analytics/predictions"),
};

export const aiApi = {
  chat: (question) =>
    request("/ai/chat", { method: "POST", body: JSON.stringify({ question }) }),
  insights: () => request("/ai/insights"),
};
