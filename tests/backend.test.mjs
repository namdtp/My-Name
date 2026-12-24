import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import { createDevServer } from "../scripts/dev-server.mjs";
import { getDb, resetDbForTest, Timestamp } from "../server/firebase-admin.js";
import { purgeExpiredRecords } from "../server/retention.js";
import { resetRateLimits } from "../server/rate-limit.js";
import { createMemoryFirestore } from "./helpers/memory-firestore.mjs";

const USE_EMULATOR = Boolean(process.env.FIRESTORE_EMULATOR_HOST);

function sha256(str) {
  return crypto.createHash("sha256").update(str).digest("hex");
}

async function clearEmulatorDb() {
  const host = process.env.FIRESTORE_EMULATOR_HOST;
  const projectId = process.env.FIREBASE_PROJECT_ID || "demo-nam-port";
  const res = await fetch(
    `http://${host}/emulator/v1/projects/${projectId}/databases/(default)/documents`,
    { method: "DELETE" }
  );
  if (!res.ok) throw new Error(`Failed clearing Firestore emulator: ${res.status}`);
}

async function makeContext() {
  process.env.NODE_ENV = "test";
  process.env.GUEST_TOKEN_SECRET = "test-secret-key-for-nam-garden-32-chars-ok";
  process.env.PURGE_SECRET = "test-purge-secret-token-123456";
  process.env.ANALYTICS_ENABLED = "true";
  process.env.MAILBOX_ENABLED = "true";
  resetRateLimits();

  let db;
  if (USE_EMULATOR) {
    resetDbForTest();
    await clearEmulatorDb();
    db = getDb();
  } else {
    db = createMemoryFirestore();
  }

  let fakeNowMs = Date.parse("2026-12-14T02:00:00.000Z"); // 09:00:00 Asia/Ho_Chi_Minh (+07:00)
  const deps = {
    db,
    get nowMs() {
      return fakeNowMs;
    }
  };
  const server = createDevServer(deps);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  return {
    db,
    baseUrl,
    setNow(iso) {
      fakeNowMs = Date.parse(iso);
    },
    advanceMs(ms) {
      fakeNowMs += ms;
    },
    async close() {
      await new Promise((resolve) => server.close(resolve));
    }
  };
}

test("Static server serves game assets and strictly blocks server/secret files", async () => {
  const ctx = await makeContext();
  try {
    const rHome = await fetch(`${ctx.baseUrl}/`);
    assert.equal(rHome.status, 200);
    assert.match(rHome.headers.get("content-type"), /text\/html/);

    const rJs = await fetch(`${ctx.baseUrl}/src/main.js`);
    assert.equal(rJs.status, 200);
    assert.match(rJs.headers.get("content-type"), /javascript/);

    const rCss = await fetch(`${ctx.baseUrl}/styles/base.css`);
    assert.equal(rCss.status, 200);
    assert.match(rCss.headers.get("content-type"), /text\/css/);

    for (const forbidden of [
      "/server/firebase-admin.js",
      "/api/visits.js",
      "/.env.local",
      "/.env.example",
      "/firestore.rules",
      "/package.json",
      "/agents/handoff.md",
      "/src/../package.json"
    ]) {
      const r = await fetch(`${ctx.baseUrl}${forbidden}`);
      assert.equal(r.status, 404, `Expected 404 for ${forbidden}, got ${r.status}`);
    }
  } finally {
    await ctx.close();
  }
});

