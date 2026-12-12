import { lerp } from "./sky.js";
import { WORLD_W, WORLD_H } from "../data/world.js";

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
        g.fillStyle = "rgba(18, 42, 22, 0.34)";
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

  // Multi-cluster leafy 16-bit canopy (inspired by Secret of Mana)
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

  const greens = ["#194225", "#266230", "#3d8e36", "#66ba41", "#9cde52"];
  for (let gy = 0; gy < 40; gy++) {
    for (let gx = 0; gx < 38; gx++) {
      const idx = gy * 38 + gx;
      if (!mask[idx]) continue;
      const px = gx * 2;
      const py = gy * 2;
      // Check border for crisp dark pixel outline
      const edge =
        gx === 0 || gx === 37 || gy === 0 || gy === 39 ||
        !mask[idx - 1] || !mask[idx + 1] || !mask[idx - 38] || !mask[idx + 38];
      if (edge) {
        g.fillStyle = "#16351f";
        g.fillRect(px, py, 2, 2);
        continue;
      }
      // Sun from upper-left + organic leaf cluster stipple
      const light =
        (1 - (py - 4) / 52) * 0.58 +
        (1 - (px - 6) / 64) * 0.28 +
        (hash2(gx + 11, gy + 7) - 0.5) * 0.42;
      const band = Math.max(0, Math.min(4, Math.floor(light * 5)));
      g.fillStyle = greens[band];
      g.fillRect(px, py, 2, 2);
    }
  }

  // Bright red pixel apples tucked among leaves
  const apples = [[22, 36], [34, 24], [46, 30], [28, 44], [50, 42], [39, 18]];
  for (const [ax, ay] of apples) {
    g.fillStyle = "#2b120e";
    g.fillRect(ax - 1, ay - 1, 6, 6);
    g.fillStyle = "#d93628";
    g.fillRect(ax, ay, 4, 4);
    g.fillStyle = "#ff8566";
    g.fillRect(ax, ay, 2, 2);
  }
  return c;
}

function buildPineSprite() {
  const c = makeOffscreen(42, 58);
  const g = c.getContext("2d");
  const cx = 21;

  // Ground shadow
  g.fillStyle = "rgba(18, 42, 22, 0.3)";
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

  const greens = ["#194228", "#246334", "#3d943c", "#6ec445", "#a2e056"];
  for (let gy = 2; gy < 23; gy++) {
    for (let gx = 0; gx < 21; gx++) {
      const idx = gy * 21 + gx;
      if (!mask[idx]) continue;
      const edge =
        gx === 0 || gx === 20 || gy === 2 || gy === 22 ||
        !mask[idx - 1] || !mask[idx + 1] || !mask[idx - 21] || !mask[idx + 21];
      if (edge) {
        g.fillStyle = "#14301f";
        g.fillRect(gx * 2, gy * 2, 2, 2);
        continue;
      }
      const shade =
        (1 - (gy - 2) / 22) * 0.52 +
        (1 - gx / 21) * 0.34 +
        (hash2(gx + 3, gy + 19) - 0.5) * 0.4;
      const band = Math.max(0, Math.min(4, Math.floor(shade * 5)));
      g.fillStyle = greens[band];
      g.fillRect(gx * 2, gy * 2, 2, 2);
    }
  }
  return c;
}

