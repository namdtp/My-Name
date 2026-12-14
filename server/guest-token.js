import crypto from "node:crypto";
import { isEmulatorOrDev, loadLocalEnv } from "./env.js";

const COOKIE_NAME = "nam_guest";
const TOKEN_VERSION = "v1";
const UID_RE = /^g_[a-f0-9]{24}$/;
const DEV_FALLBACK_SECRET = "dev-only-nam-garden-hmac-secret-change-in-production";

function getSecret() {
  loadLocalEnv();
  const secret = process.env.GUEST_TOKEN_SECRET;
  if (secret && secret.length >= 16) return secret;
  if (isEmulatorOrDev()) return DEV_FALLBACK_SECRET;
  const err = new Error("GUEST_TOKEN_SECRET must be set (>= 16 chars) outside local emulator mode.");
  err.code = "SECRET_NOT_CONFIGURED";
  throw err;
}

function signPayload(payload) {
  return crypto.createHmac("sha256", getSecret()).update(payload).digest("base64url");
}

export function generateGuestUid() {
  return `g_${crypto.randomBytes(12).toString("hex")}`;
}

export function issueGuestToken(uid = generateGuestUid(), nowMs = Date.now()) {
  const iat = Math.floor(nowMs / 1000);
  const payload = `${TOKEN_VERSION}.${uid}.${iat}`;
  const sig = signPayload(payload);
  return { uid, token: `${payload}.${sig}` };
}

export function verifyGuestToken(token) {
  if (typeof token !== "string" || token.length < 30 || token.length > 256) return null;
  const parts = token.split(".");
  if (parts.length !== 4) return null;
  const [ver, uid, iatRaw, sig] = parts;
  if (ver !== TOKEN_VERSION || !UID_RE.test(uid)) return null;
  const iat = Number(iatRaw);
  if (!Number.isInteger(iat) || iat <= 0) return null;

  const expected = signPayload(`${ver}.${uid}.${iatRaw}`);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  return { uid, iat };
}

export function parseCookies(cookieHeader) {
  const out = {};
  if (!cookieHeader || typeof cookieHeader !== "string") return out;
  for (const part of cookieHeader.split(";")) {
    const idx = part.indexOf("=");
    if (idx <= 0) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    if (k) {
      try {
        out[k] = decodeURIComponent(v);
      } catch {
        out[k] = v;
      }
    }
  }
  return out;
}

/**
 * Extracts and verifies a guest token from either the HttpOnly cookie
 * or the `X-Guest-Token` header (fallback for strict Instagram IAB WebViews).
 */
export function readVerifiedGuest(req) {
  const headerToken = req.headers?.["x-guest-token"];
  if (typeof headerToken === "string" && headerToken.trim()) {
    const verified = verifyGuestToken(headerToken.trim());
    if (verified) return { ...verified, token: headerToken.trim() };
  }
  const cookies = parseCookies(req.headers?.cookie);
  if (cookies[COOKIE_NAME]) {
    const verified = verifyGuestToken(cookies[COOKIE_NAME]);
    if (verified) return { ...verified, token: cookies[COOKIE_NAME] };
  }
  return null;
}

export function buildGuestCookie(token, req) {
  const secure = isSecureRequest(req);
  const maxAge = 90 * 24 * 60 * 60; // 90 days
  return `${COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure ? "; Secure" : ""}`;
}

export function buildClearGuestCookie(req) {
  const secure = isSecureRequest(req);
  return `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure ? "; Secure" : ""}`;
}

function isSecureRequest(req) {
  const proto = req?.headers?.["x-forwarded-proto"];
  if (typeof proto === "string") return proto.split(",")[0].trim() === "https";
  return Boolean(req?.socket?.encrypted);
}

export function sha256Hex(value) {
  return crypto.createHash("sha256").update(String(value)).digest("hex");
}

export function safeEqualString(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}
