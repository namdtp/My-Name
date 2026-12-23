// Phòng lục giác: khoảng cách, vùng bấm A, lối đi, va chạm. Chạy: node --test tests/room.test.mjs
// Bài này tự chạy lại chính nó cho mùa còn lại, vì mùa được chọn một lần khi nạp module.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const season = process.env.ROOM_SEASON || "winter";
const fakeCtx = new Proxy(function () {}, { get: () => fakeCtx, apply: () => fakeCtx, set: () => true });
const fakeEl = new Proxy({}, { get: (_, k) => (k === "getContext" ? () => fakeCtx : k === "style" || k === "classList" || k === "dataset" ? fakeEl : () => fakeEl), set: () => true });
globalThis.window = globalThis;
globalThis.matchMedia = () => ({ matches: false });
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => true;
globalThis.location = { search: "" };
globalThis.document = { documentElement: { dataset: { season } }, getElementById: () => fakeEl, querySelector: () => fakeEl, querySelectorAll: () => [], createElement: () => fakeEl, addEventListener: () => {}, fonts: null, hidden: false };

const { ROOM_LAYOUT, ROOM_DECOR, ROOM_SOLIDS, ROOM_ACTORS, ROOM_TOYS, ROOM_HEX, OLD_BOX_SPOTS, propColumn, roomBackY } = await import("../src/data/world.js");
const { WINTER } = await import("../src/data/season.js");
const { isBlocked, insideRoom, slideInRoom, findNearestInteractive, roomPropAt } = await import("../src/game/collision.js");
const { buildRoomWaypoints, isSegmentClear } = await import("../src/game/navigation.js");
const { NAM_HOST_SPOTS } = await import("../src/game/update.js");
const { setCurrentScene } = await import("../src/game/scene-state.js");
const { player, namNpc } = await import("../src/game/entities.js");
setCurrentScene("room_home");

const kinds = Object.keys(ROOM_LAYOUT);
const { enter } = ROOM_ACTORS;
const key = (x, y) => y * 320 + x;
const free = new Map();
for (let y = 0; y < 320; y++) for (let x = 0; x < 320; x++) if (!isBlocked(x, y)) free.set(key(x, y), Infinity);
const sides = [[1, 0], [-1, 0], [0, 1], [0, -1]];

// Khoảng trống quanh mỗi điểm đứng (theo ô vuông), rồi lối rộng nhất từ cửa tới điểm đó.
function clearance() {
  let edge = [...free.keys()].filter((k) => [-321, -320, -319, -1, 1, 319, 320, 321].some((d) => !free.has(k + d)));
  edge.forEach((k) => free.set(k, 1));
  for (let ring = 2; edge.length; ring++) {
    const next = [];
    for (const k of edge) for (const d of [-321, -320, -319, -1, 1, 319, 320, 321]) if (free.get(k + d) === Infinity) { free.set(k + d, ring); next.push(k + d); }
    edge = next;
  }
}
clearance();
function widest() {
  const best = new Map([[key(enter.x, enter.y), free.get(key(enter.x, enter.y))]]);
  for (let level = Math.max(...free.values()); level > 0; level--) {
    const queue = [...best].filter(([, w]) => w >= level).map(([k]) => k);
    if (free.get(key(enter.x, enter.y)) < level) continue;
    while (queue.length) {
      const k = queue.pop();
      for (const [dx, dy] of sides) {
        const n = k + dx + dy * 320;
        if (free.get(n) >= level && !best.has(n)) { best.set(n, level); queue.push(n); }
      }
    }
  }
  return best;
}

test(`season flag (${season})`, () => assert.equal(WINTER, season === "winter"));

test("the room is roomy: floor share, spacing, no dead corner", () => {
  let floor = 0;
  for (let y = 0; y < 320; y++) for (let x = 0; x < 320; x++) if (insideRoom(x, y)) floor++;
  assert.ok(free.size / floor >= 0.66, `share ${(free.size / floor).toFixed(3)}`);
  assert.equal(widest().size, free.size, "every free point can be reached");
  for (const a of kinds) for (const b of kinds) {
    if (a >= b) continue;
    const [p, q] = [ROOM_LAYOUT[a].pt, ROOM_LAYOUT[b].pt];
    assert.ok(Math.hypot(p[0] - q[0], p[1] - q[1]) >= 50, `${a}-${b} ${Math.hypot(p[0] - q[0], p[1] - q[1]).toFixed(0)}`);
  }
});

