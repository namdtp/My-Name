import { getDb, Timestamp } from "../server/firebase-admin.js";
import { isFlagEnabled, loadLocalEnv } from "../server/env.js";
import { readVerifiedGuest } from "../server/guest-token.js";
import { sendJson, readJsonBody, extractRateLimitKey } from "../server/http.js";
import { validateActivityPayload } from "../server/validation.js";
import { checkRateLimit } from "../server/rate-limit.js";
import { ACTIVITY_TTL_MS } from "../server/retention.js";

const MAX_EVENTS_PER_SESSION = 500;

/**
 * POST /api/activity: what a remembered visitor did in the garden, one document per session.
 * Only the listed actions are accepted (src/services/activity-list.js). No IP, no location.
 */
export async function handleActivity(req, res, deps = {}) {
  loadLocalEnv();
  if (req.method !== "POST") {
    return sendJson(res, 405, { ok: false, error: "Method not allowed" }, { Allow: "POST" });
  }
  if (!isFlagEnabled("ACTIVITY_ENABLED", true)) {
    return sendJson(res, 200, { ok: true, disabled: true, stored: 0 });
  }

  const nowMs = typeof deps.nowMs === "number" ? deps.nowMs : Date.now();
  const rl = checkRateLimit(extractRateLimitKey(req, "activity"), { limit: 30, windowMs: 60_000, nowMs });
  if (!rl.allowed) {
    return sendJson(res, 429, { ok: false, error: "Too many requests" }, { "Retry-After": String(rl.retryAfterSec) });
  }

  let payload;
  try {
    payload = validateActivityPayload(await readJsonBody(req, 8192));
  } catch (err) {
    return sendJson(res, err.status || 400, { ok: false, error: err.message });
  }

  let guest;
  let db;
  try {
    db = deps.db || getDb();
    guest = readVerifiedGuest(req);
  } catch {
    return sendJson(res, 503, { ok: false, error: "Activity service unavailable" });
  }
  if (!guest) return sendJson(res, 200, { ok: true, stored: 0 });

  const visitorRef = db.collection("visitors").doc(guest.uid);
  const ref = db.collection("activities").doc(`${guest.uid}_${payload.sessionId}`);
  try {
    const stored = await db.runTransaction(async (tx) => {
      const [visitorSnap, snap] = await Promise.all([tx.get(visitorRef), tx.get(ref)]);
      // Khách đã bấm "Quên mình đi": đợt gửi muộn không được tạo lại lịch sử
      if (!visitorSnap.exists) return 0;

      const old = snap.exists ? snap.data().events : [];
      const known = new Set(old.map((event) => event.seq));
      const fresh = payload.events
        .filter(({ seq }) => !known.has(seq) && known.add(seq))
        .slice(0, Math.max(0, MAX_EVENTS_PER_SESSION - old.length))
        .map(({ ago, ...event }) => ({ ...event, at: Timestamp.fromMillis(nowMs - ago) }));
      if (!fresh.length) return 0;

      const events = [...old, ...fresh].sort((a, b) => a.seq - b.seq);
      tx.set(ref, {
        uid: guest.uid,
        startedAt: events[0].at,
        lastAt: events.at(-1).at,
        events,
        consentVersion: payload.consentVersion,
        expiresAt: Timestamp.fromMillis(nowMs + ACTIVITY_TTL_MS)
      });
      return fresh.length;
    });
    return sendJson(res, 200, { ok: true, stored });
  } catch {
    return sendJson(res, 500, { ok: false, error: "Could not record activity" });
  }
}

export default function handler(req, res) {
  return handleActivity(req, res);
}
