import { makeOffscreen, INK_OUTLINE, SPRITES } from "./terrain.js";
import { TILE, REDUCED_MOTION, BUILDINGS, TREES } from "../data/world.js";
import { ctx } from "../core/canvas.js";
import { drawPond } from "./pond.js";
import { progress } from "../core/profile.js";
import { WINTER, WINTER_PALETTE, lightColor } from "../data/season.js";

const SNOW = WINTER_PALETTE.snow;
const ICE = WINTER_PALETTE.ice;
const PINE = WINTER_PALETTE.pine;

// ---- Winter helpers (all painted into cached sprites, nothing per frame) ----
function snowCap(g, x, y, w, h = 3) {
  g.fillStyle = SNOW[2];
  g.fillRect(x, y, w, h);
  g.fillStyle = SNOW[1];
  g.fillRect(x, y, w, h - 1);
  g.fillStyle = SNOW[0];
  g.fillRect(x + 1, y, w - 2, 1);
  for (let bx = x + 3; bx < x + w - 6; bx += 13) g.fillRect(bx, y - 1, 6, 1);
  g.fillStyle = SNOW[3];
  g.fillRect(x + 2, y + h, w - 4, 1);
}

function icicles(g, x0, x1, y, seed) {
  for (let ix = x0; ix < x1; ix += 5) {
    const k = (ix * 7 + seed * 13) % 5;
    if (k === 4) continue;
    const len = 3 + k * 2;
    g.fillStyle = ICE[1];
    g.fillRect(ix, y, 2, len);
    g.fillStyle = ICE[0];
    g.fillRect(ix, y, 1, len - 1);
    g.fillStyle = ICE[3];
    g.fillRect(ix, y + len, 1, 1);
  }
}

function drift(g, x0, x1, yb, gapA, gapB) {
  for (let sx = x0; sx < x1; sx += 6) {
    if (sx + 7 > gapA && sx < gapB) continue;
    const hh = 3 + ((sx * 5) % 4);
    g.fillStyle = SNOW[1];
    g.fillRect(sx, yb - hh, 8, hh);
    g.fillStyle = SNOW[0];
    g.fillRect(sx + 1, yb - hh, 5, 1);
    g.fillStyle = SNOW[3];
    g.fillRect(sx, yb - 1, 8, 1);
  }
}

function wreath(g, cx, cy, holeCol) {
  g.fillStyle = INK_OUTLINE;
  g.fillRect(cx - 6, cy - 6, 12, 12);
  g.fillStyle = PINE[1];
  g.fillRect(cx - 5, cy - 5, 10, 10);
  g.fillStyle = holeCol;
  g.fillRect(cx - 2, cy - 2, 4, 4);
  g.fillStyle = PINE[3];
  g.fillRect(cx - 5, cy - 5, 4, 2);
  g.fillRect(cx + 2, cy + 1, 3, 2);
  g.fillStyle = PINE[0];
  g.fillRect(cx - 5, cy + 3, 6, 2);
  g.fillStyle = WINTER_PALETTE.red;
  g.fillRect(cx + 2, cy - 4, 2, 2);
  g.fillRect(cx - 5, cy, 2, 2);
  g.fillStyle = INK_OUTLINE;
  g.fillRect(cx - 4, cy + 4, 8, 5);
  g.fillStyle = WINTER_PALETTE.red;
  g.fillRect(cx - 3, cy + 5, 3, 3);
  g.fillRect(cx + 1, cy + 5, 3, 3);
  g.fillStyle = WINTER_PALETTE.gold;
  g.fillRect(cx - 1, cy + 5, 2, 2);
}

// ---- String lights: wire is cached with the facade, bulbs twinkle at runtime ----
function lightSpec(b) {
  const x = b.tx * TILE, y = b.ty * TILE, w = b.tw * TILE;
  switch (b.id) {
    case "home":  return { x0: x + 5, x1: x + w - 5, y: y + 41, swag: 24, sag: 3, step: 7 };
    case "shop":  return { x0: x + 6, x1: x + w - 6, y: y + 49, swag: 28, sag: 3, step: 7 };
    case "board": return { x0: x + 3, x1: x + w - 3, y: y + 19, swag: 20, sag: 2, step: 7 };
    case "crops": return { x0: x + 6, x1: x + w - 6, y: y + 2, swag: 32, sag: 2, step: 8 };
    case "mail":  return { x0: x + 5, x1: x + 27, y: y + 19, swag: 11, sag: 1, step: 6 };
    default: return null;
  }
}
const swagY = (s, px) => {
  const u = ((px - s.x0) % s.swag) / s.swag;
  return s.y + Math.round(s.sag * 4 * u * (1 - u));
};
function wireLights(g, b) {
  const s = lightSpec(b);
  if (!s) return;
  g.fillStyle = "#2a211a";
  for (let px = s.x0; px <= s.x1; px++) g.fillRect(px, swagY(s, px), 1, 1);
}
const BUILDING_LIGHTS = new Map();
if (WINTER) {
  for (const b of BUILDINGS) {
    const s = lightSpec(b);
    if (!s) continue;
    const pts = [];
    for (let px = s.x0; px <= s.x1; px += s.step) pts.push({ x: px, y: swagY(s, px) });
    BUILDING_LIGHTS.set(b.id, pts);
  }
}

// ---- Hero Christmas tree (same 76x80 footprint / anchor as the old oak) ----
const TREE_W = 76, TREE_H = 80, TREE_CX = 38;
const TIERS = [[9, 27, 3, 16], [21, 43, 5, 23], [36, 60, 7, 30]];
const tierHalf = (t, y) => Math.round(t[2] + (t[3] - t[2]) * (y - t[0]) / (t[1] - t[0]));
const TREE_LIGHTS = [];
if (WINTER) {
  for (const t of TIERS) {
    for (const f of [0.34, 0.7]) {
      const y = Math.round(t[0] + (t[1] - t[0]) * f);
      const hw = tierHalf(t, y);
      for (const u of [-0.72, -0.24, 0.24, 0.72]) {
        TREE_LIGHTS.push({ x: TREE_CX + Math.round(u * hw), y: y + (Math.abs(u) < 0.5 ? 2 : 0) });
      }
    }
  }
}
const OAK = TREES.find((t) => t.kind === "oak") || { x: 240, y: 102 };

