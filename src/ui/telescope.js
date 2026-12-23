import { makeOffscreen } from "../render/terrain.js";
import { emitGardenEvent } from "../core/hooks.js";
import { SFX } from "../core/audio.js";
import { vibrate } from "./hud.js";
import { lerpRgb, rgbStr, getLunarPhase, moonLit, getTimeState } from "../render/sky.js";
import { REDUCED_MOTION, ROOM_ACTORS } from "../data/world.js";
import { spawnBurst } from "../game/entities.js";
import { TELESCOPE_QUOTES, TELESCOPE_COPY, SKY_WISH_LINES, SLEIGH_LINE, SUNSET_LINES } from "../data/content.js";
import { WINTER } from "../data/season.js";
import { drawSleigh } from "../render/sleigh.js";

let focusBeforeTelescope = null;
const telescopeOverlay = document.getElementById("telescope-overlay");
const skyModal = document.getElementById("sky-modal");
const skyCanvas = document.getElementById("sky-canvas");
const skyCtx = skyCanvas ? skyCanvas.getContext("2d") : null;
const skySub = document.getElementById("sky-sub");
const skyCaption = document.getElementById("sky-caption");
const skyHint = telescopeOverlay ? telescopeOverlay.querySelector(".sky-hint") : null;
const btnSkyWish = document.getElementById("btn-sky-wish");
const btnSkyClose = document.getElementById("btn-sky-close");

export let telescopeOpen = false;

// ---- Kính thiên văn: 2 chế độ theo thời gian thực ----
// Ban ngày (nightFactor <= 0.55): Ngắm hoàng hôn mùa đông trên núi tuyết, hồ băng & mái nhà gỗ
// Ban đêm  (nightFactor >  0.55): Ngắm bầu trời sao đêm đông, tuyết rơi nhẹ
const SKY_W = 320;
const SKY_H = 240;

const STAR_COLORS = ["#ffffff", "#fff4c2", "#cfe6ff", "#ffd6a8", "#d8ccff"];
const skyStars = Array.from({ length: 88 }, (_, i) => ({
  x: Math.floor(((i * 97 + 23) % (SKY_W - 16)) + 8),
  y: Math.floor(((i * 53 + 17) % (SKY_H - 52)) + 8),
  size: i % 9 === 0 ? 2 : 1,
  sparkle: i % 7 === 0,
  color: STAR_COLORS[i % STAR_COLORS.length],
  phase: i * 0.87,
  speed: 1.5 + (i % 5) * 0.65
}));
const skyDust = Array.from({ length: 70 }, (_, i) => {
  const t = i / 70;
  const jitter = (((i * 37) % 34) - 17);
  return {
    x: Math.floor(t * SKY_W),
    y: Math.floor(SKY_H * 0.62 - t * SKY_H * 0.48 + jitter),
    a: 0.14 + (i % 4) * 0.06
  };
});

const sunsetClouds = [
  { x: 24,  y: 44,  w: 62, h: 12, spd: 3.4 },
  { x: 185, y: 34,  w: 76, h: 14, spd: 2.6 },
  { x: 96,  y: 78,  w: 54, h: 10, spd: 4.1 },
  { x: 238, y: 88,  w: 64, h: 11, spd: 3.0 },
  { x: 12,  y: 110, w: 48, h: 9,  spd: 4.8 }
];

const skyMeteors = [];
const sunsetBirds = [];
let skyInteractCount = 0;

// Xe tuần lộc (đêm mùa đông): bay từ trái sang phải, đúng tâm trăng (248, 52) khi đi ngang.
// Giảm chuyển động thì xe đậu yên cạnh trăng.
const SLEIGH = { speed: 46, first: 5, every: 26, from: -30, to: SKY_W + 50, called: 130, parked: 226 };
const sleigh = { x: null, wait: SLEIGH.first };

function moveSleigh(dt) {
  if (REDUCED_MOTION) { sleigh.x = SLEIGH.parked; return; }
  if (sleigh.x === null) {
    sleigh.wait -= dt;
    if (sleigh.wait <= 0) sleigh.x = SLEIGH.from;
    return;
  }
  sleigh.x += SLEIGH.speed * dt;
  if (sleigh.x > SLEIGH.to) { sleigh.x = null; sleigh.wait = SLEIGH.every; }
}

// Lời nhắc tới xe thì xe phải đang ở trong khung hình và chưa bay qua trăng.
function callSleigh() {
  if (!(sleigh.x > 40 && sleigh.x < 215)) sleigh.x = SLEIGH.called;
}

function isNightMode(ts) {
  return ts.nightFactor > 0.55;
}

