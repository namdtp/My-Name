import { getDb, FieldValue } from "../server/firebase-admin.js";
import { loadLocalEnv } from "../server/env.js";
import { readVerifiedGuest, buildClearGuestCookie } from "../server/guest-token.js";
import { sendJson, readJsonBody, extractRateLimitKey } from "../server/http.js";
import { validatePrivacyPayload } from "../server/validation.js";
import { checkRateLimit } from "../server/rate-limit.js";

export async function handlePrivacy(req, res, deps = {}) {
  loadLocalEnv();
  if (req.method !== "POST") {
    return sendJson(res, 405, { ok: false, error: "Method not allowed" }, { Allow: "POST" });
  }

  const nowMs = typeof deps.nowMs === "number" ? deps.nowMs : Date.now();
  const rl = checkRateLimit(extractRateLimitKey(req, "privacy"), { limit: 10, windowMs: 10 * 60_000, nowMs });
  if (!rl.allowed) {
    return sendJson(res, 429, { ok: false, error: "Too many requests" }, { "Retry-After": String(rl.retryAfterSec) });
  }

  let payload;
  try {
    const raw = await readJsonBody(req, 2048);
    payload = validatePrivacyPayload(raw);
  } catch (err) {
    return sendJson(res, err.status || 400, { ok: false, error: err.message });
  }

  const clearHeaders = { "Set-Cookie": buildClearGuestCookie(req) };
  if (payload.action === "revoke") {
    return sendJson(res, 200, { ok: true, action: "revoke" }, clearHeaders);
  }

  const guest = readVerifiedGuest(req);
  if (!guest) {
    return sendJson(
      res,
      200,
      { ok: true, action: "delete", deletedVisitor: false, deletedStarts: 0, deletedActivities: 0, affectedMessages: 0 },
      clearHeaders
    );
  }

  let db;
  try {
    db = deps.db || getDb();
  } catch {
    return sendJson(res, 503, { ok: false, error: "Database unavailable" });
  }

  try {
    const visitorRef = db.collection("visitors").doc(guest.uid);
    const visitorSnap = await visitorRef.get();
    let deletedVisitor = false;
    if (visitorSnap.exists) {
      await visitorRef.delete();
      deletedVisitor = true;
    }

    const startsSnap = await db.collection("visitStarts").where("uid", "==", guest.uid).limit(200).get();
    let deletedStarts = 0;
    if (!startsSnap.empty) {
      const batch = db.batch();
      for (const doc of startsSnap.docs) batch.delete(doc.ref);
      await batch.commit();
      deletedStarts = startsSnap.size;
    }

    // Khách đã xóa ở trên nên không có đợt mới nào ghi thêm được trong lúc dọn
    let deletedActivities = 0;
    for (let size = 200; size === 200;) {
      const snap = await db.collection("activities").where("uid", "==", guest.uid).limit(200).get();
      size = snap.size;
      if (!size) break;
      const batch = db.batch();
      for (const doc of snap.docs) batch.delete(doc.ref);
      await batch.commit();
      deletedActivities += size;
    }

    const msgSnap = await db.collection("messages").where("visitorUid", "==", guest.uid).limit(200).get();
    let affectedMessages = 0;
    if (!msgSnap.empty) {
      const batch = db.batch();
      for (const doc of msgSnap.docs) {
        if (payload.deleteMessages) {
          batch.delete(doc.ref);
        } else {
          batch.update(doc.ref, {
            visitorUid: FieldValue.delete(),
            visitorVisitCount: FieldValue.delete(),
            visitorCountry: FieldValue.delete(),
            visitorRegion: FieldValue.delete()
          });
        }
      }
      await batch.commit();
      affectedMessages = msgSnap.size;
    }

    return sendJson(
      res,
      200,
      {
        ok: true,
        action: "delete",
        deletedVisitor,
        deletedStarts,
        deletedActivities,
        affectedMessages
      },
      clearHeaders
    );
  } catch {
    return sendJson(res, 500, { ok: false, error: "Could not process privacy request" });
  }
}

export default function handler(req, res) {
  return handlePrivacy(req, res);
}
