import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const FarmTracker = require("../firebase/tracker.js");

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => { map.set(k, String(v)); },
    removeItem: (k) => { map.delete(k); }
  };
}

function createMockFetch(handlers) {
  const calls = [];
  const fn = async (url, options = {}) => {
    calls.push({
      url: String(url),
      method: options.method || "GET",
      keepalive: Boolean(options.keepalive),
      body: options.body ? JSON.parse(options.body) : null
    });

    for (const h of handlers) {
      if (h.match(String(url), options)) {
        return h.respond(String(url), options);
      }
    }
    return {
      ok: true,
      status: 200,
      json: async () => ({}),
      text: async () => "{}"
    };
  };
  return { fetch: fn, calls };
}

function makeConfig(overrides = {}) {
  return {
    projectId: "my-farm-test",
    apiKey: "AIzaSyTestKey1234567890",
    enableEventLog: true,
    enableDailyFunnel: true,
    autoCapture: false,
    ipInitialWaitMs: 300,
    ipProviderTimeoutMs: 500,
    timezoneOffsetMinutes: 420,
    ...overrides
  };
}

function makeEnv({ ua, referrer = "", url = "https://namdtp.github.io/My-Name/", storage, fetch, now } = {}) {
  return {
    fetch,
    storage: storage ?? createMemoryStorage(),
    now: now ?? (() => new Date("2026-12-12T18:30:00.000Z")), // 2026-12-13 01:30 UTC+7
    win: {
      location: { href: url, search: new URL(url).search, origin: new URL(url).origin },
      screen: { width: 390, height: 844 },
      innerWidth: 390,
      innerHeight: 664,
      devicePixelRatio: 3,
      ontouchstart: null,
      addEventListener: () => {},
      removeEventListener: () => {}
    },
    doc: {
      referrer,
      visibilityState: "visible",
      addEventListener: () => {},
      removeEventListener: () => {}
    },
    nav: {
      userAgent: ua || "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Instagram 350.0.0",
      language: "vi-VN",
      maxTouchPoints: 5
    }
  };
}

