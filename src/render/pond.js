import { smoothStep } from "../core/frame-rate.js";
import { POND, TILE, REDUCED_MOTION } from "../data/world.js";
import { makeOffscreen, INK_OUTLINE } from "./terrain.js";
import { pondTosses, flightTime } from "../game/pond.js";
import { lerpRgb, rgbStr, lerp } from "./sky.js";
import { WINTER, WINTER_PALETTE } from "../data/season.js";

const SNOW = WINTER_PALETTE.snow;
const ICE = WINTER_PALETTE.ice;

// Pre-rendered organic stone-rimmed pond frame (transparent water basin interior)
function buildPondRimCache() {
  const w = POND.tw * TILE;
  const h = POND.th * TILE;
  const c = makeOffscreen(w, h);
  const g = c.getContext("2d");
  const cx = w / 2;
  const cy = h / 2;

  // Helper for organic pond contour radius
  function pondNorm(px, py) {
    const dx = (px - cx) / POND.rx;
    const dy = (py - cy) / POND.ry;
    const ang = Math.atan2(dy, dx);
    const wob = Math.sin(ang * 3 + 0.7) * 0.055 + Math.cos(ang * 5 - 0.4) * 0.035;
    return Math.hypot(dx, dy) + wob;
  }

  // Subtle dark water-edge shadow inside north & west rim
  for (let py = 0; py < h; py += 2) {
    if (WINTER) {
      for (let px = 0; px < w; px += 2) {
        const d = pondNorm(px + 1, py + 1);
        if (d <= 0.96 && d > 0.8 && py < cy + 8) {
          g.fillStyle = "rgba(14, 42, 66, 0.34)";
          g.fillRect(px, py, 2, 2);
        }
        if (d <= 0.97 && d > 0.84) {
          // Thin ice rim hugging the shore (open water stays in the middle)
          const k = ((px * 7 + py * 13) >> 1) % 5;
          if (d > 0.91 || k < 2) {
            g.fillStyle = d > 0.91 ? "rgba(232, 247, 255, 0.82)" : "rgba(191, 230, 247, 0.6)";
            g.fillRect(px, py, 2, 2);
          }
        } else if (d > 0.95 && d <= 1.15) {
          // Snowy bank around the stone rim
          const edge = d > 1.09;
          g.fillStyle = edge ? "rgba(143, 169, 204, 0.5)" : (((px + py) >> 1) % 7 === 0 ? SNOW[2] : SNOW[1]);
          g.fillRect(px, py, 2, 2);
        }
      }
    } else {
      for (let px = 0; px < w; px += 2) {
        const d = pondNorm(px + 1, py + 1);
        if (d <= 0.96 && d > 0.8 && py < cy + 8) {
          g.fillStyle = "rgba(14, 42, 56, 0.34)";
          g.fillRect(px, py, 2, 2);
        } else if (d > 0.95 && d <= 1.15) {
          // Outer mossy earth bank around stone rim
          const edge = d > 1.09;
          g.fillStyle = edge ? "rgba(22, 48, 22, 0.35)" : "#386b30";
          g.fillRect(px, py, 2, 2);
        }
      }
    }
  }

  // Hand-placed 16-bit river stones around perimeter
  const stoneCount = 36;
  for (let i = 0; i < stoneCount; i++) {
    const ang = (i / stoneCount) * Math.PI * 2;
    const wob = Math.sin(ang * 3 + 0.7) * 0.055 + Math.cos(ang * 5 - 0.4) * 0.035;
    const rMul = 1 - wob;
    const sx = Math.round(cx + Math.cos(ang) * POND.rx * rMul);
    const sy = Math.round(cy + Math.sin(ang) * POND.ry * rMul);
    const rw = 10 + (i % 3) * 3;
    const rh = 7 + ((i + 1) % 2) * 3;
    const x0 = sx - (rw >> 1);
    const y0 = sy - (rh >> 1);
    g.fillStyle = INK_OUTLINE;
    g.fillRect(x0 - 1, y0 - 1, rw + 2, rh + 2);
    g.fillStyle = i % 2 === 0 ? "#6e7874" : "#7e867c";
    g.fillRect(x0, y0, rw, rh);
    g.fillStyle = "#adb5aa";
    g.fillRect(x0 + 1, y0, rw - 2, Math.max(2, rh - 3));
    g.fillStyle = "#d9dfd4";
    g.fillRect(x0 + 2, y0 + 1, Math.max(2, rw - 5), 2);
    g.fillStyle = "#4b5452";
    g.fillRect(x0, y0 + rh - 2, rw, 2);
    if (WINTER) {
      // Snow cap on the stone
      g.fillStyle = SNOW[0];
      g.fillRect(x0, y0 - 1, rw, 3);
      g.fillStyle = SNOW[2];
      g.fillRect(x0 + 1, y0 + 2, rw - 2, 1);
    }
  }

  // Cattail reeds on top-left and bottom-right banks
  const reeds = [[9, 69], [13, 74], [132, 24], [139, 29], [143, 35], [126, 94], [131, 96]];
  for (const [rx, ry] of reeds) {
    g.fillStyle = INK_OUTLINE;
    g.fillRect(rx - 1, ry - 11, 4, 15);
    g.fillStyle = WINTER ? "#7d8a5e" : "#3b8236";
    g.fillRect(rx, ry - 6, 2, 10);
    g.fillRect(rx - 3, ry - 2, 3, 2);
    g.fillRect(rx + 2, ry - 4, 3, 2);
    g.fillStyle = "#7a4424";
    g.fillRect(rx - 1, ry - 11, 4, 5);
    g.fillStyle = "#a86438";
    g.fillRect(rx, ry - 10, 2, 3);
    if (WINTER) {
      g.fillStyle = SNOW[0];
      g.fillRect(rx - 1, ry - 12, 4, 2);
    }
  }
  return c;
}

