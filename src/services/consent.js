// Phiên hiện tại có đang được nhớ hay không. Chỉ giữ trong RAM: lần ghé sau, server nhận ra
// khách qua cookie HttpOnly đã ký (`nam_guest`), không dùng localStorage hay địa chỉ IP.
// v2: khách thấy lời báo và nút "Không lưu" trước khi lưu. v3: bấm OK là lưu, không báo trước.
// v4: lưu thêm lịch sử hành động trong vườn (services/activity.js).
// v5: lịch sử có thêm lá Tarot đã rút; thư gửi đi kèm hồ sơ khách.
// v6: báo một câu trên nút OK (PRIVACY_COPY.setupNote); khách quen thấy câu đó một lần rồi mới lưu tiếp.
export const CONSENT_VERSION = "v7";

const state = { analytics: false, guestToken: null, lastVisitCount: 0 };
const listeners = new Set();

function notify() {
  for (const fn of listeners) {
    try { fn({ ...state }); } catch {}
  }
}

export const isAnalyticsEnabled = () => state.analytics;
export const getGuestToken = () => state.guestToken;

export function setGuestToken(token, visitCount) {
  state.guestToken = typeof token === "string" && token ? token : null;
  if (Number.isFinite(visitCount)) state.lastVisitCount = visitCount;
}

export function setAnalyticsConsent(enabled) {
  if (state.analytics === Boolean(enabled)) return;
  state.analytics = Boolean(enabled);
  notify();
}

export function onConsentChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
