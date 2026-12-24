import {
  CONSENT_VERSION,
  isAnalyticsEnabled,
  getGuestToken,
  setGuestToken,
  onConsentChange
} from "./consent.js";

const HEARTBEAT_INTERVAL_MS = 120_000; // Max 1 heartbeat per 2 minutes during real activity

let startedThisLoad = false;
let currentRequestId = null;
let apiUnavailable = false;
let lastPingAt = 0;
let interactedSincePing = false;
let heartbeatTimer = null;
let activeAbort = null;
let listenersBound = false;

function randomRequestId() {
  try {
    const bytes = new Uint8Array(12);
    crypto.getRandomValues(bytes);
    const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
    return `req_${hex}`;
  } catch {
    return `req_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
  }
}

async function postVisit(kind) {
  if (!isAnalyticsEnabled() || apiUnavailable) return null;
  if (kind === "start" && !currentRequestId) {
    currentRequestId = randomRequestId();
  }

  const headers = { "Content-Type": "application/json" };
  const token = getGuestToken();
  if (token) headers["X-Guest-Token"] = token;

  const payload = {
    consentVersion: CONSENT_VERSION,
    kind
  };
  if (kind === "start") payload.requestId = currentRequestId;

  if (activeAbort) {
    try { activeAbort.abort(); } catch {}
  }
  activeAbort = typeof AbortController !== "undefined" ? new AbortController() : null;

  try {
    const res = await fetch("/api/visits", {
      method: "POST",
      credentials: "same-origin",
      headers,
      body: JSON.stringify(payload),
      signal: activeAbort ? activeAbort.signal : undefined
    });
    // Static-only server (e.g. python http.server) returns 404/405/501 — stay silent for this session
    if (res.status === 404 || res.status === 405 || res.status === 501) {
      apiUnavailable = true;
      stopHeartbeatTimer();
      return null;
    }
    if (!res.ok) return null;
    const data = await res.json();
    if (data && data.ok) {
      if (data.disabled) {
        apiUnavailable = true;
        stopHeartbeatTimer();
        return data;
      }
      if (data.guestToken) setGuestToken(data.guestToken, data.visitCount);
      lastPingAt = Date.now();
      interactedSincePing = false;
      if (kind === "start") startedThisLoad = true;
      if (kind === "heartbeat" && data.needsStart) {
        // Tab was idle > 30 minutes and user returned: open a new session cleanly
        currentRequestId = randomRequestId();
        startedThisLoad = false;
        return postVisit("start");
      }
      return data;
    }
  } catch {
    // Offline or aborted: never interrupt gameplay
  }
  return null;
}

function stopHeartbeatTimer() {
  if (heartbeatTimer) {
    clearInterval(heartbeatTimer);
    heartbeatTimer = null;
  }
}

function ensureHeartbeatTimer() {
  if (heartbeatTimer || !isAnalyticsEnabled() || apiUnavailable) return;
  heartbeatTimer = setInterval(() => {
    if (!isAnalyticsEnabled() || apiUnavailable) {
      stopHeartbeatTimer();
      return;
    }
    if (document.visibilityState !== "visible") return;
    if (!interactedSincePing) return;
    if (Date.now() - lastPingAt < HEARTBEAT_INTERVAL_MS - 1000) return;
    if (!startedThisLoad) {
      postVisit("start");
    } else {
      postVisit("heartbeat");
    }
  }, 30_000);
}

export function stopVisitsService() {
  stopHeartbeatTimer();
  if (activeAbort) {
    try { activeAbort.abort(); } catch {}
    activeAbort = null;
  }
  startedThisLoad = false;
  currentRequestId = null;
  interactedSincePing = false;
}

export function triggerVisitIfConsented() {
  if (!isAnalyticsEnabled() || apiUnavailable) return;
  ensureHeartbeatTimer();
  if (!startedThisLoad) {
    postVisit("start");
  }
}

export function initVisitsService() {
  if (listenersBound) return;
  listenersBound = true;

  const markActive = () => {
    interactedSincePing = true;
    if (isAnalyticsEnabled() && !startedThisLoad && !apiUnavailable) {
      ensureHeartbeatTimer();
      postVisit("start");
    }
  };

  window.addEventListener("pointerdown", markActive, { passive: true });
  window.addEventListener("keydown", markActive, { passive: true });

  onConsentChange((snap) => {
    if (!snap.analytics) {
      stopVisitsService();
    } else {
      apiUnavailable = false;
      ensureHeartbeatTimer();
      postVisit("start");
    }
  });
}
