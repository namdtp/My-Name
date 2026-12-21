// Dependency-free frame-cost benchmark. Run in the browser console (or the Chrome tool) on a
// served copy of the game AFTER the character setup screen is closed:
//   const { runFrameBench } = await import("/tests/bench/frame-cost.js"); await runFrameBench();
// It times the real updateGame/renderGame/drawBackdrop calls synchronously (the rAF loop cannot
// interleave), so numbers are pure CPU ms per call, with no GPU/compositor time. Multiply by the
// throttle you care about (a 4x CPU mobile ~ 4 x these numbers). Budget: 60fps = 16.7ms, 30fps = 33ms.
// Side effects: it runs updateGame alongside the live rAF loop (game time runs ~2x while it runs) and
// nudges the player; the player position is restored afterwards. It cannot see raster/composite cost:
// use runCadenceBench for that.
import { getTimeState, drawBackdrop } from "../../src/render/sky.js";
import { updateGame } from "../../src/game/update.js";
import { renderGame } from "../../src/render/render.js";
import { currentScene } from "../../src/game/scene-state.js";
import { player } from "../../src/game/entities.js";

const pct = (a, p) => a[Math.min(a.length - 1, Math.floor(a.length * p))];
const stat = (xs) => {
  const s = xs.slice().sort((a, b) => a - b);
  return { mean: +(xs.reduce((a, b) => a + b, 0) / xs.length).toFixed(3), p50: +pct(s, 0.5).toFixed(3), p95: +pct(s, 0.95).toFixed(3), max: +s[s.length - 1].toFixed(3) };
};

export async function runFrameBench({ frames = 240, warmup = 40, hours = { day: 13, night: 23 } } = {}) {
  const realNow = Date.now;
  const savedPos = { x: player.x, y: player.y };
  const out = { scene: currentScene, canvas: document.getElementById("game")?.width + "x" + document.getElementById("game")?.height, results: {} };
  try {
    for (const [name, hour] of Object.entries(hours)) {
      const d = new Date(); d.setHours(hour, 0, 0, 0);
      const base = d.getTime();
      const start = realNow.call(Date);
      Date.now = () => base + (realNow.call(Date) - start);
      const upd = [], ren = [], sky = [];
      for (let i = 0; i < frames + warmup; i++) {
        const t = performance.now(), timeSec = t / 1000, ts = getTimeState();
        // Walk the player in a slow loop so movement, pathing and dust particles are included.
        player.x += Math.sin(timeSec) * 0.6; player.y += Math.cos(timeSec * 0.7) * 0.4;
        const t0 = performance.now(); updateGame(1 / 60);
        const t1 = performance.now(); renderGame(ts, timeSec);
        const t2 = performance.now(); if (i % 2 === 0) drawBackdrop(ts, 1 / 24, timeSec);
        const t3 = performance.now();
        if (i >= warmup) { upd.push(t1 - t0); ren.push(t2 - t1); if (i % 2 === 0) sky.push(t3 - t2); }
        await new Promise((r) => setTimeout(r, 0));
      }
      // sky runs at ~24fps, so weight it 0.4 when summing into an average frame.
      const combined = upd.map((u, i) => u + ren[i] + 0.4 * (sky[i >> 1] ?? 0));
      out.results[name] = { update: stat(upd), render: stat(ren), sky: stat(sky), frame: stat(combined) };
    }
  } finally { Date.now = realNow; player.x = savedPos.x; player.y = savedPos.y; }
  return out;
}

// Real-loop cadence: requestAnimationFrame intervals of the running game (includes raster + composite,
// which runFrameBench cannot see because canvas 2D work is deferred). Use this for the p95 / >33ms question.
//   const { runCadenceBench } = await import("/tests/bench/frame-cost.js"); await runCadenceBench(4000);
// To emulate a slow phone: DevTools > Performance > CPU: 4x slowdown, then run it.
export async function runCadenceBench(ms = 4000, hour = null) {
  const realNow = Date.now;
  if (hour !== null) {
    const base = new Date().setHours(hour, 0, 0, 0), start = realNow.call(Date);
    Date.now = () => base + (realNow.call(Date) - start);
  }
  const d = [];
  let last = performance.now();
  await new Promise((done) => {
    const end = last + ms;
    const f = (n) => { d.push(n - last); last = n; n < end ? requestAnimationFrame(f) : done(); };
    requestAnimationFrame(f);
  });
  Date.now = realNow;
  d.shift();
  const s = d.slice().sort((a, b) => a - b);
  return { frames: d.length, mean: +(d.reduce((a, b) => a + b, 0) / d.length).toFixed(2), p50: +pct(s, 0.5).toFixed(1), p95: +pct(s, 0.95).toFixed(1), max: +s[s.length - 1].toFixed(1), over20: d.filter((x) => x > 20).length, over33: d.filter((x) => x > 33.5).length };
}
