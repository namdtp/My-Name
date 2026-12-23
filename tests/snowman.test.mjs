// Một người bạn mùa đông: luật lăn, dựng, chốt, trò chuyện. Chạy: node --test tests/snowman.test.mjs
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
globalThis.location = { search: "?season=winter" };

const rules = await import("../src/game/snowman.js");
const { SNOWMAN_COPY: COPY, FAREWELL_COPY } = await import("../src/data/content.js");
const { SNOW_YARD, SNOW_SPOT } = await import("../src/data/world.js");
const { onGardenEvent } = await import("../src/core/hooks.js");
const { getJourney, pickMoments } = await import("../src/core/journey.js");
const { isBlocked, findNearestInteractive } = await import("../src/game/collision.js");
const { player, pets } = await import("../src/game/entities.js");
const { SNOW_TUNE, snowman, startDraft, rollBall, finishBall, ballRatio, ballRadius, pushSpeed, judgeDrop, placeBall, letters, clipName, cleanName, completeSnowman, linesFor, nextLine } = rules;

function fullDraft(look = {}) {
  snowman.draft = snowman.done = null;
  const draft = startDraft();
  Object.assign(draft, { step: "heart", part: 2, name: "Bông" });
  Object.assign(draft.look, look);
  return draft;
}

test("snow yard follows the garden's local dawn and dusk", async () => {
  const { nightFactorAt } = await import("../src/render/sky.js");
  const night = (h, m = 0) => nightFactorAt(new Date(2026, 11, 20, h, m));
  assert.deepEqual(
    [night(5, 30), night(6, 15), night(7), night(13), night(17, 30), night(18, 30), night(19, 30), night(23)],
    [1, 0.5, 0, 0, 0, 0.5, 1, 1]
  );
});

test("the yard turns pink when the garden's own sky does", async () => {
  const { duskAt } = await import("../src/render/snow-sky.js"), { timeStateAt } = await import("../src/render/sky.js");
  const at = (h, m = 0) => timeStateAt(new Date(2026, 11, 20, h, m));
  assert.deepEqual([12, 14].map((h) => duskAt(at(h).h)), [0, 0]);
  assert.deepEqual([duskAt(at(16, 36).h), duskAt(at(17, 30).h), duskAt(at(6).h)], [1, 1, 1]);
  // Chân trời ngoài vườn ấm lên (đỏ hơn xanh) thì sân cũng phải ngả hồng, và ngược lại.
  for (let h = 7.5; h <= 17.5; h += 0.25) {
    const ts = at(Math.floor(h), (h % 1) * 60), warm = ts.bot[0] - ts.bot[2];
    if (warm > 60) assert.ok(duskAt(ts.h) > 0.5, `${h} giờ: vườn hồng mà sân còn xanh`);
    if (warm < 0) assert.ok(duskAt(ts.h) < 0.5, `${h} giờ: vườn xanh mà sân đã hồng`);
  }
});

test("rolling grows the ball only by distance really travelled", () => {
  snowman.draft = null;
  const draft = startDraft(), { field } = SNOW_YARD;
  draft.ball = { x: field.x1 - 10, y: 200 };
  assert.equal(finishBall(draft), false);
  assert.equal(rollBall(draft, 30, 0, field), 10);
  assert.equal(draft.rolled[0], 10);
  for (let i = 0; i < 50; i++) rollBall(draft, 30, 0, field); // đẩy mãi vào mép sân
  assert.equal(draft.rolled[0], 10);
  const small = ballRadius(draft), quick = pushSpeed(draft);
  for (let i = 0; i < 40; i++) rollBall(draft, i % 2 ? 20 : -20, 0, field);
  assert.equal(ballRatio(draft), 1);
  assert.ok(ballRadius(draft) > small && pushSpeed(draft) < quick);
  assert.equal(finishBall(draft), true);
  assert.equal(draft.part, 1);
});

test("the guest can always stand behind the ball, wherever it stops", () => {
  const { field, walk } = SNOW_YARD, room = Math.max(...SNOW_TUNE.balls.map((b) => b.r1)) * 0.8 + 9;
  assert.ok(field.x0 - walk.x0 >= room && walk.x1 - field.x1 >= room);
  assert.ok(field.y0 - walk.y0 >= room && walk.y1 - field.y1 >= room);
});

test("three balls lead to stacking, then to decorating", () => {
  snowman.draft = null;
  const draft = startDraft();
  for (let i = 0; i < 3; i++) { assert.equal(draft.step, "roll"); draft.rolled[i] = SNOW_TUNE.balls[i].roll; finishBall(draft); }
  assert.deepEqual([draft.step, draft.part], ["stack", 1]);
  placeBall(draft, 0.3);
  assert.deepEqual([draft.step, draft.part], ["stack", 2]);
  assert.equal(startDraft(), draft); // rời sân rồi quay lại vẫn là bản nháp cũ
  placeBall(draft, -0.1);
  assert.equal(draft.step, "decorate");
  assert.deepEqual(draft.lean, [0.3, -0.1]);
});

