const STORAGE_KEY = "verdant-market-access-token-v1";

let accessToken = null;
let generation = 0;
const listeners = new Set();

function emit() {
  for (const listener of listeners) listener({ accessToken, generation });
}

export function getAccessToken() {
  return accessToken;
}

export function getSessionGeneration() {
  return generation;
}

export function setAccessToken(token) {
  accessToken = typeof token === "string" && token ? token : null;
  generation += 1;
  try {
    if (accessToken) window.sessionStorage.setItem(STORAGE_KEY, accessToken);
    else window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Memory-first operation remains available when browser storage is blocked.
  }
  emit();
  return generation;
}

export function restoreAccessToken() {
  if (accessToken) return accessToken;
  try {
    accessToken = window.sessionStorage.getItem(STORAGE_KEY);
  } catch {
    accessToken = null;
  }
  return accessToken;
}

export function clearAccessToken(expectedGeneration) {
  if (expectedGeneration !== undefined && expectedGeneration !== generation)
    return false;
  accessToken = null;
  generation += 1;
  try {
    window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Private React state is still cleared when browser storage is blocked.
  }
  emit();
  return true;
}

export function subscribeSession(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
