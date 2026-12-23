import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { createInboxServer } from "../scripts/inbox.mjs";
import { Timestamp } from "../server/firebase-admin.js";
import { createMemoryFirestore } from "./helpers/memory-firestore.mjs";

async function open(deps) {
  const server = createInboxServer(deps);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  const request = (path, { method = "GET", host = `localhost:${port}` } = {}) => new Promise((resolve, reject) => {
    http.request({ host: "127.0.0.1", port, path, method, headers: { host } }, (res) => {
      let body = "";
      res.on("data", (chunk) => { body += chunk; });
      res.on("end", () => resolve({ status: res.statusCode, headers: res.headers, body }));
    }).on("error", reject).end();
  });
  return { request, close: () => new Promise((resolve) => server.close(resolve)) };
}

const at = (iso) => Timestamp.fromMillis(Date.parse(iso));

test("Inbox lists letters newest first and leaves out internal fields", async () => {
  const db = createMemoryFirestore();
  const letters = db.collection("messages");
  await letters.doc("old").set({ alias: "Na", body: "Thư cũ", status: "new", createdAt: at("2026-12-20T01:00:00Z"), visitorUid: "g_secret", visitorVisitCount: 3, visitorRegion: "42", visitorCountry: "VN", deleteTokenHash: "hash" });
  await letters.doc("new").set({ body: "Thư mới", status: "new", createdAt: at("2026-12-23T01:00:00Z") });
  await letters.doc("mid").set({ alias: "Bé", body: "Thư giữa", status: "new", createdAt: at("2026-12-22T01:00:00Z") });
  const inbox = await open({ getDb: () => db });
  try {
    const res = await inbox.request("/data");
    assert.equal(res.status, 200);
    assert.equal(res.headers["cache-control"], "no-store");
    assert.deepEqual(JSON.parse(res.body), {
      ok: true,
      hasMore: false,
      visitors: [],
      moreVisitors: false,
      letters: [
        { id: "new", sender: "", body: "Thư mới", sentAt: Date.parse("2026-12-23T01:00:00Z") },
        { id: "mid", sender: "Bé", body: "Thư giữa", sentAt: Date.parse("2026-12-22T01:00:00Z") },
        { id: "old", sender: "Na", body: "Thư cũ", sentAt: Date.parse("2026-12-20T01:00:00Z"), visitorId: "g_secret", visitCount: 3, place: "42, VN" }
      ]
    });
  } finally {
    await inbox.close();
  }
});

test("Inbox shows everything stored about a visitor", async () => {
  const db = createMemoryFirestore();
  const visitors = db.collection("visitors");
  await visitors.doc("g_na").set({ visitorName: "Bé Na", visitCount: 4, firstSeenAt: at("2026-12-01T00:00:00Z"), lastActiveAt: at("2026-12-23T00:00:00Z"), profileSavedAt: at("2026-12-02T00:00:00Z"), lastCity: "Hà Tĩnh", lastRegion: "42", lastCountry: "VN", appearance: { hat: "santa", hair: "raven", skin: "warm", outfit: "la" }, consentVersion: "v3" });
  await visitors.doc("g_new").set({ lastActiveAt: at("2026-12-24T00:00:00Z"), visitCount: 1, lastCity: "unknown", lastRegion: "UNKNOWN", lastCountry: "UNKNOWN" });
  const inbox = await open({ getDb: () => db });
  try {
    const { visitors: list } = JSON.parse((await inbox.request("/data")).body);
    assert.deepEqual(list.map((v) => v.id), ["g_new", "g_na"]);
    assert.deepEqual([list[0].name, list[0].city, list[0].region, list[0].country, list[0].look], ["", "", "", "", null]);
    assert.deepEqual(list[1], {
      id: "g_na", name: "Bé Na", visitCount: 4,
      firstSeenAt: Date.parse("2026-12-01T00:00:00Z"), lastActiveAt: Date.parse("2026-12-23T00:00:00Z"), profileSavedAt: Date.parse("2026-12-02T00:00:00Z"),
      city: "Hà Tĩnh", region: "42", country: "VN",
      look: { hat: "Mũ Noel", hair: "Đen tuyền", skin: "Mật ong", outfit: "la" }, consentVersion: "v3"
    });
  } finally {
    await inbox.close();
  }
});