test("Visits: 30-min session window (09:00 -> 09:05 F5 -> 10:00 return), idempotency, midnight VN & zero raw IP", async () => {
  const ctx = await makeContext();
  try {
    // 1. 09:00 VN (02:00 UTC): First visit
    const r1 = await fetch(`${ctx.baseUrl}/api/visits`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-vercel-ip-country": "VN",
        "x-vercel-ip-country-region": "SG"
      },
      body: JSON.stringify({ requestId: "req_0900_first", consentVersion: "v1", kind: "start" })
    });
    assert.equal(r1.status, 200);
    assert.equal(r1.headers.get("cache-control"), "no-store");
    assert.match(r1.headers.get("set-cookie") || "", /nam_guest=/);
    const d1 = await r1.json();
    assert.equal(d1.ok, true);
    assert.equal(d1.newSession, true);
    assert.equal(d1.visitCount, 1);
    assert.equal(d1.returnCount, 0);
    assert.ok(d1.guestToken);

    // 2. Retry same requestId -> idempotent, no double count
    const r1Retry = await fetch(`${ctx.baseUrl}/api/visits`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Guest-Token": d1.guestToken,
        "x-vercel-ip-country": "VN",
        "x-vercel-ip-country-region": "SG"
      },
      body: JSON.stringify({ requestId: "req_0900_first", consentVersion: "v1", kind: "start" })
    });
    const d1Retry = await r1Retry.json();
    assert.equal(d1Retry.idempotent, true);
    assert.equal(d1Retry.visitCount, 1);

    // 3. 09:05 VN (+5 min): F5 reload with new requestId -> same session!
    ctx.advanceMs(5 * 60 * 1000);
    const r2 = await fetch(`${ctx.baseUrl}/api/visits`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Guest-Token": d1.guestToken,
        "x-vercel-ip-country": "VN",
        "x-vercel-ip-country-region": "SG"
      },
      body: JSON.stringify({ requestId: "req_0905_reload", consentVersion: "v1", kind: "start" })
    });
    const d2 = await r2.json();
    assert.equal(d2.newSession, false);
    assert.equal(d2.visitCount, 1);
    assert.equal(d2.returnCount, 0);

    // 4. 09:10 VN: Heartbeat updates lastActiveAt WITHOUT writing a visitStarts doc
    ctx.advanceMs(5 * 60 * 1000);
    const startsBeforeHb = (await ctx.db.collection("visitStarts").get()).size;
    const rHb = await fetch(`${ctx.baseUrl}/api/visits`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Guest-Token": d1.guestToken,
        "x-vercel-ip-country": "VN",
        "x-vercel-ip-country-region": "SG"
      },
      body: JSON.stringify({ consentVersion: "v1", kind: "heartbeat" })
    });
    const dHb = await rHb.json();
    assert.equal(dHb.ok, true);
    assert.equal(dHb.newSession, false);
    assert.equal(dHb.needsStart, undefined);
    const startsAfterHb = (await ctx.db.collection("visitStarts").get()).size;
    assert.equal(startsAfterHb, startsBeforeHb, "Heartbeat must not create visitStarts documents");

    // 5. 10:00 VN (+50 min after lastActiveAt 09:10): Returning session!
    ctx.setNow("2026-12-14T03:00:00.000Z"); // 10:00 VN
    const r3 = await fetch(`${ctx.baseUrl}/api/visits`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Guest-Token": d1.guestToken,
        "x-vercel-ip-country": "VN",
        "x-vercel-ip-country-region": "SG"
      },
      body: JSON.stringify({ requestId: "req_1000_return", consentVersion: "v1", kind: "start" })
    });
    const d3 = await r3.json();
    assert.equal(d3.newSession, true);
    assert.equal(d3.visitCount, 2);
    assert.equal(d3.returnCount, 1);

    // Check dailyRegions rollup for 2026-12-14_VN_SG
    const regSnap = await ctx.db.collection("dailyRegions").doc("2026-12-14_VN_SG").get();
    assert.equal(regSnap.exists, true);
    assert.equal(regSnap.data().sessions, 2);
    assert.equal(regSnap.data().firstSessions, 1);
    assert.equal(regSnap.data().returnSessions, 1);

    // 6. Midnight rollover in Asia/Ho_Chi_Minh: 2026-12-14 23:45 VN -> 2026-12-15 00:25 VN
    ctx.setNow("2026-12-14T17:25:00.000Z"); // 2026-12-15 00:25:00 VN
    const r4 = await fetch(`${ctx.baseUrl}/api/visits`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Guest-Token": d1.guestToken
        // Missing geo headers -> must fall back to unknown
      },
      body: JSON.stringify({ requestId: "req_midnight_vn", consentVersion: "v1", kind: "start" })
    });
    const d4 = await r4.json();
    assert.equal(d4.newSession, true);
    assert.equal(d4.visitCount, 3);
    const nextDaySnap = await ctx.db.collection("dailyRegions").doc("2026-12-15_unknown_unknown").get();
    assert.equal(nextDaySnap.exists, true);
    assert.equal(nextDaySnap.data().sessions, 1);

    // 7. Reject spoofed client fields (ip, uid, country) & verify zero raw IP stored
    const rBad = await fetch(`${ctx.baseUrl}/api/visits`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ requestId: "req_spoof_1234", consentVersion: "v1", ip: "1.2.3.4" })
    });
    assert.equal(rBad.status, 400);

    const visitors = await ctx.db.collection("visitors").get();
    for (const doc of visitors.docs) {
      const data = doc.data();
      assert.equal("ip" in data, false, "Must never store raw IP in visitors");
      assert.equal("ipAddress" in data, false, "Must never store ipAddress in visitors");
    }
  } finally {
    await ctx.close();
  }
});

