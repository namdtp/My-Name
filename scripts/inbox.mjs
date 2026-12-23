// Trang xem thư và khách riêng, CHỈ chạy trên máy của Nam: `npm run inbox`.
// Chỉ đọc, chỉ nghe ở 127.0.0.1 và không nằm trong api/, src/, styles/ nên không lên Vercel.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadLocalEnv } from "../server/env.js";
import { getDb } from "../server/firebase-admin.js";
import { APPEARANCE_OPTIONS } from "../src/data/content.js";
import { describeAction } from "./inbox-history.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const HOST = "127.0.0.1";
const PORT = 8766;
const PAGE_SIZE = 200;

const FILES = {
  "/": ["index.html", "text/html; charset=utf-8"],
  "/inbox.js": ["inbox.js", "application/javascript; charset=utf-8"],
  "/inbox.css": ["inbox.css", "text/css; charset=utf-8"]
};

const HATS = { straw: "Mũ rơm", beanie: "Mũ len", headband: "Băng đô", none: "Không mũ", santa: "Mũ Noel", reindeer: "Sừng tuần lộc" };
const labelOf = (list, id) => list.find((option) => option.id === id)?.label ?? id ?? "";
const known = (value) => (typeof value === "string" && value.toLowerCase() !== "unknown" ? value : "");
const millis = (ts) => ts?.toMillis?.() ?? null;

// Chỉ trả những gì trang cần hiện; không trả deleteTokenHash.
function toLetter(doc) {
  const d = doc.data();
  const letter = {
    id: doc.id,
    sender: d.alias || "",
    body: d.body || "",
    sentAt: millis(d.createdAt)
  };
  // Có khi khách đã được báo ở nút OK của game. Thư không có thì để nguyên, không đoán người gửi.
  if (typeof d.visitorUid === "string") letter.visitorId = d.visitorUid;
  if (typeof d.visitorVisitCount === "number") letter.visitCount = d.visitorVisitCount;
  const place = [d.visitorRegion, d.visitorCountry].filter(Boolean).join(", ");
  if (place) letter.place = place;
  return letter;
}

// Mọi thứ Firebase đang lưu về một khách
function toVisitor(doc) {
  const d = doc.data();
  const look = d.appearance;
  return {
    id: doc.id,
    name: d.visitorName || "",
    visitCount: Number(d.visitCount) || 0,
    firstSeenAt: millis(d.firstSeenAt),
    lastActiveAt: millis(d.lastActiveAt),
    profileSavedAt: millis(d.profileSavedAt),
    city: known(d.lastCity),
    region: known(d.lastRegion),
    country: known(d.lastCountry),
    look: look ? {
      hat: HATS[look.hat] ?? look.hat ?? "",
      hair: labelOf(APPEARANCE_OPTIONS.hairs, look.hair),
      skin: labelOf(APPEARANCE_OPTIONS.skins, look.skin),
      outfit: labelOf(APPEARANCE_OPTIONS.outfits, look.outfit)
    } : null,
    consentVersion: d.consentVersion || ""
  };
}

// Một phiên = một tài liệu trong `activities`
function toSession(doc) {
  const d = doc.data();
  const events = Array.isArray(d.events) ? d.events : [];
  return {
    id: doc.id,
    startedAt: millis(d.startedAt),
    lastAt: millis(d.lastAt),
    letterIds: [...new Set(events.filter((e) => e.action === "mail-sent" && e.detail).map((e) => e.detail))],
    events: events.map((e) => ({ at: millis(e.at), text: describeAction(e.action, e.detail), count: Number(e.count) || 1 }))
  };
}

// Chỉ đọc lịch sử của khách đang được mở, để không tốn lượt đọc Firestore
async function readHistory(db, uid) {
  const found = await db.collection("activities").where("uid", "==", uid).limit(PAGE_SIZE + 1).get();
  const sessions = found.docs.map(toSession).sort((a, b) => b.lastAt - a.lastAt);
  return { ok: true, sessions: sessions.slice(0, PAGE_SIZE), more: sessions.length > PAGE_SIZE };
}