function buildXmasTree() {
  const c = makeOffscreen(TREE_W, TREE_H);
  const g = c.getContext("2d");
  const cx = TREE_CX;
  // Shadow + trunk
  g.fillStyle = "rgba(60, 86, 130, 0.32)";
  g.fillRect(cx - 32, 64, 64, 9);
  g.fillRect(cx - 24, 72, 48, 3);
  g.fillStyle = INK_OUTLINE;
  g.fillRect(cx - 6, 55, 12, 17);
  g.fillStyle = WINTER_PALETTE.trunk;
  g.fillRect(cx - 4, 56, 8, 15);
  g.fillStyle = "#7a4d2e";
  g.fillRect(cx - 4, 56, 2, 15);
  // Tiers: outline pass then fill pass
  for (const t of TIERS) for (let y = t[0]; y <= t[1]; y++) {
    const hw = tierHalf(t, y);
    g.fillStyle = INK_OUTLINE;
    g.fillRect(cx - hw - 1, y, 2 * hw + 2, 1);
  }
  for (const t of TIERS) {
    g.fillStyle = INK_OUTLINE;
    g.fillRect(cx - t[3] - 1, t[1] + 1, 2 * t[3] + 2, 1);
    for (let y = t[0]; y <= t[1]; y++) {
      const hw = tierHalf(t, y);
      const rel = y - t[0];
      g.fillStyle = y > t[1] - 3 ? PINE[0] : PINE[1];
      g.fillRect(cx - hw, y, 2 * hw, 1);
      g.fillStyle = PINE[2];
      g.fillRect(cx - hw, y, Math.max(1, Math.round(hw * 0.35)), 1);
      if (rel % 5 === 2) {
        g.fillStyle = PINE[3];
        g.fillRect(cx - hw + 2, y, 3, 1);
      }
      // Snow: deep cap on top of each tier, patches draping the branches
      if (rel < 5 || (rel < 9 && ((y * 3 + hw) % 4 !== 0))) {
        const sw = Math.max(1, Math.round(hw * (rel < 5 ? 1 : 0.7)) );
        g.fillStyle = rel < 3 ? SNOW[0] : SNOW[1];
        g.fillRect(cx - sw, y, 2 * sw, 1);
      }
    }
    // Scalloped snow along the hem of the tier
    for (let sx = -t[3] + 2; sx < t[3] - 3; sx += 9) {
      g.fillStyle = SNOW[1];
      g.fillRect(cx + sx, t[1] - 2, 6, 2);
      g.fillStyle = SNOW[0];
      g.fillRect(cx + sx + 1, t[1] - 2, 3, 1);
    }
  }
  // Gold garland swags
  for (const t of TIERS) {
    const y0 = Math.round(t[0] + (t[1] - t[0]) * 0.5);
    for (let k = -1; k <= 1; k += 2) {
      for (let i = 0; i <= 10; i++) {
        const u = i / 10;
        const y = y0 + Math.round(5 * 4 * u * (1 - u)) - 2;
        const hw = tierHalf(t, y);
        const px = k < 0 ? cx - Math.round(hw * (1 - u * 0.95)) : cx + Math.round(hw * (1 - u * 0.95));
        if (Math.abs(px - cx) >= hw - 1) continue;
        g.fillStyle = i % 2 ? WINTER_PALETTE.gold : WINTER_PALETTE.goldWarm;
        g.fillRect(px, y, 2, 2);
      }
    }
  }
  // Baubles
  const bauble = [WINTER_PALETTE.red, WINTER_PALETTE.gold, "#5ab8ff", WINTER_PALETTE.red, "#ff8fd0"];
  let bi = 0;
  for (const t of TIERS) {
    for (const f of [0.52, 0.88]) {
      const y = Math.round(t[0] + (t[1] - t[0]) * f);
      const hw = tierHalf(t, y);
      for (const u of [-0.55, 0.02, 0.58]) {
        if (f > 0.8 && u === 0.02) continue;
        const bx = cx + Math.round(u * hw);
        const col = bauble[bi++ % bauble.length];
        g.fillStyle = INK_OUTLINE;
        g.fillRect(bx - 3, y - 1, 6, 6);
        g.fillStyle = col;
        g.fillRect(bx - 2, y, 4, 4);
        g.fillStyle = "#ffffff";
        g.fillRect(bx - 2, y, 1, 1);
      }
    }
  }
  // Star on top
  const star = [
    "....#....",
    "...###...",
    "#########",
    ".#######.",
    "..#####..",
    ".###.###.",
    ".##...##."
  ];
  for (const [col, ox, oy] of [[INK_OUTLINE, -1, 0], [INK_OUTLINE, 1, 0], [INK_OUTLINE, 0, -1], [INK_OUTLINE, 0, 1], [WINTER_PALETTE.gold, 0, 0]]) {
    g.fillStyle = col;
    for (let r = 0; r < star.length; r++) for (let q = 0; q < 9; q++) {
      if (star[r][q] === "#") g.fillRect(cx - 4 + q + ox, 2 + r + oy, 1, 1);
    }
  }
  g.fillStyle = "#fff6c4";
  g.fillRect(cx - 1, 4, 2, 3);
  // Gifts under the tree
  const gifts = [
    [cx - 31, 61, 11, 9, WINTER_PALETTE.red, WINTER_PALETTE.gold],
    [cx - 18, 65, 8, 6, "#3a7fc4", "#fff3d6"],
    [cx + 17, 63, 10, 8, WINTER_PALETTE.green, WINTER_PALETTE.red],
    [cx + 8, 66, 7, 6, WINTER_PALETTE.gold, WINTER_PALETTE.red]
  ];
  for (const [gx, gy, gw, gh, col, rib] of gifts) {
    g.fillStyle = INK_OUTLINE;
    g.fillRect(gx - 1, gy - 1, gw + 2, gh + 2);
    g.fillStyle = col;
    g.fillRect(gx, gy, gw, gh);
    g.fillStyle = rib;
    g.fillRect(gx + (gw >> 1) - 1, gy, 2, gh);
    g.fillRect(gx, gy + (gh >> 1) - 1, gw, 2);
    g.fillRect(gx + (gw >> 1) - 2, gy - 2, 2, 2);
    g.fillRect(gx + (gw >> 1) + 1, gy - 2, 2, 2);
    g.fillStyle = SNOW[0];
    g.fillRect(gx, gy, gw, 1);
  }
  // Snow mound around the base
  for (let sx = cx - 36; sx < cx + 34; sx += 7) {
    const hh = 2 + ((sx * 3 + 100) % 3);
    g.fillStyle = SNOW[1];
    g.fillRect(sx, 72 - hh, 8, hh + 1);
    g.fillStyle = SNOW[0];
    g.fillRect(sx + 1, 72 - hh, 5, 1);
  }
  return c;
}
let xmasTree = null;