test("Profile: first visit saves name + city, signed cookie skips the name screen, IP alone never identifies", async () => {
  const ctx = await makeContext();
  const geo = {
    "x-real-ip": "203.0.113.9",
    "x-vercel-ip-country": "VN",
    "x-vercel-ip-country-region": "SG",
    "x-vercel-ip-city": encodeURIComponent("Hồ Chí Minh")
  };
  const profile = {
    visitorName: "  Bé   Na ",
    appearance: { hat: "santa", hair: "brown", skin: "light", outfit: "red" },
    consentVersion: "v2"
  };
  const post = (body, headers = {}) => fetch(`${ctx.baseUrl}/api/profile`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...geo, ...headers },
    body: JSON.stringify(body)
  });
  const read = async (headers = {}) => (await fetch(`${ctx.baseUrl}/api/profile`, { headers: { ...geo, ...headers } })).json();
  try {
    assert.deepEqual(await read(), { ok: true, known: false });
    assert.equal((await ctx.db.collection("visitors").get()).size, 0, "Opening the page must not store anything");

    const saved = await post(profile);
    assert.equal(saved.status, 200);
    const setCookie = saved.headers.get("set-cookie");
    assert.match(setCookie, /nam_guest=.*HttpOnly.*SameSite=Lax/);
    const cookie = setCookie.split(";")[0];

    const back = await read({ cookie, "x-real-ip": "198.51.100.7" });
    assert.equal(back.known, true, "Same browser on another network is still recognised");
    assert.equal(back.visitorName, "Bé Na");
    assert.equal(back.consentVersion, "v2", "The game compares this to know who has not seen the newest note");
    assert.deepEqual(back.appearance, profile.appearance);
    assert.equal((await read()).known, false, "Same IP without the cookie is a different person");
    assert.equal((await read({ cookie: `${cookie}x` })).known, false, "Tampered cookie is rejected");

    // Saving the profile must not swallow the first counted session
    const visit = await fetch(`${ctx.baseUrl}/api/visits`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...geo, cookie },
      body: JSON.stringify({ requestId: "req_profile_01", consentVersion: "v2", kind: "start" })
    }).then((r) => r.json());
    assert.equal(visit.newSession, true);
    assert.equal(visit.visitCount, 1);

    const visitors = (await ctx.db.collection("visitors").get()).docs;
    assert.equal(visitors.length, 1);
    const doc = visitors[0].data();
    assert.equal(doc.visitorName, "Bé Na");
    assert.equal(doc.lastCity, "Hồ Chí Minh");
    assert.doesNotMatch(JSON.stringify(doc), /203\.0\.113|198\.51\.100/, "Raw IP must never be stored");

    assert.equal((await post({ ...profile, visitorName: "a".repeat(25) }, { cookie })).status, 400);
    assert.equal((await post({ ...profile, appearance: { ...profile.appearance, hat: "<b>" } }, { cookie })).status, 400);
    assert.equal((await post({ ...profile, ip: "1.2.3.4" }, { cookie })).status, 400);

    await fetch(`${ctx.baseUrl}/api/privacy`, {
      method: "POST",
      headers: { "Content-Type": "application/json", cookie },
      body: JSON.stringify({ action: "delete" })
    });
    assert.equal((await read({ cookie })).known, false, "Forgotten visitors are asked for a name again");
  } finally {
    await ctx.close();
  }
});

