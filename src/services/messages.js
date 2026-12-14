import { isAnalyticsEnabled, getGuestToken } from "./consent.js";

const LAST_MSG_KEY = "nam_last_msg_v1";

export function generateRandomId(prefix = "msg") {
  try {
    const bytes = new Uint8Array(12);
    crypto.getRandomValues(bytes);
    const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
    return `${prefix}_${hex}`;
  } catch {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;
  }
}

export async function sha256HexClient(text) {
  try {
    if (!crypto?.subtle) return null;
    const enc = new TextEncoder().encode(String(text));
    const buf = await crypto.subtle.digest("SHA-256", enc);
    return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
  } catch {
    return null;
  }
}

export function getLastSentReceipt() {
  try {
    const raw = localStorage.getItem(LAST_MSG_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.messageId === "string") return parsed;
  } catch {}
  return null;
}

export function saveLastSentReceipt(receipt) {
  try {
    if (!receipt) localStorage.removeItem(LAST_MSG_KEY);
    else localStorage.setItem(LAST_MSG_KEY, JSON.stringify(receipt));
  } catch {}
}

/**
 * Sends a private message to POST /api/messages.
 * Works regardless of analytics consent; attaches profile ONLY if user explicitly checks attachProfile.
 */
export async function sendPrivateMessage({ messageId, alias, body, attachProfile = false, website = "" }) {
  const id = messageId || generateRandomId("msg");
  const deleteToken = generateRandomId("del");
  const deleteTokenHash = await sha256HexClient(deleteToken);

  const canAttach = Boolean(attachProfile && isAnalyticsEnabled() && getGuestToken());
  const headers = { "Content-Type": "application/json" };
  if (canAttach) headers["X-Guest-Token"] = getGuestToken();

  const payload = {
    messageId: id,
    body,
    attachProfile: canAttach,
    website
  };
  if (alias && alias.trim()) payload.alias = alias.trim();
  if (deleteTokenHash) payload.deleteTokenHash = deleteTokenHash;

  const res = await fetch("/api/messages", {
    method: "POST",
    credentials: "same-origin",
    headers,
    body: JSON.stringify(payload)
  });

  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok || !data || !data.ok) {
    const err = new Error(data?.error || "NETWORK_ERROR");
    err.status = res.status;
    throw err;
  }

  const receipt = {
    messageId: data.messageId || id,
    deleteToken: deleteTokenHash ? deleteToken : null,
    sentAt: Date.now()
  };
  saveLastSentReceipt(receipt);
  return { ok: true, ...receipt };
}

export async function recallPrivateMessage({ messageId, deleteToken }) {
  const res = await fetch("/api/messages", {
    method: "DELETE",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messageId, deleteToken })
  });
  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }
  if (!res.ok || !data || !data.ok) {
    const err = new Error(data?.error || "Không thể thu hồi thư lúc này.");
    err.status = res.status;
    throw err;
  }
  saveLastSentReceipt(null);
  return { ok: true };
}