function spawnSkyMeteor(startX, startY, userTriggered = false) {
  const sx = typeof startX === "number" ? startX : (50 + Math.random() * 190);
  const sy = typeof startY === "number" ? startY : (18 + Math.random() * 75);
  skyMeteors.push({
    x: sx,
    y: sy,
    vx: 115 + Math.random() * 45,
    vy: 42 + Math.random() * 26,
    life: 0.85,
    maxLife: 0.85
  });
  if (userTriggered) {
    SFX.wish();
    vibrate(12);
    skyInteractCount += 1;
    if (skyCaption) {
      skyCaption.textContent = SKY_WISH_LINES[(skyInteractCount - 1) % SKY_WISH_LINES.length];
    }
    if (WINTER && (skyInteractCount - 1) % SKY_WISH_LINES.length === SLEIGH_LINE) callSleigh();
  }
}

function spawnSunsetBirdFlock(startX, startY, userTriggered = false) {
  const baseX = typeof startX === "number" ? Math.max(16, startX - 24) : 18;
  const baseY = typeof startY === "number" ? Math.max(24, Math.min(148, startY)) : (56 + Math.random() * 68);
  const count = userTriggered ? 5 : 3;
  for (let i = 0; i < count; i++) {
    sunsetBirds.push({
      x: baseX - i * 11,
      y: baseY + (i % 2 === 0 ? -i * 3 : i * 3),
      vx: 36 + Math.random() * 14,
      vy: -3 + Math.random() * 6,
      phase: i * 1.1 + Math.random() * 2,
      life: 9
    });
  }
  if (userTriggered) {
    SFX.wish();
    vibrate(10);
    skyInteractCount += 1;
    if (skyCaption) {
      skyCaption.textContent = SUNSET_LINES[(skyInteractCount - 1) % SUNSET_LINES.length];
    }
  }
}

// Deterministic snowfall: no per-flake state, so it costs nothing and is static under reduced motion.
const SNOW_FLAKES = Array.from({ length: 46 }, (_, i) => ({
  x: (i * 71 + 13) % SKY_W,
  y: (i * 43 + 7) % SKY_H,
  size: i % 6 === 0 ? 2 : 1,
  speed: 9 + (i % 5) * 4,
  sway: 2 + (i % 4),
  phase: i * 1.7
}));

function drawSkySnowfall(g, timeSec, color = "255, 255, 255") {
  for (const f of SNOW_FLAKES) {
    const t = REDUCED_MOTION ? 0 : timeSec;
    const x = Math.round(f.x + Math.sin(t * 0.9 + f.phase) * f.sway - t * 3) ;
    const y = Math.round((f.y + t * f.speed) % SKY_H);
    const wx = ((x % SKY_W) + SKY_W) % SKY_W;
    g.fillStyle = `rgba(${color}, ${f.size > 1 ? 0.92 : 0.7})`;
    g.fillRect(wx, y, f.size, f.size);
  }
}

// Snow-capped pine: dark tiers with a white cap on each tier.
function drawSnowPine(g, x, baseY, hgt, body, cap) {
  g.fillStyle = "#3a2a26";
  g.fillRect(x - 1, baseY - 4, 3, 5);
  const tiers = Math.max(3, Math.floor(hgt / 6));
  for (let i = 0; i < tiers; i++) {
    const ty = baseY - 4 - (i + 1) * Math.floor((hgt - 4) / tiers);
    const half = Math.max(2, Math.round((tiers - i) * 2.2));
    g.fillStyle = body;
    g.fillRect(x - half, ty + 3, half * 2 + 1, 4);
    g.fillStyle = cap;
    g.fillRect(x - half + 1, ty + 2, half * 2 - 1, 2);
    g.fillRect(x - Math.max(1, half - 3), ty, Math.max(1, half - 3) * 2 + 1, 2);
  }
}

