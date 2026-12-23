// Trang xem thư riêng, CHỈ chạy trên máy của Nam: `npm run inbox`.
// Chỉ đọc, chỉ nghe ở 127.0.0.1 và không nằm trong api/, src/, styles/ nên không lên Vercel.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadLocalEnv } from "../server/env.js";
import { getDb } from "../server/firebase-admin.js";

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

// Chỉ trả những gì trang cần hiện; không trả visitorUid hay deleteTokenHash.
function toLetter(doc) {
  const d = doc.data();
  const letter = {
    id: doc.id,
    sender: d.alias || "",
    body: d.body || "",
    sentAt: d.createdAt?.toMillis?.() ?? null
  };
  // Chỉ có ở thư cũ mà khách đã tự tick ô đính kèm
  if (typeof d.visitorVisitCount === "number") letter.visitCount = d.visitorVisitCount;
  const place = [d.visitorRegion, d.visitorCountry].filter(Boolean).join(", ");
  if (place) letter.place = place;
  return letter;
}

async function readLetters(db) {
  const snap = await db.collection("messages").orderBy("createdAt", "desc").limit(PAGE_SIZE + 1).get();
  return { ok: true, letters: snap.docs.slice(0, PAGE_SIZE).map(toLetter), hasMore: snap.size > PAGE_SIZE };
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

    const { pathname } = new URL(req.url || "/", "http://localhost");
    if (pathname === "/data") {
      let db;
      try {
        db = openDb();
      } catch {
        return sendJson(res, 503, { ok: false, error: "Chưa đọc được khóa Firebase. Kiểm tra tệp .env.local rồi chạy lại npm run inbox." });
      }
      try {
        return sendJson(res, 200, await readLetters(db));
      } catch (err) {
        console.error("Không đọc được thư:", err?.code ?? "", err?.message ?? err);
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