test("drops are balanced, tilted or slipped by the ball underneath", () => {
  for (const part of [1, 2]) {
    const r = SNOW_TUNE.big[part - 1];
    for (const side of [1, -1]) {
      assert.equal(judgeDrop(side * r * 0.14, part).result, "balanced");
      assert.equal(judgeDrop(side * r * 0.3, part).result, "tilted");
      assert.equal(judgeDrop(side * r * 0.5, part).result, "slipped");
    }
  }
});

test("names keep Vietnamese marks and emoji whole, up to 24 characters", () => {
  const family = "👨‍👩‍👧", flag = "🇻🇳";
  for (const useSegmenter of [undefined, null]) {
    assert.equal(letters("Bé Bự".normalize("NFD"), useSegmenter).length, 5);
    assert.deepEqual(letters(`a${family}${flag}👍🏽`, useSegmenter), ["a", family, flag, "👍🏽"]);
  }
  assert.equal(letters(clipName(family.repeat(40))).length, 24);
  assert.equal(cleanName("  Cục \n  Lạnh "), "Cục Lạnh");
  for (const empty of ["", "   ", null, undefined]) assert.equal(cleanName(empty), COPY.nameDefault);
});

test("a full heart finishes once, and the event never carries the name", () => {
  const seen = [];
  onGardenEvent("garden:snowman-complete", (d) => seen.push(d));
  fullDraft({ hat: "crown" }).name = "Tên Kín";
  const done = completeSnowman({ hair: "x" });
  assert.equal(completeSnowman({ hair: "y" }), done);
  assert.equal(seen.length, 1);
  assert.equal(snowman.draft, null);
  assert.equal(done.name, "Tên Kín");
  assert.doesNotMatch(JSON.stringify([seen, getJourney()]), /Tên Kín/);
  const moment = getJourney().moments.find((m) => m.id === "snowman");
  assert.equal(moment.look.hat, "crown");
  assert.ok(Math.abs(moment.at - done.at) < 1000, "phim và ảnh cùng một bầu trời");
  assert.deepEqual(FAREWELL_COPY.moments.snowman(moment), ["⛄", "Nặn người tuyết cùng Nam."]);
  assert.ok(pickMoments(Object.keys(FAREWELL_COPY.moments).map((id) => ({ id }))).some((m) => m.id === "snowman"));
});

test("every outfit has at least nine lines and never repeats one back to back", () => {
  const items = (id) => COPY.groups.find((g) => g.id === id).items.map(([code]) => code);
  let outfits = 0;
  for (const eyes of items("eyes")) for (const arms of items("arms")) for (const held of items("held")) {
    outfits += 1;
    const look = { eyes, arms, held }, { own, shared } = linesFor(look), total = own.length + shared.length;
    assert.ok(own.length >= 1 && total >= 9);
    const friend = { look, queue: [], last: null }, said = [];
    for (let i = 0; i < total * 3; i++) said.push(nextLine(friend));
    assert.equal(said[0], COPY.own.held[held]);
    assert.equal(new Set(said.slice(0, total)).size, total);
    assert.ok(said.every((line, i) => line && line !== said[i - 1]));
  }
  assert.equal(outfits, 60);
});

test("in the garden the snowman stands before cats, blocks only its base, and leaves room around", () => {
  const { tree, friend, back, namHome } = SNOW_SPOT;
  pets.forEach((cat) => Object.assign(cat, { x: tree.x + 2, y: tree.y + 2 }));
  Object.assign(player, { x: tree.x, y: tree.y });
  snowman.done = null;
  assert.equal(isBlocked(friend.x, friend.y), false);
  assert.equal(findNearestInteractive().kind, "snowtree");
  fullDraft();
  completeSnowman({});
  assert.equal(isBlocked(friend.x, friend.y), true);
  for (const p of [tree, back, { x: friend.standX, y: friend.standY }, ...namHome]) assert.equal(isBlocked(p.x, p.y), false, JSON.stringify(p));
  pets.forEach((cat) => Object.assign(cat, { x: friend.standX, y: friend.standY + 1 }));
  Object.assign(player, { x: friend.standX, y: friend.standY });
  assert.equal(findNearestInteractive().kind, "snowman");
});

test("the first visit adds six seconds after the curtain, skipping and resuming preserve the ball", async () => {
  const { sceneFade, setCurrentScene } = await import("../src/game/scene-state.js");
  const { enterYard } = await import("../src/game/snow-yard.js");
  const { updateGame } = await import("../src/game/update.js");
  const { skipTransition } = await import("../src/game/scene.js");
  for (const hz of [30, 60, 120]) {
    setCurrentScene("outdoor_farm");
    snowman.draft = snowman.done = null;
    enterYard();
    for (let i = 0; i < 4 * hz && sceneFade.phase !== "intro"; i++) updateGame(1 / hz);
    assert.equal(sceneFade.phase, "intro");
    assert.equal(sceneFade.alpha, 0);
    const draft = snowman.draft;
    for (let i = 0; i < 6 * hz - 1; i++) updateGame(1 / hz);
    assert.ok(sceneFade.active);
    if (hz === 60) skipTransition();
    else { updateGame(1 / hz); updateGame(1 / hz); }
    assert.equal(sceneFade.active, false);
    assert.deepEqual(draft.ball, SNOW_YARD.ballStart);
    assert.deepEqual(draft.rolled, [0, 0, 0]);

    draft.rolled[0] = 12;
    setCurrentScene("outdoor_farm");
    enterYard(true);
    for (let i = 0; i < 2 * hz && sceneFade.active; i++) updateGame(1 / hz);
    assert.equal(sceneFade.active, false);
    assert.equal(snowman.draft.rolled[0], 12);
  }
});

