import crypto from "node:crypto";

const SAFE_GEO_RE = /^[A-Z0-9-]{2,12}$/;

export function sendJson(res, status, payload, extraHeaders = {}) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  for (const [k, v] of Object.entries(extraHeaders)) {
    if (v !== undefined && v !== null) res.setHeader(k, v);
  }
  res.end(JSON.stringify(payload));
}

export async function readJsonBody(req, maxBytes = 8192) {
  const ct = String(req.headers?.["content-type"] || "").toLowerCase();
  if (!ct.includes("application/json")) {
    const err = new Error("Content-Type must be application/json");
    err.status = 415;
    throw err;
  }

  // Vercel Functions may pre-parse req.body
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === "object" && !Buffer.isBuffer(req.body)) {
      const approx = Buffer.byteLength(JSON.stringify(req.body), "utf8");
      if (approx > maxBytes) {
        const err = new Error("Request body too large");
        err.status = 413;
        throw err;
      }
      return req.body;
    }
    if (typeof req.body === "string" || Buffer.isBuffer(req.body)) {
      const str = req.body.toString("utf8");
      if (Buffer.byteLength(str, "utf8") > maxBytes) {
        const err = new Error("Request body too large");
        err.status = 413;
        throw err;
      }
      try {
        return JSON.parse(str);
      } catch {
        const err = new Error("Invalid JSON body");
        err.status = 400;
        throw err;
      }
    }
  }

  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        const err = new Error("Request body too large");
        err.status = 413;
        req.destroy();
        reject(err);
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      const raw = Buffer.concat(chunks).toString("utf8").trim();
      if (!raw) {
        const err = new Error("Empty JSON body");
        err.status = 400;
        reject(err);
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        const err = new Error("Invalid JSON body");
        err.status = 400;
        reject(err);
      }
    });
    req.on("error", (err) => {
      err.status = 400;
      reject(err);
    });
  });
}

function sanitizeGeoCode(raw) {
  if (typeof raw !== "string") return "unknown";
  let decoded = raw.trim();
  try {
    decoded = decodeURIComponent(decoded);
  } catch {
    // keep raw trimmed value
  }
  const clean = decoded.toUpperCase().replace(/[^A-Z0-9-]/g, "");
  return SAFE_GEO_RE.test(clean) ? clean : "unknown";
}

function sanitizeCity(raw) {
  let city = raw;
  try {
    city = decodeURIComponent(raw); // Vercel percent-encodes non-ASCII city names
  } catch {
    // keep raw value
  }
  return city.normalize("NFC").replace(/[^\p{L}\p{M}\p{N} .'-]/gu, "").trim().slice(0, 60) || "unknown";
}

/**
 * Extracts approximate country, region & city strictly from platform-controlled headers.
 * Never trusts location fields supplied in client JSON. Never stores raw IP.
 */
export function extractRegion(req) {
  const h = req.headers || {};
  const countryRaw = h["x-vercel-ip-country"] || h["cf-ipcountry"] || "";
  const regionRaw = h["x-vercel-ip-country-region"] || h["cf-region-code"] || h["cf-region"] || "";
  return {
    country: sanitizeGeoCode(String(countryRaw)),
    region: sanitizeGeoCode(String(regionRaw)),
    city: sanitizeCity(String(h["x-vercel-ip-city"] || ""))
  };
}

/**
 * Ephemeral hashed client key used ONLY for in-memory rate limiting.
 * Never written to Firestore or emitted in logs.
 */
export function extractRateLimitKey(req, scope) {
  const h = req.headers || {};
  const fwd = typeof h["x-forwarded-for"] === "string"
    ? h["x-forwarded-for"].split(",")[0].trim()
    : "";
  const rawIp = h["x-real-ip"] || fwd || req.socket?.remoteAddress || "local";
  const digest = crypto.createHash("sha256").update(`${scope}:${rawIp}`).digest("hex").slice(0, 16);
  return `${scope}:${digest}`;
}

/**
 * Formats a UTC millisecond timestamp into YYYY-MM-DD in Asia/Ho_Chi_Minh (+07:00).
 */
export function getVietnamDateKey(nowMs = Date.now()) {
  const fmt = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  });
  return fmt.format(new Date(nowMs));
}
