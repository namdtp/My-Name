// Chiếc hộp đồ cũ, Cuộn phim, Căn phòng suy nghĩ. Chạy: node --test tests/memories.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";

const fakeCtx = new Proxy(function () {}, { get: () => fakeCtx, apply: () => fakeCtx, set: () => true });
const fakeEl = new Proxy({}, {
  get: (_, k) => (k === "getContext" ? () => fakeCtx : k === "style" || k === "classList" || k === "dataset" ? fakeEl : () => fakeEl),
  set: () => true
});
globalThis.window ??= globalThis;
globalThis.window.matchMedia ??= () => ({ matches: false });
globalThis.window.addEventListener ??= () => {};
globalThis.window.dispatchEvent ??= () => true;
globalThis.document = { documentElement: { dataset: {} }, getElementById: () => fakeEl, querySelector: () => fakeEl, querySelectorAll: () => [], createElement: () => fakeEl, addEventListener: () => {}, fonts: null, hidden: false };
globalThis.location ??= { search: "" };

// Cố định việc kích hoạt chiếc hộp (cho cá ăn), vì bài này không cho cá ăn: không có hẹn giờ nào chạy nền.
Math.random = () => 0.5;
const { emitGardenEvent } = await import("../src/core/hooks.js");
const { getJourney, pickMoments, keepPrivate } = await import("../src/core/journey.js");
const content = await import("../src/data/content.js");
const world = await import("../src/data/world.js");
const { isBlocked } = await import("../src/game/collision.js");
const { setCurrentScene } = await import("../src/game/scene-state.js");
const { nightJazz } = await import("../src/data/night-jazz.js");

test("journey records only what happened, once each, with the best result", () => {
  assert.deepEqual(getJourney().moments, []);
  emitGardenEvent("garden:pet-cat", { catId: "muc", catName: "Mực" });
  emitGardenEvent("garden:pet-cat", { catId: "sua", catName: "Sữa" });
  emitGardenEvent("garden:pet-cat", { catId: "muc", catName: "Mực" });
  emitGardenEvent("garden:boardgame-finish", { game: "chess", outcome: "win" });
  emitGardenEvent("garden:boardgame-finish", { game: "caro", outcome: "lose" });
  const { moments, cats } = getJourney();
  assert.deepEqual(moments.map((m) => m.id), ["pet", "boardgame"]);
  assert.deepEqual(cats, ["muc", "sua"]);
  assert.deepEqual(moments[0].names, ["Mực", "Sữa"]);
  assert.equal(moments[1].outcome, "win");
});

test("private notes never show up among the moments", () => {
  keepPrivate("wish", "điều ước kín");
  keepPrivate("tarot", "The Fool");
  emitGardenEvent("garden:night-thoughts", { count: 4 });
  emitGardenEvent("garden:night-thoughts", { count: 1 });
  emitGardenEvent("garden:tarot-draw");
  emitGardenEvent("garden:bar-served", { drinkId: "x", drinkName: "Trà", mood: "buồn" });
  const { moments, private: notes } = getJourney();
  assert.equal(moments.find((m) => m.id === "thoughts").count, 4);
  assert.equal(notes.wish, "điều ước kín");
  assert.doesNotMatch(JSON.stringify(moments), /điều ước kín|The Fool|buồn/);
});

test("film keeps at most six moments, in the order they happened, and can describe each", () => {
  const ids = Object.keys(content.FAREWELL_COPY.moments);
  const sample = { name: "A", names: ["B"], outcome: "win", game: "chess", score: 3, count: 2, night: true };
  const all = ids.map((id) => ({ ...sample, id }));
  const picked = pickMoments(all);
  assert.equal(picked.length, 6);
  assert.deepEqual(picked, all.filter((m) => picked.includes(m)));
  assert.ok(picked.some((m) => m.id === "kiss") && !picked.some((m) => m.id === "corners"));
  for (const m of all) {
    const [icon, line] = content.FAREWELL_COPY.moments[m.id](m);
    assert.ok(icon && line && !/undefined/.test(line), m.id);
  }
});

