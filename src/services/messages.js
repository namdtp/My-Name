import { getGuestToken } from "./consent.js";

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

/**
 * Sends a private message to POST /api/messages.
 * `attachProfile`: gắn thư với hồ sơ khách. Chỉ bật khi khách đã được báo (PRIVACY_COPY).
 */
export async function sendPrivateMessage({ messageId, alias, body, website = "", attachProfile = false }) {
  const id = messageId || generateRandomId("msg");

  const payload = {
    messageId: id,
    body,
    website
  };
  if (alias && alias.trim()) payload.alias = alias.trim();

  const post = (extra) => fetch("/api/messages", {
    method: "POST",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json", ...(getGuestToken() ? { "X-Guest-Token": getGuestToken() } : {}) },
    body: JSON.stringify({ ...payload, ...extra })
  });
  let res = await post(attachProfile ? { attachProfile } : {});
  // Mã khách hết hạn thì vẫn gửi được thư, chỉ là không gắn với hồ sơ
  if (res.status === 401 && attachProfile) res = await post({});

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

  return { ok: true, messageId: data.messageId || id };
}