test("Visits: Two concurrent tabs opening simultaneously only count 1 session", async () => {
  const ctx = await makeContext();
  try {
    // First obtain a guest token at 09:00, then advance 45 min so both tabs race to open session #2
    const rInit = await fetch(`${ctx.baseUrl}/api/visits`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-vercel-ip-country": "VN", "x-vercel-ip-country-region": "HN" },
      body: JSON.stringify({ requestId: "req_seed_0001", consentVersion: "v1", kind: "start" })
    });
    const { guestToken } = await rInit.json();
    ctx.advanceMs(45 * 60 * 1000);

    const [a, b] = await Promise.all([
      fetch(`${ctx.baseUrl}/api/visits`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Guest-Token": guestToken, "x-vercel-ip-country": "VN", "x-vercel-ip-country-region": "HN" },
        body: JSON.stringify({ requestId: "req_tabA_0001", consentVersion: "v1", kind: "start" })
      }).then((r) => r.json()),
      fetch(`${ctx.baseUrl}/api/visits`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Guest-Token": guestToken, "x-vercel-ip-country": "VN", "x-vercel-ip-country-region": "HN" },
        body: JSON.stringify({ requestId: "req_tabB_0002", consentVersion: "v1", kind: "start" })
      }).then((r) => r.json())
    ]);

    const opened = [a.newSession, b.newSession].filter(Boolean).length;
    assert.equal(opened, 1, `Exactly one concurrent tab should open a session, got ${JSON.stringify([a, b])}`);
    assert.equal(Math.max(a.visitCount, b.visitCount), 2);
  } finally {
    await ctx.close();
  }
});

test("Mailbox requires a saved profile and preserves it on retry", async () => {
  const ctx = await makeContext();
  try {
    const mail = (payload, guestToken) => fetch(`${ctx.baseUrl}/api/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(guestToken ? { "X-Guest-Token": guestToken } : {}) },
      body: JSON.stringify(payload)
    });
    const messageId = "msg_linked_12345678";
    const deleteToken = "secret-delete-token-0123456789abcdef";
    const message = {
      messageId, alias: "Minh", body: "  Chào Nam! <script>alert(1)</script> 🌿  ",
      attachProfile: true, deleteTokenHash: sha256(deleteToken)
    };
    const ref = ctx.db.collection("messages").doc(messageId);

    assert.equal((await mail({ ...message, attachProfile: false })).status, 400);
    assert.equal((await mail(message)).status, 401);
    assert.equal((await ref.get()).exists, false);

    const profile = await fetch(`${ctx.baseUrl}/api/profile`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ visitorName: "Minh", consentVersion: "v6", appearance: { hat: "santa", hair: "raven", skin: "warm", outfit: "denim" } })
    });
    const { guestToken } = await profile.json();
    assert.ok(guestToken);
    const created = await mail(message, guestToken);
    assert.equal(created.status, 201);
    assert.deepEqual(await created.json(), { ok: true, messageId, attachedProfile: true });

    const saved = (await ref.get()).data();
    assert.ok(saved.visitorUid);
    assert.equal(saved.body, "Chào Nam! <script>alert(1)</script> 🌿");
    assert.equal("expiresAt" in saved, false);

    const retry = await mail({ ...message, body: "Không ghi đè" }, guestToken);
    assert.equal(retry.status, 200);
    assert.deepEqual(await retry.json(), { ok: true, messageId, attachedProfile: true, idempotent: true });
    assert.equal((await ref.get()).data().body, saved.body);

    // Thư cũ chưa gắn hồ sơ không thể báo đã gắn khi gửi lại cùng mã.
    const oldId = "msg_legacy_12345678";
    const oldRef = ctx.db.collection("messages").doc(oldId);
    await oldRef.set({ body: "Thư cũ" });
    assert.equal((await mail({ ...message, messageId: oldId }, guestToken)).status, 409);
    assert.equal((await oldRef.get()).data().visitorUid, undefined);

    const deleteMail = (token) => fetch(`${ctx.baseUrl}/api/messages`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messageId, deleteToken: token })
    });
    assert.equal((await deleteMail("wrong-token-1234567890")).status, 403);
    assert.equal((await deleteMail(deleteToken)).status, 200);
    assert.equal((await ref.get()).exists, false);
  } finally {
    await ctx.close();
  }
});

test("Mailbox rejects invalid submissions", async () => {
  const ctx = await makeContext();
  try {
    for (const invalid of [{ body: "Spam", website: "https://spam.example" }, { body: "" }, { body: "a".repeat(501) }]) {
      const response = await fetch(`${ctx.baseUrl}/api/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messageId: "msg_invalid_123456", attachProfile: true, ...invalid })
      });
      assert.equal(response.status, 400);
    }
    assert.equal((await ctx.db.collection("messages").get()).size, 0);
  } finally {
    await ctx.close();
  }
});

