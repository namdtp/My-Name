import { CONSENT_VERSION, getGuestToken, setGuestToken, setAnalyticsConsent } from "./consent.js";

const RESTORE_TIMEOUT_MS = 4000; // Hàm serverless + Firestore khởi động nguội có thể mất vài giây

// null = không gọi được máy chủ (bản tĩnh, mất mạng, chưa cấu hình Firebase)
async function call(path, { method = "GET", body, timeoutMs = 8000 } = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const headers = {};
    if (body) headers["Content-Type"] = "application/json";
    if (getGuestToken()) headers["X-Guest-Token"] = getGuestToken();
    const res = await fetch(path, {
      method,
      headers,
      credentials: "same-origin",
      body: body ? JSON.stringify(body) : undefined,
      signal: ctrl.signal
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data?.ok && !data.disabled ? data : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

// index.html nạp tệp này trước main.js để hỏi máy chủ song song với lúc tải game, thay vì đợi tải xong mới hỏi.
const remembered = call("/api/profile", { timeoutMs: RESTORE_TIMEOUT_MS });

export async function fetchRememberedVisitor() {
  const data = await remembered;
  if (data?.known) setAnalyticsConsent(true);
  return data;
}

export async function rememberVisitor({ visitorName, appearance }) {
  const data = await call("/api/profile", {
    method: "POST",
    body: { visitorName, appearance, consentVersion: CONSENT_VERSION }
  });
  if (!data) return false;
  // Bật đếm lượt ghé SAU khi có token để hai yêu cầu đầu tiên không tạo hai khách khác nhau
  setGuestToken(data.guestToken);
  setAnalyticsConsent(true);
  return true;
}

export async function forgetVisitor() {
  const data = await call("/api/privacy", { method: "POST", body: { action: "delete" } });
  if (!data) return false;
  setGuestToken(null);
  setAnalyticsConsent(false);
  return true;
}