function buildBushSprite() {
  const c = makeOffscreen(28, 22);
  const g = c.getContext("2d");
  g.fillStyle = "rgba(18, 42, 22, 0.28)";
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
  const greens = ["#1f4f2b", "#317a36", "#54ad42", "#87d453"];
  for (let gy = 1; gy < 10; gy++) {
    for (let gx = 1; gx < 13; gx++) {
      const idx = gy * 14 + gx;
      if (!mask[idx]) continue;
      const edge = !mask[idx - 1] || !mask[idx + 1] || !mask[idx - 14] || !mask[idx + 14];
      if (edge) {
        g.fillStyle = "#16351f";
      } else {
        const s = (1 - gy / 10) * 0.55 + (1 - gx / 13) * 0.3 + (hash2(gx + 5, gy) - 0.5) * 0.35;
        g.fillStyle = greens[Math.max(0, Math.min(3, Math.floor(s * 4)))];
      }
      g.fillRect(gx * 2, gy * 2, 2, 2);
    }
  }
  // Tiny pink blossoms on shrub
  g.fillStyle = "#ff99b8";
  g.fillRect(8, 8, 2, 2);
  g.fillRect(16, 10, 2, 2);
  g.fillStyle = "#fff199";
  g.fillRect(12, 6, 2, 2);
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

function buildStaticMap() {
  // 1. Organic 16-bit meadow grass (2x2 pixel clusters, no rigid checkerboard)
  const grassPalette = ["#448236", "#4e913d", "#5aa144", "#6cb34e", "#7ec457"];
  const pathSegs = [
    // Main upper avenue connecting home -> shop -> board
    { x1: 118, y1: 158, x2: 526, y2: 158, r: 18 },
    // Vertical spine from avenue through plaza down toward pond/mailbox
    { x1: 298, y1: 158, x2: 298, y2: 304, r: 17 },
    // Branch left to crops entrance
    { x1: 168, y1: 206, x2: 298, y2: 206, r: 14 },
    // Lower shore path from spine past pond to mailbox
    { x1: 298, y1: 304, x2: 534, y2: 304, r: 15 },
    // Little spurs up to home door, shop entrance, board, and pond overlook
    { x1: 128, y1: 132, x2: 128, y2: 158, r: 13 },
    { x1: 318, y1: 132, x2: 342, y2: 158, r: 15 },
    { x1: 512, y1: 132, x2: 512, y2: 158, r: 12 },
    { x1: 448, y1: 158, x2: 448, y2: 226, r: 11 }
  ];

  for (let py = 0; py < WORLD_H; py += 2) {
    for (let px = 0; px < WORLD_W; px += 2) {
      const gx = px >> 1;
      const gy = py >> 1;

      // Compute smooth organic distance to dirt trail network
      let minNorm = 99;
      for (const s of pathSegs) {
        const d = distToSeg(px, py, s.x1, s.y1, s.x2, s.y2) / s.r;
        if (d < minNorm) minNorm = d;
      }
      // Central welcome plaza rounding around spawn (298, 192)
      const plazaD = Math.hypot((px - 298) / 34, (py - 192) / 24);
      if (plazaD < minNorm) minNorm = plazaD;

      // Organic hand-worn wobble along path borders
      const wobble = (fbmNoise(px * 0.045, py * 0.045) - 0.5) * 0.32;
      const pd = minNorm + wobble;

      // Base grass noise
      const n = fbmNoise(px * 0.022, py * 0.022);
      const grain = (hash2(gx, gy) - 0.5) * 0.24;
      const gIdx = Math.max(0, Math.min(4, Math.floor((n + grain) * 4.5)));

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
      mctx.fillRect(px, py, 2, 2);
    }
  }

  // 2. Subtle pixel grass tufts & clover clusters across meadow
  for (let i = 0; i < 150; i++) {
    const tx = 14 + Math.floor(hash2(i, 101) * (WORLD_W - 28));
    const ty = 34 + Math.floor(hash2(i, 202) * (WORLD_H - 44));
    // Avoid painting blades over main dirt avenue or pond interior
    if (ty > 138 && ty < 178 && tx > 102 && tx < 544) continue;
    if (tx > 276 && tx < 322 && ty > 138 && ty < 320) continue;
    if (tx > 382 && tx < 514 && ty > 222 && ty < 322) continue;
    if (tx > 94 && tx < 258 && ty > 222 && ty < 322) continue;
    mctx.fillStyle = "#31682a";
    mctx.fillRect(tx, ty + 2, 2, 4);
    mctx.fillRect(tx + 4, ty + 3, 2, 3);
    mctx.fillStyle = "#8cd158";
    mctx.fillRect(tx - 1, ty, 2, 2);
    mctx.fillRect(tx + 4, ty + 1, 2, 2);
  }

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

  // Rustic low farm fence sitting neatly in front of bluff
  mctx.fillStyle = INK_OUTLINE;
  mctx.fillRect(0, 21, WORLD_W, 5);
  mctx.fillRect(0, 27, WORLD_W, 4);
  mctx.fillStyle = "#7d4b26";
  mctx.fillRect(0, 22, WORLD_W, 3);
  mctx.fillRect(0, 28, WORLD_W, 2);
  mctx.fillStyle = "#a66c3b";
  mctx.fillRect(0, 22, WORLD_W, 1);
  for (let x = 10; x < WORLD_W; x += 28) {
    mctx.fillStyle = "rgba(18, 40, 20, 0.32)";
    mctx.fillRect(x - 1, 31, 8, 3);
    mctx.fillStyle = INK_OUTLINE;
    mctx.fillRect(x - 1, 15, 8, 18);
    mctx.fillStyle = "#8f572b";
    mctx.fillRect(x, 16, 6, 16);
    mctx.fillStyle = "#c2864e";
    mctx.fillRect(x + 1, 16, 3, 4);
  }

  // 4. Flat river stepping stones at doors & spawn plaza
  const stones = [
    [122, 134, 12, 6], [126, 143, 10, 5],
    [312, 134, 12, 6], [326, 143, 11, 5], [346, 138, 10, 5],
    [506, 134, 12, 6], [292, 188, 12, 7],
    [306, 198, 9, 5],  [442, 212, 12, 6],
    [522, 294, 12, 6]
  ];
  for (const [sx, sy, sw, sh] of stones) {
    mctx.fillStyle = "#7a6345";
    mctx.fillRect(sx, sy + 1, sw, sh);
    mctx.fillStyle = "#b8b4a4";
    mctx.fillRect(sx + 1, sy, sw - 2, sh - 1);
    mctx.fillStyle = "#ddd8c8";
    mctx.fillRect(sx + 2, sy, Math.max(2, sw - 6), 2);
  }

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
    [268, 118], [418, 126], [346, 194], [116, 186]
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

  // 6. Outlined wooden signpost near spawn plaza
  mctx.fillStyle = "rgba(18, 40, 20, 0.3)";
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

  // 7. Cozy little wooden bench overlooking pond (decorative, non-blocking)
  const bx = 342;
  const by = 266;
  mctx.fillStyle = "rgba(18, 40, 20, 0.3)";
  mctx.fillRect(bx - 1, by + 11, 26, 4);
  mctx.fillStyle = INK_OUTLINE;
  mctx.fillRect(bx, by, 24, 12);
  mctx.fillStyle = "#8c542b";
  mctx.fillRect(bx + 2, by + 2, 20, 4);
  mctx.fillStyle = "#bf8049";
  mctx.fillRect(bx + 2, by + 2, 20, 2);
  mctx.fillStyle = "#6e3e1e";
  mctx.fillRect(bx + 2, by + 7, 20, 3);
  mctx.fillStyle = "#4d2a14";
  mctx.fillRect(bx + 3, by + 10, 3, 3);
  mctx.fillRect(bx + 18, by + 10, 3, 3);
}

buildStaticMap();