const POND_RIM_CACHE = buildPondRimCache();

export function drawPond(ctx, ts, timeSec) {
  const x = POND.tx * TILE, y = POND.ty * TILE;
  const w = POND.tw * TILE, h = POND.th * TILE;
  const night = ts.nightFactor;
  // Organic curved water basin synchronized with real-time sky
  const waterDeep = lerpRgb(WINTER ? [26, 84, 128] : [36, 108, 148], ts.top, 0.32 + night * 0.48);
  const waterMid = lerpRgb(WINTER ? [48, 122, 170] : [58, 152, 194], ts.top, 0.34 + night * 0.45);
  const waterLit = lerpRgb(WINTER ? [104, 178, 216] : [96, 188, 222], ts.mid, 0.28 + night * 0.45);

  ctx.save();
  ctx.beginPath();
  ctx.ellipse(POND.cx, POND.cy, POND.rx + 3, POND.ry + 2, 0, 0, Math.PI * 2);
  ctx.clip();

  ctx.fillStyle = rgbStr(waterDeep);
  ctx.fillRect(x + 6, y + 8, w - 12, h - 16);
  ctx.fillStyle = rgbStr(waterMid);
  ctx.beginPath();
  ctx.ellipse(POND.cx + 2, POND.cy + 3, 65, 39, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = rgbStr(waterLit);
  ctx.beginPath();
  ctx.ellipse(POND.cx + 4, POND.cy + 4, 46, 26, 0, 0, Math.PI * 2);
  ctx.fill();

  // Gentle animated pixel shimmer waves
  ctx.fillStyle = "rgba(255, 255, 255, 0.28)";
  for (let i = 0; i < 5; i++) {
    const wx = x + 22 + i * 26 + (REDUCED_MOTION ? 0 : Math.sin(timeSec * 1.7 + i * 1.3) * 3);
    const wy = y + 30 + (i % 3) * 23;
    ctx.fillRect(Math.floor(wx), wy, 10, 2);
  }

  // Twinkling night star reflections in water
  if (night > 0.32) {
    for (let i = 0; i < 5; i++) {
      const tw = REDUCED_MOTION ? 0.7 : 0.45 + 0.55 * Math.sin(timeSec * 3 + i * 1.7);
      ctx.fillStyle = `rgba(255, 248, 196, ${(night * tw * 0.75).toFixed(2)})`;
      ctx.fillRect(x + 28 + i * 25, y + 32 + ((i * 23) % 44), 2, 2);
    }
  }

  drawKoi(ctx, timeSec);
  if (WINTER) {
    // Floating ice plates (bobbing slowly) with a dusting of snow
    const plates = [
      { px: x + 24, py: y + 70, w: 16 },
      { px: x + 103, py: y + 23, w: 16 },
      { px: x + 116, py: y + 74, w: 13 },
      { px: x + 66, py: y + 56, w: 10 }
    ];
    for (const pl of plates) {
      const dy = REDUCED_MOTION ? 0 : Math.round(Math.sin(timeSec * 1.2 + pl.px) * 1);
      const px = pl.px, py = pl.py + dy, pw = pl.w;
      ctx.fillStyle = "rgba(14, 46, 76, 0.35)";
      ctx.fillRect(px + 1, py + 7, pw, 4);
      ctx.fillStyle = "#3d7aa4";
      ctx.fillRect(px - 1, py + 1, pw + 2, 8);
      ctx.fillRect(px + 2, py - 1, pw - 4, 12);
      ctx.fillStyle = ICE[1];
      ctx.fillRect(px, py + 1, pw, 7);
      ctx.fillRect(px + 3, py, pw - 6, 9);
      ctx.fillStyle = ICE[0];
      ctx.fillRect(px + 2, py + 1, pw - 6, 2);
      ctx.fillStyle = SNOW[0];
      ctx.fillRect(px + 3, py, pw - 7, 2);
      ctx.fillRect(px + 1, py + 2, 4, 1);
      ctx.fillStyle = ICE[3];
      ctx.fillRect(px + pw - 4, py + 6, 3, 2);
    }
  } else {
    // Detailed notched lotus pads & layered pink lotus flowers
    const pads = [
      { px: x + 24, py: y + 70, flower: true },
      { px: x + 103, py: y + 23, flower: true },
      { px: x + 116, py: y + 74, flower: false }
    ];
    for (const pad of pads) {
      const dy = REDUCED_MOTION ? 0 : Math.round(Math.sin(timeSec * 1.6 + pad.px) * 1);
      // Underside water shadow
      ctx.fillStyle = "rgba(14, 46, 54, 0.35)";
      ctx.fillRect(pad.px, pad.py + 3 + dy, 16, 10);
      // Pad outline + leaf tones
      ctx.fillStyle = "#184724";
      ctx.fillRect(pad.px - 1, pad.py - 1 + dy, 16, 12);
      ctx.fillStyle = "#359446";
      ctx.fillRect(pad.px, pad.py + dy, 14, 10);
      ctx.fillStyle = "#5bc45c";
      ctx.fillRect(pad.px + 2, pad.py + 1 + dy, 8, 4);
      // Characteristic lily pad notch
      ctx.fillStyle = rgbStr(waterMid);
      ctx.fillRect(pad.px + 10, pad.py + 4 + dy, 5, 2);
      if (pad.flower) {
        ctx.fillStyle = "#8a2949";
        ctx.fillRect(pad.px + 2, pad.py - 4 + dy, 10, 8);
        ctx.fillStyle = "#ff85ad";
        ctx.fillRect(pad.px + 3, pad.py - 3 + dy, 8, 6);
        ctx.fillStyle = "#ffc4da";
        ctx.fillRect(pad.px + 4, pad.py - 3 + dy, 6, 3);
        ctx.fillStyle = "#ffe566";
        ctx.fillRect(pad.px + 5, pad.py - 1 + dy, 4, 2);
      }
    }
  }
  ctx.restore();

  ctx.drawImage(POND_RIM_CACHE, x, y);
  ctx.drawImage(patio, viewX, viewY);
  if (night > 0.32) {
    const lampX = (POND.seats[0] + POND.seats[1]) / 2;
    const lampY = POND.seatY - 25;
    ctx.save();
    ctx.globalAlpha = night * 0.58;
    ctx.drawImage(POND_LAMP_GLOW, lampX - 38, lampY - 38);
    ctx.restore();
    ctx.fillStyle = "#ffcb5e";
    ctx.fillRect(lampX - 3, lampY - 5, 7, 8);
    ctx.fillStyle = "#ffface";
    ctx.fillRect(lampX - 1, lampY - 4, 3, 6);
  }
}

const POND_LAMP_GLOW = (() => {
  const c = makeOffscreen(76, 76);
  const g = c.getContext("2d");
  const glow = g.createRadialGradient(38, 38, 2, 38, 38, 38);
  glow.addColorStop(0, "rgba(255, 199, 95, 1)");
  glow.addColorStop(1, "rgba(255, 184, 77, 0)");
  g.fillStyle = glow;
  g.fillRect(0, 0, 76, 76);
  return c;
})();

// Static shoreline and seating share one transparent layer.
const viewX = 294, viewY = 129, viewW = 232, viewH = 180;
const patio = makeOffscreen(viewW, viewH);
function paintPatio(g) {
  g.translate(-viewX, -viewY);
  const box = (c, x, y, w, h) => {
    g.fillStyle = c;
    g.fillRect(x, y, w, h);
  };
  const wood = "#512d1f", shade = "rgba(19,51,32,.35)";
  // Shore grasses with pale seed heads, reeds and small blue irises.
  for (const [x,y] of [[321,222],[346,256],[358,269],[375,283],[401,298],
                        [463,299],[484,288],[506,268],[505,236],[483,208],[405,205]]) {
    box(WINTER ? "rgba(143,169,204,.5)" : shade,x-9,y-2,19,5);
    if (WINTER) {
      box(SNOW[1],x-8,y-3,17,3);
    }
    for (let i=-3; i<=3; i++) {
      const h = 5 + (x + i*i*5) % 10;
      const dx = x + i*2, tip = dx + Math.sign(i)*2;
      box(WINTER ? "#4a6e5a" : "#205038",dx,y-h,2,h);
      box(WINTER ? "#a2c0ac" : "#57993b",tip,y-h-3,2,6);
      box(WINTER ? "#f4f9ff" : "#acd955",tip,y-h-3,2,2);
      if (i === 1 && x%2) {
        box(WINTER ? "#6aa9d0" : "#534494",dx-2,y-h-6,6,4);
        box(WINTER ? "#e8f7ff" : "#bdabff",dx,y-h-8,2,5);
        box("#fff4b6",dx,y-h-4,2,2);
      }
    }
  }
  const mid = (POND.seats[0] + POND.seats[1])/2;
  g.translate(0, POND.seatY);
  const floor = 6;
  box(shade,mid-37,floor-8,74,11);
  box(shade,mid-30,floor-13,60,5);
  box(wood,mid-2,-36,5,42);
  box("#f7bf79",mid-1,-36,2,40);
  box(wood,mid-6,floor-3,13,4);
  for (const x of POND.seats) {
    for (const side of [-10,7]) {
      box(wood,x+side,floor-15,4,17);
      box("#be7141",x+side+1,floor-9,2,9);
    }
    box(wood,x-11,floor-22,22,15);
    for (let j=0;j<3;j++) {
      box("#b36536",x-9,floor-20+j*4,18,3);
      box("#ffbf6a",x-9,floor-20+j*4,18,1);
    }
    box(wood,x-12,floor-9,24,7);
    box("#da8041",x-10,floor-7,20,3);
    box("#ffd98a",x-10,floor-7,20,1);
    for (const side of [-12,8]) {
      box(wood,x+side,floor-12,4,8);
      box("#ffcb72",x+side,floor-12,4,2);
    }
    if (WINTER) {
      // Snow piled on backrest and seat
      box(SNOW[0],x-11,floor-24,22,3);
      box(SNOW[1],x-12,floor-11,24,3);
      box(SNOW[3],x-11,floor-8,22,1);
    }
  }
  // Scalloped canvas with five alternating panels and a brass finial.
  box(wood,mid-2,-63,5,6);
  box("#ffcc65",mid-1,-62,3,3);
  const widths = [6,14,20,25,29,32,34,36,38,39,39];
  widths.forEach((r,i) => {
    const y=-59+i*2;
    box(wood,mid-r-2,y,2*r+4,4);
  });
  widths.forEach((r,i) => {
    const y=-59+i*2;
    for (let j=0;j<5;j++) {
      const left = Math.round(-r+j*2*r/5);
      const right = Math.round(-r+(j+1)*2*r/5);
      const color = j%2 ? ["#fffbd6","#fff0b9","#edc785"] : ["#ff9b66","#ed5c43","#c63f37"];
      box(color[i<3?0:i<9?1:2],mid+left,y+2,right-left,2);
    }
  });
  if (WINTER) {
    // Snow on the canopy and a fringe of drips along the hem
    widths.forEach((r,i) => {
      if (i > 5) return;
      box(SNOW[0],mid-r,-59+i*2+1,2*r,2);
    });
    box(SNOW[1],mid-3,-65,7,3);
    box(SNOW[0],mid-1,-67,3,3);
    for (let j=0;j<8;j++) box(SNOW[1],mid-37+j*10,-37,5,2);
  }
  for (let j=0;j<5;j++) {
    const x=mid-40+j*16;
    box(wood,x,-37,16,5);
    box(wood,x+2,-32,12,2);
    box(j%2 ? "#f9dfa6" : "#c84336",x+1,-37,14,3);
    box(j%2 ? "#e6b674" : "#a53030",x+3,-34,10,2);
  }
}
paintPatio(patio.getContext("2d"));

const feedOffsets = [[-11, -3], [11, -4], [3, 9]];
function drawKoi(g, time) {
  const t = REDUCED_MOTION ? 0 : time;
  // Blend consecutive feeding spots so a new handful does not teleport the fish.
  for (let i = 0; i < 3; i++) {
    const a = t * (0.55 + i * 0.12) + i * 2.1;
    let x = POND.cx + Math.cos(a) * (41 - i * 5);
    let y = POND.cy + Math.sin(a) * 20;
    let facing = Math.sin(a) > 0 ? -1 : 1;
    let diving = false;
    const [dx, dy] = feedOffsets[i];
    const wobble = t * 2 + i;
    for (const toss of pondTosses) {
      const { age } = toss;
      if (age < 0) continue;
      if (toss.action === "feed") {
        const approach = REDUCED_MOTION ? 1 : smoothStep(Math.min(1, age / 0.8, (3 - age) / 0.9));
        x = lerp(x, toss.x + dx + Math.cos(wobble) * 2, approach);
        y = lerp(y, toss.y + dy + Math.sin(wobble) * 2, approach);
        if (approach > 0.5) facing = i ? -1 : 1;
      } else if (!REDUCED_MOTION && age < 0.65 && Math.hypot(x - toss.x, y - toss.y) < 18) {
        diving = true;
      }
    }
    if (diving) continue;
    g.save();
    g.translate(Math.round(x),Math.round(y));
    g.scale(facing,1);
    const color = ["#ff7933","#fff9df","#ffc737"][i];
    const tail = Math.round(Math.sin(t*7+i)*1.5);
    g.fillStyle = "#10385655";
    g.fillRect(-6,3,12,3);
    g.fillStyle = color;
    g.fillRect(-8,tail-2,3,5);
    g.fillRect(-6,-1,12,3);
    g.fillRect(-4,-2,9,5);
    g.fillStyle = i === 1 ? "#ef533a" : "#fff7cc";
    g.fillRect(-2,-2,3,4);
    g.fillRect(2,-2,2,1);
    g.fillStyle = "#422423";
    g.fillRect(3,-1,1,1);
    g.restore();
  }
}

export function drawPondTosses(g) {
  for (const { action, sx, sy, x, y, age } of pondTosses) {
    const food = action === "feed";
    const t = age < 0 ? 1 + age / flightTime : 1;
    const px = Math.round(lerp(sx, x, t));
    const py = Math.round(lerp(sy, y, t) - 4 * t * (1 - t) * 28);
    if (food) {
      for (let i = 0; i < 6 && age < 2.1 - i * 0.2; i++) {
        g.fillStyle = i % 2 ? "#ffe680" : "#a8551a";
        g.fillRect(px + (i % 3 - 1) * 5, py + (i * 7 % 11) - 5, 3, 3);
      }
    } else if (age < 0) {
      g.fillStyle = INK_OUTLINE;
      g.fillRect(px - 3, py - 3, 6, 6);
      g.fillStyle = "#ddd5c2";
      g.fillRect(px - 2, py - 2, 4, 4);
    }
    if (age < 0) continue;

    // Droplets rise at impact, then fall back to the same water level.
    if (!food && !REDUCED_MOTION && age < 0.38) {
      const u = age / 0.38;
      g.fillStyle = "#ecfdff";
      for (let i = -2; i <= 2; i++) {
        const height = (16 - Math.abs(i) * 4) * 4 * u * (1 - u);
        g.fillRect(Math.round(x + i * 8 * u), Math.round(y - height), 2, 3);
      }
    }
    for (const start of food || REDUCED_MOTION ? [0] : [0, 0.22, 1.1, 1.4]) {
      const u = (age - start) / 1.25;
      if (u < 0 || u > 1) continue;
      const r = REDUCED_MOTION ? 11 : 2 + u * (start > 1 || food ? 11 : 21);
      g.strokeStyle = "rgba(230,255,255," + (1 - u) + ")";
      g.beginPath();
      g.ellipse(x, y, r, r * 0.62, 0, 0, 2 * Math.PI);
      g.stroke();
    }
  }
}