function drawWinterDuskScene(g, dt, timeSec) {
  const w = SKY_W;
  const h = SKY_H;

  // 1. Cold violet -> lavender -> rose -> pale-gold winter dusk gradient (16 pixel bands)
  const bands = 16;
  const bh = Math.ceil(h / bands);
  const cTop = [70, 88, 146];
  const cMid = [168, 148, 200];
  const cLow = [244, 182, 178];
  const cHor = [255, 228, 190];
  for (let i = 0; i < bands; i++) {
    const p = i / (bands - 1);
    let col;
    if (p < 0.42) col = lerpRgb(cTop, cMid, p / 0.42);
    else if (p < 0.74) col = lerpRgb(cMid, cLow, (p - 0.42) / 0.32);
    else col = lerpRgb(cLow, cHor, (p - 0.74) / 0.26);
    g.fillStyle = rgbStr(col);
    g.fillRect(0, i * bh, w, bh + 1);
  }

  // 2. A few early winter stars near the zenith
  for (let i = 0; i < 14; i++) {
    const st = skyStars[i];
    if (st.y > 64) continue;
    const tw = REDUCED_MOTION ? 0.55 : (0.3 + 0.5 * (0.5 + 0.5 * Math.sin(timeSec * st.speed + st.phase)));
    g.fillStyle = `rgba(236, 244, 255, ${tw.toFixed(2)})`;
    g.fillRect(st.x, st.y, 1, 1);
  }

  // 3. Pale low winter sun with a soft rose halo, sinking behind the snowy ridge
  const sunX = 160;
  const sunY = 146 + (REDUCED_MOTION ? 0 : Math.sin(timeSec * 0.35) * 2);
  const sunR = 22;
  const halo = g.createRadialGradient(sunX, sunY, sunR * 0.6, sunX, sunY, sunR * 3.6);
  halo.addColorStop(0, "rgba(255, 238, 214, 0.55)");
  halo.addColorStop(0.45, "rgba(255, 190, 190, 0.22)");
  halo.addColorStop(1, "rgba(255, 190, 200, 0)");
  g.fillStyle = halo;
  g.beginPath();
  g.arc(sunX, sunY, sunR * 3.6, 0, Math.PI * 2);
  g.fill();
  for (let dy = -sunR; dy <= sunR; dy++) {
    const py = Math.round(sunY + dy);
    if (py > 176) continue;
    const span = Math.floor(Math.sqrt(sunR * sunR - dy * dy));
    const t = (dy + sunR) / (sunR * 2);
    if (t > 0.72 && Math.abs(dy) % 4 === 0) continue;
    g.fillStyle = t < 0.4 ? "#fffaf0" : t < 0.72 ? "#ffe9c4" : "#ffc9ae";
    g.fillRect(sunX - span, py, span * 2, 1);
  }

  // 4. Drifting powder-pink and lavender clouds
  for (const cl of sunsetClouds) {
    const cx = Math.floor((cl.x + (REDUCED_MOTION ? 0 : timeSec * cl.spd * 0.8)) % (w + cl.w + 20)) - cl.w;
    g.fillStyle = "rgba(122, 110, 178, 0.55)";
    g.fillRect(cx + 4, cl.y + 4, cl.w - 4, cl.h - 2);
    g.fillStyle = "rgba(246, 206, 214, 0.85)";
    g.fillRect(cx, cl.y + 2, cl.w - 6, cl.h - 4);
    g.fillStyle = "rgba(255, 244, 240, 0.92)";
    g.fillRect(cx + 8, cl.y, Math.floor(cl.w * 0.58), Math.max(3, Math.floor(cl.h * 0.45)));
  }

  // 5. Far snowy mountain range: lavender rock, white caps, rose light on the sun side
  for (let x = 0; x < w; x += 4) {
    const peak = Math.floor(Math.abs(Math.sin(x * 0.021 + 0.6)) * 26 + Math.sin(x * 0.047) * 5 + 16 - (Math.abs(x - 160) < 60 ? 10 : 0));
    const top = 190 - peak;
    g.fillStyle = "#8a82b8";
    g.fillRect(x, top, 4, 190 - top);
    const capH = Math.max(0, Math.min(9, Math.floor((peak - 22) * 0.8)));
    if (capH > 0) {
      g.fillStyle = Math.abs(x - sunX) < 70 ? "#ffe3e6" : "#f2f0ff";
      g.fillRect(x, top, 4, capH);
      g.fillStyle = "#c9c4ec";
      g.fillRect(x, top + capH, 4, 1);
    }
  }

  // 6. Nearer blue-violet snow hills
  for (let x = 0; x < w; x += 4) {
    const hill = Math.floor(Math.sin(x * 0.03 + 2.1) * 9 + Math.cos(x * 0.017) * 6 + 26);
    g.fillStyle = "#5e6aa0";
    g.fillRect(x, 196 - hill, 4, hill + 4);
    g.fillStyle = "#dfe8fb";
    g.fillRect(x, 196 - hill, 4, 3);
  }

  // 7. Frozen lake with a pink sun glitter path and hairline ice cracks
  g.fillStyle = "#a9c6e4";
  g.fillRect(0, 196, w, 24);
  g.fillStyle = "#cfe4f5";
  g.fillRect(0, 196, w, 5);
  for (let ry = 200; ry < 218; ry += 3) {
    const wave = REDUCED_MOTION ? 0 : Math.round(Math.sin(timeSec * 1.6 + ry) * 2);
    const rw = Math.max(8, 38 - (ry - 200) * 1.3);
    g.fillStyle = ry < 208 ? "rgba(255, 232, 214, 0.85)" : "rgba(255, 196, 200, 0.6)";
    g.fillRect(Math.round(sunX - rw / 2 + wave), ry, Math.round(rw), 1);
  }
  g.fillStyle = "rgba(255, 255, 255, 0.45)";
  g.fillRect(40, 205, 22, 1);
  g.fillRect(52, 206, 1, 6);
  g.fillRect(236, 209, 26, 1);
  g.fillRect(248, 210, 1, 6);
  if (!REDUCED_MOTION) {
    for (let i = 0; i < 5; i++) {
      if (Math.sin(timeSec * 2.2 + i * 2.3) > 0.6) {
        g.fillStyle = "#ffffff";
        g.fillRect(70 + i * 43, 201 + (i % 3) * 5, 2, 2);
      }
    }
  }

  // 8. Snowy foreground bank, cosy cabin with lit windows and rising smoke, snow-capped pines
  for (let x = 0; x < w; x += 4) {
    const bank = Math.floor(Math.sin(x * 0.04 + 0.7) * 5 + Math.cos(x * 0.022) * 4 + 22);
    g.fillStyle = "#e9f1fb";
    g.fillRect(x, h - bank, 4, bank);
    g.fillStyle = "#bccfe8";
    g.fillRect(x, h - bank + 5, 4, 2);
  }
  const cabinX = 252;
  const cabinY = h - 33;
  g.fillStyle = "#4b2f2e";
  g.fillRect(cabinX, cabinY, 30, 17);
  g.fillStyle = "#6b4339";
  g.fillRect(cabinX, cabinY + 8, 30, 1);
  g.fillRect(cabinX, cabinY + 13, 30, 1);
  g.fillStyle = "#3b2424";
  g.fillRect(cabinX - 3, cabinY - 6, 36, 6);
  g.fillStyle = "#f4f9ff";
  g.fillRect(cabinX - 4, cabinY - 9, 38, 4);
  g.fillRect(cabinX + 2, cabinY - 12, 26, 3);
  g.fillStyle = "#3b2424";
  g.fillRect(cabinX + 21, cabinY - 15, 5, 8);
  g.fillStyle = "#f4f9ff";
  g.fillRect(cabinX + 20, cabinY - 16, 7, 2);
  const lit = REDUCED_MOTION ? 1 : 0.85 + 0.15 * Math.sin(timeSec * 5.5);
  g.fillStyle = `rgba(255, 212, 110, ${lit.toFixed(2)})`;
  g.fillRect(cabinX + 4, cabinY + 4, 7, 6);
  g.fillRect(cabinX + 19, cabinY + 4, 7, 6);
  g.fillStyle = "#5a3a22";
  g.fillRect(cabinX + 7, cabinY + 4, 1, 6);
  g.fillRect(cabinX + 22, cabinY + 4, 1, 6);
  for (let i = 0; i < 5; i++) {
    const t = REDUCED_MOTION ? i * 0.2 : ((timeSec * 0.35 + i * 0.2) % 1);
    g.fillStyle = `rgba(250, 244, 255, ${(0.55 * (1 - t)).toFixed(2)})`;
    const sz = 2 + Math.floor(t * 3);
    g.fillRect(Math.round(cabinX + 22 + Math.sin(t * 5 + i) * 3 + t * 6), Math.round(cabinY - 18 - t * 26), sz, sz);
  }
  const pines = [[20, 0.9], [42, 0.7], [74, 1], [214, 0.8], [296, 1.05], [312, 0.7]];
  for (const [px, k] of pines) {
    drawSnowPine(g, px, h - 8, Math.round(46 * k), "#1f4a4a", "#f1f7ff");
  }

  // 9. Little evening birds (tap the sky to call a flock)
  if (!REDUCED_MOTION && sunsetBirds.length < 3 && Math.random() < dt * 0.28) {
    spawnSunsetBirdFlock(undefined, undefined, false);
  }
  for (let i = sunsetBirds.length - 1; i >= 0; i--) {
    const b = sunsetBirds[i];
    if (!REDUCED_MOTION) {
      b.x += b.vx * dt;
      b.y += b.vy * dt + Math.sin(timeSec * 3 + b.phase) * 4 * dt;
      b.life -= dt;
    }
    const bx = Math.round(b.x);
    const by = Math.round(b.y);
    const wingUp = !REDUCED_MOTION && Math.sin(timeSec * 9 + b.phase) > 0;
    g.fillStyle = "#2c2748";
    g.fillRect(bx, by, 2, 1);
    g.fillRect(bx - 2, wingUp ? by - 1 : by + 1, 2, 1);
    g.fillRect(bx + 2, wingUp ? by - 1 : by + 1, 2, 1);
    if (b.life <= 0 || b.x > w + 16) sunsetBirds.splice(i, 1);
  }

  // 10. Gentle snowfall over everything
  drawSkySnowfall(g, timeSec);
}