// Snow-covered copies of the cached pine / bush sprites (green top surfaces turn white).
const snowyCache = new Map();
function snowify(src) {
  const w = src.width, h = src.height;
  const c = makeOffscreen(w, h);
  const g = c.getContext("2d");
  g.drawImage(src, 0, 0);
  let img;
  try { img = g.getImageData(0, 0, w, h); } catch { return src; }
  const d = img.data;
  const orig = new Uint8ClampedArray(d);
  const green = (px, py) => {
    if (px < 0 || py < 0 || px >= w || py >= h) return false;
    const i = (py * w + px) * 4;
    return orig[i + 3] > 200 && orig[i + 1] > orig[i] + 6 && orig[i + 1] >= orig[i + 2];
  };
  for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) {
    if (!green(px, py)) continue;
    let k = 0;
    while (k < 6 && green(px, py - 1 - k)) k++;
    const hash = (px * 7 + py * 13) % 11;
    let col = null;
    if (k <= 1) col = [244, 249, 255];
    else if (k === 2) col = hash < 8 ? [225, 238, 250] : [244, 249, 255];
    else if (k === 3) col = hash < 5 ? [198, 219, 238] : null;
    else if (hash === 0) col = [225, 238, 250];
    if (!col) continue;
    const i = (py * w + px) * 4;
    d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2];
  }
  g.putImageData(img, 0, 0);
  return c;
}
function snowySprite(kind) {
  let s = snowyCache.get(kind);
  if (!s) {
    s = snowify(SPRITES[kind]);
    snowyCache.set(kind, s);
  }
  return s;
}

// World-space bulb list for render.js glow pass: [{ x, y, i }].
export const STRING_LIGHTS = [];
if (WINTER) {
  {
    let off = 0;
    for (const pts of BUILDING_LIGHTS.values()) {
      pts.forEach((p, i) => STRING_LIGHTS.push({ x: p.x, y: p.y + 1, i: i + off }));
      off += 2;
    }
    TREE_LIGHTS.forEach((p, i) => STRING_LIGHTS.push({
      x: OAK.x - 38 + p.x, y: OAK.y - 68 + p.y, i: i + 1
    }));
  }
}

function drawBulbs(g, pts, offset, timeSec) {
  for (let i = 0; i < pts.length; i++) {
    const on = REDUCED_MOTION || Math.sin(timeSec * 3.2 + i * 2.1 + offset) > -0.55;
    g.fillStyle = on ? lightColor(i + offset, timeSec, REDUCED_MOTION) : "#3b332a";
    g.fillRect(pts[i].x - 1, pts[i].y + 1, 2, 2);
  }
}

