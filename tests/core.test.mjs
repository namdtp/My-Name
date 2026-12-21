import test from "node:test";
import assert from "node:assert/strict";

// Minimal browser shim so pure ES modules (cache.js, profile.js, world.js) can run in Node.
function makeMemoryStorage(initial = {}) {
  const store = new Map(Object.entries(initial));
  return {
    get length() { return store.size; },
    key: (i) => Array.from(store.keys())[i] ?? null,
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => { store.set(k, String(v)); },
    removeItem: (k) => { store.delete(k); },
    clear: () => { store.clear(); }
  };
}

globalThis.window = {
  matchMedia: () => ({ matches: false }),
  localStorage: makeMemoryStorage(),
  sessionStorage: makeMemoryStorage(),
  dispatchEvent: () => true,
  addEventListener: () => {}
};

const {
  CONTACT,
  D,
  QUEST_ORDER,
  QUEST_CLUES,
  SECRETS,
  BAR_DRINKS,
  BAR_MOODS,
  BAR_MOOD_TWISTS,
  BAR_SECRET_DRINKS,
  APPEARANCE_OPTIONS,
  DEFAULT_APPEARANCE
} = await import("../src/data/content.js");
const {
  progress,
  hydrateProgress,
  sanitizeAppearance,
  getVisitorName,
  escapeHtml
} = await import("../src/core/profile.js");
const { clearLocalGameCache } = await import("../src/core/cache.js");
const {
  createChessState,
  getAllLegalMoves,
  applyChessMove,
  undoChessMove,
  pickNamChessMove
} = await import("../src/game/chess.js");
const {
  createCaroState,
  applyCaroMove,
  undoCaroMove,
  pickNamCaroMove
} = await import("../src/game/caro.js");
const {
  createTetrisState,
  startTetrisGame,
  moveTetris,
  rotateTetris,
  hardDropTetris
} = await import("../src/game/tetris.js");
const {
  createMoleState,
  startMoleRound,
  whackMoleHole,
  stepMole,
  MOLE_ROUND_SEC
} = await import("../src/game/whack-mole.js");

test("profile: hydrateProgress deduplicates visited/secrets and rejects prototype keys", () => {
  const validHair = APPEARANCE_OPTIONS.hairs.find((h) => h.id !== DEFAULT_APPEARANCE.hair).id;
  const validOutfit = APPEARANCE_OPTIONS.outfits.find((o) => o.id !== DEFAULT_APPEARANCE.outfit).id;
  hydrateProgress({
    visited: ["home", "home", "toString", "constructor", "mail", 42, "unknown"],
    secrets: ["clover", "clover", "toString", "bad_secret"],
    visitorName: "   Minh Anh   ".repeat(5),
    petCount: -7,
    pondCount: 3,
    appearance: { hat: "not_real", hair: validHair, skin: "invalid", outfit: validOutfit }
  });

  assert.deepEqual(progress.visited, ["home", "mail"]);
  assert.deepEqual(progress.secrets, ["clover"]);
  assert.ok(progress.visitorName.length > 0 && progress.visitorName.length <= 24);
  assert.equal(progress.petCount, 0);
  assert.equal(progress.pondCount, 3);
  assert.equal(progress.appearance.hat, DEFAULT_APPEARANCE.hat);
  assert.equal(progress.appearance.hair, validHair);
  assert.equal(progress.appearance.skin, DEFAULT_APPEARANCE.skin);
  assert.equal(progress.appearance.outfit, validOutfit);
  assert.equal(getVisitorName(), progress.visitorName);

  hydrateProgress({ visitorName: "   " });
  assert.equal(getVisitorName(), "bạn");
});

test("profile: sanitizeAppearance and escapeHtml neutralize bad inputs", () => {
  assert.deepEqual(sanitizeAppearance(null), DEFAULT_APPEARANCE);
  assert.equal(
    escapeHtml(`<img src="x" onerror='alert(1)'> &`),
    "&lt;img src=&quot;x&quot; onerror=&#39;alert(1)&#39;&gt; &amp;"
  );
});

test("cache: clearLocalGameCache removes game keys while preserving unrelated keys", () => {
  globalThis.window.localStorage = makeMemoryStorage({
    nam_garden_v2_state: "{}",
    nam_bar_secrets_v1: '["a"]',
    minh_farm_v1_1_state: "old",
    nam_custom_temp: "1",
    unrelated_site_pref: "keep"
  });
  globalThis.window.sessionStorage = makeMemoryStorage({
    nam_arcade_scores_v1: "{}",
    other_session_key: "stay"
  });

  const res = clearLocalGameCache();
  assert.equal(res.total, 5);
  assert.equal(globalThis.window.localStorage.getItem("nam_garden_v2_state"), null);
  assert.equal(globalThis.window.localStorage.getItem("nam_bar_secrets_v1"), null);
  assert.equal(globalThis.window.localStorage.getItem("minh_farm_v1_1_state"), null);
  assert.equal(globalThis.window.localStorage.getItem("nam_custom_temp"), null);
  assert.equal(globalThis.window.localStorage.getItem("unrelated_site_pref"), "keep");
  assert.equal(globalThis.window.sessionStorage.getItem("nam_arcade_scores_v1"), null);
  assert.equal(globalThis.window.sessionStorage.getItem("other_session_key"), "stay");
});

