import { getDb, Timestamp } from "../server/firebase-admin.js";
import { isFlagEnabled, loadLocalEnv } from "../server/env.js";
import { readVerifiedGuest, sha256Hex, safeEqualString } from "../server/guest-token.js";
import { sendJson, readJsonBody, extractRateLimitKey } from "../server/http.js";
import { validateMessageCreatePayload, validateMessageDeletePayload } from "../server/validation.js";
import { checkRateLimit } from "../server/rate-limit.js";

async function handleCreateMessage(req, res, deps) {
  const nowMs = typeof deps.nowMs === "number" ? deps.nowMs : Date.now();
  const rl = checkRateLimit(extractRateLimitKey(req, "msg_post"), { limit: 5, windowMs: 10 * 60_000, nowMs });
  if (!rl.allowed) {
    return sendJson(
      res,
      429,
      { ok: false, error: "Gửi hơi nhanh rồi, sốp chờ một lát rồi gửi tiếp nha!" },
      { "Retry-After": String(rl.retryAfterSec) }
    );
  }

  let payload;
  try {
    const raw = await readJsonBody(req, 6144);
    payload = validateMessageCreatePayload(raw);
  } catch (err) {
    return sendJson(res, err.status || 400, { ok: false, error: err.message });
  }

  if (!payload.attachProfile) {
    return sendJson(res, 400, { ok: false, error: "Thư gửi kèm hồ sơ khách." });
  }

  let db;
  let guest;
  try {
    guest = readVerifiedGuest(req);
    db = deps.db || getDb();
  } catch {
    return sendJson(res, 503, { ok: false, error: "Hộp thư tạm thời chưa kết nối được." });
  }

  const profileError = { ok: false, error: "Cần xác nhận hồ sơ trước khi gửi thư." };
  if (!guest) return sendJson(res, 401, profileError);
  const docData = {
    body: payload.body,
    status: "new",
    createdAt: Timestamp.fromMillis(nowMs),
    visitorUid: guest.uid
  };
  if (payload.alias) docData.alias = payload.alias;
  if (payload.deleteTokenHash) docData.deleteTokenHash = payload.deleteTokenHash;

  const profileRef = db.collection("visitors").doc(guest.uid);
  const messageRef = db.collection("messages").doc(payload.messageId);
  try {
    const status = await db.runTransaction(async (tx) => {
      const [profileSnap, messageSnap] = await Promise.all([tx.get(profileRef), tx.get(messageRef)]);
      const profile = profileSnap.data();
      if (!profile?.profileSavedAt) return 401;
      if (messageSnap.exists) return messageSnap.data().visitorUid === guest.uid ? 200 : 409;

      tx.set(messageRef, {
        ...docData,
        ...(typeof profile.visitCount === "number" ? { visitorVisitCount: profile.visitCount } : {}),
        ...(typeof profile.lastCountry === "string" ? { visitorCountry: profile.lastCountry } : {}),
        ...(typeof profile.lastRegion === "string" ? { visitorRegion: profile.lastRegion } : {})
      });
      return 201;
    });
    if (status === 401) return sendJson(res, status, profileError);
    if (status === 409) {
      return sendJson(res, status, { ok: false, error: "Không thể dùng mã thư này." });
    }
    return sendJson(res, status, {
      ok: true,
      messageId: payload.messageId,
      attachedProfile: true,
      ...(status === 200 ? { idempotent: true } : {})
    });
  } catch {
    return sendJson(res, 500, { ok: false, error: "Không thể lưu thư lúc này, sốp thử lại nha." });
  }
}

async function handleDeleteMessage(req, res, deps) {
  const nowMs = typeof deps.nowMs === "number" ? deps.nowMs : Date.now();
  const rl = checkRateLimit(extractRateLimitKey(req, "msg_del"), { limit: 10, windowMs: 10 * 60_000, nowMs });
  if (!rl.allowed) {
    return sendJson(res, 429, { ok: false, error: "Too many requests" }, { "Retry-After": String(rl.retryAfterSec) });
  }

  let payload;
  try {
    const raw = await readJsonBody(req, 2048);
    payload = validateMessageDeletePayload(raw);
  } catch (err) {
    return sendJson(res, err.status || 400, { ok: false, error: err.message });
  }

  let db;
  try {
    db = deps.db || getDb();
  } catch {
    return sendJson(res, 503, { ok: false, error: "Database unavailable" });
  }

  const ref = db.collection("messages").doc(payload.messageId);
  try {
    const snap = await ref.get();
    if (!snap.exists) {
      return sendJson(res, 404, { ok: false, error: "Không tìm thấy thư." });
    }
    const storedHash = snap.data()?.deleteTokenHash;
    if (typeof storedHash !== "string" || !storedHash) {
      return sendJson(res, 403, { ok: false, error: "Thư này không hỗ trợ tự xóa." });
    }
    const candidateHash = sha256Hex(payload.deleteToken);
    if (!safeEqualString(candidateHash, storedHash)) {
      return sendJson(res, 403, { ok: false, error: "Mã xóa không hợp lệ." });
    }
    await ref.delete();
    return sendJson(res, 200, { ok: true, deleted: true, messageId: payload.messageId });
  } catch {
    return sendJson(res, 500, { ok: false, error: "Could not delete message" });
  }
}

export async function handleMessages(req, res, deps = {}) {
  loadLocalEnv();
  if (!isFlagEnabled("MAILBOX_ENABLED", true)) {
    return sendJson(res, 503, { ok: false, error: "Hộp thư tạm thời đang đóng." });
  }
  if (req.method === "POST") return handleCreateMessage(req, res, deps);
  if (req.method === "DELETE") return handleDeleteMessage(req, res, deps);
  return sendJson(res, 405, { ok: false, error: "Method not allowed" }, { Allow: "POST, DELETE" });
}

export default function handler(req, res) {
  return handleMessages(req, res);
}