test("Privacy delete unlinks profile from messages and removes visitor/visitStarts while keeping anonymous region totals", async () => {
  const ctx = await makeContext();
  try {
    // Consent + start session
    const rVisit = await fetch(`${ctx.baseUrl}/api/visits`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-vercel-ip-country": "VN", "x-vercel-ip-country-region": "DN" },
      body: JSON.stringify({ requestId: "req_priv_1234", consentVersion: "v1", kind: "start" })
    });
    const { guestToken } = await rVisit.json();

    const saveProfile = await fetch(`${ctx.baseUrl}/api/profile`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Guest-Token": guestToken, "x-vercel-ip-country": "VN", "x-vercel-ip-country-region": "DN" },
      body: JSON.stringify({ visitorName: "Minh", consentVersion: "v6", appearance: { hat: "santa", hair: "raven", skin: "warm", outfit: "denim" } })
    });
    assert.equal(saveProfile.status, 200);

    // Send a message WITH profile attached
    const rMsg = await fetch(`${ctx.baseUrl}/api/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Guest-Token": guestToken },
      body: JSON.stringify({
        messageId: "msg_linked_12345",
        body: "Gửi kèm số lần ghé nhé!",
        attachProfile: true
      })
    });
    assert.equal(rMsg.status, 201);
    const msgBefore = (await ctx.db.collection("messages").doc("msg_linked_12345").get()).data();
    assert.ok(msgBefore.visitorUid);
    assert.equal(msgBefore.visitorVisitCount, 1);
    assert.equal(msgBefore.visitorCountry, "VN");

    // Request privacy deletion (unlink messages, keep text)
    const rDel = await fetch(`${ctx.baseUrl}/api/privacy`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Guest-Token": guestToken },
      body: JSON.stringify({ action: "delete", deleteMessages: false })
    });
    assert.equal(rDel.status, 200);
    const dDel = await rDel.json();
    assert.equal(dDel.deletedVisitor, true);
    assert.equal(dDel.deletedStarts, 1);
    assert.equal(dDel.affectedMessages, 1);

    // Visitor & visitStarts are gone; message text remains unlinked; dailyRegions untouched
    assert.equal((await ctx.db.collection("visitors").get()).size, 0);
    assert.equal((await ctx.db.collection("visitStarts").get()).size, 0);
    const msgAfter = (await ctx.db.collection("messages").doc("msg_linked_12345").get()).data();
    assert.equal(msgAfter.body, "Gửi kèm số lần ghé nhé!");
    assert.equal("visitorUid" in msgAfter, false);
    const afterDelete = await fetch(`${ctx.baseUrl}/api/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Guest-Token": guestToken },
      body: JSON.stringify({ messageId: "msg_after_delete_12345", body: "Thư sau khi xóa hồ sơ", attachProfile: true })
    });
    assert.equal(afterDelete.status, 401);
    assert.equal((await ctx.db.collection("messages").doc("msg_after_delete_12345").get()).exists, false);
    assert.equal((await ctx.db.collection("dailyRegions").doc("2026-12-14_VN_DN").get()).data().sessions, 1);
  } finally {
    await ctx.close();
  }
});