test("content: real contacts, quest clues, and bar secret menu invariants hold", () => {
  assert.match(CONTACT.instagram, /instagram\.com\/nvon\.5/i);
  assert.equal(CONTACT.email, "dotranphuongnam@gmail.com");
  assert.equal("tiktok" in CONTACT, false);

  for (const id of QUEST_ORDER) {
    assert.ok(D[id], `missing D.${id}`);
    assert.equal(typeof QUEST_CLUES[id], "string");
    assert.ok(QUEST_CLUES[id].length > 10);
  }
  assert.equal(SECRETS.length, 3);

  const secretSlots = BAR_DRINKS.filter((d) => d.secretSlot);
  assert.equal(secretSlots.length, 1);
  assert.equal(BAR_DRINKS.length, 6);

  const moodKeys = new Set(BAR_MOODS.map((m) => m[3]));
  assert.equal(moodKeys.size, 4);
  for (const key of moodKeys) {
    assert.equal(typeof BAR_MOOD_TWISTS[key], "string");
    const matching = BAR_SECRET_DRINKS.filter((d) => d.mood === key);
    assert.ok(matching.length >= 2, `mood ${key} should have at least 2 secret drinks`);
  }

  const secretIds = new Set();
  for (const drink of BAR_SECRET_DRINKS) {
    assert.ok(drink.id && !secretIds.has(drink.id), `duplicate secret drink id ${drink.id}`);
    secretIds.add(drink.id);
    assert.ok(drink.topping && drink.toppingName && drink.craft);
    assert.ok(drink.recipe && drink.story && drink.note);
    assert.ok(Array.isArray(drink.answers) && drink.answers.length >= 2);
  }
});

test("chess: opening legal moves, apply, AI reply, and undo round-trip", () => {
  let state = createChessState();
  const whiteMoves = getAllLegalMoves(state, "w");
  assert.equal(whiteMoves.length, 20);

  state = applyChessMove(state, whiteMoves[0]);
  assert.equal(state.turn, "b");
  const namMove = pickNamChessMove(state);
  assert.ok(namMove);
  state = applyChessMove(state, namMove);
  assert.equal(state.turn, "w");
  assert.equal(state.moveCount, 2);

  state = undoChessMove(state);
  assert.equal(state.turn, "w");
  assert.equal(state.moveCount, 0);
});

test("caro: 5-in-a-row win detection, AI move, and undo", () => {
  let state = createCaroState();
  for (let i = 0; i < 4; i++) {
    state = applyCaroMove(state, 5, 2 + i); // X
    state = applyCaroMove(state, 0, i);     // O
  }
  state = applyCaroMove(state, 5, 6);       // X makes 5
  assert.equal(state.winner, "X");
  assert.equal(state.winLine.length, 5);

  let fresh = createCaroState();
  fresh = applyCaroMove(fresh, 5, 5);
  const ai = pickNamCaroMove(fresh);
  assert.ok(ai && fresh.board[ai.r][ai.c] === null);
  fresh = applyCaroMove(fresh, ai.r, ai.c);
  fresh = undoCaroMove(fresh);
  assert.equal(fresh.turn, "X");
  assert.equal(fresh.board[5][5], null);
});

test("tetris: hard drop locks piece and full-stack hard drop triggers over", () => {
  const state = createTetrisState();
  startTetrisGame(state);
  rotateTetris(state);
  moveTetris(state, -1, 0);
  const firstDrop = hardDropTetris(state);
  assert.equal(firstDrop.locked, true);
  assert.equal(firstDrop.over, false);
  assert.ok(state.score > 0);

  // Fill center columns at top (leaving col 0 empty so lines don't clear) to block next spawn
  for (let r = 0; r < 6; r++) {
    for (let c = 1; c < 10; c++) state.board[r][c] = "T";
  }
  const overDrop = hardDropTetris(state);
  assert.equal(overDrop.over, true);
  assert.equal(state.status, "over");
});

