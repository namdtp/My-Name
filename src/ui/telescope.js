import { SFX } from "../core/audio.js";
import { vibrate } from "./hud.js";
import { lerpRgb, rgbStr, getLunarPhase, getTimeState } from "../render/sky.js";
import { REDUCED_MOTION, ROOM_ACTORS } from "../data/world.js";
import { spawnBurst } from "../game/entities.js";
import { TELESCOPE_QUOTES } from "../data/content.js";

let focusBeforeTelescope = null;
const telescopeOverlay = document.getElementById("telescope-overlay");
const skyCanvas = document.getElementById("sky-canvas");
const skyCtx = skyCanvas ? skyCanvas.getContext("2d") : null;
const skyCaption = document.getElementById("sky-caption");
const btnSkyWish = document.getElementById("btn-sky-wish");
const btnSkyClose = document.getElementById("btn-sky-close");

export let telescopeOpen = false;

// ---- Kính thiên văn: Bầu trời đêm & những ngôi sao lấp lánh ----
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
const skyMeteors = [];
let skyWishCount = 0;

const SKY_WISH_LINES = [
  "✨ Một ngôi sao băng vừa lướt qua! Chúc mọi điều dễ thương sẽ sớm tới với bạn.",
  "🌠 Bạn vừa gọi thêm một vệt sao băng trên bầu trời đêm nhà Nam!",
  "💫 Điều ước đã bay lên giữa dải ngân hà lấp lánh rồi đó...",
  "🌙 Ngắm sao cùng tiếng dế đêm dịu nhẹ thật yên bình phải không?"
];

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
    skyWishCount += 1;
    if (skyCaption) {
      skyCaption.textContent = SKY_WISH_LINES[(skyWishCount - 1) % SKY_WISH_LINES.length];
    }
  }
}

export function renderTelescopeSky(ts, dt, timeSec) {
  if (!skyCtx || !telescopeOpen) return;
  const g = skyCtx;
  const w = SKY_W;
  const h = SKY_H;

  // 1. Deep starry night gradient (16 crisp pixel bands)
  const bands = 16;
  const bh = Math.ceil(h / bands);
  const cTop = [6, 10, 28];
  const cMid = [15, 25, 62];
  const cBot = ts.period === "sunset" ? [58, 38, 76] : [26, 40, 84];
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
  const illum = Math.cos(phase * Math.PI * 2);
  for (let dy = -mr; dy <= mr; dy++) {
    for (let dx = -mr; dx <= mr; dx++) {
      if (dx * dx + dy * dy <= mr * mr) {
        const lit = phase < 0.5 ? dx >= -mr * illum : dx <= mr * illum;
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

  // 4. Twinkling & sparkling stars across the sky
  for (const st of skyStars) {
    const tw = REDUCED_MOTION ? 0.85 : (0.32 + 0.68 * (0.5 + 0.5 * Math.sin(timeSec * st.speed + st.phase)));
    g.globalAlpha = tw;
    g.fillStyle = st.color;
    g.fillRect(st.x, st.y, st.size, st.size);
    // 4-point sparkling cross glints on hero stars
    if (st.sparkle && tw > 0.62) {
      const arm = tw > 0.86 ? 3 : 2;
      g.globalAlpha = tw * 0.72;
      g.fillRect(st.x - arm, st.y, arm * 2 + st.size, 1);
      g.fillRect(st.x, st.y - arm, 1, arm * 2 + st.size);
    }
  }
  g.globalAlpha = 1;

  // 5. Periodic & user-triggered shooting stars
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

  // 6. Distant mountain & pine treeline horizon silhouette at bottom
  g.fillStyle = "#0b1129";
  for (let x = 0; x < w; x += 4) {
    const ridge = Math.floor(Math.sin(x * 0.032) * 8 + Math.cos(x * 0.017) * 6 + 18);
    g.fillRect(x, h - ridge, 4, ridge);
  }
  g.fillStyle = "#070b1a";
  for (let x = 2; x < w; x += 11) {
    const ph = 10 + (x % 7);
    g.fillRect(x + 3, h - ph - 6, 2, ph + 6);
    g.fillRect(x + 1, h - ph - 2, 6, 4);
    g.fillRect(x, h - ph + 2, 8, ph);
  }

  // 7. Subtle brass telescope eyepiece vignette rim
  const lens = g.createRadialGradient(w / 2, h / 2, h * 0.36, w / 2, h / 2, w * 0.62);
  lens.addColorStop(0, "rgba(0, 0, 0, 0)");
  lens.addColorStop(0.82, "rgba(4, 5, 14, 0.38)");
  lens.addColorStop(1, "rgba(2, 3, 10, 0.85)");
  g.fillStyle = lens;
  g.fillRect(0, 0, w, h);
}

export function openTelescopeViewer() {
  if (!telescopeOverlay) return;
  focusBeforeTelescope = document.activeElement;
  telescopeOpen = true;
  SFX.open();
  vibrate(12);
  spawnBurst(ROOM_ACTORS.telescope.x - 4, ROOM_ACTORS.telescope.y - 22, ["#ffe26a", "#ffffff", "#85d6ff"], 10);
  const ts = getTimeState();
  if (skyCaption) skyCaption.textContent = TELESCOPE_QUOTES[ts.period];
  telescopeOverlay.classList.add("open");
  telescopeOverlay.setAttribute("aria-hidden", "false");
  spawnSkyMeteor(96, 42, false);
  renderTelescopeSky(ts, 0.016, performance.now() / 1000);
  setTimeout(() => {
    try { if (btnSkyClose) btnSkyClose.focus({ preventScroll: true }); } catch (_) {}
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

// Telescope Starry Sky Overlay controls
if (btnSkyClose) btnSkyClose.addEventListener("click", closeTelescopeViewer);
if (telescopeOverlay) {
  telescopeOverlay.addEventListener("click", (e) => {
    if (e.target === telescopeOverlay) closeTelescopeViewer();
  });
}
if (btnSkyWish) {
  btnSkyWish.addEventListener("click", () => spawnSkyMeteor(undefined, undefined, true));
}
if (skyCanvas) {
  skyCanvas.addEventListener("pointerdown", (e) => {
    const rect = skyCanvas.getBoundingClientRect();
    const sx = ((e.clientX - rect.left) / rect.width) * SKY_W;
    const sy = ((e.clientY - rect.top) / rect.height) * SKY_H;
    spawnSkyMeteor(Math.max(16, Math.min(SKY_W - 60, sx)), Math.max(12, Math.min(SKY_H - 70, sy)), true);
  });
}
