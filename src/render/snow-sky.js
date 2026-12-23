import { SNOW_YARD } from "../data/world.js";
import { getTimeState } from "./sky.js";
import { makeOffscreen } from "./terrain.js";

const px = (g, color, x, y, w = 1, h = 1) => { g.fillStyle = color; g.fillRect(x, y, w, h); };

// ---- Phông sân tuyết: 640 × 384, khung chơi 320 × 320 nằm ở (160, 32) ----
export const YARD_ORIGIN = { x: 160, y: 32 };
const scenery = new Map();
// Một dải sao xiên qua thung lũng. Gieo hạt cố định để bầu trời
// không nhảy vị trí khi đổi cỡ khung hoặc khi tải lại hình kỷ niệm.
function galaxy(g) {
  let seed = 3926;
  const rnd = n => (seed = (seed * 16807) % 2147483647) % n;
  for (let i = 0; i < 2200; i++) {
    const x = rnd(640), spread = rnd(18) + rnd(18) + rnd(18) - 26;
    const y = Math.round(60 - (x - 320) * 0.15 + 5 * Math.cos(x * 0.04)) + spread;
    const dust = i % 7;
    px(g, dust ? "#adacff25" : i % 3 ? "#e9f3ffbe" : "#ffd9aabf", x, y, dust ? 3 : 1, dust ? 2 : 1);
  }
  for (const [x, y] of glints) px(g, "#fff6c9", x, y);
}

const glints = [[72, 43], [139, 70], [197, 78], [235, 59], [278, 72], [304, 56], [348, 63], [378, 47], [465, 43], [525, 32], [574, 22]];

function sunAndClouds(g, { y: sy, halo, sun: [disc, rim], clouds: [low, mid, high] }) {
  const glow = g.createRadialGradient(412, sy, 9, 412, sy, 42);
  glow.addColorStop(0, `${halo}cc`);
  glow.addColorStop(1, `${halo}00`);
  g.fillStyle = glow;
  g.fillRect(370, sy - 42, 84, 84);
  for (let i = -10; i <= 10; i++) {
    const r = Math.round(Math.sqrt(106 - i * i));
    px(g, i < 6 ? disc : rim, 412 - r, sy + i, r * 2 + 1);
  }
  for (const [x, y] of [[35, 60], [124, 38], [174, 67], [282, 46], [362, 83], [425, 68], [520, 35], [567, 86]]) {
    px(g, low, x - 4, y, 66, 3);
    px(g, mid, x, y - 4, 54, 5);
    px(g, high, x + 8, y - 7, 36, 6);
    px(g, high, x + 21, y - 10, 16, 4);
    px(g, high, x - 12, y + 1, 16, 2);
  }
}

// Ba phông cùng một khung cảnh, chỉ khác màu.
const LOOKS = {
  day: {
    sky: ["#53a6e7", "#69b7ed", "#85c9f5", "#a2dafe", "#bce8fd", "#dcf4ff", "#fff9e2"],
    light: { y: 61, halo: "#fff7be", sun: ["#fffbd8", "#ffe994"], clouds: ["#b7e1fa", "#e3f6ff", "#f8fcff"] },
    peaks: [["#98b9df", "#fffefa"], ["#749acb", "#dcecfb"]],
    snow: ["#bed6ed", "#cfe4f6", "#e0effe", "#ebf6ff", "#f8fbff"]
  },
  dusk: {
    sky: ["#5a63a8", "#7d72b4", "#a682ba", "#cf94b4", "#eea9a6", "#ffc29a", "#ffdca6"],
    light: { y: 82, halo: "#ffd08a", sun: ["#fff0bd", "#ffb765"], clouds: ["#b98abb", "#e3a5b6", "#ffcdb4"] },
    peaks: [["#8d7fb6", "#ffd9c8"], ["#6c659f", "#e6bfca"]],
    snow: ["#b9b3d8", "#cdc3e0", "#dfd2e8", "#eddfec", "#f8ebee"]
  },
  night: {
    sky: ["#0c1134", "#111c4a", "#192c5c", "#2b3f76", "#4a5494", "#8779b8", "#ab95c8"],
    peaks: [["#4d5190", "#b9bfe6"], ["#363d78", "#8e9ad0"]],
    snow: ["#899fcc", "#a6b9df", "#b4c7e7", "#c5d5ed", "#d3dff4"]
  }
};