function drawSunsetScene(g, dt, timeSec) {
  const w = SKY_W;
  const h = SKY_H;

  // 1. Rich 16-band warm twilight -> coral -> tangerine -> golden horizon gradient
  const bands = 16;
  const bh = Math.ceil(h / bands);
  const cTop = [64, 42, 98];
  const cMid = [212, 94, 96];
  const cLow = [255, 168, 86];
  const cHor = [255, 224, 134];
  for (let i = 0; i < bands; i++) {
    const p = i / (bands - 1);
    let col;
    if (p < 0.42) col = lerpRgb(cTop, cMid, p / 0.42);
    else if (p < 0.74) col = lerpRgb(cMid, cLow, (p - 0.42) / 0.32);
    else col = lerpRgb(cLow, cHor, (p - 0.74) / 0.26);
    g.fillStyle = rgbStr(col);
    g.fillRect(0, i * bh, w, bh + 1);
  }

  // 2. Radiant golden solar halo & large setting sun dipping behind the horizon
  const sunX = 160;
  const sunY = 154 + (REDUCED_MOTION ? 0 : Math.sin(timeSec * 0.35) * 2);
  const sunR = 28;
  const halo = g.createRadialGradient(sunX, sunY, sunR * 0.6, sunX, sunY, sunR * 3.6);
  halo.addColorStop(0, "rgba(255, 240, 170, 0.55)");
  halo.addColorStop(0.45, "rgba(255, 178, 92, 0.24)");
  halo.addColorStop(1, "rgba(255, 140, 80, 0)");
  g.fillStyle = halo;
  g.beginPath();
  g.arc(sunX, sunY, sunR * 3.6, 0, Math.PI * 2);
  g.fill();

  // Crisp 16-bit pixel sun disc with warm sunset horizontal banding
  for (let dy = -sunR; dy <= sunR; dy++) {
    const py = Math.round(sunY + dy);
    if (py > 186) continue;
    const span = Math.floor(Math.sqrt(sunR * sunR - dy * dy));
    const t = (dy + sunR) / (sunR * 2);
    // Subtle retro sunset horizon gaps near bottom of sun
    if (t > 0.72 && Math.abs(dy) % 4 === 0) continue;
    g.fillStyle = t < 0.35 ? "#fff9cc" : t < 0.68 ? "#ffd76b" : "#ff9b4a";
    g.fillRect(sunX - span, py, span * 2, 1);
  }

  // 3. First 6 faint dusk stars twinkling high near the zenith
  for (let i = 0; i < 12; i++) {
    const st = skyStars[i];
    if (st.y > 72) continue;
    const tw = REDUCED_MOTION ? 0.5 : (0.25 + 0.45 * (0.5 + 0.5 * Math.sin(timeSec * st.speed + st.phase)));
    g.fillStyle = `rgba(255, 246, 214, ${tw.toFixed(2)})`;
    g.fillRect(st.x, st.y, 1, 1);
  }

  // 4. Drifting warm sunset clouds
  for (const cl of sunsetClouds) {
    const cx = Math.floor((cl.x + (REDUCED_MOTION ? 0 : timeSec * cl.spd)) % (w + cl.w + 20)) - cl.w;
    g.fillStyle = "rgba(150, 68, 98, 0.68)";
    g.fillRect(cx + 4, cl.y + 4, cl.w - 4, cl.h - 2);
    g.fillStyle = "rgba(255, 190, 134, 0.85)";
    g.fillRect(cx, cl.y + 2, cl.w - 6, cl.h - 4);
    g.fillStyle = "rgba(255, 232, 178, 0.92)";
    g.fillRect(cx + 8, cl.y, Math.floor(cl.w * 0.58), Math.max(3, Math.floor(cl.h * 0.45)));
  }

  // 5. Shimmering golden water bay reflection at horizon (y: 178..210)
  g.fillStyle = "#8a425e";
  g.fillRect(0, 178, w, 34);
  g.fillStyle = "#b85866";
  g.fillRect(0, 178, w, 12);
  for (let ry = 180; ry < 208; ry += 3) {
    const wave = REDUCED_MOTION ? 0 : Math.round(Math.sin(timeSec * 3.2 + ry) * 3);
    const rw = Math.max(10, 44 - (ry - 180) * 1.1);
    g.fillStyle = ry < 190 ? "rgba(255, 224, 130, 0.82)" : "rgba(255, 174, 94, 0.62)";
    g.fillRect(Math.round(sunX - rw / 2 + wave), ry, Math.round(rw), 2);
  }

  // 6. Distant layered twilight mountain ridges framing the setting sun
  g.fillStyle = "#4d274a";
  for (let x = 0; x < w; x += 4) {
    const dip = Math.abs(x - sunX) < 52 ? 12 : 0;
    const ridge = Math.max(16, Math.floor(Math.sin(x * 0.028) * 12 + Math.cos(x * 0.015) * 9 + 44 - dip));
    g.fillRect(x, 182 - ridge + 26, 4, ridge);
  }

  // 7. Foreground silhouetted pine hills at bottom edge
  g.fillStyle = "#24132b";
  for (let x = 0; x < w; x += 4) {
    const hill = Math.floor(Math.sin(x * 0.036 + 1.1) * 7 + Math.cos(x * 0.02) * 5 + 24);
    g.fillRect(x, h - hill, 4, hill);
  }
  g.fillStyle = "#170b1f";
  for (let x = 2; x < w; x += 10) {
    const ph = 11 + (x % 8);
    g.fillRect(x + 3, h - ph - 7, 2, ph + 7);
    g.fillRect(x + 1, h - ph - 3, 6, 4);
    g.fillRect(x, h - ph + 1, 8, ph);
  }

  // 8. Silhouetted evening birds gliding across the sunset sky
  if (!REDUCED_MOTION && sunsetBirds.length < 3 && Math.random() < dt * 0.28) {
    spawnSunsetBirdFlock(undefined, undefined, false);
  }
  for (let i = sunsetBirds.length - 1; i >= 0; i--) {
    const b = sunsetBirds[i];
    if (!REDUCED_MOTION) {
      b.x += b.vx * dt;
      b.y += b.vy * dt + Math.sin(timeSec * 3 + b.phase) * 4 * dt;
      b.life -= dt;
    }
    const bx = Math.round(b.x);
    const by = Math.round(b.y);
    const wingUp = !REDUCED_MOTION && Math.sin(timeSec * 9 + b.phase) > 0;
    g.fillStyle = "#291229";
    g.fillRect(bx, by, 2, 1);
    g.fillRect(bx - 2, wingUp ? by - 1 : by + 1, 2, 1);
    g.fillRect(bx + 2, wingUp ? by - 1 : by + 1, 2, 1);
    if (b.life <= 0 || b.x > w + 16) sunsetBirds.splice(i, 1);
  }
}

