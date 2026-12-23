import { getDb, Timestamp } from "../server/firebase-admin.js";
import { isFlagEnabled, loadLocalEnv } from "../server/env.js";
import { readVerifiedGuest, issueGuestToken, buildGuestCookie } from "../server/guest-token.js";
import { sendJson, readJsonBody, extractRegion, extractRateLimitKey } from "../server/http.js";
import { validateProfilePayload } from "../server/validation.js";
import { checkRateLimit } from "../server/rate-limit.js";

/**
 * Remembers a visitor who chose "OK, nhớ mình" so they skip the name screen next time.
 * - GET  /api/profile  -> { known, visitorName, appearance, visitCount }
 * - POST /api/profile  -> saves name + appearance, sets the signed HttpOnly guest cookie
 * Identity comes only from the signed guest token, never from IP or location.
 */
export async function handleProfile(req, res, deps = {}) {
  loadLocalEnv();
  if (req.method !== "GET" && req.method !== "POST") {
    return sendJson(res, 405, { ok: false, error: "Method not allowed" }, { Allow: "GET, POST" });
  }
  if (!isFlagEnabled("PROFILE_ENABLED", true)) {
    return sendJson(res, 200, { ok: true, disabled: true, known: false });
  }

  const nowMs = typeof deps.nowMs === "number" ? deps.nowMs : Date.now();
  const isRead = req.method === "GET";
  const rl = checkRateLimit(extractRateLimitKey(req, isRead ? "profile-read" : "profile-write"), {
    limit: isRead ? 120 : 30,
    windowMs: 60_000,
    nowMs
  });
  if (!rl.allowed) {
    return sendJson(res, 429, { ok: false, error: "Too many requests" }, { "Retry-After": String(rl.retryAfterSec) });
  }

  let payload = null;
  if (!isRead) {
    try {
      payload = validateProfilePayload(await readJsonBody(req, 2048));
    } catch (err) {
      return sendJson(res, err.status || 400, { ok: false, error: err.message });
    }
  }

  let guest;
  let db;
  try {
    db = deps.db || getDb();
    guest = readVerifiedGuest(req);
    if (!guest && !isRead) guest = issueGuestToken(undefined, nowMs);
  } catch {
    // Missing Firebase credentials or GUEST_TOKEN_SECRET: the game must not offer to remember anyone
    return sendJson(res, 503, { ok: false, error: "Profile service unavailable" });
  }
  if (!guest) return sendJson(res, 200, { ok: true, known: false });

  const cookie = { "Set-Cookie": buildGuestCookie(guest.token, req) };
  const visitorRef = db.collection("visitors").doc(guest.uid);
  try {
    const snap = await visitorRef.get();
    const data = snap.exists ? snap.data() : null;

    if (isRead) {
      if (!data?.profileSavedAt) return sendJson(res, 200, { ok: true, known: false });
      // Re-sending the cookie slides its 90-day lifetime forward on every visit
      return sendJson(res, 200, {
        ok: true,
        known: true,
        visitorName: data.visitorName || "",
        appearance: data.appearance || {},
        visitCount: Number(data.visitCount) || 0,
        consentVersion: data.consentVersion || ""
      }, cookie);
    }

    const nowTs = Timestamp.fromMillis(nowMs);
    const { country, region, city } = extractRegion(req);
    await visitorRef.set({
      visitorName: payload.visitorName,
      appearance: payload.appearance,
      consentVersion: payload.consentVersion,
      profileSavedAt: nowTs,
      lastActiveAt: nowTs,
      lastCountry: country,
      lastRegion: region,
      lastCity: city,
      ...(data?.firstSeenAt ? {} : { firstSeenAt: nowTs })
    }, { merge: true });
    return sendJson(res, 200, { ok: true, known: true, guestToken: guest.token }, cookie);
  } catch {
    return sendJson(res, 500, { ok: false, error: "Could not process profile" });
  }
}

export default function handler(req, res) {
  return handleProfile(req, res);
}
