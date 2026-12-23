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
      letters: [
        { id: "new", sender: "", body: "Thư mới", sentAt: Date.parse("2026-12-23T01:00:00Z") },
        { id: "mid", sender: "Bé", body: "Thư giữa", sentAt: Date.parse("2026-12-22T01:00:00Z") },
        { id: "old", sender: "Na", body: "Thư cũ", sentAt: Date.parse("2026-12-20T01:00:00Z"), visitCount: 3, place: "42, VN" }
      ]
    });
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