function paintNightSky(g, ts) {
  const w = SKY_W;
  const h = SKY_H;

  // 1. Deep starry night gradient (16 crisp pixel bands)
  const bands = 16;
  const bh = Math.ceil(h / bands);
  const cTop = [6, 10, 28];
  const cMid = [15, 25, 62];
  const cBot = [26, 40, 84];
  for (let i = 0; i < bands; i++) {
    const p = i / (bands - 1);
    const col = p < 0.55 ? lerpRgb(cTop, cMid, p / 0.55) : lerpRgb(cMid, cBot, (p - 0.55) / 0.45);
    g.fillStyle = rgbStr(col);
    g.fillRect(0, i * bh, w, bh + 1);
  }

  // 2. Soft diagonal Milky Way glow + starlight dust
  const mw = g.createLinearGradient(0, h * 0.72, w, h * 0.14);
  mw.addColorStop(0, "rgba(130, 155, 245, 0.04)");
  mw.addColorStop(0.5, "rgba(176, 198, 255, 0.12)");
  mw.addColorStop(1, "rgba(130, 155, 245, 0.04)");
  g.fillStyle = mw;
  g.beginPath();
  g.moveTo(0, h * 0.52);
  g.lineTo(w, 0);
  g.lineTo(w, h * 0.34);
  g.lineTo(0, h * 0.86);
  g.closePath();
  g.fill();

  for (const d of skyDust) {
    g.fillStyle = `rgba(218, 232, 255, ${d.a.toFixed(2)})`;
    g.fillRect(d.x, d.y, 1, 1);
  }

  // 3. Real-time Lunar Phase Moon with soft silver halo
  const mx = 248;
  const my = 52;
  const mr = 14;
  const halo = g.createRadialGradient(mx, my, mr * 0.6, mx, my, mr * 2.8);
  halo.addColorStop(0, "rgba(255, 246, 200, 0.28)");
  halo.addColorStop(1, "rgba(255, 246, 200, 0)");
  g.fillStyle = halo;
  g.beginPath();
  g.arc(mx, my, mr * 2.8, 0, Math.PI * 2);
  g.fill();

  const phase = getLunarPhase(ts.now);
  for (let dy = -mr; dy <= mr; dy++) {
    for (let dx = -mr; dx <= mr; dx++) {
      if (dx * dx + dy * dy <= mr * mr) {
        const lit = moonLit(phase, dx, dy, mr);
        if (lit) {
          const crater = (dx === -4 && dy === -2) || (dx === 3 && dy === 4) || (dx === 2 && dy === -5);
          g.fillStyle = crater ? "#e0d6a8" : "#fff8d6";
        } else {
          g.fillStyle = "#162045";
        }
        g.fillRect(mx + dx, my + dy, 1, 1);
      }
    }
  }

}