const newest = (db, name, field) => db.collection(name).orderBy(field, "desc").limit(PAGE_SIZE + 1).get();

async function readAll(db) {
  const [letters, visitors] = await Promise.all([newest(db, "messages", "createdAt"), newest(db, "visitors", "lastActiveAt")]);
  // Thư cũ có thể trỏ tới khách nằm ngoài 200 khách gần nhất: đọc thêm đúng những khách đó.
  const shown = visitors.docs.slice(0, PAGE_SIZE), ids = new Set(shown.map((doc) => doc.id));
  const list = letters.docs.slice(0, PAGE_SIZE).map(toLetter);
  const missing = [...new Set(list.map((l) => l.visitorId))].filter((id) => id && !ids.has(id));
  const older = (await Promise.all(missing.map((id) => db.collection("visitors").doc(id).get()))).filter((doc) => doc.exists);
  return {
    ok: true,
    letters: list,
    hasMore: letters.size > PAGE_SIZE,
    visitors: [...shown, ...older].map(toVisitor),
    moreVisitors: visitors.size > PAGE_SIZE
  };
}

function send(res, status, type, body) {
  res.writeHead(status, {
    "Content-Type": type,
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
    "Content-Security-Policy": "default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"
  });
  res.end(body);
}

const sendJson = (res, status, data) => send(res, status, "application/json; charset=utf-8", JSON.stringify(data));

export function createInboxServer(deps = {}) {
  const openDb = deps.getDb || getDb;
  return http.createServer(async (req, res) => {
    // Chặn trang web lạ trỏ tên miền của họ về 127.0.0.1 để đọc trộm thư
    if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(req.headers.host || "")) {
      return sendJson(res, 403, { ok: false, error: "Chỉ mở được bằng http://localhost" });
    }
    if (req.method !== "GET") return sendJson(res, 405, { ok: false, error: "Trang này chỉ để xem" });

    const { pathname, searchParams } = new URL(req.url || "/", "http://localhost");
    if (pathname === "/data" || pathname === "/history") {
      const uid = searchParams.get("id") || "";
      if (pathname === "/history" && !/^[\w-]{1,128}$/.test(uid)) return sendJson(res, 400, { ok: false, error: "Mã khách không hợp lệ" });
      let db;
      try {
        db = openDb();
      } catch {
        return sendJson(res, 503, { ok: false, error: "Chưa đọc được khóa Firebase. Kiểm tra tệp .env.local rồi chạy lại npm run inbox." });
      }
      try {
        return sendJson(res, 200, pathname === "/data" ? await readAll(db) : await readHistory(db, uid));
      } catch (err) {
        console.error("Không đọc được dữ liệu:", err?.code ?? "", err?.message ?? err);
        return sendJson(res, 502, { ok: false, error: "Firebase không trả lời. Xem lỗi trong cửa sổ lệnh, thường do khóa đã bị xóa, sai dự án hoặc mất mạng." });
      }
    }
    if (!Object.hasOwn(FILES, pathname)) return sendJson(res, 404, { ok: false, error: "Không có trang này" });
    const [file, type] = FILES[pathname];
    send(res, 200, type, fs.readFileSync(path.join(HERE, "inbox", file)));
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  loadLocalEnv(ROOT);
  const server = createInboxServer();
  server.on("error", (err) => {
    console.error(err.code === "EADDRINUSE" ? `Cổng ${PORT} đang bận: trang xem thư có thể đã mở ở cửa sổ lệnh khác.` : err.message);
    process.exitCode = 1;
  });
  server.listen(PORT, HOST, () => console.log(`💌 Thư gửi Nam: http://localhost:${PORT}/  (Ctrl+C để tắt)`));
}
