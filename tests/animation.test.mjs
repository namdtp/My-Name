import test from "node:test";
import assert from "node:assert/strict";
import { animateView, followFactor, frameLimiter, smoothStep } from "../src/core/frame-rate.js";

test("frame caps keep their phase across rounded display timestamps", () => {
  for (const hz of [60, 90, 120, 144]) {
    for (const fps of [15, 24, 30]) {
      const due = frameLimiter(fps);
      let frames = 0;
      for (let i = 0; i < hz * 5; i++) {
        if (due(Math.round(i * 10000 / hz) / 10)) frames++;
      }
      assert.equal(frames, fps * 5, `${fps} fps on ${hz} Hz`);
      assert.ok(due(60000));
      assert.ok(!due(60005), "no catch-up burst after a suspended tab");
    }
  }
});

test("camera and follower reach the same position at different refresh rates", () => {
  for (const rate of [8.6, 11]) {
    for (const hz of [20, 30, 60, 120]) {
      let x = 0;
      for (let i = 0; i < hz / 2; i++) x += (100 - x) * followFactor(rate, 1 / hz);
      assert.ok(Math.abs(x - 100 * followFactor(rate, 0.5)) < 1e-9);
    }
  }
  assert.deepEqual([0, 0.5, 1].map(smoothStep), [0, 0.5, 1]);
  assert.ok(smoothStep(0.1) < 0.1 && smoothStep(0.9) > 0.9);
});

test("covered views stop scheduling frames, except for a live camera preview", t => {
  const frames = new Map();
  let id = 0, sync, preview = false, draws = 0;
  const doc = new EventTarget();
  const mocks = {
    document: doc,
    requestAnimationFrame: cb => { frames.set(++id, cb); return id; },
    cancelAnimationFrame: key => frames.delete(key),
    MutationObserver: class {
      constructor(cb) { sync = cb; }
      observe() {}
      disconnect() { sync = null; }
    }
  };
  for (const [key, value] of Object.entries(mocks)) {
    const old = Object.getOwnPropertyDescriptor(globalThis, key);
    t.after(() => old ? Object.defineProperty(globalThis, key, old) : delete globalThis[key]);
    globalThis[key] = value;
  }
  const dialog = { open: true }, view = { hidden: false };
  const stop = animateView(dialog, view, 30, () => draws++, () => preview);
  const tick = now => {
    assert.equal(frames.size, 1);
    const [key, cb] = frames.entries().next().value;
    frames.delete(key);
    cb(now);
  };
  tick(0);
  tick(10);
  assert.equal(draws, 1);
  view.hidden = true;
  sync();
  assert.equal(frames.size, 0);
  preview = true;
  sync();
  tick(50);
  assert.equal(draws, 2);
  doc.hidden = true;
  doc.dispatchEvent(new Event("visibilitychange"));
  assert.equal(frames.size, 0);
  doc.hidden = false;
  doc.dispatchEvent(new Event("visibilitychange"));
  sync();
  tick(9000);
  dialog.open = false;
  sync();
  assert.equal(sync, null);
  dialog.open = true;
  doc.dispatchEvent(new Event("visibilitychange"));
  assert.equal(frames.size, 0);
  stop();
});