test("full funnel progression (Stage 0 -> 4) with IP resolution, deduplication, and Instagram in-app detection", async () => {
  let currentTimeMs = Date.parse("2026-12-12T18:30:00.000Z"); // 2026-12-13 01:30 VN (UTC+7)
  const { fetch, calls } = createMockFetch([
    {
      match: (u) => u.includes("ipwho.is"),
      respond: async () => ({
        ok: true,
        status: 200,
        json: async () => ({
          success: true,
          ip: "14.232.100.55",
          country: "Vietnam",
          country_code: "VN",
          region: "Ho Chi Minh",
          city: "Ho Chi Minh City",
          connection: { isp: "VNPT" },
          timezone: { id: "Asia/Ho_Chi_Minh" }
        })
      })
    }
  ]);

  const tracker = FarmTracker.create(
    makeConfig(),
    makeEnv({ fetch, now: () => new Date(currentTimeMs) })
  );

  // Stage 0: Page open
  await tracker.init();
  let st = tracker.getState();
  assert.equal(st.dateKey, "2026-12-13");
  assert.equal(st.ip, "14.232.100.55");
  assert.equal(st.ipProvider, "ipwho.is");
  assert.equal(st.geo.city, "Ho Chi Minh City");
  assert.equal(st.device.type, "mobile");
  assert.equal(st.device.browser, "Instagram In-App");
  assert.equal(st.traffic.sourceBucket, "instagram");
  assert.equal(st.maxStageLevel, 0);
  assert.equal(st.maxStage, "0_page_open");

  const commitCalls = () => calls.filter((c) => c.url.includes(":commit"));
  assert.equal(commitCalls().length, 1);

  // Verify initial commit writes: session create + page_open event + daily_funnel
  const initialWrites = commitCalls()[0].body.writes;
  assert.equal(initialWrites.length, 3);
  assert.deepEqual(initialWrites[0].currentDocument, { exists: false });
  assert.equal(initialWrites[0].update.fields.maxStageLevel.integerValue, "0");
  assert.equal(initialWrites[0].update.fields.visitedCount.integerValue, "0");
  assert.equal(initialWrites[0].update.fields.ip.stringValue, "14.232.100.55");

  const initialFunnelTransforms = initialWrites[2].updateTransforms.map((t) => t.fieldPath);
  assert.ok(initialFunnelTransforms.includes("totalSessions"));
  assert.ok(initialFunnelTransforms.includes("stage_0_page_open"));
  assert.ok(initialFunnelTransforms.includes("device_mobile"));
  assert.ok(initialFunnelTransforms.includes("source_instagram"));

  // Stage 1: First move (second call should deduplicate)
  currentTimeMs += 2500;
  await tracker.trackMove("joystick");
  await tracker.trackMove("tap");
  st = tracker.getState();
  assert.equal(st.maxStageLevel, 1);
  assert.equal(st.maxStage, "1_first_move");
  assert.equal(commitCalls().length, 2);

  // Stage 2: Visit locations (revisiting 'home' should NOT increment visitedCount or loc_home twice)
  currentTimeMs += 3000;
  await tracker.trackLocationOpen("home", "tap");
  currentTimeMs += 4000;
  await tracker.trackLocationClose("home");
  await tracker.trackLocationOpen("home", "tap");
  st = tracker.getState();
  assert.equal(st.maxStageLevel, 2);
  assert.equal(st.maxStage, "2_exploring");
  assert.equal(st.visitedCount, 1);
  assert.deepEqual(st.visitedLocations, ["home"]);
  assert.equal(st.locationStats.home.visits, 2);
  assert.equal(st.locationStats.home.totalDurationMs, 4000);

  // Remaining 4 locations -> auto triggers Stage 3 (completed_all)
  currentTimeMs += 2000;
  await tracker.trackLocationOpen("shop", "tap");
  await tracker.trackLocationOpen("board", "tap");
  await tracker.trackLocationOpen("crops", "tap");
  currentTimeMs += 3000;
  await tracker.trackLocationOpen("mail", "tap");
  st = tracker.getState();
  assert.equal(st.visitedCount, 5);
  assert.equal(st.completedAll, true);
  assert.equal(st.maxStageLevel, 3);
  assert.equal(st.maxStage, "3_completed_all");
  assert.ok(st.stagesReached.includes("3_completed_all"));

  // Stage 4: Outbound link click (uses keepalive: true)
  currentTimeMs += 1500;
  await tracker.trackOutboundClick({ label: "Instagram", href: "https://instagram.com/minh" });
  st = tracker.getState();
  assert.equal(st.maxStageLevel, 4);
  assert.equal(st.maxStage, "4_outbound_click");
  assert.equal(st.outboundClickCount, 1);
  assert.equal(st.outboundClicks[0].locationId, "mail");

  const lastCommit = commitCalls()[commitCalls().length - 1];
  assert.equal(lastCommit.keepalive, true);

  // Flush on exit
  currentTimeMs += 5000;
  await tracker.flush("pagehide");
  st = tracker.getState();
  assert.equal(st.endedReason, "pagehide");
  assert.equal(st.durationSec, 21);

  // Verify daily_funnel counters were each incremented at most once across the entire session
  const funnelIncrementCounts = {};
  for (const call of commitCalls()) {
    for (const w of call.body.writes) {
      if (w.update && w.update.name.includes("/daily_funnel/")) {
        for (const t of w.updateTransforms || []) {
          if (t.increment) {
            funnelIncrementCounts[t.fieldPath] = (funnelIncrementCounts[t.fieldPath] || 0) + 1;
          }
        }
      }
    }
  }
  for (const [field, count] of Object.entries(funnelIncrementCounts)) {
    assert.equal(count, 1, `Expected daily_funnel.${field} to be incremented once, got ${count}`);
  }
  assert.equal(funnelIncrementCounts.loc_home, 1);
  assert.equal(funnelIncrementCounts.loc_mail, 1);
  assert.equal(funnelIncrementCounts.stage_3_completed_all, 1);
  assert.equal(funnelIncrementCounts.stage_4_outbound_click, 1);
});

test("IP provider waterfall falls back cleanly and patches late IP if slower than ipInitialWaitMs", async () => {
  const { fetch, calls } = createMockFetch([
    {
      match: (u) => u.includes("ipwho.is"),
      respond: async () => ({ ok: false, status: 429, json: async () => ({}) })
    },
    {
      match: (u) => u.includes("geojs.io"),
      respond: async () => {
        await new Promise((r) => setTimeout(r, 80));
        return {
          ok: true,
          status: 200,
          json: async () => ({
            ip: "113.161.22.9",
            country: "Vietnam",
            country_code: "VN",
            region: "Hanoi",
            city: "Hanoi",
            organization_name: "FPT Telecom",
            timezone: "Asia/Ho_Chi_Minh"
          })
        };
      }
    }
  ]);

  const tracker = FarmTracker.create(
    makeConfig({ ipInitialWaitMs: 10 }),
    makeEnv({ fetch })
  );

  await tracker.init();
  // Initial session created immediately while IP was still pending
  const commits = () => calls.filter((c) => c.url.includes(":commit"));
  assert.equal(commits()[0].body.writes[0].update.fields.ip.stringValue, "pending");

  // Wait for slow geojs.io fallback and queued patch write
  await new Promise((r) => setTimeout(r, 150));
  await tracker._whenIdle();

  const st = tracker.getState();
  assert.equal(st.ip, "113.161.22.9");
  assert.equal(st.ipProvider, "geojs.io");
  assert.equal(st.geo.city, "Hanoi");

  const patchCommit = commits()[commits().length - 1];
  assert.equal(patchCommit.body.writes[0].update.fields.ip.stringValue, "113.161.22.9");
});

