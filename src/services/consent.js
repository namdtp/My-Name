const CONSENT_KEY = "nam_privacy_v1";
export const CONSENT_VERSION = "v1";

const DEFAULT_STATE = {
  analytics: false,
  decided: false,
  version: CONSENT_VERSION,
  guestToken: null,
  lastVisitCount: 0
};

const listeners = new Set();

function loadConsent() {
  try {
    const raw = localStorage.getItem(CONSENT_KEY);
    if (!raw) return { ...DEFAULT_STATE };
    const parsed = JSON.parse(raw);
    return {
      analytics: Boolean(parsed.analytics),
      decided: Boolean(parsed.decided),
      version: typeof parsed.version === "string" ? parsed.version : CONSENT_VERSION,
      guestToken: typeof parsed.guestToken === "string" ? parsed.guestToken : null,
      lastVisitCount: Number.isFinite(parsed.lastVisitCount) ? parsed.lastVisitCount : 0
    };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

let state = loadConsent();

function saveConsent() {
  try {
    localStorage.setItem(CONSENT_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors in restricted webviews / private mode
  }
}

function notify() {
  const snap = getConsentState();
  for (const fn of listeners) {
    try { fn(snap); } catch {}
  }
}

export function getConsentState() {
  return { ...state };
}

export function isAnalyticsEnabled() {
  return Boolean(state.analytics);
}

export function getGuestToken() {
  return state.guestToken;
}

export function setGuestToken(token, visitCount) {
  let changed = false;
  if (typeof token === "string" && token && state.guestToken !== token) {
    state.guestToken = token;
    changed = true;
  }
  if (Number.isFinite(visitCount) && visitCount !== state.lastVisitCount) {
    state.lastVisitCount = visitCount;
    changed = true;
  }
  if (changed) {
    saveConsent();
    notify();
  }
}

export function setAnalyticsConsent(enabled) {
  const next = Boolean(enabled);
  const wasEnabled = state.analytics;
  state.analytics = next;
  state.decided = true;
  state.version = CONSENT_VERSION;
  saveConsent();
  notify();

  // If user turned analytics off, also send a silent revoke so the HttpOnly cookie is cleared
  if (wasEnabled && !next) {
    revokeRemoteSession().catch(() => {});
  }
}

async function revokeRemoteSession() {
  const headers = { "Content-Type": "application/json" };
  if (state.guestToken) headers["X-Guest-Token"] = state.guestToken;
  try {
    await fetch("/api/privacy", {
      method: "POST",
      credentials: "same-origin",
      headers,
      body: JSON.stringify({ action: "revoke" })
    });
  } catch {
    // Ignore network / static-mode errors
  }
}

export async function deleteRemoteAnalyticsData({ deleteMessages = false } = {}) {
  const token = state.guestToken;
  state.analytics = false;
  state.decided = true;
  state.guestToken = null;
  state.lastVisitCount = 0;
  saveConsent();
  notify();

  const headers = { "Content-Type": "application/json" };
  if (token) headers["X-Guest-Token"] = token;
  try {
    const res = await fetch("/api/privacy", {
      method: "POST",
      credentials: "same-origin",
      headers,
      body: JSON.stringify({ action: "delete", deleteMessages: Boolean(deleteMessages) })
    });
    if (!res.ok) return { ok: false };
    return await res.json();
  } catch {
    return { ok: false };
  }
}

export function onConsentChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
