const KEY = "emoji_user_items_v1";

export function loadUserItems() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    return arr;
  } catch {
    return [];
  }
}

export function saveUserItems(items) {
  try {
    localStorage.setItem(KEY, JSON.stringify(items));
  } catch {
    // ignore
  }
}

export function addUserItem(newItem) {
  const cur = loadUserItems();
  const next = [newItem, ...cur];
  saveUserItems(next);
  return next;
}
