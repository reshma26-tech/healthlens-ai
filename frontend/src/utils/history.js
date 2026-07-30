const KEY = "healthlens-history";
const MAX_ITEMS = 12;

export function getHistory() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function addToHistory(claim) {
  const existing = getHistory().filter(
    (item) => item.toLowerCase() !== claim.toLowerCase()
  );
  const updated = [claim, ...existing].slice(0, MAX_ITEMS);
  localStorage.setItem(KEY, JSON.stringify(updated));
  return updated;
}

export function clearHistory() {
  localStorage.removeItem(KEY);
}