function paintBuilding(ctx, b, ts, timeSec, isNearby, isQuestTarget) {
  const x = b.tx * TILE;
  const y = b.ty * TILE;
  const w = b.tw * TILE;
  const h = b.th * TILE;
  const night = ts.nightFactor;

  if (b.id === "home") {
    // Soft ground contact shadow
    ctx.fillStyle = WINTER ? "rgba(60, 86, 130, 0.32)" : "rgba(18, 38, 18, 0.34)";
    ctx.fillRect(x + 2, y + h - 6, w - 2, 11);
    ctx.fillRect(x + 6, y + h + 3, w - 10, 4);

    // Brick chimney with dark outline + layered pixel smoke
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(x + w - 31, y + 1, 18, 28);
    ctx.fillStyle = "#8a4232";
    ctx.fillRect(x + w - 29, y + 3, 14, 24);
    ctx.fillStyle = "#b35b44";
    ctx.fillRect(x + w - 29, y + 3, 14, 4);
    ctx.fillRect(x + w - 27, y + 9, 5, 3);
    ctx.fillRect(x + w - 21, y + 14, 5, 3);
    ctx.fillRect(x + w - 27, y + 19, 6, 3);
    ctx.fillStyle = "#5c291e";
    ctx.fillRect(x + w - 30, y + 1, 16, 2);
    // Cottage body outline + cream plaster walls + stone foundation
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(x + 6, y + 34, w - 12, h - 32);
    ctx.fillStyle = "#efd6a6";
    ctx.fillRect(x + 8, y + 36, w - 16, h - 36);
    // Warm eave overhang shadow cast on upper wall
    ctx.fillStyle = "#c99f67";
    ctx.fillRect(x + 8, y + 36, w - 16, 6);
    // Corner timber beams
    ctx.fillStyle = "#7a4724";
    ctx.fillRect(x + 8, y + 36, 5, h - 46);
    ctx.fillRect(x + w - 13, y + 36, 5, h - 46);
    ctx.fillStyle = "#a36738";
    ctx.fillRect(x + 9, y + 36, 2, h - 46);
    ctx.fillRect(x + w - 12, y + 36, 2, h - 46);
    // Cobblestone foundation
    ctx.fillStyle = "#77746d";
    ctx.fillRect(x + 8, y + h - 11, w - 16, 11);
    ctx.fillStyle = "#9c988e";
    for (let sx = x + 10; sx < x + w - 14; sx += 12) {
      ctx.fillRect(sx, y + h - 9, 9, 4);
      ctx.fillRect(sx + 4, y + h - 4, 7, 3);
    }

    // Layered 16-bit scalloped terracotta shingle roof
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(x + 1, y + 17, w - 2, 23);
    ctx.fillRect(x + 5, y + 9, w - 10, 12);
    ctx.fillRect(x + 12, y + 4, w - 24, 8);

    ctx.fillStyle = "#8a2d24";
    ctx.fillRect(x + 3, y + 19, w - 6, 19);
    ctx.fillStyle = "#b84334";
    ctx.fillRect(x + 5, y + 15, w - 10, 18);
    ctx.fillStyle = "#d45a44";
    ctx.fillRect(x + 8, y + 10, w - 16, 12);
    ctx.fillStyle = "#eb7e5d";
    ctx.fillRect(x + 14, y + 6, w - 28, 6);
    ctx.fillStyle = "#f7a57c";
    ctx.fillRect(x + 18, y + 6, w - 36, 2);

    // Scalloped shingle rows for 16-bit texture
    for (let row = 0; row < 3; row++) {
      const ry = y + 13 + row * 8;
      const pad = 10 - row * 3;
      for (let rx = x + pad; rx < x + w - pad - 6; rx += 10) {
        ctx.fillStyle = row === 2 ? "#73231b" : "#963327";
        ctx.fillRect(rx, ry + 5, 8, 2);
        ctx.fillStyle = row === 0 ? "#f08d6c" : "#de694f";
        ctx.fillRect(rx + 2, ry + 1, 5, 2);
      }
    }
    if (WINTER) {
      // Winter: snow on every roof step, chimney cap, icicles under the eave
      snowCap(ctx, x + 14, y + 4, w - 28, 4);
      snowCap(ctx, x + 8, y + 9, w - 16, 4);
      snowCap(ctx, x + 5, y + 15, w - 10, 4);
      snowCap(ctx, x + 3, y + 20, w - 6, 4);
      snowCap(ctx, x + w - 30, y - 1, 16, 3);
      icicles(ctx, x + 5, x + w - 5, y + 40, 1);
      wireLights(ctx, b);
    }

    // Recessed timber door + stone doorstep
    ctx.fillStyle = "#b8b3a4";
    ctx.fillRect(x + w / 2 - 14, y + h - 3, 28, 5);
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(x + w / 2 - 13, y + h - 33, 26, 33);
    ctx.fillStyle = isNearby ? "#b36f36" : "#804921";
    ctx.fillRect(x + w / 2 - 11, y + h - 31, 22, 31);
    ctx.fillStyle = isNearby ? "#cc8445" : "#9c5c2c";
    ctx.fillRect(x + w / 2 - 9, y + h - 29, 8, 27);
    ctx.fillRect(x + w / 2 + 1, y + h - 29, 8, 27);
    ctx.fillStyle = "#5c3014";
    ctx.fillRect(x + w / 2 - 1, y + h - 31, 2, 31);
    ctx.fillStyle = "#ffd65c";
    ctx.fillRect(x + w / 2 + 5, y + h - 17, 3, 3);
    if (WINTER) {
      wreath(ctx, x + w / 2, y + h - 22, isNearby ? "#b36f36" : "#804921");
    }

    // Porch lantern beside door
    const lx = x + w / 2 + 16;
    const ly = y + h - 27;
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(lx - 1, ly - 1, 7, 9);
    ctx.fillStyle = night > 0.25 ? "#ffe37a" : "#c7d4d9";
    ctx.fillRect(lx, ly + 1, 5, 5);

    // Framed multipane windows + cute blooming flower boxes
    const winCol = night > 0.28 ? "#ffd769" : (WINTER ? "#f2c46a" : "#7ec4e6");
    const winHi = night > 0.28 ? "#fff3b0" : (WINTER ? "#ffe9a8" : "#bfe8fa");
    for (const wx of [x + 17, x + w - 37]) {
      ctx.fillStyle = INK_OUTLINE;
      ctx.fillRect(wx - 2, y + 46, 22, 19);
      ctx.fillStyle = "#6e3d1d";
      ctx.fillRect(wx - 1, y + 47, 20, 17);
      ctx.fillStyle = winCol;
      ctx.fillRect(wx + 1, y + 49, 16, 13);
      ctx.fillStyle = winHi;
      ctx.fillRect(wx + 2, y + 50, 5, 4);
      ctx.fillStyle = "#593016";
      ctx.fillRect(wx + 8, y + 49, 2, 13);
      ctx.fillRect(wx + 1, y + 55, 16, 2);
      // Wooden window flower box
      ctx.fillStyle = INK_OUTLINE;
      ctx.fillRect(wx - 3, y + 63, 24, 8);
      ctx.fillStyle = "#8a4f28";
      ctx.fillRect(wx - 2, y + 65, 22, 5);
      ctx.fillStyle = WINTER ? PINE[1] : "#3d8c37";
      ctx.fillRect(wx - 1, y + 61, 20, 4);
      ctx.fillStyle = WINTER ? WINTER_PALETTE.red : "#ff6b8a";
      ctx.fillRect(wx + 1, y + 60, WINTER ? 3 : 4, 3);
      ctx.fillRect(wx + 13, y + 60, WINTER ? 3 : 4, 3);
      ctx.fillStyle = WINTER ? SNOW[0] : "#ffe066";
      if (WINTER) {
        ctx.fillRect(wx + 4, y + 59, 8, 2);
        ctx.fillRect(wx + 15, y + 60, 4, 1);
        // Snow on the window lintel
        ctx.fillStyle = SNOW[1];
        ctx.fillRect(wx - 3, y + 44, 24, 3);
        ctx.fillStyle = SNOW[3];
        ctx.fillRect(wx - 2, y + 47, 22, 1);
      } else {
        ctx.fillRect(wx + 7, y + 59, 4, 3);
      }
    }
    if (WINTER) {
      drift(ctx, x + 2, x + w, y + h + 1, x + w / 2 - 17, x + w / 2 + 17);
    }
  } else if (b.id === "shop") {
    // Soft ground shadow
    ctx.fillStyle = WINTER ? "rgba(60, 86, 130, 0.32)" : "rgba(18, 38, 18, 0.34)";
    ctx.fillRect(x + 2, y + h - 6, w - 2, 11);
    ctx.fillRect(x + 6, y + h + 3, w - 10, 4);

    // Cream café walls + stone trim + outline
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(x + 6, y + 32, w - 12, h - 30);
    ctx.fillStyle = "#f5e3ba";
    ctx.fillRect(x + 8, y + 34, w - 16, h - 34);
    // Side wood trim
    ctx.fillStyle = "#6e4225";
    ctx.fillRect(x + 8, y + 34, 4, h - 43);
    ctx.fillRect(x + w - 12, y + 34, 4, h - 43);
    // Warm brick base
    ctx.fillStyle = "#8c573c";
    ctx.fillRect(x + 8, y + h - 10, w - 16, 10);
    ctx.fillStyle = "#ab6f4e";
    for (let bx = x + 10; bx < x + w - 14; bx += 14) {
      ctx.fillRect(bx, y + h - 8, 10, 3);
      ctx.fillRect(bx + 5, y + h - 4, 8, 3);
    }

    // Espresso wood shingled roof with outline
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(x + 2, y + 12, w - 4, 24);
    ctx.fillRect(x + 8, y + 6, w - 16, 10);
    ctx.fillStyle = "#543320";
    ctx.fillRect(x + 4, y + 14, w - 8, 20);
    ctx.fillStyle = "#73472c";
    ctx.fillRect(x + 8, y + 10, w - 16, 12);
    ctx.fillStyle = "#915d3b";
    ctx.fillRect(x + 12, y + 8, w - 24, 5);
    if (WINTER) {
      snowCap(ctx, x + 12, y + 6, w - 24, 4);
      snowCap(ctx, x + 5, y + 13, w - 10, 4);
      snowCap(ctx, x + 3, y + 20, w - 6, 3);
    }

    // Striped scalloped café awning + shadow cast on wall
    ctx.fillStyle = "rgba(40, 20, 10, 0.25)";
    ctx.fillRect(x + 8, y + 46, w - 16, 5);
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(x + 5, y + 32, w - 10, 16);
    for (let i = 0; i < 8; i++) {
      const ax = x + 7 + i * 14;
      const red = i % 2 === 0;
      ctx.fillStyle = red ? "#d6523b" : "#fff5de";
      ctx.fillRect(ax, y + 34, 14, 10);
      ctx.fillStyle = red ? "#a63826" : "#e3d1ab";
      ctx.fillRect(ax + 1, y + 44, 12, 3);
    }
    if (WINTER) {
      icicles(ctx, x + 6, x + w - 6, y + 48, 2);
      wireLights(ctx, b);
    }

    // Café door with glass pane
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(x + 18, y + h - 33, 24, 33);
    ctx.fillStyle = isNearby ? "#9e6130" : "#6e401f";
    ctx.fillRect(x + 20, y + h - 31, 20, 31);
    ctx.fillStyle = night > 0.28 ? "#ffda73" : "#95d0eb";
    ctx.fillRect(x + 24, y + h - 27, 12, 11);
    ctx.fillStyle = "#ffd65c";
    ctx.fillRect(x + 35, y + h - 14, 3, 3);
    if (WINTER) {
      wreath(ctx, x + 30, y + h - 25, "#6e401f");
    }

    // Large café display window with cozy interior shelf silhouettes
    const winCol = night > 0.28 ? "#ffd769" : (WINTER ? "#f2c46a" : "#92cde8");
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(x + 50, y + 51, 60, 27);
    ctx.fillStyle = "#693b1c";
    ctx.fillRect(x + 52, y + 53, 56, 23);
    ctx.fillStyle = winCol;
    ctx.fillRect(x + 55, y + 56, 50, 17);
    // Interior bottles/cups silhouettes + diagonal glass sheen
    ctx.fillStyle = night > 0.28 ? "#c77a28" : (WINTER ? "#c58a3a" : "#5e9eb8");
    ctx.fillRect(x + 55, y + 66, 50, 2);
    ctx.fillRect(x + 60, y + 61, 4, 5);
    ctx.fillRect(x + 67, y + 62, 5, 4);
    ctx.fillRect(x + 84, y + 60, 4, 6);
    ctx.fillRect(x + 92, y + 62, 6, 4);
    ctx.fillStyle = night > 0.28 ? "rgba(255,250,210,0.55)" : "rgba(255,255,255,0.45)";
    ctx.fillRect(x + 58, y + 57, 10, 3);
    ctx.fillRect(x + 74, y + 57, 6, 2);

    // Lit bar sign
    ctx.save();
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(x + w / 2 - 24, y + 11, 48, 17);
    ctx.fillStyle = "#ae6438";
    ctx.fillRect(x + w / 2 - 22, y + 13, 44, 13);
    ctx.fillStyle = "#392031";
    ctx.fillRect(x + w / 2 - 21, y + 14, 42, 11);
    ctx.fillStyle = "#ffe593";
    ctx.textAlign = "center";
    ctx.font = "bold 10px monospace";
    ctx.fillText("• BAR •", x + w / 2, y + 23);
    ctx.restore();

    // Little chalkboard menu A-frame & potted plant beside café entrance
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(x + 2, y + h - 15, 13, 15);
    ctx.fillStyle = "#8a5229";
    ctx.fillRect(x + 3, y + h - 14, 11, 13);
    ctx.fillStyle = "#2b3833";
    ctx.fillRect(x + 5, y + h - 12, 7, 8);
    ctx.fillStyle = "#f7e9c6";
    ctx.fillRect(x + 6, y + h - 10, 5, 1);
    ctx.fillRect(x + 6, y + h - 7, 4, 1);

    // Potted plant on right corner
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(x + w - 16, y + h - 13, 12, 13);
    ctx.fillStyle = "#b85535";
    ctx.fillRect(x + w - 14, y + h - 7, 8, 6);
    ctx.fillStyle = "#3f9c3d";
    ctx.fillRect(x + w - 15, y + h - 12, 10, 5);
    ctx.fillStyle = WINTER ? PINE[3] : "#76d156";
    ctx.fillRect(x + w - 13, y + h - 13, 6, 3);
    if (WINTER) {
      ctx.fillStyle = WINTER_PALETTE.red;
      ctx.fillRect(x + w - 11, y + h - 11, 2, 2);
      ctx.fillStyle = SNOW[0];
      ctx.fillRect(x + w - 15, y + h - 13, 4, 2);
      // Snow on window ledge, chalkboard and foundation
      ctx.fillStyle = SNOW[1];
      ctx.fillRect(x + 48, y + 48, 64, 3);
      ctx.fillRect(x + 2, y + h - 17, 13, 2);
      drift(ctx, x + 2, x + w, y + h + 1, x + 16, x + 44);
    }
  } else if (b.id === "board") {
    // Ground shadow
    ctx.fillStyle = WINTER ? "rgba(60, 86, 130, 0.32)" : "rgba(18, 38, 18, 0.34)";
    ctx.fillRect(x + 6, y + h - 6, w - 12, 9);
    // Outlined timber posts
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(x + 10, y + 16, 10, h - 16);
    ctx.fillRect(x + w - 20, y + 16, 10, h - 16);
    ctx.fillStyle = "#6e3f1f";
    ctx.fillRect(x + 12, y + 18, 6, h - 18);
    ctx.fillRect(x + w - 18, y + 18, 6, h - 18);
    ctx.fillStyle = "#965b30";
    ctx.fillRect(x + 12, y + 18, 2, h - 20);
    ctx.fillRect(x + w - 18, y + 18, 2, h - 20);

    // Corkboard frame & parchment notes
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(x + 7, y + 16, w - 14, 32);
    ctx.fillStyle = "#7a4722";
    ctx.fillRect(x + 9, y + 18, w - 18, 28);
    ctx.fillStyle = "#b87c44";
    ctx.fillRect(x + 12, y + 21, w - 24, 22);
    // Pinned notes with text lines & pins
    ctx.fillStyle = "#fff8dc";
    ctx.fillRect(x + 15, y + 24, 14, 15);
    ctx.fillStyle = "#d4c392";
    ctx.fillRect(x + 17, y + 28, 10, 2);
    ctx.fillRect(x + 17, y + 32, 8, 2);
    ctx.fillStyle = "#d9f4ba";
    ctx.fillRect(x + 33, y + 26, 15, 12);
    ctx.fillStyle = "#9fc47a";
    ctx.fillRect(x + 35, y + 30, 10, 2);
    ctx.fillRect(x + 35, y + 34, 7, 2);
    ctx.fillStyle = "#e0483d";
    ctx.fillRect(x + 21, y + 23, 3, 3);
    ctx.fillStyle = "#4b89d9";
    ctx.fillRect(x + 39, y + 25, 3, 3);

    // Outlined shingled little roof
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(x + 2, y + 5, w - 4, 14);
    ctx.fillRect(x + 6, y + 1, w - 12, 6);
    ctx.fillStyle = "#8a4229";
    ctx.fillRect(x + 4, y + 7, w - 8, 10);
    ctx.fillStyle = "#b55d3b";
    ctx.fillRect(x + 8, y + 3, w - 16, 7);
    ctx.fillStyle = "#d97a52";
    ctx.fillRect(x + 12, y + 3, w - 24, 2);
    if (WINTER) {
      snowCap(ctx, x + 7, y + 1, w - 14, 4);
      snowCap(ctx, x + 3, y + 8, w - 6, 3);
      icicles(ctx, x + 4, x + w - 4, y + 18, 3);
      wireLights(ctx, b);
      // Snow along the top of the corkboard + drifts at the posts
      ctx.fillStyle = SNOW[1];
      ctx.fillRect(x + 9, y + 46, w - 18, 2);
      drift(ctx, x + 6, x + w - 4, y + h + 2, -1, -1);
    }

    // Small hanging side lantern
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(x + w - 9, y + 18, 6, 8);
    ctx.fillStyle = night > 0.25 ? "#ffe275" : "#ccd8db";
    ctx.fillRect(x + w - 8, y + 20, 4, 4);
  } else if (b.id === "crops") {
    // Ground shadow + outlined rustic timber raised-bed garden
    ctx.fillStyle = WINTER ? "rgba(60, 86, 130, 0.3)" : "rgba(18, 38, 18, 0.3)";
    ctx.fillRect(x + 2, y + 10, w - 4, h - 10);
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(x + 2, y + 4, w - 4, h - 8);
    ctx.fillStyle = "#8a5229";
    ctx.fillRect(x + 4, y + 6, w - 8, h - 12);
    ctx.fillStyle = "#b3733e";
    ctx.fillRect(x + 4, y + 6, w - 8, 3);
    // Rich dark-loam interior bed
    ctx.fillStyle = "#5c371c";
    ctx.fillRect(x + 9, y + 11, w - 18, h - 22);

    // Corner fence posts on bed frame
    for (const [cxp, cyp] of [[x + 2, y + 3], [x + w - 9, y + 3], [x + 2, y + h - 11], [x + w - 9, y + h - 11]]) {
      ctx.fillStyle = INK_OUTLINE;
      ctx.fillRect(cxp, cyp, 7, 8);
      ctx.fillStyle = "#c7894c";
      ctx.fillRect(cxp + 1, cyp + 1, 5, 5);
    }

    for (let r = 0; r < 3; r++) {
      const ry = y + 16 + r * 24;
      ctx.fillStyle = "#7a4a26";
      ctx.fillRect(x + 13, ry, w - 26, 16);
      ctx.fillStyle = "#945f36";
      ctx.fillRect(x + 15, ry + 2, w - 30, 10);
      for (let c = 0; c < 6; c++) {
        const cxp = x + 21 + c * 21;
        if (r === 0) {
          // Detailed 16-bit sunflower stems (swaying flower heads drawn live below)
          ctx.fillStyle = "#265924";
          ctx.fillRect(cxp + 3, ry + 5, 4, 9);
          ctx.fillStyle = "#48a63f";
          ctx.fillRect(cxp + 4, ry + 6, 2, 7);
          ctx.fillRect(cxp + 1, ry + 8, 3, 2);
        } else if (r === 1) {
          // Lush strawberry bushes with blossoms & ruby berries
          ctx.fillStyle = "#1d4f22";
          ctx.fillRect(cxp - 1, ry + 2, 13, 10);
          ctx.fillStyle = "#3f9c3d";
          ctx.fillRect(cxp, ry + 2, 11, 8);
          ctx.fillStyle = "#74cc54";
          ctx.fillRect(cxp + 1, ry + 2, 7, 3);
          ctx.fillStyle = "#e6394c";
          ctx.fillRect(cxp + 2, ry + 7, 4, 4);
          ctx.fillRect(cxp + 7, ry + 6, 4, 4);
          ctx.fillStyle = "#ff9ea8";
          ctx.fillRect(cxp + 2, ry + 7, 2, 2);
          ctx.fillStyle = "#fff8dc";
          ctx.fillRect(cxp + 5, ry + 3, 2, 2);
        } else {
          // Carrot roots in soil (feathery tops drawn live below)
          ctx.fillStyle = INK_OUTLINE;
          ctx.fillRect(cxp + 2, ry + 5, 7, 8);
          ctx.fillStyle = "#f27d24";
          ctx.fillRect(cxp + 3, ry + 5, 5, 7);
          ctx.fillStyle = "#ffad52";
          ctx.fillRect(cxp + 3, ry + 5, 2, 5);
        }
      }
    }
    if (WINTER) {
      // Winter: snow rim on the frame, drifts across the soil, caps on the posts
      ctx.fillStyle = SNOW[1];
      ctx.fillRect(x + 4, y + 5, w - 8, 2);
      for (let sx = x + 10; sx < x + w - 14; sx += 17) {
        ctx.fillRect(sx, y + 12, 9, 3);
        ctx.fillRect(sx + 6, y + h - 14, 8, 2);
      }
      ctx.fillStyle = SNOW[0];
      for (const [cxp, cyp] of [[x + 2, y + 3], [x + w - 9, y + 3], [x + 2, y + h - 11], [x + w - 9, y + h - 11]]) {
        ctx.fillRect(cxp, cyp - 1, 7, 3);
      }
      wireLights(ctx, b);
    }

    // Cute wooden garden sign at top entrance
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(x + 75, y - 5, 6, 13);
    ctx.fillRect(x + 66, y - 12, 24, 12);
    ctx.fillStyle = "#7d4924";
    ctx.fillRect(x + 77, y - 3, 2, 10);
    ctx.fillStyle = "#f3d595";
    ctx.fillRect(x + 68, y - 10, 20, 8);
    ctx.fillStyle = "#48a142";
    ctx.fillRect(x + 76, y - 8, 4, 4);
    ctx.fillStyle = "#ffd23f";
    ctx.fillRect(x + 77, y - 9, 2, 2);
    if (WINTER) {
      ctx.fillStyle = SNOW[0];
      ctx.fillRect(x + 66, y - 13, 24, 3);
    }

    // Tiny metallic watering can sitting on bottom-right corner
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(x + w - 22, y + h - 14, 12, 9);
    ctx.fillStyle = "#5c94b8";
    ctx.fillRect(x + w - 20, y + h - 12, 8, 6);
    ctx.fillStyle = "#91c9eb";
    ctx.fillRect(x + w - 20, y + h - 12, 8, 2);
    ctx.fillRect(x + w - 12, y + h - 11, 3, 2);
  } else if (b.id === "mail") {
    ctx.fillStyle = WINTER ? "rgba(60, 86, 130, 0.32)" : "rgba(18, 38, 18, 0.34)";
    ctx.fillRect(x + 6, y + h - 5, 20, 7);
    // Outlined post + rounded classic blue mailbox
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(x + 12, y + 14, 8, 18);
    ctx.fillStyle = "#7a4722";
    ctx.fillRect(x + 14, y + 15, 4, 16);
    ctx.fillStyle = "#a36738";
    ctx.fillRect(x + 14, y + 15, 2, 15);

    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(x + 4, y + 2, 24, 16);
    ctx.fillRect(x + 7, y, 18, 4);
    ctx.fillStyle = "#3c6ba8";
    ctx.fillRect(x + 6, y + 4, 20, 12);
    ctx.fillStyle = "#5c92d4";
    ctx.fillRect(x + 8, y + 2, 16, 6);
    ctx.fillStyle = "#94c3f5";
    ctx.fillRect(x + 9, y + 3, 12, 2);
    ctx.fillStyle = "#264673";
    ctx.fillRect(x + 7, y + 8, 10, 2);
    if (WINTER) {
      snowCap(ctx, x + 6, y - 1, 20, 3);
      icicles(ctx, x + 7, x + 24, y + 17, 4);
      wireLights(ctx, b);
      drift(ctx, x + 2, x + 30, y + h + 1, -1, -1);
    }

    // Red mail flag (raised when quest target)
    ctx.fillStyle = INK_OUTLINE;
    if (isQuestTarget) {
      ctx.fillRect(x + 23, y - 5, 9, 13);
      ctx.fillStyle = "#eb463f";
      ctx.fillRect(x + 24, y - 4, 3, 11);
      ctx.fillRect(x + 24, y - 4, 7, 4);
    } else {
      ctx.fillRect(x + 23, y + 7, 8, 5);
      ctx.fillStyle = "#eb463f";
      ctx.fillRect(x + 24, y + 8, 6, 3);
    }

    // Miniature iron post lantern on left side
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(x + 1, y + 10, 7, 9);
    ctx.fillStyle = night > 0.25 ? "#ffe37a" : "#c7d4d9";
    ctx.fillRect(x + 2, y + 12, 5, 5);
  }
}

