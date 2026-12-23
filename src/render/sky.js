import { currentScene } from "../game/scene-state.js";
import { REDUCED_MOTION } from "../data/world.js";
import { WINTER } from "../data/season.js";

const bgCanvas = document.getElementById("bg-canvas");
const bgCtx = bgCanvas.getContext("2d");

const SKY_STOPS = WINTER ? [
  { h: 0,    top: [10, 18, 46],   mid: [20, 42, 84],   bot: [48, 76, 124],  ambient: [20, 34, 74, 0.40] },
  { h: 4.5,  top: [12, 22, 54],   mid: [26, 48, 92],   bot: [58, 80, 130],  ambient: [24, 38, 80, 0.34] },
  { h: 6,    top: [58, 70, 128],  mid: [182, 134, 156],bot: [250, 188, 150], ambient: [250, 190, 160, 0.14] },
  { h: 7.2,  top: [126, 164, 212],mid: [190, 212, 236],bot: [238, 226, 226], ambient: [236, 232, 240, 0.06] },
  { h: 9,    top: [150, 184, 222],mid: [196, 218, 238],bot: [232, 240, 248], ambient: [232, 240, 255, 0.02] },
  { h: 12,   top: [150, 186, 226],mid: [200, 222, 242],bot: [236, 243, 250], ambient: [240, 246, 255, 0.00] },
  { h: 15,   top: [146, 178, 220],mid: [196, 212, 236],bot: [232, 236, 246], ambient: [238, 238, 250, 0.03] },
  { h: 16.6, top: [112, 130, 188],mid: [226, 170, 176],bot: [255, 190, 140], ambient: [255, 176, 130, 0.16] },
  { h: 17.6, top: [52, 60, 116],  mid: [176, 100, 128],bot: [244, 140, 108], ambient: [214, 110, 120, 0.26] },
  { h: 18.6, top: [24, 34, 76],   mid: [60, 70, 116],  bot: [128, 100, 128], ambient: [60, 56, 112, 0.34] },
  { h: 20,   top: [12, 20, 50],   mid: [22, 44, 86],   bot: [50, 78, 124],   ambient: [20, 34, 74, 0.38] },
  { h: 24,   top: [10, 18, 46],   mid: [20, 42, 84],   bot: [48, 76, 124],   ambient: [20, 34, 74, 0.40] }
] : [
  { h: 0,    top: [10, 15, 38],   mid: [20, 30, 62],   bot: [32, 46, 86],   ambient: [18, 28, 66, 0.42] },
  { h: 4.5,  top: [14, 20, 48],   mid: [30, 38, 76],   bot: [56, 56, 98],   ambient: [22, 30, 72, 0.36] },
  { h: 5.5,  top: [44, 52, 104],  mid: [148, 92, 118], bot: [242, 146, 102], ambient: [244, 154, 96, 0.16] },
  { h: 6.5,  top: [78, 128, 204], mid: [164, 184, 224],bot: [255, 198, 134], ambient: [255, 196, 124, 0.10] },
  { h: 8.5,  top: [68, 154, 232], mid: [122, 198, 248],bot: [188, 232, 255], ambient: [255, 250, 230, 0.02] },
  { h: 12,   top: [52, 144, 230], mid: [108, 194, 248],bot: [178, 228, 255], ambient: [255, 255, 240, 0.00] },
  { h: 15.5, top: [64, 150, 226], mid: [128, 196, 242],bot: [202, 228, 246], ambient: [255, 236, 190, 0.04] },
  { h: 17.5, top: [72, 96, 168],  mid: [188, 116, 116],bot: [252, 152, 92],  ambient: [245, 134, 72, 0.18] },
  { h: 18.8, top: [34, 42, 92],   mid: [108, 66, 110], bot: [208, 104, 98],  ambient: [84, 52, 104, 0.28] },
  { h: 20,   top: [16, 24, 56],   mid: [30, 42, 82],   bot: [52, 62, 106],   ambient: [20, 30, 72, 0.38] },
  { h: 24,   top: [10, 15, 38],   mid: [20, 30, 62],   bot: [32, 46, 86],   ambient: [18, 28, 66, 0.42] }
];

