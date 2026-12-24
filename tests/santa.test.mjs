// Ông già Noel bay ngang: khung giờ và bộ lời chúc. Chạy: node --test tests/santa.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";

globalThis.document = { documentElement: { dataset: { season: "winter" } } };
globalThis.location = { search: "" };
globalThis.window ??= globalThis;
const { SANTA_COPY, TREE_GIFT_COPY, ROOM_TOY_LINES } = await import("../src/data/content.js");
const { giftPhase, isWishTime, nextWish } = await import("../src/game/santa-wishes.js");

test("wishes appear only from 22:00 on 24/12 to 22:00 on 26/12, Vietnam time", () => {
  const at = (text) => isWishTime(Date.parse(`${text}+07:00`));
  for (const year of [2026, 2027]) {
    assert.equal(at(`${year}-12-24T21:59:59`), false);
    assert.equal(at(`${year}-12-24T22:00:00`), true);
    assert.equal(at(`${year}-12-25T00:00:00`), true);
    assert.equal(at(`${year}-12-26T21:59:59`), true);
    assert.equal(at(`${year}-12-26T22:00:00`), false);
  }
  for (const other of ["2026-11-25T12:00:00", "2026-12-01T12:00:00", "2026-12-31T23:00:00", "2027-01-01T00:00:00"]) assert.equal(at(other), false, other);
});

test("30 different wishes, each drawn once before any repeats", () => {
  const { wishes } = SANTA_COPY;
  assert.equal(wishes.length, 30);
  assert.equal(new Set(wishes).size, 30);
  for (const wish of wishes) assert.ok(wish.length <= 90, wish);
  let last = "";
  for (let round = 0; round < 20; round++) {
    const drawn = Array.from({ length: 30 }, () => { const wish = nextWish(); assert.notEqual(wish, last); return (last = wish); });
    assert.equal(new Set(drawn).size, 30);
  }
});

test("gifts under the tree open from 23:00 on 24/12 to 22:00 on 26/12, Vietnam time", () => {
  const at = (text, preview) => giftPhase(Date.parse(`${text}+07:00`), preview);
  for (const year of [2026, 2027]) {
    assert.equal(at(`${year}-12-01T12:00:00`), "before");
    assert.equal(at(`${year}-12-24T22:59:59`), "before");
    assert.equal(at(`${year}-12-24T23:00:00`), "open");
    assert.equal(at(`${year}-12-25T00:00:00`), "open");
    assert.equal(at(`${year}-12-26T21:59:59`), "open");
    assert.equal(at(`${year}-12-26T22:00:00`), "after");
    assert.equal(at(`${year}-12-31T23:59:59`), "after");
  }
  for (const other of ["2027-01-01T00:00:00", "2026-11-25T12:00:00"]) assert.equal(at(other), "before", other);
  assert.equal(at("2026-12-10T12:00:00", true), "open");
  for (const line of [TREE_GIFT_COPY.come, TREE_GIFT_COPY.again, TREE_GIFT_COPY.hug, TREE_GIFT_COPY.after, ...ROOM_TOY_LINES.tree]) assert.ok(line.length <= 38, line);
});
