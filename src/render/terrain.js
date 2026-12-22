import { lerp } from "./sky.js";
import { WORLD_W, WORLD_H } from "../data/world.js";
import { WINTER, WINTER_PALETTE as WP } from "../data/season.js";

export const INK_OUTLINE = "#23140b";

export function hash2(x, y) {
  let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function valueNoise(x, y) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy);
  const b = hash2(ix + 1, iy);
  const c = hash2(ix, iy + 1);
  const d = hash2(ix + 1, iy + 1);
  return lerp(lerp(a, b, ux), lerp(c, d, ux), uy);
}

function fbmNoise(x, y) {
  return valueNoise(x, y) * 0.65 + valueNoise(x * 2.1 + 17.3, y * 2.1 + 9.7) * 0.35;
}

export function makeOffscreen(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

// Build crisp 16-bit SNES-style tree & bush sprites once at boot
function buildOakSprite() {
  const c = makeOffscreen(76, 80);
  const g = c.getContext("2d");
  const cx = 38;
  const baseY = 70;

  // Soft dappled shadow under hero apple tree
  for (let py = 54; py < 78; py += 2) {
    for (let px = 6; px < 70; px += 2) {
      const dx = (px - cx) / 31;
      const dy = (py - 67) / 10;
      if (dx * dx + dy * dy <= 1) {
        g.fillStyle = WINTER ? "rgba(48, 70, 112, 0.30)" : "rgba(18, 42, 22, 0.34)";
        g.fillRect(px, py, 2, 2);
      }
    }
  }

  // Flared roots & gnarled trunk with dark outline
  g.fillStyle = INK_OUTLINE;
  g.fillRect(cx - 12, baseY - 22, 24, 22);
  g.fillRect(cx - 16, baseY - 8, 32, 10);
  g.fillRect(cx - 18, baseY - 4, 36, 6);

  g.fillStyle = "#5c341d";
  g.fillRect(cx - 10, baseY - 22, 20, 20);
  g.fillRect(cx - 14, baseY - 6, 28, 7);
  g.fillRect(cx - 16, baseY - 2, 8, 3);
  g.fillRect(cx + 8, baseY - 2, 8, 3);

  // Bark highlight ridges
  g.fillStyle = "#87512e";
  g.fillRect(cx - 8, baseY - 20, 4, 18);
  g.fillRect(cx - 2, baseY - 18, 4, 16);
  g.fillRect(cx + 4, baseY - 16, 3, 14);
  g.fillStyle = "#a86d42";
  g.fillRect(cx - 8, baseY - 18, 2, 12);
  g.fillRect(cx - 2, baseY - 16, 2, 10);
  g.fillStyle = "#3e2112";
  g.fillRect(cx - 4, baseY - 16, 2, 14);
  g.fillRect(cx + 2, baseY - 14, 2, 14);

  // Bare-ish winter canopy: dark branches under thick snow caps
  const clusters = [
    { x: cx - 18, y: 40, r: 15 },
    { x: cx + 18, y: 40, r: 15 },
    { x: cx - 14, y: 26, r: 15 },
    { x: cx + 14, y: 26, r: 15 },
    { x: cx,      y: 20, r: 16 },
    { x: cx,      y: 38, r: 17 },
    { x: cx - 8,  y: 44, r: 13 },
    { x: cx + 8,  y: 44, r: 13 }
  ];
  const mask = new Uint8Array(38 * 40);
  for (let gy = 0; gy < 40; gy++) {
    for (let gx = 0; gx < 38; gx++) {
      const px = gx * 2 + 1;
      const py = gy * 2 + 1;
      for (const cl of clusters) {
        const dx = px - cl.x;
        const dy = (py - cl.y) * 1.08;
        const jitter = (hash2(gx * 3, gy * 3) - 0.5) * 3.4;
        if (Math.hypot(dx, dy) <= cl.r + jitter) {
          mask[gy * 38 + gx] = 1;
          break;
        }
      }
    }
  }
  if (WINTER) {
    // Dark bare branches reaching from the trunk top into the crown
    g.fillStyle = "#3b2a20";
    // Each branch runs from the trunk top (cx, 48) out to (cx + dx, ty)
    const branches = [[-22, 30], [-14, 14], [-4, 8], [6, 10], [16, 16], [24, 32], [-10, 40], [12, 42]];
    for (const [dx, ty] of branches) {
      for (let k = 0; k <= 8; k++) {
        g.fillRect(cx + Math.round((dx * k) / 8) - 1, Math.round(48 + ((ty - 48) * k) / 8), 2, 2);
      }
    }
    g.fillRect(cx - 3, 30, 6, 22);
  }

  const woods = ["#2c1f19", "#4a3727", "#a3bfdc", "#e1eefa", "#ffffff"];

  const greens = ["#194225", "#266230", "#3d8e36", "#66ba41", "#9cde52"];
  for (let gy = 0; gy < 40; gy++) {
    for (let gx = 0; gx < 38; gx++) {
      const idx = gy * 38 + gx;
      if (!mask[idx]) continue;
      const px = gx * 2;
      const py = gy * 2;
      const light =
        (1 - (py - 4) / 52) * 0.58 +
        (1 - (px - 6) / 64) * 0.28 +
        (hash2(gx + 11, gy + 7) - 0.5) * 0.42;
      const edge =
        gx === 0 || gx === 37 || gy === 0 || gy === 39 ||
        !mask[idx - 1] || !mask[idx + 1] || !mask[idx - 38] || !mask[idx + 38];
      if (WINTER) {
        // Sparse crown: lower, shaded pixels are open sky so the branches show through
        if (!edge && light < 0.5 && hash2(gx + 31, gy + 5) < 0.55) continue;
      }
      if (edge) {
        // Snowy rim on top edges, bark outline elsewhere
        g.fillStyle = WINTER ? (!mask[idx - 38] ? WP.snow[3] : "#2c1f19") : "#16351f";
        g.fillRect(px, py, 2, 2);
        continue;
      }
      const band = Math.max(0, Math.min(4, Math.floor(light * 5)));
      g.fillStyle = (WINTER ? woods : greens)[band];
      g.fillRect(px, py, 2, 2);
    }
  }

  // Red winter berries tucked among the snowy twigs
  const apples = [[22, 36], [34, 24], [46, 30], [28, 44], [50, 42], [39, 18]];
  if (WINTER) {
    for (const [ax, ay] of apples) {
      g.fillStyle = WP.redDark;
      g.fillRect(ax, ay, 4, 4);
      g.fillStyle = WP.red;
      g.fillRect(ax, ay, 2, 2);
      g.fillStyle = WP.snow[0];
      g.fillRect(ax, ay - 2, 4, 2);
    }
  } else {
    for (const [ax, ay] of apples) {
      g.fillStyle = "#2b120e";
      g.fillRect(ax - 1, ay - 1, 6, 6);
      g.fillStyle = "#d93628";
      g.fillRect(ax, ay, 4, 4);
      g.fillStyle = "#ff8566";
      g.fillRect(ax, ay, 2, 2);
    }
  }
  return c;
}

function buildPineSprite() {
  const c = makeOffscreen(42, 58);
  const g = c.getContext("2d");
  const cx = 21;

  // Ground shadow
  g.fillStyle = WINTER ? "rgba(48, 70, 112, 0.30)" : "rgba(18, 42, 22, 0.3)";
  g.fillRect(cx - 13, 49, 26, 6);
  g.fillRect(cx - 10, 47, 20, 10);

  // Trunk with outline & bark
  g.fillStyle = INK_OUTLINE;
  g.fillRect(cx - 5, 38, 10, 15);
  g.fillStyle = "#693c21";
  g.fillRect(cx - 3, 40, 6, 12);
  g.fillStyle = "#8f5832";
  g.fillRect(cx - 3, 40, 2, 11);

  // Conical layered 16-bit pine foliage
  const mask = new Uint8Array(21 * 29);
  for (let gy = 2; gy < 23; gy++) {
    const py = gy * 2;
    const t = (py - 4) / 38;
    const tierWave = Math.sin(t * Math.PI * 5.2) * 1.8;
    const halfW = Math.max(1.5, 2 + t * 14.5 + tierWave);
    for (let gx = 0; gx < 21; gx++) {
      const dx = Math.abs(gx * 2 + 1 - cx);
      const jitter = (hash2(gx * 5, gy * 5) - 0.5) * 2.2;
      if (dx <= halfW + jitter) mask[gy * 21 + gx] = 1;
    }
  }

  const greens = WINTER ? [WP.pine[0], WP.pine[1], WP.pine[2], WP.pine[3], WP.pine[3]] : ["#194228", "#246334", "#3d943c", "#6ec445", "#a2e056"];
  for (let gy = 2; gy < 23; gy++) {
    for (let gx = 0; gx < 21; gx++) {
      const idx = gy * 21 + gx;
      if (!mask[idx]) continue;
      const edge =
        gx === 0 || gx === 20 || gy === 2 || gy === 22 ||
        !mask[idx - 1] || !mask[idx + 1] || !mask[idx - 21] || !mask[idx + 21];
      if (edge) {
        g.fillStyle = WINTER ? (!mask[idx - 21] ? WP.snow[3] : "#10281c") : "#14301f";
        g.fillRect(gx * 2, gy * 2, 2, 2);
        continue;
      }
      const shade =
        (1 - (gy - 2) / 22) * 0.52 +
        (1 - gx / 21) * 0.34 +
        (hash2(gx + 3, gy + 19) - 0.5) * 0.4;
      const band = Math.max(0, Math.min(4, Math.floor(shade * 5)));
      if (WINTER) {
        // White-tipped tiers: snow rests on the upper rim of each tier
        const topOpen = !mask[idx - 21] || !mask[idx - 42];
        const leeSnow = band >= 3 && hash2(gx + 41, gy + 3) > 0.45;
        if (topOpen || leeSnow) {
          g.fillStyle = !mask[idx - 21] ? WP.snow[0] : topOpen ? WP.snow[1] : WP.snow[2];
        } else {
          g.fillStyle = greens[band];
        }
      } else {
        g.fillStyle = greens[band];
      }
      g.fillRect(gx * 2, gy * 2, 2, 2);
    }
  }
  return c;
}

function buildBushSprite() {
  const c = makeOffscreen(28, 22);
  const g = c.getContext("2d");
  g.fillStyle = WINTER ? "rgba(48, 70, 112, 0.28)" : "rgba(18, 42, 22, 0.28)";
  g.fillRect(4, 16, 20, 4);
  const mask = new Uint8Array(14 * 11);
  const blobs = [[7, 6, 4.4], [4, 7, 3.2], [10, 7, 3.2]];
  for (let gy = 1; gy < 10; gy++) {
    for (let gx = 1; gx < 13; gx++) {
      for (const [bx, by, br] of blobs) {
        if (Math.hypot(gx - bx, (gy - by) * 1.15) <= br + (hash2(gx, gy) - 0.5) * 0.8) {
          mask[gy * 14 + gx] = 1;
          break;
        }
      }
    }
  }
  const greens = WINTER ? [WP.pine[0], WP.pine[1], WP.pine[2], WP.pine[3]] : ["#1f4f2b", "#317a36", "#54ad42", "#87d453"];
  for (let gy = 1; gy < 10; gy++) {
    for (let gx = 1; gx < 13; gx++) {
      const idx = gy * 14 + gx;
      if (!mask[idx]) continue;
      const edge = !mask[idx - 1] || !mask[idx + 1] || !mask[idx - 14] || !mask[idx + 14];
      if (WINTER) {
        if (edge) {
          g.fillStyle = !mask[idx - 14] ? WP.snow[3] : "#10281c";
        } else if (!mask[idx - 14] || !mask[idx - 28]) {
          g.fillStyle = !mask[idx - 14] ? WP.snow[0] : WP.snow[1];
        } else {
          const s = (1 - gy / 10) * 0.55 + (1 - gx / 13) * 0.3 + (hash2(gx + 5, gy) - 0.5) * 0.35;
          g.fillStyle = greens[Math.max(0, Math.min(3, Math.floor(s * 4)))];
        }
      } else {
        if (edge) {
          g.fillStyle = "#16351f";
        } else {
          const s = (1 - gy / 10) * 0.55 + (1 - gx / 13) * 0.3 + (hash2(gx + 5, gy) - 0.5) * 0.35;
          g.fillStyle = greens[Math.max(0, Math.min(3, Math.floor(s * 4)))];
        }
      }
      g.fillRect(gx * 2, gy * 2, 2, 2);
    }
  }
  // Holly berries on the shrub
  g.fillStyle = WINTER ? WP.red : "#ff99b8";
  g.fillRect(8, WINTER ? 10 : 8, 2, 2);
  g.fillRect(16, WINTER ? 12 : 10, 2, 2);
  g.fillStyle = WINTER ? WP.gold : "#fff199";
  g.fillRect(12, WINTER ? 12 : 6, 2, 2);
  return c;
}

export const SPRITES = {
  oak: buildOakSprite(),
  pine: buildPineSprite(),
  bush: buildBushSprite()
};

export const mapCache = makeOffscreen(WORLD_W, WORLD_H);
const mctx = mapCache.getContext("2d");

function distToSeg(px, py, x1, y1, x2, y2) {
  const vx = x2 - x1;
  const vy = y2 - y1;
  const lenSq = vx * vx + vy * vy || 1;
  const t = Math.max(0, Math.min(1, ((px - x1) * vx + (py - y1) * vy) / lenSq));
  return Math.hypot(px - (x1 + t * vx), py - (y1 + t * vy));
}

function rect(x, y, w, h, color) {
  mctx.fillStyle = color;
  mctx.fillRect(x, y, w, h);
}

// Frosty candy-cane striped post (outlined, snow cap)
function candyPost(x, y, h) {
  rect(x - 1, y - 1, 8, h + 2, INK_OUTLINE);
  for (let k = 0; k < h; k += 4) {
    rect(x, y + k, 6, 2, WP.snow[0]);
    rect(x, y + k + 2, 6, 2, WP.red);
  }
  rect(x, y, 6, 2, WP.snow[0]);
  rect(x - 1, y - 2, 8, 2, WP.snow[1]);
}

function drawSnowman(x, y) {
  // x,y = centre of base on the ground
  rect(x - 12, y - 1, 24, 5, "rgba(48, 70, 112, 0.32)");
  const ball = (cx, cy, r) => {
    for (let dy = -r; dy <= r; dy += 2) {
      for (let dx = -r; dx <= r; dx += 2) {
        const d = Math.hypot(dx + 1, dy + 1);
        if (d > r + 1) continue;
        const rim = d > r - 2;
        const lit = (dx + dy) < -r * 0.4;
        rect(cx + dx, cy + dy, 2, 2, rim ? WP.snow[4] : lit ? WP.snow[0] : (dx + dy) > r * 0.5 ? WP.snow[3] : WP.snow[2]);
      }
    }
  };
  ball(x, y - 6, 8);
  ball(x, y - 18, 6);
  ball(x, y - 28, 5);
  // face, buttons, carrot nose
  rect(x - 3, y - 30, 2, 2, INK_OUTLINE);
  rect(x + 1, y - 30, 2, 2, INK_OUTLINE);
  rect(x, y - 27, 6, 2, "#ff8a3d");
  rect(x - 1, y - 24, 2, 2, INK_OUTLINE);
  rect(x + 1, y - 22, 2, 2, INK_OUTLINE);
  rect(x - 1, y - 14, 2, 2, INK_OUTLINE);
  rect(x - 1, y - 8, 2, 2, INK_OUTLINE);
  // scarf and top hat
  rect(x - 6, y - 23, 12, 3, WP.red);
  rect(x + 3, y - 21, 3, 6, WP.redDark);
  rect(x - 6, y - 37, 12, 3, INK_OUTLINE);
  rect(x - 4, y - 43, 8, 6, INK_OUTLINE);
  rect(x - 4, y - 38, 8, 2, WP.red);
  // stick arms
  rect(x - 16, y - 20, 8, 2, WP.trunk);
  rect(x - 16, y - 24, 2, 4, WP.trunk);
  rect(x + 8, y - 18, 8, 2, WP.trunk);
  rect(x + 14, y - 22, 2, 4, WP.trunk);
}

function drawGift(x, y, w, h, wrap, ribbon) {
  rect(x - 1, y + h - 1, w + 4, 3, "rgba(48, 70, 112, 0.32)");
  rect(x - 1, y - 1, w + 2, h + 2, INK_OUTLINE);
  rect(x, y, w, h, wrap);
  rect(x, y, w, 2, WP.snow[1]); // snow on the lid
  rect(x + (w >> 1) - 1, y, 2, h, ribbon);
  rect(x, y + (h >> 1), w, 2, ribbon);
  rect(x + (w >> 1) - 3, y - 3, 3, 3, ribbon);
  rect(x + (w >> 1), y - 3, 3, 3, ribbon);
}

function drawSled(x, y) {
  rect(x - 1, y + 7, 28, 3, "rgba(48, 70, 112, 0.30)");
  rect(x - 2, y + 5, 26, 2, INK_OUTLINE);
  rect(x, y + 5, 22, 1, WP.ice[2]); // runners
  rect(x - 2, y + 3, 2, 3, INK_OUTLINE);
  rect(x - 1, y + 2, 2, 3, WP.ice[2]);
  rect(x + 1, y - 1, 22, 6, INK_OUTLINE);
  rect(x + 2, y, 20, 4, "#9a5a2e");
  rect(x + 2, y, 20, 1, "#c2864e");
  rect(x + 5, y, 2, 4, WP.red);
  rect(x + 15, y, 2, 4, WP.red);
  rect(x + 3, y - 2, 16, 2, WP.snow[1]); // snow load
}

function buildStaticMap() {
  // 1. Snow meadow: 2x2 stippled clusters, cool hue-shifted shadows, packed-snow paths
  const snowRamp = [WP.snow[3], WP.snow[2], WP.snow[2], WP.snow[1], WP.snow[0]];
  // 1. Organic 16-bit meadow grass (2x2 pixel clusters, no rigid checkerboard)
  const grassPalette = ["#448236", "#4e913d", "#5aa144", "#6cb34e", "#7ec457"];
  const pathSegs = [
    // Main upper avenue connecting home -> shop -> board
    { x1: 118, y1: 158, x2: 526, y2: 158, r: 18 },
    // Vertical spine from avenue through plaza down toward pond/mailbox
    { x1: 298, y1: 158, x2: 298, y2: 318, r: 17 },
    // Branch left to crops entrance
    { x1: 168, y1: 206, x2: 298, y2: 206, r: 14 },
    // Lower shore path from spine past pond to mailbox
    { x1: 298, y1: 318, x2: 534, y2: 314, r: 15 },
    // Little spurs up to home door, shop entrance, board, and pond overlook
    { x1: 128, y1: 132, x2: 128, y2: 158, r: 13 },
    { x1: 318, y1: 132, x2: 342, y2: 158, r: 15 },
    { x1: 512, y1: 132, x2: 512, y2: 158, r: 12 },
    { x1: 448, y1: 158, x2: 448, y2: 203, r: 11 }
  ];

  for (let py = 0; py < WORLD_H; py += 2) {
    for (let px = 0; px < WORLD_W; px += 2) {
      const gx = px >> 1;
      const gy = py >> 1;

      let minNorm = 99;
      for (const s of pathSegs) {
        const d = distToSeg(px, py, s.x1, s.y1, s.x2, s.y2) / s.r;
        if (d < minNorm) minNorm = d;
      }
      // Central welcome plaza rounding around spawn (298, 192)
      const plazaD = Math.hypot((px - 298) / 34, (py - 192) / 24);
      if (plazaD < minNorm) minNorm = plazaD;

      const wobble = (fbmNoise(px * 0.045, py * 0.045) - 0.5) * 0.32;
      const pd = minNorm + wobble;

      const n = fbmNoise(px * 0.022, py * 0.022);
      const grain = (hash2(gx, gy) - 0.5) * 0.24;
      const gIdx = Math.max(0, Math.min(4, Math.floor((n + grain) * 4.5)));
      if (WINTER) {
        if (pd < 0.72) {
          // Trampled packed snow with frosty flecks
          const dn = hash2(gx * 3 + 7, gy * 3 + 13);
          if (pd < 0.42 && dn > 0.78) mctx.fillStyle = WP.snow[2];
          else if (dn < 0.14) mctx.fillStyle = WP.path[1];
          else mctx.fillStyle = pd < 0.3 && dn > 0.55 ? WP.path[0] : "#d4d0cc";
        } else if (pd < 0.92) {
          // Slushy, darker packed edge
          mctx.fillStyle = hash2(gx + 19, gy + 5) > 0.35 ? WP.path[1] : WP.path[2];
        } else if (pd < 1.06) {
          // Dithered path-to-snow blend
          const dither = ((gx + gy) & 1) === 0;
          mctx.fillStyle = dither ? WP.path[1] : snowRamp[Math.max(0, gIdx - 1)];
        } else {
          // Open snow field: clustered shades with soft blue shadows in the dips
          const dip = n < 0.36 && hash2(gx + 5, gy + 9) > 0.55;
          mctx.fillStyle = dip ? WP.snowShadow : snowRamp[gIdx];
        }
      } else {
        if (pd < 0.72) {
          // Warm sandy dirt interior with subtle pebbles
          const dn = hash2(gx * 3 + 7, gy * 3 + 13);
          if (pd < 0.42 && dn > 0.72) {
            mctx.fillStyle = "#e3bc82";
          } else if (dn < 0.14) {
            mctx.fillStyle = "#b8874c";
          } else {
            mctx.fillStyle = "#d1a367";
          }
        } else if (pd < 0.92) {
          // Packed dirt edge
          mctx.fillStyle = hash2(gx + 19, gy + 5) > 0.35 ? "#b48249" : "#9c6d39";
        } else if (pd < 1.06) {
          // 16-bit SNES dithered dirt-to-grass blend
          const dither = ((gx + gy) & 1) === 0;
          mctx.fillStyle = dither ? "#7e6536" : grassPalette[Math.max(0, gIdx - 1)];
        } else {
          // Lush organic meadow grass
          mctx.fillStyle = grassPalette[gIdx];
        }
      }
      mctx.fillRect(px, py, 2, 2);
    }
  }
  if (WINTER) {
    // Footprint trails on the snow (little paired dents)
    for (let i = 0; i < 18; i++) {
      const fx = 60 + Math.floor(hash2(i, 311) * 520);
      const fy = 60 + Math.floor(hash2(i, 312) * 300);
      if (fy > 130 && fy < 190) continue;
      if (fx > 90 && fx < 262 && fy > 218 && fy < 326) continue;
      if (fx > 276 && fx < 322 && fy > 138 && fy < 322) continue;
      if (fx > 356 && fx < 510 && fy > 196 && fy < 326) continue;
      rect(fx, fy, 2, 3, WP.snow[3]);
      rect(fx + 5, fy + 4, 2, 3, WP.snow[3]);
    }
  }

  // 2. Frosted grass tufts poking through the snow
  for (let i = 0; i < (WINTER ? 100 : 150); i++) {
    const tx = 14 + Math.floor(hash2(i, 101) * (WORLD_W - 28));
    const ty = 34 + Math.floor(hash2(i, 202) * (WORLD_H - 44));
    if (ty > 138 && ty < 178 && tx > 102 && tx < 544) continue;
    if (tx > 276 && tx < 322 && ty > 138 && ty < 320) continue;
    if (tx > 382 && tx < 514 && ty > 222 && ty < 322) continue;
    if (tx > 94 && tx < 258 && ty > 222 && ty < 322) continue;
    mctx.fillStyle = WINTER ? WP.frostGrass[0] : "#31682a";
    mctx.fillRect(tx, ty + 2, 2, 4);
    mctx.fillRect(tx + 4, ty + 3, 2, 3);
    mctx.fillStyle = WINTER ? WP.frostGrass[2] : "#8cd158";
    mctx.fillRect(tx - 1, ty, 2, 2);
    mctx.fillRect(tx + 4, ty + 1, 2, 2);
    if (WINTER) {
      mctx.fillStyle = WP.snow[0];
      mctx.fillRect(tx - 1, ty - 1, 2, 1);
      mctx.fillRect(tx + 4, ty, 2, 1);
    }
  }
  if (WINTER) {
    // 3. Snowy rock cliff along the top border
    for (let x = 0; x < WORLD_W; x += 24) {
      const hJitter = Math.floor(hash2(x, 7) * 4);
      const bh = 22 + hJitter;
      mctx.fillStyle = "rgba(48, 70, 112, 0.34)";
      mctx.fillRect(x, bh, 24, 5);
      mctx.fillStyle = "#2f3a50";
      mctx.fillRect(x, 0, 24, bh);
      mctx.fillStyle = "#56627c";
      mctx.fillRect(x + 2, 4, 20, bh - 6);
      mctx.fillStyle = "#7d8aa6";
      mctx.fillRect(x + 4, 8, 14, Math.max(6, bh - 14));
      mctx.fillStyle = "#a3b3cc";
      mctx.fillRect(x + 6, 10, 6, 3);
      // Heavy snow cap with ragged drips
      mctx.fillStyle = WP.snow[3];
      mctx.fillRect(x, 0, 24, 8);
      mctx.fillStyle = WP.snow[1];
      mctx.fillRect(x + 1, 0, 22, 6);
      mctx.fillStyle = WP.snow[0];
      mctx.fillRect(x + 3, 0, 14, 3);
      for (let k = 0; k < 24; k += 4) {
        const drip = 8 + Math.floor(hash2(x + k, 17) * 8);
        mctx.fillStyle = WP.snow[2];
        mctx.fillRect(x + k, 6, 4, drip - 6);
      }
      // Icicles
      mctx.fillStyle = WP.ice[1];
      mctx.fillRect(x + 8, bh - 8, 2, 4);
      mctx.fillRect(x + 17, bh - 6, 2, 3);
    }
  } else {
    // 3. Top rocky earthen bluff (inspired by 16-bit SNES top border) + mossy lip
    for (let x = 0; x < WORLD_W; x += 24) {
      const hJitter = Math.floor(hash2(x, 7) * 4);
      const bh = 22 + hJitter;
      // Cast grass shadow under bluff
      mctx.fillStyle = "rgba(22, 46, 22, 0.35)";
      mctx.fillRect(x, bh, 24, 5);
      // Cliff body & crevices
      mctx.fillStyle = "#4d2c1b";
      mctx.fillRect(x, 0, 24, bh);
      mctx.fillStyle = "#8a5735";
      mctx.fillRect(x + 2, 4, 20, bh - 6);
      mctx.fillStyle = "#b0784a";
      mctx.fillRect(x + 4, 6, 14, Math.max(6, bh - 12));
      mctx.fillStyle = "#d49f6a";
      mctx.fillRect(x + 6, 6, 8, 4);
      // Overhanging grass crown
      mctx.fillStyle = "#2b632d";
      mctx.fillRect(x, 0, 24, 7);
      mctx.fillStyle = "#4fa03f";
      mctx.fillRect(x + 2, 0, 20, 5);
      mctx.fillStyle = "#7ecc52";
      mctx.fillRect(x + 4, 0, 12, 2);
    }
  }

  // Low wooden fence with snow along the rail, candy-cane posts
  mctx.fillStyle = INK_OUTLINE;
  mctx.fillRect(0, 21, WORLD_W, 5);
  mctx.fillRect(0, 27, WORLD_W, 4);
  mctx.fillStyle = "#7d4b26";
  mctx.fillRect(0, 22, WORLD_W, 3);
  mctx.fillRect(0, 28, WORLD_W, 2);
  mctx.fillStyle = WINTER ? WP.snow[1] : "#a66c3b";
  if (WINTER) {
    mctx.fillRect(0, 21, WORLD_W, 2);
    mctx.fillStyle = WP.snow[2];
  }
  mctx.fillRect(0, WINTER ? 27 : 22, WORLD_W, 1);
  for (let x = 10; x < WORLD_W; x += 28) {
    mctx.fillStyle = WINTER ? "rgba(48, 70, 112, 0.30)" : "rgba(18, 40, 20, 0.32)";
    mctx.fillRect(x - 1, 31, 8, 3);
    if (WINTER) {
      candyPost(x, 16, 16);
    } else {
      mctx.fillStyle = INK_OUTLINE;
      mctx.fillRect(x - 1, 15, 8, 18);
      mctx.fillStyle = "#8f572b";
      mctx.fillRect(x, 16, 6, 16);
      mctx.fillStyle = "#c2864e";
      mctx.fillRect(x + 1, 16, 3, 4);
    }
  }

  // 4. Icy stepping stones at doors & spawn plaza
  const stones = [
    [122, 134, 12, 6], [126, 143, 10, 5],
    [312, 134, 12, 6], [326, 143, 11, 5], [346, 138, 10, 5],
    [506, 134, 12, 6], [292, 188, 12, 7],
    [306, 198, 9, 5],  [442, 212, 12, 6],
    [522, 294, 12, 6]
  ];
  for (const [sx, sy, sw, sh] of stones) {
    mctx.fillStyle = WINTER ? "#6a7690" : "#7a6345";
    mctx.fillRect(sx, sy + 1, sw, sh);
    mctx.fillStyle = WINTER ? "#b7c4d8" : "#b8b4a4";
    mctx.fillRect(sx + 1, sy, sw - 2, sh - 1);
    mctx.fillStyle = WINTER ? WP.snow[0] : "#ddd8c8";
    mctx.fillRect(sx + 2, sy, Math.max(2, sw - 6), 2);
  }
  if (WINTER) {
    // 5. Winter bits instead of flowers: holly, frost crystals, snow-capped mushrooms
    const winterSpots = [
      [54, 146], [76, 196], [56, 266],
      [268, 256], [344, 242], [492, 346],
      [564, 206], [566, 264], [574, 118], [464, 106], [210, 122],
      [268, 118], [418, 126], [320, 240], [116, 186]
    ];
    winterSpots.forEach(([fx, fy], idx) => {
      const kind = idx % 3;
      if (kind === 0) {
        // Holly sprig with red berries
        rect(fx - 4, fy + 2, 6, 3, WP.pine[1]);
        rect(fx + 2, fy, 6, 3, WP.pine[2]);
        rect(fx - 2, fy - 1, 4, 2, WP.pine[3]);
        rect(fx, fy + 1, 2, 2, WP.red);
        rect(fx + 3, fy + 3, 2, 2, WP.red);
        rect(fx - 2, fy + 3, 2, 2, WP.redDark);
        rect(fx - 4, fy + 1, 4, 1, WP.snow[0]);
      } else if (kind === 1) {
        // Tiny frost crystal (plus-shaped)
        rect(fx, fy - 4, 2, 10, WP.ice[1]);
        rect(fx - 4, fy, 10, 2, WP.ice[1]);
        rect(fx - 2, fy - 2, 6, 6, WP.ice[0]);
        rect(fx, fy, 2, 2, WP.snow[0]);
        rect(fx + 5, fy - 5, 2, 2, WP.ice[2]);
      } else {
        // Mushroom peeking under a snow cap
        rect(fx, fy + 2, 4, 5, WP.cream);
        rect(fx - 3, fy - 2, 10, 5, WP.redDark);
        rect(fx - 2, fy - 1, 8, 3, WP.red);
        rect(fx - 3, fy - 4, 10, 3, WP.snow[0]);
        rect(fx - 1, fy - 5, 6, 2, WP.snow[1]);
        rect(fx + 1, fy, 2, 2, WP.cream);
      }
    });
  } else {
    // 5. Clustered 16-bit wildflowers (groups of blossoms like Secret of Mana)
    const flowerPalettes = [
      ["#ff7fa8", "#ffd4e5"],
      ["#ffd94a", "#fff6b8"],
      ["#78d5ff", "#d4f4ff"],
      ["#f5f2e6", "#ffe380"]
    ];
    const flowerSpots = [
      [54, 146], [76, 196], [56, 266], [88, 356], [202, 344],
      [258, 342], [268, 256], [344, 242], [356, 336], [492, 346],
      [564, 206], [566, 264], [574, 118], [464, 106], [210, 122],
      [268, 118], [418, 126], [320, 240], [116, 186]
    ];
    flowerSpots.forEach(([fx, fy], idx) => {
      const [petal, center] = flowerPalettes[idx % flowerPalettes.length];
      for (let k = 0; k < 3; k++) {
        const ox = (k - 1) * 6 + ((idx + k) % 2) * 2;
        const oy = (k % 2) * 4 - 2;
        mctx.fillStyle = "#2b632a";
        mctx.fillRect(fx + ox, fy + oy + 2, 2, 4);
        mctx.fillRect(fx + ox - 2, fy + oy + 4, 2, 2);
        mctx.fillStyle = petal;
        mctx.fillRect(fx + ox - 2, fy + oy, 6, 4);
        mctx.fillRect(fx + ox, fy + oy - 2, 2, 6);
        mctx.fillStyle = center;
        mctx.fillRect(fx + ox, fy + oy, 2, 2);
      }
    });
  }

  // 6. Outlined wooden signpost near spawn plaza, snow on top
  mctx.save();
  mctx.translate(-56, 0);
  mctx.fillStyle = WINTER ? "rgba(48, 70, 112, 0.30)" : "rgba(18, 40, 20, 0.3)";
  mctx.fillRect(322, 191, 14, 4);
  mctx.fillStyle = INK_OUTLINE;
  mctx.fillRect(326, 173, 6, 20);
  mctx.fillRect(317, 174, 24, 11);
  mctx.fillStyle = "#7a4722";
  mctx.fillRect(328, 175, 2, 16);
  mctx.fillStyle = "#d99f5b";
  mctx.fillRect(319, 176, 20, 7);
  mctx.fillStyle = "#f2c683";
  mctx.fillRect(319, 176, 20, 2);
  mctx.fillStyle = "#5c3317";
  mctx.fillRect(321, 179, 14, 2);
  if (WINTER) {
    mctx.fillStyle = WP.snow[0];
    mctx.fillRect(317, 172, 24, 3);
    mctx.fillStyle = WP.snow[2];
    mctx.fillRect(319, 175, 8, 1);
  }
  mctx.restore();
  if (WINTER) {
    // 7. Decorative non-colliding props, only in empty ground south of the crops,
    //    off lanes y=171 / y=318, secrets (76,332) (438,344) (588,162) and the pond.
    drawSnowman(240, 358);        // spans x 224-256, y 315-362 (west of the spine path)
    drawGift(266, 350, 12, 10, WP.red, WP.gold);
    drawGift(198, 356, 10, 9, WP.green, WP.cream);
    drawGift(478, 352, 11, 10, WP.ice[3], WP.red);
    drawSled(102, 354);           // x 100-124, y 352-364
    // Candy-cane fence run near the snowman (decor only, short)
    for (let i = 0; i < 4; i++) candyPost(176 + i * 14, 338, 12);
    rect(176, 342, 48, 2, WP.snow[1]);
  }
}

buildStaticMap();