test("whack-mole: hitting active mole scores, missing increments misses, timer ends round", () => {
  const state = createMoleState();
  startMoleRound(state);
  const upIdx = state.holes.findIndex((h) => h.state === "up");
  assert.ok(upIdx >= 0);
  state.holes[upIdx].kind = "normal";

  const hit = whackMoleHole(state, upIdx);
  assert.equal(hit.result, "hit");
  assert.equal(state.score, 10);
  assert.equal(state.hits, 1);

  const emptyIdx = state.holes.findIndex((h) => h.state === "empty");
  const miss = whackMoleHole(state, emptyIdx);
  assert.equal(miss.result, "miss");
  assert.equal(state.misses, 1);

  const end = stepMole(state, MOLE_ROUND_SEC + 1);
  assert.equal(end.finished, true);
  assert.equal(state.status, "over");
});

test("hooks: emit reaches listeners, unsubscribe works, throwing listener is isolated, recent log capped", async () => {
  globalThis.CustomEvent ??= class { constructor(t, o) { this.type = t; this.detail = o?.detail; } };
  window.dispatchEvent ??= () => true;
  const { onGardenEvent, emitGardenEvent, getRecentGardenEvents } = await import("../src/core/hooks.js");
  const seen = [];
  onGardenEvent("t:bad", () => { throw new Error("boom"); });
  const off = onGardenEvent("t:ok", (p) => seen.push(p.n));
  assert.doesNotThrow(() => emitGardenEvent("t:bad", {}));
  emitGardenEvent("t:ok", { n: 1 });
  off();
  emitGardenEvent("t:ok", { n: 2 });
  assert.deepEqual(seen, [1]);
  for (let i = 0; i < 40; i++) emitGardenEvent("t:flood", { i });
  assert.ok(getRecentGardenEvents().length <= 24);
});

test("christmas: hats contract, default appearance validity and playlist bar lengths", async () => {
  const content = await import("../src/data/content.js");
  assert.ok(content.APPEARANCE_OPTIONS.hats.includes("santa"));
  assert.ok(content.APPEARANCE_OPTIONS.hats.includes("reindeer"));
  const a = content.DEFAULT_APPEARANCE;
  assert.ok(content.APPEARANCE_OPTIONS.hats.includes(a.hat));
  assert.ok(content.APPEARANCE_OPTIONS.outfits.some((o) => o.id === a.outfit));
  assert.deepEqual(content.SECRETS.map((s) => s.id), ["clover", "star", "key"]);
  assert.ok(content.christmasPlaylist.length >= 2);
  for (const song of content.christmasPlaylist) {
    const need = song.beats * song.ticks;
    for (const bar of song.bars) {
      let t = 0;
      for (let i = 1; i < bar.length; i += 2) t += bar[i + 1];
      assert.equal(t, need, `${song.title} bar length`);
    }
  }
});

test("pond: no walker (follower or wanderer cat) can enter the pond", async () => {
  const fakeCtx = new Proxy(function () {}, { get: () => fakeCtx, apply: () => fakeCtx, set: () => true });
  const fakeEl = new Proxy({}, {
    get: (_, k) => (k === "getContext" ? () => fakeCtx : k === "style" || k === "classList" || k === "dataset" ? fakeEl : () => fakeEl),
    set: () => true
  });
  globalThis.document ??= { getElementById: () => fakeEl, querySelector: () => fakeEl, querySelectorAll: () => [], createElement: () => fakeEl, addEventListener: () => {}, fonts: null, hidden: false };
  const { stepWalker, isBlocked } = await import("../src/game/collision.js");
  const { pondDistance, POND } = await import("../src/data/world.js");
  const { pets } = await import("../src/game/entities.js");

  // Follower aimed straight across the pond: from south shore to the north shore, both directions.
  for (const [sx, sy, tx, ty] of [[432, 330, 432, 170], [432, 170, 432, 330], [340, 248, 520, 248], [520, 250, 340, 246]]) {
    const cat = { x: sx, y: sy };
    for (let i = 0; i < 4000; i++) {
      const dx = tx - cat.x, dy = ty - cat.y, d = Math.hypot(dx, dy);
      if (d < 4) break;
      stepWalker(cat, (dx / d) * 66 / 60, (dy / d) * 66 / 60);
      assert.ok(pondDistance(cat.x, cat.y) >= 5, `cat entered pond at ${cat.x.toFixed(1)},${cat.y.toFixed(1)}`);
    }
    assert.ok(Math.hypot(tx - cat.x, ty - cat.y) < 8, `follower should get around the pond (${sx},${sy}) -> (${tx},${ty}), ended ${cat.x.toFixed(1)},${cat.y.toFixed(1)}`);
  }
  // All cat spawn points and wander waypoints are walkable.
  for (const p of pets) {
    assert.ok(!isBlocked(p.x, p.y), `${p.id} spawn blocked`);
    for (const [wx, wy] of p.waypoints) assert.ok(!isBlocked(wx, wy), `${p.id} waypoint ${wx},${wy} blocked`);
  }
  assert.ok(POND.rx > 0);
});