export function lerp(a, b, t) { return a + (b - a) * t; }
export function lerpRgb(c1, c2, t) {
  return [
    Math.round(lerp(c1[0], c2[0], t)),
    Math.round(lerp(c1[1], c2[1], t)),
    Math.round(lerp(c1[2], c2[2], t))
  ];
}
export function rgbStr(c, a = 1) {
  return a < 1 ? `rgba(${c[0]},${c[1]},${c[2]},${a.toFixed(3)})` : `rgb(${c[0]},${c[1]},${c[2]})`;
}

export function nightFactorAt(date) {
  const h = date.getHours() + date.getMinutes() / 60 + date.getSeconds() / 3600;
  return h < 5.5 ? 1 : h < 7 ? (7 - h) / 1.5 : h < 17.5 ? 0 : h < 19.5 ? (h - 17.5) / 2 : 1;
}

let cachedTime;
export function getTimeState() {
  const second = Math.floor(Date.now() / 1000);
  if (cachedTime?.second !== second) cachedTime = { second, ...timeStateAt(new Date(second * 1000)) };
  return cachedTime;
}

// Màu trời và ánh sáng tại một thời điểm bất kỳ, để ảnh kỷ niệm giữ đúng giờ đã chụp.
export function timeStateAt(now) {
  const h = now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600;
  let s0 = SKY_STOPS[0];
  let s1 = SKY_STOPS[SKY_STOPS.length - 1];
  for (let i = 0; i < SKY_STOPS.length - 1; i++) {
    if (h >= SKY_STOPS[i].h && h <= SKY_STOPS[i + 1].h) {
      s0 = SKY_STOPS[i];
      s1 = SKY_STOPS[i + 1];
      break;
    }
  }
  const span = Math.max(0.001, s1.h - s0.h);
  const t = (h - s0.h) / span;
  const top = lerpRgb(s0.top, s1.top, t);
  const mid = lerpRgb(s0.mid, s1.mid, t);
  const bot = lerpRgb(s0.bot, s1.bot, t);
  const ambient = [
    Math.round(lerp(s0.ambient[0], s1.ambient[0], t)),
    Math.round(lerp(s0.ambient[1], s1.ambient[1], t)),
    Math.round(lerp(s0.ambient[2], s1.ambient[2], t)),
    lerp(s0.ambient[3], s1.ambient[3], t)
  ];
  const nightFactor = nightFactorAt(now);
  const period = h >= 5 && h < 11 ? "morning" : h >= 11 && h < 17 ? "day" : h >= 17 && h < 19.5 ? "sunset" : "night";
  return { now, h, top, mid, bot, ambient, nightFactor, period };
}

export function getLunarPhase(date) {
  const refNewMoon = Date.UTC(2000, 0, 6, 18, 14, 0);
  const synodic = 29.53058867;
  const days = (date.getTime() - refNewMoon) / 86400000;
  return (((days % synodic) + synodic) % synodic) / synodic; // 0 = new, 0.5 = full
}

// Điểm (dx, dy) tính từ tâm trăng bán kính r có được chiếu sáng không. Trăng lên sáng dần từ bên phải.
export function moonLit(phase, dx, dy, r) {
  const edge = Math.cos(phase * Math.PI * 2) * Math.sqrt(Math.max(0, r * r - dy * dy));
  return phase < 0.5 ? dx >= edge : dx <= -edge;
}

const bgStars = Array.from({ length: 58 }, (_, i) => ({
  x: ((i * 73 + 19) % 100) / 100,
  y: ((i * 41 + 11) % 52) / 100,
  size: i % 5 === 0 ? 2 : 1,
  phase: i * 1.17
}));

const bgClouds = Array.from({ length: 7 }, (_, i) => ({
  x: (i / 7) * 1.2 - 0.1,
  y: 0.08 + (i % 4) * 0.075,
  w: 24 + (i % 3) * 14,
  speed: 0.0028 + (i % 3) * 0.0014
}));

const bgBirds = Array.from({ length: 4 }, (_, i) => ({
  x: i * 0.26,
  y: 0.16 + (i % 2) * 0.08,
  speed: 0.015 + i * 0.0028,
  phase: i * 1.4
}));