let nightSky, moonMinute;
function drawStarryNightScene(g, ts, dt, timeSec) {
  const w = SKY_W, h = SKY_H;
  // Mặt trăng thay đổi chậm. Chỉ cập nhật lớp này khi sang phút mới.
  const minute = Math.floor(ts.now.getTime() / 60000);
  if (!nightSky || minute !== moonMinute) {
    nightSky ??= makeOffscreen(w, h);
    paintNightSky(nightSky.getContext("2d"), ts);
    moonMinute = minute;
  }
  g.drawImage(nightSky, 0, 0);

  // 4. Twinkling & sparkling stars
  for (const st of skyStars) {
    const tw = REDUCED_MOTION ? 0.85 : (0.32 + 0.68 * (0.5 + 0.5 * Math.sin(timeSec * st.speed + st.phase)));
    g.globalAlpha = tw;
    g.fillStyle = st.color;
    g.fillRect(st.x, st.y, st.size, st.size);
    if (st.sparkle && tw > 0.62) {
      const arm = tw > 0.86 ? 3 : 2;
      g.globalAlpha = tw * 0.72;
      g.fillRect(st.x - arm, st.y, arm * 2 + st.size, 1);
      g.fillRect(st.x, st.y - arm, 1, arm * 2 + st.size);
    }
  }
  g.globalAlpha = 1;

  // 5. Shooting stars
  if (!REDUCED_MOTION && skyMeteors.length < 3 && Math.random() < dt * 0.42) {
    spawnSkyMeteor(undefined, undefined, false);
  }
  for (let i = skyMeteors.length - 1; i >= 0; i--) {
    const m = skyMeteors[i];
    if (!REDUCED_MOTION) {
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      m.life -= dt;
    } else {
      m.life -= dt * 0.6;
    }
    const a = Math.max(0, Math.min(1, m.life / m.maxLife));
    for (let k = 0; k < 10; k++) {
      const ta = a * (1 - k / 10);
      g.fillStyle = `rgba(255, 250, 214, ${ta.toFixed(2)})`;
      g.fillRect(Math.round(m.x - k * 3.2), Math.round(m.y - k * 1.25), k === 0 ? 2 : 1, k === 0 ? 2 : 1);
    }
    if (m.life <= 0) skyMeteors.splice(i, 1);
  }
  if (WINTER) {
    moveSleigh(dt);
    if (sleigh.x !== null) {
      drawSleigh(g, sleigh.x, 52 - (sleigh.x - 248) * 0.11 + (REDUCED_MOTION ? 0 : Math.sin(timeSec * 1.8) * 2), REDUCED_MOTION ? 0 : timeSec);
    }
  } else {
    // 6. Distant mountain & pine treeline horizon silhouette
    g.fillStyle = "#0b1129";
  }

  // 6. Snowy ridge under the stars: dark hills with moonlit snow on top, snow-capped pines
  for (let x = 0; x < w; x += 4) {
    const ridge = Math.floor(Math.sin(x * 0.032) * 8 + Math.cos(x * 0.017) * 6 + (WINTER ? 22 : 18));
    if (WINTER) {
      g.fillStyle = "#1b2a52";
    }
    g.fillRect(x, h - ridge, 4, ridge);
    if (WINTER) {
      g.fillStyle = "#b9cdee";
      g.fillRect(x, h - ridge, 4, 3);
      g.fillStyle = "#8aa2d0";
      g.fillRect(x, h - ridge + 3, 4, 2);
    }
  }
  if (WINTER) {
    for (const [px, k] of [[16, 0.9], [44, 0.7], [86, 1], [228, 0.85], [262, 1.05], [300, 0.75]]) {
      drawSnowPine(g, px, h - 8, Math.round(44 * k), "#0f2a34", "#cfdcf4");
    }
    // 7. Soft snowfall drifting in front of the stars
    drawSkySnowfall(g, timeSec, "226, 238, 255");
  } else {
    g.fillStyle = "#070b1a";
    for (let x = 2; x < w; x += 11) {
      const ph = 10 + (x % 7);
      g.fillRect(x + 3, h - ph - 6, 2, ph + 6);
      g.fillRect(x + 1, h - ph - 2, 6, 4);
      g.fillRect(x, h - ph + 2, 8, ph);
    }
  }
}