test("Activity: one document per session, retries never duplicate, forgetting erases it for good", async () => {
  const ctx = await makeContext();
  try {
    let token;
    const post = async (path, body, headers = {}) => {
      const res = await fetch(`${ctx.baseUrl}${path}`, { method: "POST", headers: { "Content-Type": "application/json", ...(token ? { "X-Guest-Token": token } : {}), ...headers }, body: JSON.stringify(body) });
      return { status: res.status, ...(await res.json()) };
    };
    const batch = (events, extra = {}) => ({ consentVersion: "v4", sessionId: "act_session_1", events, ...extra });
    const pet = { seq: 0, action: "pet-cat", detail: "muc", count: 3, ago: 60_000 };
    const book = { seq: 1, action: "book-read", count: 1, ago: 0 };
    const rows = async () => (await ctx.db.collection("activities").get()).docs.map((doc) => doc.data());

    // A stranger the garden does not remember leaves no trace
    assert.equal((await post("/api/activity", batch([pet]))).stored, 0);
    assert.equal((await rows()).length, 0);

    token = (await post("/api/profile", { visitorName: "Bé Na", consentVersion: "v4", appearance: { hat: "santa", hair: "raven", skin: "warm", outfit: "denim" } })).guestToken;
    assert.equal((await post("/api/activity", batch([pet]))).stored, 1);
    assert.equal((await post("/api/activity", batch([pet, book]), { "x-forwarded-for": "203.0.113.9" })).stored, 1);
    const [doc, ...others] = await rows();
    assert.equal(others.length, 0);
    assert.deepEqual(doc.events.map(({ at, ...event }) => ({ ...event, at: at.toMillis() })), [
      { seq: 0, action: "pet-cat", detail: "muc", count: 3, at: Date.parse("2026-12-14T01:59:00Z") },
      { seq: 1, action: "book-read", count: 1, at: Date.parse("2026-12-14T02:00:00Z") }
    ]);
    assert.equal(doc.expiresAt.toMillis(), Date.parse("2026-12-14T02:00:00Z") + 90 * 24 * 3600_000);
    assert.doesNotMatch(JSON.stringify(doc), /203\.0\.113/);

    // Private things and anything off the list are refused
    for (const event of [
      { ...pet, action: "tarot-draw", detail: "Kẻ Khờ" }, { ...pet, action: "bar-mood", detail: "tired" }, { ...pet, action: "seed-sown", detail: "love" }, { ...pet, action: "mail-open" }, { ...pet, action: "constructor" }, { ...pet, detail: "chữ tự do" }, { ...pet, count: 0 }, { ...pet, ago: -1 }, { ...pet, note: "x" }
    ]) assert.equal((await post("/api/activity", batch([event]))).status, 400, JSON.stringify(event));
    assert.equal((await post("/api/activity", batch([]))).status, 400);

    await post("/api/activity", batch([book], { sessionId: "act_session_2" }));
    assert.equal((await post("/api/privacy", { action: "delete" })).deletedActivities, 2);
    // A late batch from a page still open must not bring the history back
    assert.equal((await post("/api/activity", batch([pet]))).stored, 0);
    assert.equal((await rows()).length, 0);
  } finally {
    await ctx.close();
  }
});

test("Activity: a session keeps at most 500 entries, and the flag turns recording off", async () => {
  const ctx = await makeContext();
  try {
    const { guestToken } = await (await fetch(`${ctx.baseUrl}/api/visits`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ requestId: "req_cap_12345", consentVersion: "v4" }) })).json();
    const send = async (from) => (await fetch(`${ctx.baseUrl}/api/activity`, {
      method: "POST", headers: { "Content-Type": "application/json", "X-Guest-Token": guestToken },
      body: JSON.stringify({ consentVersion: "v4", sessionId: "act_session_1", events: Array.from({ length: 50 }, (_, i) => ({ seq: from + i, action: "fish-feed", count: 1, ago: 0 })) })
    })).json();
    for (let i = 0; i < 10; i++) assert.equal((await send(i * 50)).stored, 50);
    assert.equal((await send(500)).stored, 0);
    process.env.ACTIVITY_ENABLED = "false";
    assert.equal((await send(550)).disabled, true);
  } finally {
    delete process.env.ACTIVITY_ENABLED;
    await ctx.close();
  }
});