// Slow drifting snow in the backdrop (mutated in place, no per-frame allocation)
const bgFlakes = Array.from({ length: 34 }, (_, i) => ({
  x: ((i * 59 + 13) % 100) / 100,
  y: ((i * 37 + 7) % 100) / 100,
  speed: 0.012 + (i % 4) * 0.005,
  phase: i * 0.93,
  big: i % 6 === 0
}));

// Aurora ribbons are rendered once per canvas size and only nudged when compositing
const aurora = { canvas: document.createElement("canvas"), w: 0, h: 0, bandH: 0 };
const AURORA_BANDS = [
  { rgb: [90, 240, 190], y: 0.10, a: 0.30, k: 0.07, ph: 0.0 },
  { rgb: [90, 200, 240], y: 0.18, a: 0.24, k: 0.05, ph: 1.9 },
  { rgb: [170, 130, 240], y: 0.26, a: 0.18, k: 0.06, ph: 3.7 }
];

function buildAurora(w, h) {
  const bandH = Math.max(12, Math.floor(h * 0.22));
  aurora.canvas.width = w;
  aurora.canvas.height = bandH * AURORA_BANDS.length;
  aurora.w = w;
  aurora.h = h;
  aurora.bandH = bandH;
  const g = aurora.canvas.getContext("2d");
  AURORA_BANDS.forEach((b, bi) => {
    const grad = g.createLinearGradient(0, 0, 0, bandH);
    const c = b.rgb;
    grad.addColorStop(0, `rgba(${c[0]},${c[1]},${c[2]},0)`);
    grad.addColorStop(0.45, `rgba(${c[0]},${c[1]},${c[2]},1)`);
    grad.addColorStop(1, `rgba(${c[0]},${c[1]},${c[2]},0)`);
    g.fillStyle = grad;
    for (let x = 0; x < w; x += 2) {
      const wave = Math.sin(x * b.k + b.ph) * 3 + Math.sin(x * 0.021 + b.ph * 2) * 4;
      g.globalAlpha = 0.45 + 0.55 * Math.abs(Math.sin(x * 0.03 + b.ph));
      g.setTransform(1, 0, 0, 1, 0, bi * bandH + Math.round(wave));
      g.fillRect(x, 0, 2, bandH - 6);
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1;
  });
}

const bgFireflies = Array.from({ length: 18 }, (_, i) => ({
  x: ((i * 59 + 13) % 100) / 100,
  y: 0.68 + ((i * 23) % 28) / 100,
  phase: i * 0.93
}));

let shootingStar = null;

export function resizeBgCanvas() {
  const scale = 4; // Crisp low-res pixel art sky scaled up
  const w = Math.max(160, Math.ceil(window.innerWidth / scale));
  const h = Math.max(120, Math.ceil(window.innerHeight / scale));
  if (bgCanvas.width !== w) bgCanvas.width = w;
  if (bgCanvas.height !== h) bgCanvas.height = h;
}

let bgCacheKey = "";
const bgSkyCache = document.createElement("canvas");
const bgHorizonCache = document.createElement("canvas");

function rebuildStaticBackdrop(ts, w, h, isRoom) {
  if (bgSkyCache.width !== w || bgSkyCache.height !== h) {
    bgSkyCache.width = w;
    bgSkyCache.height = h;
    bgHorizonCache.width = w;
    bgHorizonCache.height = h;
  }
  const sctx = bgSkyCache.getContext("2d");
  const hctx = bgHorizonCache.getContext("2d");
  hctx.clearRect(0, 0, w, h);

  if (isRoom) {
    const bands = 10;
    const bandH = Math.ceil(h / bands);
    for (let i = 0; i < bands; i++) {
      const p = i / (bands - 1);
      const col = lerpRgb([11, 9, 18], [24, 17, 32], p);
      sctx.fillStyle = rgbStr(col);
      sctx.fillRect(0, i * bandH, w, bandH + 1);
    }
    const aura = sctx.createRadialGradient(w * 0.5, h * 0.48, 8, w * 0.5, h * 0.48, Math.max(w, h) * 0.52);
    aura.addColorStop(0, "rgba(210, 140, 74, 0.14)");
    aura.addColorStop(1, "rgba(11, 9, 18, 0)");
    sctx.fillStyle = aura;
    sctx.fillRect(0, 0, w, h);
    return;
  }

  // 14-band pixel sky gradient
  const bands = 14;
  const bandH = Math.ceil(h / bands);
  for (let i = 0; i < bands; i++) {
    const p = i / (bands - 1);
    const col = p < 0.5 ? lerpRgb(ts.top, ts.mid, p * 2) : lerpRgb(ts.mid, ts.bot, (p - 0.5) * 2);
    sctx.fillStyle = rgbStr(col);
    sctx.fillRect(0, i * bandH, w, bandH + 1);
  }

  // Real-time Sun (05:30 - 18:30)
  if (ts.h >= 5.5 && ts.h <= 18.5) {
    const sunProg = (ts.h - 5.5) / 13;
    const sx = Math.floor(w * (0.08 + sunProg * 0.84));
    const arc = Math.sin(sunProg * Math.PI);
    const sy = Math.floor(h * (0.58 - arc * 0.44));
    const sunCol = lerpRgb(WINTER ? [255, 150, 110] : [255, 118, 72], WINTER ? [255, 246, 206] : [255, 238, 128], Math.min(1, arc * 1.4));
    sctx.fillStyle = rgbStr(sunCol, 0.22);
    sctx.fillRect(sx - 9, sy - 6, 18, 12);
    sctx.fillRect(sx - 6, sy - 9, 12, 18);
    sctx.fillStyle = rgbStr(sunCol);
    sctx.fillRect(sx - 6, sy - 4, 12, 8);
    sctx.fillRect(sx - 4, sy - 6, 8, 12);
    sctx.fillStyle = "rgba(255,255,235,0.88)";
    sctx.fillRect(sx - 3, sy - 3, 6, 6);
  }

  // Real-time Moon (18:00 - 06:00) with lunar phase
  if (ts.h >= 18 || ts.h <= 6) {
    const moonH = ts.h >= 18 ? ts.h - 18 : ts.h + 6;
    const moonProg = moonH / 12;
    const mx = Math.floor(w * (0.1 + moonProg * 0.8));
    const arc = Math.sin(moonProg * Math.PI);
    const my = Math.floor(h * (0.54 - arc * 0.4));
    const phase = getLunarPhase(ts.now);
    const r = 6;
    sctx.fillStyle = "rgba(244, 240, 206, 0.2)";
    sctx.fillRect(mx - r - 2, my - r - 2, (r + 2) * 2, (r + 2) * 2);
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy <= r * r) {
          const lit = moonLit(phase, dx, dy, r);
          sctx.fillStyle = lit ? "#faf4d0" : rgbStr(ts.top);
          sctx.fillRect(mx + dx, my + dy, 1, 1);
        }
      }
    }
  }

  // Static horizon layer: snow-capped mountains, snowy hills, snow-laden pines, cottage, fence
  const nf = ts.nightFactor;
  const horizonY = Math.floor(h * 0.66);
  const mtCol = WINTER ? lerpRgb([112, 134, 168], [24, 34, 68], nf) : lerpRgb([74, 110, 134], [22, 32, 62], ts.nightFactor);
  const capCol = WINTER ? lerpRgb([240, 246, 252], [120, 140, 186], nf) : undefined;
  const capShade = WINTER ? lerpRgb([196, 212, 232], [78, 96, 146], nf) : undefined;
  const peaks = [];
  if (WINTER) {
    for (let x = 0; x < w; x += 4) {
      peaks.push(Math.floor(Math.sin(x * 0.045) * 14 + Math.cos(x * 0.022) * 10 + 18));
    }
  }
  hctx.fillStyle = rgbStr(mtCol);
  if (WINTER) {
    for (let i = 0, x = 0; x < w; x += 4, i++) {
      hctx.fillRect(x, horizonY - peaks[i], 4, peaks[i] + h - horizonY);
    }
    // Snow caps: the higher the peak, the deeper the snow, with ragged lower edge
    for (let i = 0, x = 0; x < w; x += 4, i++) {
      const pk = peaks[i];
      if (pk < 22) continue;
      const depth = Math.floor((pk - 20) * 0.7) + ((i * 7) % 3);
      hctx.fillStyle = rgbStr(capCol);
      hctx.fillRect(x, horizonY - pk, 4, depth);
      hctx.fillStyle = rgbStr(capShade);
      hctx.fillRect(x, horizonY - pk + depth, 4, 1 + (i % 2));
    }
  } else {
    for (let x = 0; x < w; x += 4) {
      const peak = Math.floor(Math.sin(x * 0.045) * 14 + Math.cos(x * 0.022) * 10 + 18);
      hctx.fillRect(x, horizonY - peak, 4, peak + h - horizonY);
    }
  }

  const hillY = Math.floor(h * 0.74);
  const hillCol = WINTER ? lerpRgb([226, 236, 247], [40, 56, 98], nf) : lerpRgb([72, 138, 76], [24, 52, 46], ts.nightFactor);
  const hillShade = WINTER ? lerpRgb([190, 208, 232], [30, 44, 84], nf) : undefined;
  if (!WINTER) {
    hctx.fillStyle = rgbStr(hillCol);
  }
  for (let x = 0; x < w; x += 3) {
    const rise = Math.floor(Math.sin(x * 0.035 + 1.2) * 8 + 8);
    if (WINTER) {
      hctx.fillStyle = rgbStr(hillCol);
    }
    hctx.fillRect(x, hillY - rise, 3, h - (hillY - rise));
    if (WINTER) {
      hctx.fillStyle = rgbStr(hillShade);
      hctx.fillRect(x, hillY - rise + 3, 3, 1);
    }
  }

  const pineCol = WINTER ? lerpRgb([30, 78, 56], [12, 30, 36], nf) : lerpRgb([42, 92, 52], [14, 34, 32], ts.nightFactor);
  const pineSnow = WINTER ? lerpRgb([246, 250, 255], [140, 160, 204], nf) : undefined;
  if (!WINTER) {
    hctx.fillStyle = rgbStr(pineCol);
  }
  for (let x = 6; x < w; x += 14) {
    const py = hillY - Math.floor(Math.sin(x * 0.035 + 1.2) * 8 + 8);
    if (WINTER) {
      hctx.fillStyle = rgbStr(pineCol);
    }
    hctx.fillRect(x, py - 9, 2, 10);
    hctx.fillRect(x - 2, py - 7, 6, 3);
    hctx.fillRect(x - 3, py - 4, 8, 4);
    if (WINTER) {
      hctx.fillStyle = rgbStr(pineSnow);
      hctx.fillRect(x, py - 10, 2, 2);
      hctx.fillRect(x - 2, py - 7, 6, 1);
      hctx.fillRect(x - 3, py - 4, 8, 1);
    }
  }

  const wmX = Math.floor(w * 0.16);
  const wmY = hillY - 11;
  if (WINTER) {
    hctx.fillStyle = rgbStr(lerpRgb([150, 128, 112], [48, 42, 54], nf));
  } else {
    hctx.fillStyle = rgbStr(lerpRgb([140, 102, 74], [48, 42, 54], ts.nightFactor));
  }
  hctx.fillRect(wmX - 3, wmY - 12, 6, 14);
  hctx.fillStyle = rgbStr(lerpRgb([184, 82, 66], [62, 34, 48], WINTER ? nf : ts.nightFactor));
  hctx.fillRect(wmX - 4, wmY - 15, 8, 3);
  if (WINTER) {
    hctx.fillStyle = rgbStr(capCol);
    hctx.fillRect(wmX - 4, wmY - 16, 8, 2);
  }

  const ctX = Math.floor(w * 0.82);
  const ctY = hillY - 8;
  hctx.fillStyle = rgbStr(lerpRgb([214, 188, 148], [64, 58, 72], WINTER ? nf : ts.nightFactor));
  hctx.fillRect(ctX - 6, ctY - 7, 12, 9);
  hctx.fillStyle = rgbStr(lerpRgb([178, 74, 58], [66, 36, 48], WINTER ? nf : ts.nightFactor));
  hctx.fillRect(ctX - 8, ctY - 11, 16, 4);
  hctx.fillStyle = WINTER ? rgbStr(capCol) : (ts.nightFactor > 0.35 ? "#ffd466" : rgbStr(lerpRgb([84, 116, 136], [36, 46, 68], ts.nightFactor)));
  if (WINTER) {
    hctx.fillRect(ctX - 8, ctY - 13, 16, 3);
    hctx.fillRect(ctX + 3, ctY - 16, 3, 4); // snowy chimney
    hctx.fillStyle = nf > 0.35 ? "#ffd466" : rgbStr(lerpRgb([96, 128, 156], [36, 46, 68], nf));
  }
  hctx.fillRect(ctX - 4, ctY - 5, 3, 3);
  hctx.fillRect(ctX + 1, ctY - 5, 3, 3);

  const fenceY = h - 12;
  hctx.fillStyle = rgbStr(lerpRgb([106, 68, 38], [32, 24, 24], WINTER ? nf : ts.nightFactor));
  hctx.fillRect(0, fenceY + 3, w, 2);
  hctx.fillRect(0, fenceY + 7, w, 2);
  for (let x = 4; x < w; x += 16) {
    hctx.fillRect(x, fenceY, 3, 12);
  }
  if (WINTER) {
    hctx.fillStyle = rgbStr(capCol);
    hctx.fillRect(0, fenceY + 2, w, 1);
    for (let x = 4; x < w; x += 16) {
      hctx.fillRect(x, fenceY - 1, 3, 2);
    }
  }
}