// Cache each facade at native pixel resolution. Keep water, smoke, swaying crop tops,
// highlights and progress markers live. Only the latest lighting/door variant is retained.
const facades = new Map();

function drawSwayingCrops(x, y, timeSec, g = ctx) {
  const rySun = y + 16;
  const ryCar = y + 64;
  for (let c = 0; c < 6; c++) {
    const cxp = x + 21 + c * 21;
    const swaySun = REDUCED_MOTION ? 0 : Math.round(Math.sin(timeSec * 2 + c) * 1);
    g.fillStyle = INK_OUTLINE;
    g.fillRect(cxp - 1 + swaySun, rySun - 4, 12, 11);
    g.fillStyle = "#ffca2b";
    g.fillRect(cxp + swaySun, rySun - 3, 10, 9);
    g.fillStyle = "#ffe875";
    g.fillRect(cxp + 1 + swaySun, rySun - 3, 8, 3);
    g.fillStyle = "#5c2e14";
    g.fillRect(cxp + 3 + swaySun, rySun, 4, 4);
    if (WINTER) {
      g.fillStyle = SNOW[0];
      g.fillRect(cxp + 1 + swaySun, rySun - 5, 8, 2);
    }

    const swayCar = REDUCED_MOTION ? 0 : Math.round(Math.sin(timeSec * 2 + c + 2) * 1);
    g.fillStyle = "#1f5425";
    g.fillRect(cxp + 1 + swayCar, ryCar - 2, 9, 7);
    g.fillStyle = "#52ba45";
    g.fillRect(cxp + 2 + swayCar, ryCar - 1, 7, 5);
    g.fillStyle = WINTER ? SNOW[1] : "#8ee060";
    if (WINTER) {
      g.fillRect(cxp + 2 + swayCar, ryCar - 2, 7, 2);
    } else {
      g.fillRect(cxp + 3 + swayCar, ryCar - 1, 3, 2);
    }
  }
}

