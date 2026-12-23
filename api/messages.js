import { getDb, Timestamp } from "../server/firebase-admin.js";
import { isFlagEnabled, loadLocalEnv } from "../server/env.js";
import { readVerifiedGuest, sha256Hex, safeEqualString } from "../server/guest-token.js";
import { sendJson, readJsonBody, extractRateLimitKey } from "../server/http.js";
import { validateMessageCreatePayload, validateMessageDeletePayload } from "../server/validation.js";
import { checkRateLimit } from "../server/rate-limit.js";
import { MESSAGE_TTL_MS } from "../server/retention.js";

function isAlreadyExistsError(err) {
  return Boolean(err && (err.code === 6 || err.code === "already-exists" || /ALREADY_EXISTS/i.test(String(err.message))));
}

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

  let db;
  try {
    db = deps.db || getDb();
  } catch {
    return sendJson(res, 503, { ok: false, error: "Hộp thư tạm thời chưa kết nối được." });
  }

  const nowTs = Timestamp.fromMillis(nowMs);
  const docData = {
    body: payload.body,
    status: "new",
    createdAt: nowTs,
    expiresAt: Timestamp.fromMillis(nowMs + MESSAGE_TTL_MS)
  };
  if (payload.alias) docData.alias = payload.alias;
  if (payload.deleteTokenHash) docData.deleteTokenHash = payload.deleteTokenHash;

  if (payload.attachProfile) {
    const guest = readVerifiedGuest(req);
    if (!guest) {
      return sendJson(res, 401, { ok: false, error: "Cần bật thống kê hợp lệ để đính kèm thông tin lượt ghé." });
    }
    docData.visitorUid = guest.uid;
    try {
      const vSnap = await db.collection("visitors").doc(guest.uid).get();
      if (vSnap.exists) {
        const vData = vSnap.data();
        if (typeof vData.visitCount === "number") docData.visitorVisitCount = vData.visitCount;
        if (typeof vData.lastCountry === "string") docData.visitorCountry = vData.lastCountry;
        if (typeof vData.lastRegion === "string") docData.visitorRegion = vData.lastRegion;
      }
    } catch {
      // Non-fatal: still keep verified visitorUid even if profile lookup misses
    }
  }

  try {
    // `.create()` guarantees no overwrite and prevents leaking any existing message on collision.
    await db.collection("messages").doc(payload.messageId).create(docData);
    return sendJson(res, 201, {
      ok: true,
      messageId: payload.messageId,
      attachedProfile: Boolean(docData.visitorUid)
    });
  } catch (err) {
    if (isAlreadyExistsError(err)) {
      return sendJson(res, 200, {
        ok: true,
        idempotent: true,
        messageId: payload.messageId
      });
    }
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