test("Inbox opens the profile of an old letter even outside the newest visitors", async () => {
  const db = createMemoryFirestore();
  for (let i = 0; i < 201; i++) await db.collection("visitors").doc(`g_${i}`).set({ visitCount: 1, lastActiveAt: Timestamp.fromMillis(1000 + i) });
  await db.collection("messages").doc("m").set({ body: "Hê ló", createdAt: Timestamp.fromMillis(1), visitorUid: "g_0" });
  await db.collection("messages").doc("gone").set({ body: "Hê ló", createdAt: Timestamp.fromMillis(2), visitorUid: "g_deleted" });
  const inbox = await open({ getDb: () => db });
  try {
    const data = JSON.parse((await inbox.request("/data")).body);
    assert.equal(data.moreVisitors, true);
    assert.equal(data.visitors.length, 201);
    assert.equal(data.visitors.at(-1).id, "g_0");
  } finally {
    await inbox.close();
  }
});

test("Inbox stops at the 200 newest letters and says there are more", async () => {
  const db = createMemoryFirestore();
  for (let i = 0; i < 201; i++) await db.collection("messages").doc(`m${i}`).set({ body: `${i}`, createdAt: Timestamp.fromMillis(1000 + i) });
  const inbox = await open({ getDb: () => db });
  try {
    const data = JSON.parse((await inbox.request("/data")).body);
    assert.equal(data.letters.length, 200);
    assert.equal(data.letters[0].body, "200");
    assert.equal(data.hasMore, true);
  } finally {
    await inbox.close();
  }
});

test("Inbox is read-only, refuses foreign hosts and serves nothing but its own page", async () => {
  const inbox = await open({ getDb: () => createMemoryFirestore() });
  try {
    for (const host of ["evil.example", "localhost.evil.example", "192.168.1.5:8766"]) {
      assert.equal((await inbox.request("/data", { host })).status, 403, host);
    }
    for (const method of ["POST", "DELETE", "PUT"]) assert.equal((await inbox.request("/data", { method })).status, 405, method);
    for (const path of ["/.env.local", "/../.env.local", "/%2e%2e/%2e%2e/.env.example", "/server/env.js", "/constructor"]) {
      assert.equal((await inbox.request(path)).status, 404, path);
    }
    for (const path of ["/", "/inbox.js", "/inbox.css"]) assert.equal((await inbox.request(path)).status, 200, path);
  } finally {
    await inbox.close();
  }
});

test("Inbox explains a missing key without leaking the error", async () => {
  const inbox = await open({ getDb: () => { throw new Error("private_key abc"); } });
  try {
    const res = await inbox.request("/data");
    assert.equal(res.status, 503);
    assert.match(res.body, /\.env\.local/);
    assert.doesNotMatch(res.body, /abc/);
  } finally {
    await inbox.close();
  }
});

test("Inbox tells which session sent which letters, only for the visitor being opened", async () => {
  const db = createMemoryFirestore();
  const start = Date.parse("2026-12-23T14:00:00Z");
  const session = (uid, from, events) => ({ uid, startedAt: Timestamp.fromMillis(from), lastAt: Timestamp.fromMillis(from + 60_000), consentVersion: "v4", events: events.map((e, seq) => ({ seq, count: 1, at: Timestamp.fromMillis(from + seq * 1000), ...e })) });
  await db.collection("activities").doc("g_na_1").set(session("g_na", start, [{ action: "pet-cat", detail: "muc", count: 3 }, { action: "mail-sent", detail: "msg_a" }, { action: "mail-sent", detail: "msg_b" }]));
  await db.collection("activities").doc("g_na_2").set(session("g_na", start + 86_400_000, [{ action: "boardgame-finish", detail: "chess:lose:moves-12" }, { action: "tarot-draw", detail: "fool" }, { action: "tarot-draw" }]));
  await db.collection("activities").doc("g_bo_1").set(session("g_bo", start, [{ action: "cheer" }]));
  const inbox = await open({ getDb: () => db });
  try {
    const { sessions, more } = JSON.parse((await inbox.request("/history?id=g_na")).body);
    assert.equal(more, false);
    assert.deepEqual(sessions.map((s) => [s.id, s.letterIds]), [["g_na_2", []], ["g_na_1", ["msg_a", "msg_b"]]]);
    assert.deepEqual(sessions[1].events[0], { at: start, text: "Vuốt Mực", count: 3 });
    assert.equal(sessions[0].events[0].text, "Xong ván cờ vua: khách thua Nam, khách đi 12 nước");
    assert.deepEqual(sessions[0].events.slice(1).map((e) => e.text), ["Rút lá Tarot: The Fool · Kẻ Khờ", "Rút một lá Tarot (lúc đó chưa lưu tên lá)"]);
    for (const id of ["", "a%2Fb", "x".repeat(129)]) assert.equal((await inbox.request(`/history?id=${id}`)).status, 400);
    assert.equal((await inbox.request("/history?id=g_na", { host: "evil.example" })).status, 403);
  } finally {
    await inbox.close();
  }
});