test("Maintenance purge requires Bearer secret and removes only expired records", async () => {
  const ctx = await makeContext();
  try {
    const rUnauth = await fetch(`${ctx.baseUrl}/api/maintenance/purge`, { method: "POST" });
    assert.equal(rUnauth.status, 401);

    const nowMs = Date.parse("2026-12-14T02:00:00.000Z");
    const day = 24 * 60 * 60 * 1000;

    // Seed 1 expired + 1 fresh record in each collection
    await ctx.db.collection("visitStarts").doc("old_start").set({ uid: "g1", expiresAt: Timestamp.fromMillis(nowMs - 1000) });
    await ctx.db.collection("visitStarts").doc("new_start").set({ uid: "g2", expiresAt: Timestamp.fromMillis(nowMs + day) });

    await ctx.db.collection("activities").doc("old_act").set({ uid: "g1", events: [], expiresAt: Timestamp.fromMillis(nowMs - 1000) });
    await ctx.db.collection("activities").doc("new_act").set({ uid: "g2", events: [], expiresAt: Timestamp.fromMillis(nowMs + day) });

    await ctx.db.collection("visitors").doc("old_visitor").set({ lastActiveAt: Timestamp.fromMillis(nowMs - 95 * day) });
    await ctx.db.collection("visitors").doc("new_visitor").set({ lastActiveAt: Timestamp.fromMillis(nowMs - 5 * day) });

    await ctx.db.collection("messages").doc("old_msg").set({ body: "old", expiresAt: Timestamp.fromMillis(nowMs - 1000) });

    const rPurge = await fetch(`${ctx.baseUrl}/api/maintenance/purge`, {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.PURGE_SECRET}` }
    });
    assert.equal(rPurge.status, 200);
    const dPurge = await rPurge.json();
    assert.deepEqual(dPurge.deleted, { visitStarts: 1, activities: 1, visitors: 1 });

    assert.equal((await ctx.db.collection("visitStarts").doc("new_start").get()).exists, true);
    assert.equal((await ctx.db.collection("visitors").doc("new_visitor").get()).exists, true);
    assert.equal((await ctx.db.collection("activities").doc("new_act").get()).exists, true);
    // Letters are kept forever, even old ones that still carry an expiresAt
    assert.equal((await ctx.db.collection("messages").doc("old_msg").get()).exists, true);
  } finally {
    await ctx.close();
  }
});

test("Purge keeps going past one batch, and reports hasMore when it stops early", async () => {
  const ctx = await makeContext();
  try {
    const nowMs = Date.parse("2026-12-14T02:00:00.000Z");
    const seed = async (count) => {
      for (let i = 0; i < count; i++) await ctx.db.collection("visitStarts").doc(`s${i}`).set({ uid: "g", expiresAt: Timestamp.fromMillis(nowMs - 1000) });
    };
    await seed(250);
    assert.deepEqual(await purgeExpiredRecords(ctx.db, { nowMs }), { deleted: { visitStarts: 250, activities: 0, visitors: 0 }, hasMore: false });
    await seed(30);
    const capped = await purgeExpiredRecords(ctx.db, { nowMs, batchLimit: 1 });
    assert.equal(capped.deleted.visitStarts, 20);
    assert.equal(capped.hasMore, true);
  } finally {
    await ctx.close();
  }
});

test("Firestore Rules deny direct client reads and writes on all collections (Emulator)", { skip: !USE_EMULATOR }, async () => {
  const host = process.env.FIRESTORE_EMULATOR_HOST;
  const projectId = process.env.FIREBASE_PROJECT_ID || "demo-nam-port";
  const base = `http://${host}/v1/projects/${projectId}/databases/(default)/documents`;

  for (const col of ["visitors", "visitStarts", "dailyRegions", "messages"]) {
    const rRead = await fetch(`${base}/${col}/probe_doc`);
    assert.equal(rRead.status, 403, `Expected client GET ${col} to be denied with 403, got ${rRead.status}`);

    const rWrite = await fetch(`${base}/${col}/probe_doc`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fields: { hack: { stringValue: "no" } } })
    });
    assert.equal(rWrite.status, 403, `Expected client PATCH ${col} to be denied with 403, got ${rWrite.status}`);
  }
});