test("the film knows which corner and which treasures, and has a scene for each", async () => {
  const { drawFilmScene } = await import("../src/render/farewell.js");
  emitGardenEvent("garden:corner-visit", { id: "shop", visitedCount: 1 });
  emitGardenEvent("garden:corner-visit", { id: "mail", visitedCount: 2 });
  emitGardenEvent("garden:secret-collect", { secretId: "star", secretsCount: 1 });
  emitGardenEvent("garden:secret-collect", { secretId: "key", secretsCount: 2 });
  const { moments } = getJourney(), of = (id) => moments.find((m) => m.id === id);
  assert.deepEqual([of("corners").corner, of("corners").count], ["mail", 2]);
  assert.deepEqual(of("secret").items, ["star", "key"]);
  const g = document.createElement("canvas").getContext("2d");
  for (const corner of content.QUEST_ORDER) drawFilmScene(g, { id: "corners", corner }, {}, [], 1);
  for (const { id } of content.SECRETS) drawFilmScene(g, { id: "secret", items: [id] }, {}, [], 1);
  for (const id of Object.keys(content.FAREWELL_COPY.moments)) if (id !== "snowman") drawFilmScene(g, { id, type: 0, night: true }, {}, ["sua"], 1);
});

// Đi bằng lưới 4 px từ chỗ khách đứng, để chắc chắn tới được mọi chỗ mới.
function reach(startX, startY) {
  const seen = new Set([`${startX},${startY}`]), queue = [[startX, startY]];
  while (queue.length) {
    const [x, y] = queue.pop();
    for (const [dx, dy] of [[4, 0], [-4, 0], [0, 4], [0, -4]]) {
      const key = `${x + dx},${y + dy}`;
      if (seen.has(key) || isBlocked(x + dx, y + dy)) continue;
      seen.add(key);
      queue.push([x + dx, y + dy]);
    }
  }
  return [...seen].map((k) => k.split(",").map(Number));
}
const near = (cells, x, y, r) => cells.some(([cx, cy]) => Math.hypot(cx - x, cy - y) <= r);

test("every box spot, the gate and the desk can be reached and stay clear of other targets", () => {
  setCurrentScene("outdoor_farm");
  let cells = reach(300, 192);
  for (const s of world.OLD_BOX_SPOTS.outdoor_farm) {
    assert.ok(!isBlocked(s.x, s.y) && near(cells, s.x, s.y, 6), s.id);
    for (const o of content.SECRETS) assert.ok(Math.hypot(o.x - s.x, o.y - s.y) > 36, `${s.id} covers ${o.id}`);
    for (const b of world.BUILDINGS) assert.ok(Math.hypot(b.doorX - s.x, b.doorY - s.y) > 40, `${s.id} covers ${b.id}`);
  }
  assert.ok(near(cells, world.GATE.doorX, world.GATE.doorY, 6));
  setCurrentScene("room_home");
  cells = reach(244, 192);
  for (const s of world.OLD_BOX_SPOTS.room_home) assert.ok(!isBlocked(s.x, s.y) && near(cells, s.x, s.y, 6), s.id);
  assert.ok(near(cells, world.ROOM_ACTORS.desk.standX, world.ROOM_ACTORS.desk.standY, 6));
  setCurrentScene("outdoor_farm");
  for (const spots of Object.values(world.OLD_BOX_SPOTS)) for (const s of spots) assert.ok(content.OLD_BOX_COPY.places[s.id], s.id);
});

test("every keepsake and thought has a real story behind it", () => {
  for (const item of content.OLD_BOX_ITEMS) assert.ok(item.memory.trim(), item.id);
  for (const item of content.NIGHT_THOUGHTS) {
    assert.ok(content.THOUGHT_GROUPS[item.group], item.group);
    assert.ok(item.text.trim(), item.group);
  }
  assert.deepEqual([...new Set(content.NIGHT_THOUGHTS.map((t) => t.group))].sort(), Object.keys(content.THOUGHT_GROUPS).sort());
});

test("every bar of the night jazz has twelve ticks", () => {
  nightJazz.bars.forEach(([, ...m], i) => assert.equal(m.reduce((sum, v, j) => sum + (j % 2 ? v : 0), 0), 12, `bar ${i + 1}`));
});