test("changing clothes or building again never loses the friend already standing there", () => {
  fullDraft({ hat: "santa", held: "coffee" }).name = "Bông";
  const old = completeSnowman({}), at = old.at;
  rules.wearLook({ ...old.look, hat: "crown", held: "book" });
  rules.finishRestyle();
  assert.equal(snowman.done, old);
  assert.deepEqual([old.name, old.at, old.look.hat], ["Bông", at, "crown"]);
  assert.equal(nextLine(old), COPY.own.held.book);
  const moment = () => getJourney().moments.find((m) => m.id === "snowman");
  assert.equal(moment().look.hat, "crown", "cuộn phim theo diện mạo mới");
  assert.ok(moment().at, "bầu trời trong phim vẫn là lúc trao tim");
  const next = startDraft(); // bắt đầu nặn bạn mới, đi qua từng bước
  for (const step of ["roll", "stack", "decorate", "name"]) {
    next.step = step;
    assert.equal(completeSnowman({}), old);
    assert.equal(snowman.done, old);
    assert.equal(startDraft(), next, "bỏ dở rồi quay lại vẫn là bản nháp đó");
  }
  Object.assign(next, { step: "heart", name: "Cục Tròn" });
  assert.equal(completeSnowman({}).name, "Cục Tròn");
  assert.equal(snowman.draft, null);
});

test("each cat can walk over to the snowman, stay a while and leave, and petting calls it away", async () => {
  const { visit, inviteCat, stepVisit, endVisit } = await import("../src/game/cat-visit.js");
  const { spot } = await import("../src/game/snow-yard.js");
  fullDraft({ held: "none" });
  completeSnowman({});
  for (const at of Object.values(SNOW_SPOT.visit)) assert.equal(isBlocked(at.x, at.y), false);
  Object.assign(player, { x: SNOW_SPOT.friend.standX, y: SNOW_SPOT.friend.standY });
  for (const cat of pets) for (const held of cat.id === "sua" ? ["none", "fish"] : ["none"]) for (const [x, y] of cat.waypoints) {
    snowman.done.look.held = held;
    spot.bubble = null;
    visit.rest = 0;
    Object.assign(cat, { x, y, followTimer: 0 });
    assert.equal(inviteCat(cat, 0), true);
    assert.equal(inviteCat(pets.find((c) => c !== cat), 0), false, "mỗi lúc một bé");
    let steps = 0;
    while (visit.cat && !visit.there && steps++ < 60 * 25) stepVisit(cat, 1 / 60);
    assert.ok(visit.there, `${cat.id} từ ${x},${y} không tới được`);
    assert.equal(spot.bubble.text, COPY.cats[held === "fish" ? "fish" : cat.id]);
    assert.equal(cat.dir, Math.sign(SNOW_SPOT.friend.x - cat.x), "quay mặt về bạn tuyết");
    while (visit.cat && steps++ < 60 * 60) stepVisit(cat, 1 / 60);
    assert.equal(visit.cat, null);
    assert.equal(inviteCat(cat, 0), false, "nghỉ một lúc rồi mới có bé khác tới");
  }
  const { updateGame } = await import("../src/game/update.js"), { setCurrentScene, sceneFade } = await import("../src/game/scene-state.js");
  setCurrentScene("outdoor_farm");
  sceneFade.active = false;
  visit.rest = 0;
  inviteCat(pets[1], 0);
  pets[1].followTimer = 5;
  updateGame(1 / 60);
  assert.equal(visit.cat, null);
  endVisit();
});

test("the moon is dark when new, whole when full, half lit in between", async () => {
  const { moonLit, getLunarPhase } = await import("../src/render/sky.js");
  const share = (phase) => {
    let lit = 0, all = 0;
    for (let y = -14; y <= 14; y++) for (let x = -14; x <= 14; x++) if (x * x + y * y <= 196) { all++; if (moonLit(phase, x, y, 14)) lit++; }
    return lit / all;
  };
  assert.ok(share(0.001) < 0.06 && share(0.999) < 0.06 && share(0.5) > 0.99 && share(0.499) > 0.99);
  for (const quarter of [0.25, 0.75]) assert.ok(Math.abs(share(quarter) - 0.5) < 0.05);
  assert.ok(moonLit(0.25, 8, 0, 14) && !moonLit(0.25, -8, 0, 14), "waxing moon is lit on the right");
  assert.ok(share(getLunarPhase(new Date("2026-12-24T01:28:00Z"))) > 0.97, "full moon of Christmas Eve 2026");
});