test("pictures of the props never overlap", () => {
  const boxes = Object.entries({ ...ROOM_LAYOUT, ...ROOM_DECOR });
  for (const [a, p] of boxes) for (const [b, q] of boxes) {
    if (a >= b || [a, b].join() === "chair,desk") continue; // ghế kê sát bàn
    for (let x = 0; x < 320; x++) {
      const s = propColumn(p, x), t = propColumn(q, x);
      assert.ok(!s || !t || Math.min(s[1], t[1]) <= Math.max(s[0], t[0]), `${a}-${b} at ${x}`);
    }
  }
});

test("button A: every prop owns enough floor, and a wide aisle leads to it", () => {
  namNpc.x = namNpc.y = -500;
  const best = widest(), area = {}, lane = {};
  for (const [k, w] of best) {
    player.x = k % 320; player.y = Math.floor(k / 320);
    const kind = findNearestInteractive()?.kind;
    if (!kind) continue;
    area[kind] = (area[kind] || 0) + 1;
    lane[kind] = Math.max(lane[kind] || 0, w * 2 + 10); // cộng bề ngang thân nhân vật
  }
  if (process.env.ROOM_REPORT) console.log(season, (free.size / 1).toFixed(0), area, lane);
  for (const kind of kinds) {
    assert.ok(area[kind] >= (kind === "exit" ? 700 : 1000), `${kind} area ${area[kind]}`);
    assert.ok(lane[kind] >= 36, `${kind} lane ${lane[kind]}`);
  }
});

test("standing in front of a prop selects exactly that prop", () => {
  for (const kind of kinds) {
    const { standX, standY } = ROOM_ACTORS[kind];
    assert.ok(!isBlocked(standX, standY), `${kind} stand is free`);
    Object.assign(player, { x: standX, y: standY });
    assert.equal(findNearestInteractive()?.kind, kind);
  }
  assert.ok(ROOM_SOLIDS.length >= 10 && !isBlocked(enter.x, enter.y));
});

test("tapping the middle of a prop picks it, and small props still get a 40-unit target", () => {
  for (const kind of kinds) {
    const p = ROOM_LAYOUT[kind], middle = Math.floor(p.side ? (p.x0 + p.x1) / 2 : (p.box[0] + p.box[2]) / 2);
    const [top, bottom] = propColumn(p, middle), y = Math.floor((top + bottom) / 2);
    assert.equal(roomPropAt(middle, y), kind);
    const run = (dx, dy) => { let n = 0; while (n < 60 && roomPropAt(middle + dx * (n + 1), y + dy * (n + 1)) === kind) n++; return n; };
    const wide = run(1, 0) + run(-1, 0) + 1, tall = run(0, 1) + run(0, -1) + 1;
    assert.ok(wide >= 40 && tall >= 40, `${kind} ${wide}x${tall}`);
  }
});

test("little toys answer a tap, and button A only offers them where no older prop is in reach", () => {
  for (const [kind, { box: [l, t, r, b], pt, stand: [x, y] }] of Object.entries(ROOM_TOYS)) {
    assert.equal(roomPropAt((l + r) / 2, (t + b) / 2), kind);
    assert.ok(!isBlocked(x, y), `${kind} stand is free`);
    Object.assign(player, { x, y });
    Object.assign(namNpc, { x: x + 40, y });
    if (pt) assert.equal(findNearestInteractive()?.kind, kind);
    else assert.notEqual(findNearestInteractive()?.kind, kind, `${kind} is tap only`);
    Object.assign(namNpc, { x, y });
    if (pt) assert.equal(findNearestInteractive()?.kind, "nam", "Nam wins when closer");
  }
  namNpc.x = namNpc.y = -500;
});

test("walking paths never cross furniture", () => {
  const stops = [enter, ...kinds.map((k) => ({ x: ROOM_ACTORS[k].standX, y: ROOM_ACTORS[k].standY })), ...Object.values(ROOM_TOYS).map(({ stand: [x, y] }) => ({ x, y })), ...NAM_HOST_SPOTS, ...OLD_BOX_SPOTS.room_home];
  for (const a of stops) for (const b of stops) {
    assert.ok(!isBlocked(a.x, a.y), `${a.x},${a.y}`);
    let at = a;
    for (const p of buildRoomWaypoints(a.x, a.y, b.x, b.y)) {
      assert.ok(isSegmentClear(at.x, at.y, p.x, p.y, 60), `${a.x},${a.y} > ${b.x},${b.y} at ${p.x},${p.y}`);
      at = p;
    }
    assert.deepEqual([at.x, at.y], [b.x, b.y]);
  }
});

