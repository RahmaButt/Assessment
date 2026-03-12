const STORAGE_KEY = "supportlens_current_conversation";

const safeWindow = typeof window !== "undefined" ? window : null;

function getRawStorage() {
  if (!safeWindow) return null;
  return safeWindow.sessionStorage.getItem(STORAGE_KEY);
}

function writeStorage(value) {
  if (!safeWindow) return;
  safeWindow.sessionStorage.setItem(STORAGE_KEY, value);
}

export function readConversation() {
  const raw = getRawStorage();
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.warn("Failed to parse conversation storage, resetting.", error);
    return [];
  }
}

export function appendConversationEntry(trace) {
  if (!trace) return readConversation();
  const current = readConversation();
  const next = [...current, trace];
  writeStorage(JSON.stringify(next));
  return next;
}

export function clearConversation() {
  if (!safeWindow) return [];
  safeWindow.sessionStorage.removeItem(STORAGE_KEY);
  return [];
}