// Chỉ hình công trình, không dấu nhiệm vụ hay khung chọn, theo tọa độ bản đồ. Dùng cho cuộn phim.
const filmFacades = new Map();
export function drawFacade(g, b, ts, timeSec) {
  const x = b.tx * TILE, y = b.ty * TILE, pad = 16, variant = ts.nightFactor > 0.28;
  let item = filmFacades.get(b.id);
  if (item?.variant !== variant) {
    const image = makeOffscreen(b.tw * TILE + pad * 2, b.th * TILE + pad * 2), layer = image.getContext("2d");
    layer.translate(pad - x, pad - y);
    paintBuilding(layer, b, ts, timeSec, false, false);
    filmFacades.set(b.id, item = { image, variant });
  }
  g.drawImage(item.image, x - pad, y - pad);
  if (b.id === "crops") drawSwayingCrops(x, y, timeSec, g);
}

export function drawBuilding(b, ts, timeSec, isNearby, isQuestTarget) {
  const x = b.tx * TILE;
  const y = b.ty * TILE;
  const w = b.tw * TILE;
  const h = b.th * TILE;
  const night = ts.nightFactor;

  if (b.isPond) {
    drawPond(ctx, ts, timeSec);
  } else {
    const crops = b.id === "crops";
    const variant = crops ? 0 : (night > 0.28 ? 2 : night > 0.25 ? 1 : 0)
      + (isNearby ? 4 : 0) + (isQuestTarget ? 8 : 0);
    let item = facades.get(b.id);
    const pad = 16;
    if (!item || item.variant !== variant) {
      const image = makeOffscreen(w + pad * 2, h + pad * 2);
      const g = image.getContext("2d");
      g.translate(pad - x, pad - y);
      paintBuilding(g, b, ts, timeSec, isNearby, isQuestTarget);
      item = { image, variant };
      facades.set(b.id, item);
    }
    ctx.drawImage(item.image, x - pad, y - pad);
    if (crops) drawSwayingCrops(x, y, timeSec);
    if (WINTER) {
      const bulbs = BUILDING_LIGHTS.get(b.id);
      if (bulbs) drawBulbs(ctx, bulbs, b.tx, timeSec);
    }
  }

  if (b.id === "home" && !REDUCED_MOTION) {
    for (let s = 0; s < 3; s++) {
      const p = ((timeSec * 0.48 + s * 0.33) % 1);
      const sx = Math.floor(x + w - 24 + Math.sin(p * 5 + s) * 4);
      const sy = Math.floor(y - 3 - p * 20);
      const sz = 4 + Math.floor(p * 4);
      ctx.fillStyle = WINTER ? `rgba(236, 242, 250, ${((1 - p) * 0.62).toFixed(2)})` : `rgba(255, 250, 238, ${((1 - p) * 0.58).toFixed(2)})`;
      ctx.fillRect(sx, sy, sz, sz - 1);
    }
  }

  // Crisp 16-bit golden pixel corner brackets when player is in interaction range
  if (isNearby && !b.isPond) {
    const pulse = REDUCED_MOTION ? 0 : Math.round(Math.sin(timeSec * 6) * 1);
    const bx0 = x - 1 - pulse;
    const by0 = y - 1 - pulse;
    const bx1 = x + w + 1 + pulse;
    const by1 = y + h + 1 + pulse;
    const arm = 10;
    const corners = [
      [bx0, by0, 1, 1],
      [bx1, by0, -1, 1],
      [bx0, by1, 1, -1],
      [bx1, by1, -1, -1]
    ];
    for (const [cxp, cyp, sx, sy] of corners) {
      ctx.fillStyle = INK_OUTLINE;
      ctx.fillRect(sx > 0 ? cxp - 1 : cxp - arm - 1, cyp - 1, arm + 2, 4);
      ctx.fillRect(cxp - 1, sy > 0 ? cyp - 1 : cyp - arm - 1, 4, arm + 2);
      ctx.fillStyle = "#ffe46b";
      ctx.fillRect(sx > 0 ? cxp : cxp - arm, cyp, arm, 2);
      ctx.fillRect(cxp, sy > 0 ? cyp : cyp - arm, 2, arm);
    }
  }

  // Decluttered floating quest / visited indicators above the 5 story buildings
  if (!b.isPond) {
    const visited = progress.visited.includes(b.id);
    const bob = REDUCED_MOTION ? 0 : Math.round(Math.sin(timeSec * 4.2 + b.tx) * 2.5);
    const mx = Math.floor(x + w / 2);
    const my = (b.id === "crops" ? y - 20 : y - 9) + bob;

    if (isQuestTarget) {
      // Single primary pulsing golden beacon for the suggested next stop
      ctx.fillStyle = "rgba(255, 214, 70, 0.32)";
      ctx.fillRect(mx - 10, my - 10, 20, 20);
      ctx.fillStyle = INK_OUTLINE;
      ctx.fillRect(mx - 8, my - 8, 16, 15);
      ctx.fillRect(mx - 3, my + 7, 6, 3);
      ctx.fillStyle = "#ffd247";
      ctx.fillRect(mx - 6, my - 6, 12, 11);
      ctx.fillStyle = "#fff1a8";
      ctx.fillRect(mx - 6, my - 6, 12, 3);
      ctx.fillStyle = INK_OUTLINE;
      ctx.fillRect(mx - 1, my - 5, 2, 5);
      ctx.fillRect(mx - 1, my + 2, 2, 2);
    } else if (!visited) {
      // Subtle cream-gold sparkle diamond (no loud duplicate '!' clutter)
      ctx.fillStyle = INK_OUTLINE;
      ctx.fillRect(mx - 4, my - 2, 8, 4);
      ctx.fillRect(mx - 2, my - 4, 4, 8);
      ctx.fillStyle = "#fff0a8";
      ctx.fillRect(mx - 2, my - 2, 4, 4);
    } else {
      // Calm emerald checkmark seal
      ctx.fillStyle = "#193f19";
      ctx.fillRect(mx - 6, my - 6, 12, 12);
      ctx.fillStyle = "#6cd45d";
      ctx.fillRect(mx - 4, my - 4, 8, 8);
      ctx.fillStyle = "#133313";
      ctx.fillRect(mx - 2, my, 2, 2);
      ctx.fillRect(mx, my + 1, 2, 2);
      ctx.fillRect(mx + 1, my - 2, 2, 3);
    }
  }
}

