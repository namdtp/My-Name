import { getDb } from "../../server/firebase-admin.js";
import { loadLocalEnv } from "../../server/env.js";
import { safeEqualString } from "../../server/guest-token.js";
import { sendJson } from "../../server/http.js";
import { purgeExpiredRecords } from "../../server/retention.js";

export async function handlePurge(req, res, deps = {}) {
  loadLocalEnv();
  if (req.method !== "POST" && req.method !== "GET") {
    return sendJson(res, 405, { ok: false, error: "Method not allowed" }, { Allow: "GET, POST" });
  }

  // Vercel Cron authenticates with CRON_SECRET; manual runs use PURGE_SECRET
  const secrets = [process.env.PURGE_SECRET, process.env.CRON_SECRET].filter((s) => s && s.length >= 12);
  if (!secrets.length) {
    return sendJson(res, 503, { ok: false, error: "PURGE_SECRET is not configured" });
  }

  const auth = String(req.headers?.authorization || "");
  const token = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  if (!token || !secrets.some((secret) => safeEqualString(token, secret))) {
    return sendJson(res, 401, { ok: false, error: "Unauthorized" });
  }

  let db;
  try {
    db = deps.db || getDb();
  } catch {
    return sendJson(res, 503, { ok: false, error: "Database unavailable" });
  }

  try {
    const nowMs = typeof deps.nowMs === "number" ? deps.nowMs : Date.now();
    const result = await purgeExpiredRecords(db, { nowMs, batchLimit: deps.batchLimit || 100 });
    return sendJson(res, 200, { ok: true, ...result });
  } catch {
    return sendJson(res, 500, { ok: false, error: "Purge failed" });
  }
}

export default function handler(req, res) {
  return handlePurge(req, res);
}