test("pushing into a slanted wall slides along it in all eight directions", () => {
  const step = 112 / 60;
  let checked = 0;
  for (let y = ROOM_HEX.top + 8; y < ROOM_HEX.bottom - 8; y += 3) for (const side of [-1, 1]) {
    let x = 160;
    while (insideRoom(x + side, y)) x += side;
    if (isBlocked(x, y)) continue;
    for (const [dx, dy] of [[side, 0], [side, -1], [side, 1]]) {
      const len = Math.hypot(dx, dy), sx = dx / len * step, sy = dy / len * step;
      // Đẩy thẳng góc vào tường, hoặc sát góc nhọn và đồ vật thì được phép dừng.
      const into = Math.abs(sx * 96 * side + sy * 74 * (y > ROOM_HEX.mid ? 1 : -1)) / (step * Math.hypot(96, 74));
      if (into > 0.97 || Math.abs(y - ROOM_HEX.mid) < 8) continue;
      if (!isBlocked(x + sx, y) || (sy && !isBlocked(x, y + sy))) continue;
      const to = slideInRoom(x, y, sx, sy);
      const nearProp = ROOM_SOLIDS.some((o) => x + 9 > o.x0 && x - 9 < o.x1 && y + 7 > o.y0 && y - 7 < o.y1);
      if (nearProp || y < ROOM_HEX.top + 10 || y > ROOM_HEX.bottom - 10) continue;
      assert.ok(to && Math.hypot(to.x - x, to.y - y) > 0.2, `${x},${y} ${dx},${dy}`);
      checked++;
    }
  }
  assert.ok(checked > 20, `checked ${checked}`);
});

test("clipping a corner of the furniture steps around it instead of stopping", () => {
  const [l, , r, b] = ROOM_LAYOUT.sofa.solid;
  for (const x of [l - 1, r + 1]) {
    const to = slideInRoom(x, b + 4, 0, -1.9);
    assert.ok(to && (x < 160 ? to.x < x : to.x > x));
  }
  assert.equal(slideInRoom(160, b + 4, 0, -1.9), null, "the middle of the sofa still stops you");
});

test("big furniture stands with its back against a wall", () => {
  for (const kind of ["tv", "arcade", "desk", "bookshelf", "aquarium"]) {
    const p = ROOM_LAYOUT[kind];
    const [l, r] = p.side ? [p.x0, p.x1 - 1] : [p.box[0], p.box[2] - 1];
    for (let x = l; x <= r; x++) {
      const back = p.side ? x + (p.side === "left" ? -1 : 1) * p.depth[0] : x;
      const gap = propColumn(p, x)[1] - roomBackY(back) - (p.side ? p.depth[1] : 0);
      assert.ok(gap <= (p.side ? 1 : 18), `${kind} at ${x}: ${gap}`);
      assert.ok(isBlocked(Math.min(300, Math.max(20, back)), roomBackY(back) + 7), `${kind}: nobody fits behind`);
    }
  }
});

if (!process.env.ROOM_SEASON) {
  test("same checks in the green season", () => {
    const env = { ...process.env, ROOM_SEASON: "green" };
    delete env.NODE_TEST_CONTEXT;
    const run = spawnSync(process.execPath, ["--test", fileURLToPath(import.meta.url)], { env, encoding: "utf8" });
    assert.equal(run.status, 0, run.stdout);
  });
}

test("every shelf quote names its book and author, and the whole shelf passes before one repeats", async () => {
  const { BOOK_QUOTES } = await import("../src/data/content.js"), { nextBookQuote } = await import("../src/ui/dialogs.js");
  for (const q of BOOK_QUOTES) assert.ok(q.text && q.book && q.author, JSON.stringify(q));
  assert.equal(new Set(BOOK_QUOTES.map((q) => q.text)).size, BOOK_QUOTES.length);
  let last = null;
  for (let round = 0; round < 5; round++) {
    const seen = new Set();
    for (let i = 0; i < BOOK_QUOTES.length; i++) { const q = nextBookQuote(); assert.notEqual(q, last); seen.add(last = q); }
    assert.equal(seen.size, BOOK_QUOTES.length);
  }
});