export function drawBackdrop(ts, dt, timeSec) {
  const w = bgCanvas.width;
  const h = bgCanvas.height;
  const ctx = bgCtx;
  const isRoom = currentScene === "room_home";
  const minute = Math.floor(ts.second / 60);
  const key = `${isRoom ? "r" : "o"}:${w}x${h}:${isRoom ? 0 : minute}`;
  if (key !== bgCacheKey) {
    rebuildStaticBackdrop(ts, w, h, isRoom);
    bgCacheKey = key;
  }

  ctx.drawImage(bgSkyCache, 0, 0);

  // Cozy dark studio void behind cutaway house interior (Eastward mood)
  if (isRoom) {
    // Faint snowflakes drifting past the dark cozy window-void
    if (!REDUCED_MOTION) {
      if (WINTER) {
        ctx.fillStyle = "#e6f0ff";
        for (let i = 0; i < 16; i++) {
          const mx = Math.floor((i * 67 + Math.sin(timeSec * 0.5 + i * 1.7) * 6 + w * 2) % w);
          const my = Math.floor((i * 43 + timeSec * (3 + (i % 4) * 1.5)) % h);
          ctx.globalAlpha = 0.12 + 0.12 * Math.sin(timeSec * 1.2 + i * 1.1);
          ctx.fillRect(mx, my, i % 5 === 0 ? 2 : 1, i % 5 === 0 ? 2 : 1);
        }
        ctx.globalAlpha = 1;
      } else {
        for (let i = 0; i < 16; i++) {
          const mx = Math.floor(((i * 67 + timeSec * (1.2 + (i % 3) * 0.4)) % w));
          const my = Math.floor(((i * 43 + Math.sin(timeSec * 0.6 + i) * 5 + h) % h));
          const ma = 0.14 + 0.18 * Math.sin(timeSec * 1.4 + i * 1.1);
          ctx.fillStyle = `rgba(255, 224, 168, ${Math.max(0, ma).toFixed(2)})`;
          ctx.fillRect(mx, my, 1, 1);
        }
      }
    }
    return;
  }

  // Stars + occasional shooting star at night
  if (ts.nightFactor > 0.12) {
    ctx.fillStyle = "#fffad7";
    for (const st of bgStars) {
      const twinkle = REDUCED_MOTION ? 0.8 : 0.45 + 0.55 * Math.sin(timeSec * 2.4 + st.phase);
      if (twinkle <= 0) continue;
      ctx.globalAlpha = ts.nightFactor * twinkle;
      ctx.fillRect(Math.floor(st.x * w), Math.floor(st.y * h), st.size, st.size);
    }

    ctx.globalAlpha = 1;
    if (!REDUCED_MOTION && !shootingStar && Math.random() < dt * 0.12) {
      shootingStar = {
        x: (0.2 + Math.random() * 0.6) * w,
        y: (0.06 + Math.random() * 0.2) * h,
        vx: 95,
        vy: 42,
        life: 0.65
      };
    }
    if (shootingStar) {
      shootingStar.x += shootingStar.vx * dt;
      shootingStar.y += shootingStar.vy * dt;
      shootingStar.life -= dt;
      ctx.fillStyle = `rgba(255, 252, 224, ${Math.max(0, shootingStar.life * 1.4).toFixed(2)})`;
      for (let k = 0; k < 5; k++) {
        ctx.fillRect(Math.floor(shootingStar.x - k * 3), Math.floor(shootingStar.y - k * 1.3), 2, 1);
      }
      if (shootingStar.life <= 0) shootingStar = null;
    }
  }
  if (WINTER) {
    // Soft aurora ribbons at night (cached bands, gentle sway; static when reduced motion)
    if (ts.nightFactor > 0.5) {
      if (aurora.w !== w || aurora.h !== h) buildAurora(w, h);
      const bh = aurora.bandH;
      for (let i = 0; i < AURORA_BANDS.length; i++) {
        const b = AURORA_BANDS[i];
        const sway = REDUCED_MOTION ? 0 : Math.sin(timeSec * 0.25 + b.ph);
        const pulse = REDUCED_MOTION ? 0.8 : 0.7 + 0.3 * Math.sin(timeSec * 0.4 + b.ph * 1.3);
        ctx.globalAlpha = (ts.nightFactor - 0.5) * 2 * b.a * pulse;
        ctx.drawImage(aurora.canvas, 0, i * bh, w, bh, Math.round(sway * 3), Math.floor(h * b.y + sway * 2), w, bh);
      }
      ctx.globalAlpha = 1;
    }
  }

  // Drifting clouds tinted by sky
  const cloudCol = lerpRgb([255, 255, 255], ts.bot, 0.35 + ts.nightFactor * 0.45);
  ctx.fillStyle = rgbStr(cloudCol, 0.78 - ts.nightFactor * 0.35);
  for (const c of bgClouds) {
    if (!REDUCED_MOTION) {
      c.x += c.speed * dt;
      if (c.x > 1.15) c.x = -0.28;
    }
    const cx = Math.floor(c.x * w);
    const cy = Math.floor(c.y * h);
    ctx.fillRect(cx, cy + 3, c.w, 4);
    ctx.fillRect(cx + 4, cy, c.w - 8, 5);
    ctx.fillRect(cx + 8, cy - 2, Math.max(6, c.w - 16), 3);
  }

  // Daytime flying birds
  if (ts.nightFactor < 0.35) {
    ctx.fillStyle = rgbStr(lerpRgb([44, 62, 88], ts.top, 0.35));
    for (const b of bgBirds) {
      if (!REDUCED_MOTION) {
        b.x += b.speed * dt;
        if (b.x > 1.1) b.x = -0.12;
      }
      const bx = Math.floor(b.x * w);
      const by = Math.floor(b.y * h);
      const wing = Math.sin(timeSec * 8 + b.phase) > 0 ? -1 : 1;
      ctx.fillRect(bx - 2, by + wing, 2, 1);
      ctx.fillRect(bx, by, 1, 1);
      ctx.fillRect(bx + 1, by + wing, 2, 1);
    }
  }

  // Composite static horizon (mountains, hills, pines, windmill tower, cottage, fence)
  ctx.drawImage(bgHorizonCache, 0, 0);

  // Rotating windmill blades on left ridge
  const hillY = Math.floor(h * 0.74);
  const wmX = Math.floor(w * 0.16);
  const wmY = hillY - 11;
  const angle = REDUCED_MOTION ? 0.4 : timeSec * 0.65;
  ctx.fillStyle = rgbStr(lerpRgb([242, 224, 186], [130, 132, 148], ts.nightFactor));
  for (let b = 0; b < 4; b++) {
    const a = angle + b * (Math.PI / 2);
    for (let r = 1; r <= 9; r++) {
      ctx.fillRect(Math.round(wmX + Math.cos(a) * r), Math.round(wmY - 11 + Math.sin(a) * r), 1, 1);
    }
  }
  if (WINTER) {
    // Slow drifting snow in the foreground of the backdrop
    ctx.fillStyle = "#ffffff";
    const flakeAlpha = 0.5 + ts.nightFactor * 0.3;
    for (const f of bgFlakes) {
      if (!REDUCED_MOTION) {
        f.y += f.speed * dt;
        if (f.y > 1.02) { f.y = -0.02; }
      }
      const fx = Math.floor(f.x * w + (REDUCED_MOTION ? 0 : Math.sin(timeSec * 0.7 + f.phase) * 4));
      const fy = Math.floor(f.y * h);
      ctx.globalAlpha = flakeAlpha * (f.big ? 1 : 0.75);
      ctx.fillRect(fx, fy, f.big ? 2 : 1, f.big ? 2 : 1);
    }
    ctx.globalAlpha = 1;
  } else {
    // Nighttime fireflies in foreground
    if (ts.nightFactor > 0.35) {
      ctx.fillStyle = "#fff078";
      for (const ff of bgFireflies) {
        const glow = REDUCED_MOTION ? 0.7 : 0.3 + 0.7 * Math.abs(Math.sin(timeSec * 2 + ff.phase));
        const fx = Math.floor(ff.x * w + (REDUCED_MOTION ? 0 : Math.sin(timeSec + ff.phase) * 4));
        const fy = Math.floor(ff.y * h + (REDUCED_MOTION ? 0 : Math.cos(timeSec * 1.3 + ff.phase) * 3));
        ctx.globalAlpha = ts.nightFactor * glow;
        ctx.fillRect(fx, fy, 2, 2);
      }
      ctx.globalAlpha = 1;
    }
  }
}