// Hero oak is now the decorated Christmas tree (same anchor: sprite at t.x-38, t.y-68).
// Lights twinkle at runtime on top of the cached sprite; pines/bushes use snow-covered sprites.
// Cây thông lớn cùng đèn nhấp nháy, theo tọa độ bản đồ.
export function drawXmasTree(g, timeSec) {
  if (!xmasTree) xmasTree = buildXmasTree();
  const ox = Math.round(OAK.x - 38), oy = Math.round(OAK.y - 68);
  g.drawImage(xmasTree, ox, oy);
  for (let i = 0; i < TREE_LIGHTS.length; i++) {
    const p = TREE_LIGHTS[i];
    const on = REDUCED_MOTION || Math.sin(timeSec * 3 + i * 1.7) > -0.5;
    g.fillStyle = on ? lightColor(i + 1, timeSec, REDUCED_MOTION) : PINE[0];
    g.fillRect(ox + p.x - 1, oy + p.y, 2, 2);
  }
}
export const treeLights = () => TREE_LIGHTS.map((p) => ({ x: OAK.x - 38 + p.x, y: OAK.y - 68 + p.y }));

export function drawTree(t, timeSec) {
  if (t.kind === "oak") {
    if (WINTER) {
      const ox = Math.round(t.x - 38);
      const oy = Math.round(t.y - 68);
      drawXmasTree(ctx, timeSec);
      if (!REDUCED_MOTION) {
        // Star sparkle
        const s = Math.sin(timeSec * 4);
        if (s > 0.2) {
          ctx.fillStyle = "#fff6c4";
          const len = s > 0.7 ? 5 : 3;
          ctx.fillRect(ox + 37, oy + 5 - len, 2, len);
          ctx.fillRect(ox + 33 - (len >> 1), oy + 5, len + 2, 1);
          ctx.fillRect(ox + 40, oy + 5, len, 1);
        }
      }
    } else {
      ctx.drawImage(SPRITES.oak, Math.round(t.x - 38), Math.round(t.y - 68));
      if (REDUCED_MOTION) return;
      // Stagger two drifting leaves without allocating persistent particles.
      for (let i = 0; i < 2; i++) {
        const phase = (timeSec / 6 + i * 0.5) % 1;
        if (phase > 0.72) continue;
        const x = Math.round(t.x - 19 + i * 34 + phase * 21 + Math.sin(phase * 13) * 6);
        const y = Math.round(t.y - 34 + phase * 66);
        ctx.globalAlpha = Math.min(1, phase * 12, (0.72 - phase) * 10);
        ctx.fillStyle = "#5a702b";
        ctx.fillRect(x, y, 4, 2);
        ctx.fillStyle = "#e7d755";
        ctx.fillRect(x + (Math.sin(phase * 19) > 0 ? 0 : 2), y - 1, 2, 2);
      }
      ctx.globalAlpha = 1;
    }
  } else if (t.kind === "bush") {
    ctx.drawImage(WINTER ? snowySprite("bush") : SPRITES.bush, Math.round(t.x - 14), Math.round(t.y - 16));
  } else {
    ctx.drawImage(WINTER ? snowySprite("pine") : SPRITES.pine, Math.round(t.x - 21), Math.round(t.y - 49));
  }
}
