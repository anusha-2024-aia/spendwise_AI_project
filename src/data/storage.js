// Simple browser localStorage helper for frontend-only demonstration state.
// Later, replace these read/write calls with fetch/axios requests to the Express + MongoDB API.

const STORAGE_KEY = "spendwise_ai_local_state_v1";

export function loadLocalState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function saveLocalState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota or privacy-mode storage errors silently
  }
}

export function clearLocalState() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore errors
  }
}