// Twinkling snow glints on the pond bank (first seven) and the garden (the rest).
// Name/signature kept for render.js; world-space ctx.
export function drawFireflies(ctx, ts, timeSec, count = 14) {
  if (WINTER) {
    ctx.fillStyle = "#ffffff";
    const base = 0.45 + ts.nightFactor * 0.45;
    for (let i = 0; i < count; i++) {
      const baseX = i < 7 ? 402 + (i * 22) % 108 : 96 + (i * 29) % 162;
      const baseY = i < 7 ? 222 + (i * 19) % 94 : 226 + (i * 17) % 92;
      const tw = REDUCED_MOTION ? 0.7 : Math.sin(timeSec * 1.6 + i * 2.3);
      if (tw < 0.2) continue;
      const fx = Math.round(baseX + (REDUCED_MOTION ? 0 : Math.sin(timeSec * 0.3 + i) * 4));
      const fy = Math.round(baseY + (REDUCED_MOTION ? 0 : Math.cos(timeSec * 0.35 + i) * 3));
      ctx.globalAlpha = base * tw;
      ctx.fillRect(fx, fy, 2, 2);
      if (tw > 0.65) {
        ctx.globalAlpha = base * (tw - 0.4) * 0.8;
        ctx.fillRect(fx - 2, fy, 6, 2);
        ctx.fillRect(fx, fy - 2, 2, 6);
      }
    }
    ctx.globalAlpha = 1;
  } else {
    if (ts.nightFactor > 0.35) {
      for (let i = 0; i < count; i++) {
        const baseX = i < 7 ? 402 + (i * 22) % 108 : 96 + (i * 29) % 162;
        const baseY = i < 7 ? 222 + (i * 19) % 94 : 226 + (i * 17) % 92;
        const fx = Math.round(baseX + (REDUCED_MOTION ? 0 : Math.sin(timeSec * 1.4 + i) * 10));
        const fy = Math.round(baseY + (REDUCED_MOTION ? 0 : Math.cos(timeSec * 1.8 + i) * 7));
        const glow = REDUCED_MOTION ? 0.7 : 0.35 + 0.65 * Math.abs(Math.sin(timeSec * 2.5 + i));
        ctx.fillStyle = `rgba(255, 224, 96, ${(ts.nightFactor * glow * 0.28).toFixed(2)})`;
        ctx.fillRect(fx - 3, fy - 3, 8, 8);
        ctx.fillStyle = `rgba(255, 248, 160, ${(ts.nightFactor * glow).toFixed(2)})`;
        ctx.fillRect(fx, fy, 2, 2);
      }
    }
  }
}
