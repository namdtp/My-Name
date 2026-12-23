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
 * Thư chỉ gồm tên khách tự điền và lời nhắn, không kèm số lần ghé hay vùng truy cập.
 */
export async function sendPrivateMessage({ messageId, alias, body, website = "" }) {
  const id = messageId || generateRandomId("msg");

  const payload = {
    messageId: id,
    body,
    website
  };
  if (alias && alias.trim()) payload.alias = alias.trim();

  const res = await fetch("/api/messages", {
    method: "POST",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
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

  return { ok: true, messageId: data.messageId || id };
}
