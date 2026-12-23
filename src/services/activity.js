import { onGardenEvent, getRecentGardenEvents } from "../core/hooks.js";
import { CONSENT_VERSION, getGuestToken, isAnalyticsEnabled, onConsentChange } from "./consent.js";
import { generateRandomId } from "./messages.js";
import { ACTIVITY } from "./activity-list.js";

// Lịch sử hành động: gom trong RAM rồi gửi theo đợt để không tốn lượt ghi Firestore.
const FLUSH_MS = 30_000;
const SESSION_GAP_MS = 30 * 60_000;
const BATCH = 50;
const MAX_PENDING = 200;

let pending = [];
let session = null;
let seq = 0;
let lastAt = 0;
let unavailable = false;
let bound = false;

function record(action, detail, now) {
  if (!session || now - lastAt >= SESSION_GAP_MS) {
    session = generateRandomId("act");
    seq = 0;
  }
  lastAt = now;
  // Làm liên tiếp cùng một việc thì cộng dồn, trừ khi mục đó đã từng gửi đi
  const last = pending.at(-1);
  if (last && !last.sent && last.session === session && last.action === action && last.detail === detail && last.count < 999) {
    last.count += 1;
    return;
  }
  pending.push({ session, seq: seq++, action, detail, count: 1, at: now, sent: false });
  if (pending.length > MAX_PENDING) pending.shift();
}

async function flush() {
  if (!pending.length || !isAnalyticsEnabled() || unavailable) return;
  const id = pending[0].session;
  const batch = pending.filter((item) => item.session === id).slice(0, BATCH);
  pending = pending.filter((item) => !batch.includes(item));
  const now = Date.now();
  const headers = { "Content-Type": "application/json" };
  if (getGuestToken()) headers["X-Guest-Token"] = getGuestToken();
  for (const item of batch) item.sent = true;

  let status = 0;
  try {
    const res = await fetch("/api/activity", {
      method: "POST",
      credentials: "same-origin",
      keepalive: true, // vẫn gửi xong khi khách đóng trang
      headers,
      body: JSON.stringify({
        consentVersion: CONSENT_VERSION,
        sessionId: id,
        // Gửi "cách đây bao lâu" thay vì giờ máy khách, vì đồng hồ điện thoại có thể sai
        events: batch.map(({ seq, action, detail, count, at }) => ({ seq, action, count, ago: Math.max(0, now - at), ...(detail ? { detail } : {}) }))
      })
    });
    status = res.status;
    if (res.ok && (await res.json()).disabled) unavailable = true;
  } catch {
    // Mất mạng: để lại cho đợt sau
  }
  if ([404, 405, 501].includes(status)) unavailable = true;
  if (unavailable || !isAnalyticsEnabled()) {
    pending = [];
  } else if (status === 0 || status === 429 || status >= 500) {
    // Máy chủ bỏ qua số thứ tự đã có, nên gửi lại không bị trùng
    pending = [...batch, ...pending].slice(-MAX_PENDING);
  }
}

async function flushAll() {
  for (let round = 0; round < 4 && pending.length; round++) {
    const before = pending.length;
    await flush();
    if (pending.length >= before) return;
  }
}

function onEvent(event) {
  if (unavailable) return;
  const action = event.type.replace("garden:", "");
  const detailOf = ACTIVITY[action];
  const detail = detailOf ? detailOf(event) : "";
  if (detail !== false) record(action, String(detail ?? ""), event.ts);
}

/** `since`: tệp này nạp trễ, nên chép lại những việc khách đã làm từ lúc được nhớ. */
export function initActivityService(since = Date.now()) {
  if (bound) return;
  bound = true;
  const names = Object.keys(ACTIVITY).map((action) => `garden:${action}`);
  for (const event of getRecentGardenEvents()) {
    if (event.ts >= since && names.includes(event.type)) onEvent(event);
  }
  for (const name of names) onGardenEvent(name, onEvent);
  setInterval(flushAll, FLUSH_MS);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") flush();
  });
  window.addEventListener("pagehide", () => flush());
  onConsentChange((snap) => {
    if (snap.analytics) return;
    pending = [];
    session = null;
  });
}