export function renderTelescopeSky(ts, dt, timeSec) {
  if (!skyCtx || !telescopeOpen) return;
  const g = skyCtx;
  const w = SKY_W;
  const h = SKY_H;

  if (isNightMode(ts)) {
    drawStarryNightScene(g, ts, dt, timeSec);
  } else {
    if (WINTER) {
      drawWinterDuskScene(g, dt, timeSec);
    } else {
      drawSunsetScene(g, dt, timeSec);
    }
  }

  // Subtle brass telescope eyepiece vignette rim
  const lens = g.createRadialGradient(w / 2, h / 2, h * 0.36, w / 2, h / 2, w * 0.62);
  lens.addColorStop(0, "rgba(0, 0, 0, 0)");
  lens.addColorStop(0.82, "rgba(4, 5, 14, 0.36)");
  lens.addColorStop(1, "rgba(2, 3, 10, 0.84)");
  g.fillStyle = lens;
  g.fillRect(0, 0, w, h);
}

export function openTelescopeViewer() {
  if (!telescopeOverlay) return;
  focusBeforeTelescope = document.activeElement;
  telescopeOpen = true;
  SFX.open();
  vibrate(12);
  const ts = getTimeState();
  const night = isNightMode(ts);
  emitGardenEvent("garden:sky-watch", { night });

  spawnBurst(
    ROOM_ACTORS.telescope.x - 4,
    ROOM_ACTORS.telescope.y - 22,
    night ? ["#ffe26a", "#ffffff", "#85d6ff"] : (WINTER ? ["#ffffff", "#cfe6ff", "#ffc9d6"] : ["#ffb85c", "#ff758f", "#ffe896"]),
    10
  );

  if (skySub) {
    skySub.textContent = night ? TELESCOPE_COPY.nightSub : TELESCOPE_COPY.daySub;
  }
  if (skyHint) {
    skyHint.textContent = night ? TELESCOPE_COPY.nightHint : TELESCOPE_COPY.dayHint;
  }
  if (btnSkyWish) {
    btnSkyWish.textContent = night ? TELESCOPE_COPY.nightBtn : TELESCOPE_COPY.dayBtn;
  }
  if (skyCaption) skyCaption.textContent = TELESCOPE_QUOTES[ts.period];

  telescopeOverlay.classList.add("open");
  telescopeOverlay.setAttribute("aria-hidden", "false");

  Object.assign(sleigh, { x: null, wait: SLEIGH.first });
  if (night) {
    spawnSkyMeteor(96, 42, false);
  } else {
    sunsetBirds.length = 0;
    spawnSunsetBirdFlock(70, 92, false);
  }

  renderTelescopeSky(ts, 0.016, performance.now() / 1000);
  setTimeout(() => {
    try { (skyModal || btnSkyClose)?.focus({ preventScroll: true }); } catch (_) {}
  }, 30);
}

