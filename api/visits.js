import { getDb, FieldValue, Timestamp } from "../server/firebase-admin.js";
import { isFlagEnabled, loadLocalEnv } from "../server/env.js";
import { readVerifiedGuest, issueGuestToken, buildGuestCookie } from "../server/guest-token.js";
import { sendJson, readJsonBody, extractRegion, extractRateLimitKey, getVietnamDateKey } from "../server/http.js";
import { validateVisitPayload } from "../server/validation.js";
import { checkRateLimit } from "../server/rate-limit.js";
import { SESSION_GAP_MS, VISIT_START_TTL_MS } from "../server/retention.js";

function toMillis(ts) {
  if (!ts) return null;
  if (typeof ts.toMillis === "function") return ts.toMillis();
  if (typeof ts === "number") return ts;
  return null;
}

export async function handleVisits(req, res, deps = {}) {
  loadLocalEnv();
  if (req.method !== "POST") {
    return sendJson(res, 405, { ok: false, error: "Method not allowed" }, { Allow: "POST" });
  }

  if (!isFlagEnabled("ANALYTICS_ENABLED", true)) {
    return sendJson(res, 200, { ok: true, disabled: true, newSession: false, visitCount: 0, returnCount: 0 });
  }

  const nowMs = typeof deps.nowMs === "number" ? deps.nowMs : Date.now();
  const rl = checkRateLimit(extractRateLimitKey(req, "visits"), { limit: 30, windowMs: 60_000, nowMs });
  if (!rl.allowed) {
    return sendJson(res, 429, { ok: false, error: "Too many requests" }, { "Retry-After": String(rl.retryAfterSec) });
  }

  let payload;
  try {
    const raw = await readJsonBody(req, 4096);
    payload = validateVisitPayload(raw);
  } catch (err) {
    return sendJson(res, err.status || 400, { ok: false, error: err.message });
  }

  let guest = readVerifiedGuest(req);
  let freshlyIssued = false;
  if (!guest) {
    try {
      guest = issueGuestToken(undefined, nowMs);
      freshlyIssued = true;
    } catch (err) {
      return sendJson(res, 503, { ok: false, error: "Analytics service unavailable" });
    }
  }

  const { country, region, city } = extractRegion(req);
  const dateKey = getVietnamDateKey(nowMs);
  const nowTs = Timestamp.fromMillis(nowMs);

  let db;
  try {
    db = deps.db || getDb();
  } catch {
    return sendJson(res, 503, { ok: false, error: "Database unavailable" });
  }

  const visitorRef = db.collection("visitors").doc(guest.uid);

  try {
    const result = await db.runTransaction(async (tx) => {
      if (payload.kind === "heartbeat") {
        // Heartbeat is naturally idempotent: only bump lastActiveAt, never write visitStarts.
        const visitorSnap = await tx.get(visitorRef);
        if (!visitorSnap.exists) {
          return { newSession: false, visitCount: 0, needsStart: true };
        }
        const data = visitorSnap.data();
        const lastActiveMs = toMillis(data.lastActiveAt);
        const count = Number(data.visitCount) || 1;
        if (lastActiveMs === null || nowMs - lastActiveMs >= SESSION_GAP_MS) {
          return { newSession: false, visitCount: count, needsStart: true };
        }
        tx.set(
          visitorRef,
          {
            lastActiveAt: nowTs,
            lastCountry: country,
            lastRegion: region,
            lastCity: city,
            consentVersion: payload.consentVersion
          },
          { merge: true }
        );
        return { newSession: false, visitCount: count, needsStart: false };
      }

      // kind === "start": check idempotency lock & visitor profile BEFORE any writes
      const startRef = db.collection("visitStarts").doc(`${guest.uid}_${payload.requestId}`);
      const [startSnap, visitorSnap] = await Promise.all([
        tx.get(startRef),
        tx.get(visitorRef)
      ]);

      if (startSnap.exists) {
        const cached = startSnap.data();
        return {
          newSession: Boolean(cached.newSession),
          visitCount: Number(cached.visitCount) || 1,
          idempotent: true
        };
      }

      const prevData = visitorSnap.exists ? visitorSnap.data() : null;
      const prevCount = prevData ? Number(prevData.visitCount) || 0 : 0;
      const lastActiveMs = prevData ? toMillis(prevData.lastActiveAt) : null;
      // prevCount 0 = profile was just saved by /api/profile but no session has been counted yet
      const isNewSession = prevCount === 0 || lastActiveMs === null || nowMs - lastActiveMs >= SESSION_GAP_MS;
      const nextCount = isNewSession ? prevCount + 1 : Math.max(1, prevCount);
      const isFirstEver = prevCount === 0;

      const visitorWrite = {
        lastActiveAt: nowTs,
        visitCount: nextCount,
        lastCountry: country,
        lastRegion: region,
        lastCity: city,
        consentVersion: payload.consentVersion
      };
      if (!prevData || !prevData.firstSeenAt) {
        visitorWrite.firstSeenAt = nowTs;
      }

      tx.set(visitorRef, visitorWrite, { merge: true });
      tx.set(startRef, {
        uid: guest.uid,
        createdAt: nowTs,
        expiresAt: Timestamp.fromMillis(nowMs + VISIT_START_TTL_MS),
        newSession: isNewSession,
        visitCount: nextCount
      });

      if (isNewSession) {
        const regionRef = db.collection("dailyRegions").doc(`${dateKey}_${country}_${region}`);
        tx.set(
          regionRef,
          {
            date: dateKey,
            country,
            region,
            sessions: FieldValue.increment(1),
            firstSessions: FieldValue.increment(isFirstEver ? 1 : 0),
            returnSessions: FieldValue.increment(isFirstEver ? 0 : 1),
            updatedAt: nowTs
          },
          { merge: true }
        );
      }

      return { newSession: isNewSession, visitCount: nextCount, idempotent: false };
    });

    const headers = freshlyIssued ? { "Set-Cookie": buildGuestCookie(guest.token, req) } : {};
    return sendJson(
      res,
      200,
      {
        ok: true,
        guestToken: guest.token,
        newSession: result.newSession,
        visitCount: result.visitCount,
        returnCount: Math.max(0, (result.visitCount || 0) - 1),
        ...(result.idempotent ? { idempotent: true } : {}),
        ...(result.needsStart ? { needsStart: true } : {})
      },
      headers
    );
  } catch (err) {
    return sendJson(res, 500, { ok: false, error: "Could not record visit" });
  }
}

export default function handler(req, res) {
  return handleVisits(req, res);
}