function pine(g, x, y, h, lights) {
  const w = h * 0.36;
  px(g, "rgba(40, 56, 110, 0.35)", Math.round(x - w), y - 1, Math.round(w * 2), 3);
  px(g, "#3b2630", x - 1, y - 5, 3, 5);
  for (let i = 0; i < h - 4; i++) {
    const yy = y - h + i, tier = (i % Math.max(8, h / 4 | 0)) / Math.max(8, h / 4 | 0);
    const half = Math.max(1, Math.round((i / h) * w * 0.72 + tier * w * 0.34));
    px(g, "#14263f", x - half - 1, yy, half * 2 + 3);
    px(g, "#1f4a4a", x - half, yy, half * 2 + 1);
    px(g, "#2f6a5c", x - half, yy, Math.max(1, half * 0.5 | 0));
    if (tier < 0.24 && i > 2) px(g, i % 2 ? "#e6eefb" : "#ffffff", x - Math.max(1, half - 1), yy, Math.max(2, half * 1.5 | 0));
  }
  if (lights) for (let i = 8; i < h - 6; i += 7) px(g, "#ffd98a", x + Math.round(Math.sin(i * 1.7) * (i / h) * w * 0.6), y - h + i, 2, 2);
}
function yardBackdrop(when) {
  if (scenery.has(when)) return scenery.get(when);
  const { sky, light, peaks, snow } = LOOKS[when];
  const yardCache = makeOffscreen(640, 384);
  const g = yardCache.getContext("2d"), top = YARD_ORIGIN.y + SNOW_YARD.horizon;
  let s = 90210;
  const rnd = (n) => (s = (s * 16807) % 2147483647) % n;
  for (let y = 0; y < top; y++) {
    const f = y / top * (sky.length - 1), i = Math.floor(f);
    for (let x = 0; x < 640; x += 2) px(g, sky[Math.min(sky.length - 1, i + (f - i > ((x * 3 + y * 5) % 8) / 8 ? 1 : 0))], x, y, 2);
  }
  if (light) sunAndClouds(g, light);
  else {
    for (let i = 0; i < 90; i++) px(g, i % 3 ? "#c9cff5" : "#fff6d8", rnd(640), rnd(top - 50), i % 9 ? 1 : 2, i % 9 ? 1 : 2);
    galaxy(g);
  }
  // Vị trí cây và vân tuyết giống nhau ở mọi thời điểm.
  s = 56302;
  for (const [i, [base, amp, k]] of [[34, 26, 0.021], [16, 20, 0.034]].entries()) {
    const [color, cap] = peaks[i];
    for (let x = 0; x < 640; x++) {
      const h = Math.round(base + amp * (Math.abs(Math.sin(x * k + base)) * 0.7 + Math.abs(Math.sin(x * k * 2.3)) * 0.3));
      px(g, color, x, top - h, 1, h);
      if (h > base + amp * 0.35) px(g, cap, x, top - h, 1, 2 + (h - base) * 0.22 + (x % 3));
    }
  }
  for (let y = top; y < 384; y++) {
    const f = Math.min(snow.length - 1.01, (y - top) / 46), i = Math.floor(f);
    for (let x = 0; x < 640; x += 2) px(g, snow[f - i > ((x * 5 + y * 3) % 8) / 8 ? i + 1 : i], x, y, 2);
  }
  for (let i = 0; i < 420; i++) px(g, i % 3 ? "#f4f8ff" : "#b7c7e6", rnd(640), top + 8 + rnd(384 - top - 10), 2 + rnd(5), 1);
  // Hai hàng thông ôm lấy khoảng sân trống, đèn vàng treo ở cây gần
  for (const side of [-1, 1]) {
    for (let i = 0; i < 9; i++) pine(g, 320 + side * (70 + i * 30 + rnd(8)), top + 5 + (i % 3) * 3, 34 + rnd(14), false);
    for (const [dx, dy, h] of [[112, 20, 58], [140, 34, 66], [178, 30, 72], [226, 56, 84], [282, 84, 96], [196, 100, 78], [250, 160, 92]]) pine(g, 320 + side * (dx + 30), top + dy, h, true);
  }
  for (const [x, y, r] of [[178, top + 40, 40], [462, top + 40, 40], [130, top + 70, 54], [510, top + 70, 54]]) {
    const glow = g.createRadialGradient(x, y, 2, x, y, r);
    glow.addColorStop(0, "rgba(255, 206, 128, 0.32)"); glow.addColorStop(1, "rgba(255, 206, 128, 0)");
    g.fillStyle = glow; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  scenery.set(when, yardCache);
  return yardCache;
}
// Trời hồng lên lúc bình minh và từ sau 15:00, cùng nhịp với SKY_STOPS mùa đông của vườn.
export function duskAt(h) {
  return h < 6 ? 1 : h < 7.5 ? (7.5 - h) / 1.5 : h < 15 ? 0 : h < 16.6 ? (h - 15) / 1.6 : 1;
}

// Trộn phông ngày, hoàng hôn và đêm theo giờ. ts lấy từ sky.js:
// getTimeState() lúc đang chơi, timeStateAt(...) cho ảnh và phim.
export function drawYardBackdrop(g, time, ts = getTimeState()) {
  const night = ts.nightFactor, dusk = duskAt(ts.h), base = g.globalAlpha;
  const layer = (when, alpha) => { g.globalAlpha = base * alpha; g.drawImage(yardBackdrop(when), 0, 0); };
  g.save();
  if (night < 1 && dusk < 1) layer("day", 1);
  if (night < 1 && dusk > 0) layer("dusk", dusk);
  if (night > 0) {
    layer("night", night);
    drawAurora(g, time);
  }
  g.restore();
}

// Dải lụa xanh và tím chỉ chiếm 84 hàng điểm ảnh trên đỉnh núi.
// Các khung cảnh dùng chung một lớp động, tối đa 20 lần cập nhật mỗi giây.
let aurora, lastAuroraFrame = -1;
function drawAurora(g, time) {
  const frame = Math.floor(time * 20);
  if (frame !== lastAuroraFrame) {
    aurora ??= makeOffscreen(640, 84);
    paintAurora(aurora.getContext("2d"), time);
    lastAuroraFrame = frame;
  }
  g.drawImage(aurora, 0, 0);
}

function paintAurora(g, time) {
  g.clearRect(0, 0, 640, 84);
  for (const [y0, height, color, speed] of bands) {
    g.fillStyle = color;
    for (let x = 0; x < 640; x += 3) {
      const wave = x * 0.025 + time * speed;
      const y = Math.round(y0 + 9 * Math.sin(wave) + 5 * Math.sin(x * 0.064 - time * speed));
      const a = 0.3 + 0.15 * Math.sin(x * 0.05 + time * 0.5);
      g.globalAlpha = a * 0.27;
      g.fillRect(x, y - height, 3, height);
      g.globalAlpha = a * 0.55;
      const stripe = Math.round(height * 0.55 + 3 * Math.cos(x));
      g.fillRect(x, y - stripe, 3, stripe);
      g.globalAlpha = a;
      g.fillRect(x, y - 3, 3, 3);
    }
  }
  g.fillStyle = "#fffbd7";
  for (const [x, y] of glints) {
    const glow = 0.5 + Math.sin(time * 2.1 + x) * 0.5;
    const r = glow > 0.8 ? 2 : 1;
    g.globalAlpha = 0.3 + 0.7 * glow;
    g.fillRect(x - r, y, 2 * r + 1, 1);
    g.fillRect(x, y - r, 1, 2 * r + 1);
  }
}
const bands = [[51, 31, "#58ffd8", 0.31], [64, 21, "#b495ff", -0.22]];