export function closeTelescopeViewer() {
  if (!telescopeOpen || !telescopeOverlay) return;
  telescopeOpen = false;
  telescopeOverlay.classList.remove("open");
  telescopeOverlay.setAttribute("aria-hidden", "true");
  SFX.close();
  if (focusBeforeTelescope && typeof focusBeforeTelescope.focus === "function") {
    try { focusBeforeTelescope.focus({ preventScroll: true }); } catch (_) {}
  }
}

// Telescope Sky Overlay controls (adapts cleanly to daytime sunset vs nighttime stars)
if (btnSkyClose) btnSkyClose.addEventListener("click", closeTelescopeViewer);
if (telescopeOverlay) {
  telescopeOverlay.addEventListener("click", (e) => {
    if (e.target === telescopeOverlay) closeTelescopeViewer();
  });
}
if (btnSkyWish) {
  btnSkyWish.addEventListener("click", () => {
    const ts = getTimeState();
    if (isNightMode(ts)) spawnSkyMeteor(undefined, undefined, true);
    else spawnSunsetBirdFlock(undefined, undefined, true);
  });
}
if (skyCanvas) {
  skyCanvas.addEventListener("pointerdown", (e) => {
    const rect = skyCanvas.getBoundingClientRect();
    const sx = ((e.clientX - rect.left) / rect.width) * SKY_W;
    const sy = ((e.clientY - rect.top) / rect.height) * SKY_H;
    const ts = getTimeState();
    if (isNightMode(ts)) {
      spawnSkyMeteor(Math.max(16, Math.min(SKY_W - 60, sx)), Math.max(12, Math.min(SKY_H - 70, sy)), true);
    } else {
      spawnSunsetBirdFlock(sx, sy, true);
    }
  });
}
