import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadLocalEnv } from "../server/env.js";
import { handleVisits } from "../api/visits.js";
import { handleActivity } from "../api/activity.js";
import { handleProfile } from "../api/profile.js";
import { handleMessages } from "../api/messages.js";
import { handlePrivacy } from "../api/privacy.js";
import { handlePurge } from "../api/maintenance/purge.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon"
};

// Strictly allowlist only frontend game assets — NEVER serve server/, api/, .env*, or rules!
function resolvePublicAsset(pathname) {
  let decoded;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return null;
  }
  if (decoded === "/" || decoded === "/index.html") {
    return path.join(ROOT, "index.html");
  }
  if (!decoded.startsWith("/src/") && !decoded.startsWith("/styles/")) {
    return null;
  }
  const candidate = path.resolve(ROOT, `.${decoded}`);
  const allowedSrc = path.join(ROOT, "src") + path.sep;
  const allowedStyles = path.join(ROOT, "styles") + path.sep;
  if (!candidate.startsWith(allowedSrc) && !candidate.startsWith(allowedStyles)) {
    return null;
  }
  return candidate;
}

export function createDevServer(deps = {}) {
  loadLocalEnv(ROOT);
  return http.createServer(async (req, res) => {
    const url = new URL(req.url || "/", "http://127.0.0.1");
    const pathname = url.pathname;

    // Simulate platform geo headers locally only when not already explicitly supplied
    if (pathname.startsWith("/api/")) {
      if (!req.headers["x-vercel-ip-country"] && process.env.DEV_SIMULATED_COUNTRY) {
        req.headers["x-vercel-ip-country"] = process.env.DEV_SIMULATED_COUNTRY;
      }
      if (!req.headers["x-vercel-ip-country-region"] && process.env.DEV_SIMULATED_REGION) {
        req.headers["x-vercel-ip-country-region"] = process.env.DEV_SIMULATED_REGION;
      }

      if (!req.headers["x-vercel-ip-city"] && process.env.DEV_SIMULATED_CITY) {
        req.headers["x-vercel-ip-city"] = encodeURIComponent(process.env.DEV_SIMULATED_CITY);
      }

      if (pathname === "/api/profile") return handleProfile(req, res, deps);
      if (pathname === "/api/activity") return handleActivity(req, res, deps);
      if (pathname === "/api/visits") return handleVisits(req, res, deps);
      if (pathname === "/api/messages") return handleMessages(req, res, deps);
      if (pathname === "/api/privacy") return handlePrivacy(req, res, deps);
      if (pathname === "/api/maintenance/purge") return handlePurge(req, res, deps);

      res.statusCode = 404;
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.setHeader("Cache-Control", "no-store");
      res.end(JSON.stringify({ ok: false, error: "Not found" }));
      return;
    }

    if (req.method !== "GET" && req.method !== "HEAD") {
      res.statusCode = 405;
      res.end("Method Not Allowed");
      return;
    }

    const filePath = resolvePublicAsset(pathname);
    if (!filePath || !fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
      res.statusCode = 404;
      res.setHeader("Content-Type", "text/plain; charset=utf-8");
      res.end("Not Found");
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    res.statusCode = 200;
    res.setHeader("Content-Type", MIME_TYPES[ext] || "application/octet-stream");
    res.setHeader("X-Content-Type-Options", "nosniff");
    if (req.method === "HEAD") {
      res.end();
      return;
    }
    fs.createReadStream(filePath).pipe(res);
  });
}

// Start CLI server when executed directly
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  loadLocalEnv(ROOT);
  const port = Number(process.env.PORT) || 8765;
  // --lan: mở cho điện thoại cùng Wi-Fi; máy chủ này vẫn chỉ trả index.html, src/ và styles/
  const host = process.argv.includes("--lan") ? "0.0.0.0" : process.env.HOST || "127.0.0.1";
  const server = createDevServer();
  server.listen(port, host, () => {
    const mode = process.env.FIRESTORE_EMULATOR_HOST
      ? `Firestore Emulator (${process.env.FIRESTORE_EMULATOR_HOST})`
      : "Firebase Cloud Firestore (.env.local)";
    console.log(`🌿 Khu Vườn Của Nam dev server: http://${host}:${port}/`);
    console.log(`🔥 Backend mode: ${mode}`);
  });
}
