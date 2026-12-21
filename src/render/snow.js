import { REDUCED_MOTION } from "../data/world.js";

// Falling snow. Drawn in WORLD space: call it inside the camera transform
// (ctx already translated by -round(camera.x), -round(camera.y)). Flakes live in
// viewport coordinates, wrap around the viewport and shift slightly with the camera
// (parallax per layer), so nothing is allocated per frame and no flake is ever
// simulated outside the visible slice.

const MAX_FLAKES = 90;
const MOBILE_FLAKES = 48;
const REDUCED_FLAKES = 18;

// Layer 0 = far (1px, slow), 1 = mid (2px), 2 = near (3px, fast).
const LAYER_SIZE = [1, 2, 3];
const LAYER_SPEED = [13, 23, 36];
const LAYER_WIND = [-2, -4, -7];
const LAYER_SWAY = [2, 3, 5];
const LAYER_PARALLAX = [0.08, 0.2, 0.4];
const LAYER_ALPHA = [0.6, 0.82, 0.96];
const LAYER_COLOR = ["#e1eefa", "#f4f9ff", "#ffffff"];

const fx = new Float32Array(MAX_FLAKES);
const fy = new Float32Array(MAX_FLAKES);
const phase = new Float32Array(MAX_FLAKES);
const layerOf = new Uint8Array(MAX_FLAKES);

(function seed() {
  let s = 20241221;
  const rnd = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  for (let i = 0; i < MAX_FLAKES; i++) {
    const m = i % 10; // 5 far, 3 mid, 2 near, stable for any active count
    layerOf[i] = m < 5 ? 0 : m < 8 ? 1 : 2;
    fx[i] = rnd() * 640;
    fy[i] = rnd() * 384;
    phase[i] = rnd() * 6.2832;
  }
})();

function wrap(v, size) {
  const r = v % size;
  return r < 0 ? r + size : r;
}

export function drawSnowfall(ctx, camera, dt, timeSec) {
  const w = camera.w;
  const h = camera.h;
  const step = Math.min(0.05, Math.max(0, dt || 0));
  const count = REDUCED_MOTION ? REDUCED_FLAKES : (w <= 320 ? MOBILE_FLAKES : MAX_FLAKES);
  const speedScale = REDUCED_MOTION ? 0.18 : 1;
  const camX = Math.round(camera.x);
  const camY = Math.round(camera.y);

  ctx.save();
  for (let layer = 0; layer < 3; layer++) {
    ctx.fillStyle = LAYER_COLOR[layer];
    ctx.globalAlpha = LAYER_ALPHA[layer];
    const size = LAYER_SIZE[layer];
    const par = LAYER_PARALLAX[layer];
    for (let i = 0; i < count; i++) {
      if (layerOf[i] !== layer) continue;
      fy[i] += LAYER_SPEED[layer] * speedScale * step;
      fx[i] += LAYER_WIND[layer] * speedScale * step;
      if (fy[i] >= h) fy[i] -= h + size;
      const sway = REDUCED_MOTION ? 0 : Math.sin(timeSec * (0.9 + layer * 0.3) + phase[i]) * LAYER_SWAY[layer];
      const sx = wrap(fx[i] + sway - camX * par, w);
      const sy = wrap(fy[i], h);
      ctx.fillRect(camX + Math.round(sx), camY + Math.round(sy), size, size);
    }
  }
  ctx.restore();
}

// Optional: soft drifting snow haze along the ground line (cheap, no allocation).
export function drawSnowGround(ctx, camera, timeSec) {
  const camX = Math.round(camera.x);
  const camY = Math.round(camera.y);
  const drift = REDUCED_MOTION ? 0 : Math.round(Math.sin(timeSec * 0.4) * 2);
  ctx.save();
  ctx.fillStyle = "rgba(244, 249, 255, 0.35)";
  ctx.fillRect(camX + drift, camY + camera.h - 3, camera.w, 3);
  ctx.restore();
}