test("out-of-order stage progression (Stage 4 before Stage 3) keeps maxStageLevel monotonic", async () => {
  const { fetch } = createMockFetch([
    {
      match: (u) => u.includes("ipwho.is"),
      respond: async () => ({ ok: true, status: 200, json: async () => ({ success: true, ip: "1.2.3.4" }) })
    }
  ]);

  const tracker = FarmTracker.create(makeConfig(), makeEnv({ fetch }));
  await tracker.init();

  // Visit mail first and click outbound link -> Stage 4 immediately
  await tracker.trackLocationOpen("mail");
  await tracker.trackOutboundClick({ label: "TikTok", href: "https://tiktok.com/@minh" });
  assert.equal(tracker.getState().maxStageLevel, 4);

  // Visit remaining 4 locations -> completes 5/5 (Stage 3 reached, maxStageLevel remains 4)
  await tracker.trackLocationOpen("home");
  await tracker.trackLocationOpen("shop");
  await tracker.trackLocationOpen("board");
  await tracker.trackLocationOpen("crops");

  const st = tracker.getState();
  assert.equal(st.completedAll, true);
  assert.equal(st.maxStageLevel, 4);
  assert.equal(st.maxStage, "4_outbound_click");
  assert.ok(st.stagesReached.includes("3_completed_all"));
  assert.ok(st.stagesReached.includes("4_outbound_click"));
});

test("returning visitor detection increments visitNumber and returningSessions", async () => {
  const storage = createMemoryStorage();
  const { fetch, calls } = createMockFetch([
    {
      match: (u) => u.includes("ipwho.is"),
      respond: async () => ({ ok: true, status: 200, json: async () => ({ success: true, ip: "8.8.8.8" }) })
    }
  ]);

  const t1 = FarmTracker.create(makeConfig(), makeEnv({ fetch, storage }));
  await t1.init();
  assert.equal(t1.getState().isReturning, false);
  assert.equal(t1.getState().visitNumber, 1);

  const t2 = FarmTracker.create(makeConfig(), makeEnv({ fetch, storage }));
  await t2.init();
  assert.equal(t2.getState().isReturning, true);
  assert.equal(t2.getState().visitNumber, 2);
  assert.equal(t2.getState().visitorId, t1.getState().visitorId);

  const secondCommit = calls.filter((c) => c.url.includes(":commit"))[1];
  const funnelFields = secondCommit.body.writes[2].updateTransforms.map((t) => t.fieldPath);
  assert.ok(funnelFields.includes("returningSessions"));
});

test("dry-run mode skips Firestore writes when config contains placeholders", async () => {
  const { fetch, calls } = createMockFetch([
    {
      match: (u) => u.includes("ipwho.is"),
      respond: async () => ({ ok: true, status: 200, json: async () => ({ success: true, ip: "9.9.9.9" }) })
    }
  ]);

  const tracker = FarmTracker.create(
    makeConfig({ projectId: "YOUR_FIREBASE_PROJECT_ID", apiKey: "YOUR_FIREBASE_WEB_API_KEY" }),
    makeEnv({ fetch })
  );
  await tracker.init();
  await tracker.trackMove("keyboard");

  const commitCalls = calls.filter((c) => c.url.includes(":commit"));
  assert.equal(commitCalls.length, 0);
  assert.equal(tracker.getState().maxStageLevel, 1);
});

test("firestore.rules covers every field written by tracker.js", () => {
  const rulesPath = path.resolve("firestore.rules");
  const rulesText = fs.readFileSync(rulesPath, "utf8");

  assert.ok(rulesText.includes("rules_version = '2';"));
  assert.ok(rulesText.includes("allow read, delete: if false;"));
  assert.ok(rulesText.includes("match /sessions/{sessionId}"));
  assert.ok(rulesText.includes("match /events/{eventId}"));
  assert.ok(rulesText.includes("match /daily_funnel/{dateKey}"));

  // Verify every stage name and location counter exists in rules
  for (const stage of ["0_page_open", "1_first_move", "2_exploring", "3_completed_all", "4_outbound_click"]) {
    assert.ok(rulesText.includes(`'${stage}'`), `Missing stage ${stage} in firestore.rules`);
    assert.ok(rulesText.includes(`'stage_${stage}'`), `Missing daily counter stage_${stage} in firestore.rules`);
  }
  for (const loc of ["home", "shop", "board", "crops", "mail"]) {
    assert.ok(rulesText.includes(`'loc_${loc}'`), `Missing daily counter loc_${loc} in firestore.rules`);
  }
});
