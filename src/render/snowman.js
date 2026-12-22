import { WINTER_PALETTE as WP } from "../data/season.js";
import { NAM_APPEARANCE } from "../data/content.js";
import { SNOW_YARD } from "../data/world.js";
import { INK_OUTLINE as INK, makeOffscreen } from "./terrain.js";
import { drawCharacterSprite } from "./character.js";

// Hình người tuyết (cỡ lớn cho sân, ảnh, chân dung; cỡ nhỏ cho vườn) và phông sân tuyết.
const px = (g, color, x, y, w = 1, h = 1) => { g.fillStyle = color; g.fillRect(x, y, w, h); };
const SCARF = { red: [WP.red, WP.redDark], green: ["#2f9a5f", "#1b6b40"], yellow: ["#f4c542", "#c48a1e"], blue: ["#3f86d6", "#27569b"] };
const EDGE = "#6d86b4", SHADE = ["#ffffff", "#f0f6ff", "#d9e5f6", "#b9cbe6", "#97aed3"];

// ---- Quả cầu tuyết, vẽ sẵn theo bán kính ----
const balls = new Map();
export function snowBall(g, cx, cy, r) {
  const size = Math.max(3, Math.round(r));
  let c = balls.get(size);
  if (!c) {
    c = makeOffscreen(size * 2 + 3, size * 2 + 3);
    const b = c.getContext("2d");
    for (let dy = -size - 1; dy <= size; dy++) for (let dx = -size - 1; dx <= size; dx++) {
      const d = Math.hypot(dx + 0.5, dy + 0.5);
      if (d > size + 0.4) continue;
      // Sáng từ trên trái; rìa dưới phải tối dần, có lấm tấm cho giống tuyết nén.
      const light = (dx * 0.55 + dy * 0.85) / size + (((dx * 7 + dy * 13) & 3) - 1.5) * 0.045;
      const tone = d > size - 0.7 ? EDGE : SHADE[light < -0.5 ? 0 : light < 0 ? 1 : light < 0.42 ? 2 : light < 0.74 ? 3 : 4];
      px(b, tone, dx + size + 1, dy + size + 1);
    }
    balls.set(size, c);
  }
  g.drawImage(c, Math.round(cx) - size - 1, Math.round(cy) - size - 1);
}
export const snowShadow = (g, x, y, w) => {
  px(g, "rgba(48, 66, 118, 0.3)", Math.round(x - w / 2), y - 1, Math.round(w), 3);
  px(g, "rgba(48, 66, 118, 0.2)", Math.round(x - w / 2) + 3, y - 2, Math.round(w) - 6, 5);
};
export function rollingBall(g, x, y, r, spin) {
  snowShadow(g, x, y, r * 2 + 2);
  const cy = y - r + 2;
  snowBall(g, x, cy, r);
  // Vài đốm bám trên mặt quả cầu, chạy theo chiều lăn để thấy nó đang quay.
  for (let i = 0; i < 5; i++) {
    const a = spin + i * 1.26, z = Math.cos(a);
    if (z < 0.15) continue;
    px(g, i % 2 ? "#a9bddd" : "#ffffff", Math.round(x + ((i * 5) % 9 - 4) / 5 * r * 0.7), Math.round(cy + Math.sin(a) * r * 0.75), 2, 1);
  }
}

function stick(g, x0, y0, x1, y1, twig = true) {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (const [color, d] of [["#3c2414", 1], ["#7d5232", 0]]) for (let i = 0; i <= n; i++) {
    px(g, color, Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n) + d, 1, 2 - d);
  }
  if (!twig) return;
  const s = Math.sign(x1 - x0) || 1;
  px(g, "#7d5232", x1 - s, y1 - 3, 1, 3);
  px(g, "#7d5232", x1 + s, y1 - 1, 2, 1);
  px(g, "#3c2414", x1 + s, y1 + 1, 1, 1);
}
export function pixelHeart(g, x, y, color = "#ff5c7a", glow = 0) {
  if (glow) for (const [r, a] of [[14, 0.1], [10, 0.14], [6, 0.2]]) { g.globalAlpha = a * glow; g.fillStyle = "#ffb27a"; g.beginPath(); g.arc(x + 0.5, y, r, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1; }
  const rows = [[-3, 2], [1, 2], [-4, 9, 1], [-4, 9, 2], [-3, 7, 3], [-2, 5, 4], [-1, 3, 5], [0, 1, 6]];
  for (const [dx, w, dy = 0] of rows) px(g, "#7c1330", x + dx - 1, y - 3 + dy, w + 2, 2);
  px(g, "#7c1330", x - 3, y - 4, 2); px(g, "#7c1330", x + 1, y - 4, 2);
  for (const [dx, w, dy = 0] of rows) px(g, color, x + dx, y - 3 + dy, w);
  px(g, "#ffd0da", x - 3, y - 2, 1, 1); px(g, "#ffd0da", x - 2, y - 3);
}

// Đồ cầm tay, (x, y) là giữa đáy món đồ.
function drawHeld(g, id, x, y) {
  const r = (c, dx, dy, w = 1, h = 1) => px(g, c, x + dx, y + dy, w, h);
  if (id === "coffee") { // đen đá ít ngọt
    r(INK, -4, -11, 9, 12); r("#dcecf5", -3, -10, 7, 10); r("#3a2013", -3, -7, 7, 7); r("#5b351f", -3, -7, 1, 6);
    r("#bfe6f7", -2, -8, 2, 2); r("#e8f7ff", 1, -7, 2, 2); r(WP.red, 2, -15, 1, 7); r("#ffffff", -3, -10, 1, 9);
  } else if (id === "book") {
    r(INK, -7, -8, 15, 9); r("#a3283a", -6, -7, 13, 7); r("#fff6df", -5, -7, 5, 6); r("#fff6df", 1, -7, 5, 6);
    r("#c9b58c", 0, -7, 1, 6); for (const dy of [-6, -4]) { r("#a99873", -4, dy, 3); r("#a99873", 2, dy, 3); }
  } else if (id === "ball") {
    for (let dy = -5; dy <= 5; dy++) { const w = Math.round(Math.sqrt(30 - dy * dy)); r(INK, -w, dy - 5, w * 2 + 1); }
    for (let dy = -4; dy <= 4; dy++) { const w = Math.round(Math.sqrt(19 - dy * dy)); r(dy < -1 ? "#f79a4b" : "#e27428", -w, dy - 5, w * 2 + 1); }
    r(INK, 0, -9, 1, 9); r(INK, -4, -5, 9); r(INK, -3, -8); r(INK, -2, -7, 1, 5); r(INK, -3, -2); r(INK, 3, -8); r(INK, 2, -7, 1, 5); r(INK, 3, -2);
  } else if (id === "fish") {
    const f = (c, dx, dy, w = 1, h = 1) => r(c, dx - 4, dy - 1, w, h);
    f(INK, -8, -7, 13, 6); f(INK, -6, -9, 9, 10); f(INK, 4, -6, 3, 4); f(INK, 5, -10, 5, 12); f(INK, -2, -11, 5, 3);
    f("#4fa8dc", -7, -6, 11, 4); f("#4fa8dc", -5, -8, 7, 8); f("#cdeefc", -5, -3, 7, 2); f("#2f7fb8", -1, -10, 3, 2);
    f("#4fa8dc", 4, -5, 3, 2); f("#2f7fb8", 6, -9, 3, 4); f("#2f7fb8", 6, -3, 3, 4); f("#8fd3f2", -4, -8, 5); f("#ffffff", -6, -6, 2, 2); f(INK, -6, -5);
  }
}

function drawHat(g, id, x, y) { // (x, y): đỉnh đầu cỡ lớn, đầu rộng 20
  const r = (c, dx, dy, w = 1, h = 1) => px(g, c, x + dx, y + dy, w, h);
  if (id === "santa") {
    r(INK, -9, -1, 19, 6);
    for (let i = 0; i < 9; i++) { const w = 15 - i * 1.4, dx = Math.round(-7 + i * 0.95); r(INK, dx - 1, -2 - i, Math.round(w) + 2); }
    for (let i = 0; i < 9; i++) { const w = 15 - i * 1.4, dx = Math.round(-7 + i * 0.95); r(i > 6 ? WP.redDark : WP.red, dx, -2 - i, Math.round(w)); if (i < 7) r("#e8616b", dx + 1, -2 - i, 2); }
    r(INK, 4, -11, 8, 3); r(WP.red, 5, -10, 5, 2); r(INK, 8, -10, 6, 7); r(WP.snow[0], 9, -9, 4, 5); r(WP.snow[3], 11, -6, 2, 2);
    r(WP.snow[0], -8, 0, 17, 4); r(WP.snow[3], -7, 3, 15); r(WP.snow[2], -4, 1, 2); r(WP.snow[2], 3, 2, 3);
  } else if (id === "cone") {
    r(INK, -11, 0, 23, 4); r("#3a3450", -10, 1, 21, 2); r(INK, -7, -12, 15, 13); r("#332d48", -6, -11, 13, 12); r("#544b75", -5, -11, 3, 12);
    r(WP.red, -6, -3, 13, 3); r("#e8616b", -5, -3, 3, 3); r(WP.gold, 1, -3, 3, 3);
  } else if (id === "cap") {
    r(INK, -9, -5, 18, 10); r(INK, -6, -8, 12, 4); r("#e27428", -8, -4, 16, 7); r("#e27428", -5, -7, 10, 3); r("#f79a4b", -6, -5, 4, 3);
    r(INK, 0, -7, 1, 9); r(INK, -5, -4, 1, 6); r(INK, 5, -4, 1, 6); r(INK, 6, 1, 11, 4); r("#27304f", 7, 2, 9, 2); r(INK, -1, -9, 3, 2);
  } else if (id === "crown") {
    r(INK, -9, -2, 19, 6); for (const dx of [-9, -2, 5]) { r(INK, dx, -8, 5, 8); r(INK, dx + 1, -10, 3, 3); }
    r(WP.gold, -8, -1, 17, 4); for (const dx of [-8, -1, 6]) { r(WP.gold, dx, -6, 3, 6); r("#fff0a8", dx, -6, 1, 6); r(WP.red, dx + 1, -9, 1, 2); }
    r("#c98a1e", -8, 2, 17); r("#5ab8ff", -5, 0, 2, 2); r(WP.red, 0, 0, 2, 2); r("#4fd18b", 5, 0, 2, 2);
  } else {
    r("#ffffff", -2, 0, 5, 2); r(EDGE, -2, -1, 4);
  }
}

function drawFace(g, look, x, y, awake, time) {
  const r = (c, dx, dy, w = 1, h = 1) => px(g, c, x + dx, y + dy, w, h);
  const eyes = awake ? "awake" : look.eyes;
  for (const s of [-1, 1]) {
    const e = s < 0 ? -6 : 3; // mắt rộng 4
    if (eyes === "happy") { r(INK, e + 1, -4, 2); r(INK, e, -3, 1, 2); r(INK, e + 3, -3, 1, 2); }
    else if (eyes === "sleepy") { r(INK, e, -4, 4); r("#ffffff", e, -3, 4); r(INK, e + 1, -3, 2, 2); r(EDGE, e, -2); r(EDGE, e + 3, -2); }
    else if (eyes === "closed") { r(INK, e, -3); r(INK, e + 1, -2, 2); r(INK, e + 3, -3); }
    else if (eyes === "dazed") { if (s < 0) { r(INK, e, -6, 4); r(INK, e - 1, -5, 6, 3); r(INK, e, -2, 4); r("#ffffff", e, -5, 4, 3); r(INK, e + 2, -4, 1, 2); } else { r(INK, e, -4, 4, 3); r("#ffffff", e + 1, -4, 2, 2); r(INK, e + 1, -3); } }
    else { r(INK, e, -5, 3, 4); r("#ffffff", e, -5, 1, 2); r("#ffffff", e + 2, -2); }
    r("#ffb9c4", s < 0 ? -9 : 7, 1, 2, 2);
  }
  if (look.nose === "carrot") { r(INK, -1, 0, 9, 4); r("#ff8a3d", 0, 1, 6, 2); r("#ff8a3d", 6, 2, 2); r("#ffb071", 0, 1, 4); r("#d9652a", 3, 2); }
  else if (look.nose === "pebble") { r(INK, -2, 0, 5, 4); r("#7f8798", -1, 1, 3, 2); r("#c2c9d6", -1, 1); }
  else { r(INK, -2, -1, 5, 5); r("#2f7fc4", -1, 0, 3, 3); r("#8cc4f2", -1, 0, 3); r(INK, -1, 1); r(INK, 1, 1); }
  if (eyes === "sleepy") r(INK, 0, 5, 2, 2);
  else if (eyes === "dazed") { r(INK, -3, 5, 2); r(INK, -1, 6, 2); r(INK, 1, 5, 2); }
  else for (const [dx, dy] of [[-4, 4], [-2, 5], [0, 6], [2, 5], [4, 4]]) r(INK, dx, dy);
  if (eyes === "sleepy") {
    const t = time ? (time * 0.6) % 1 : 0.4;
    for (const [i, s] of [[0, 3], [1, 4]]) { const zx = 11 + i * 5, zy = Math.round(-8 - i * 6 - t * 3); r("#dfe9ff", zx, zy, s); r("#dfe9ff", zx + 1, zy + 1, 1, s - 2); r("#dfe9ff", zx, zy + s - 1, s); }
  }
}

// Người tuyết cỡ lớn, 1 đơn vị = 1 ô vuông lớn (nơi gọi tự phóng 2 lần). (x, y) là giữa đế.
// Bán kính 17, 13, 10 bằng nửa SNOW_TUNE.big, để độ lệch lúc dựng khớp hình.
export const FRIEND_TOP = [0, -28, -49]; // đáy của thân, đáy của đầu so với mặt đất
export function drawFriend(g, x, y, look, { lean = [0, 0], time = 0, parts = 3, bare = false, awake = false, heart = 0, nod = 0 } = {}) {
  const bx = x + Math.round(lean[0] * 17), by = y - 38;
  const hx = bx + Math.round(lean[1] * 13) + nod, hy = y - 56;
  snowShadow(g, x, y, 38);
  snowBall(g, x, y - 15, 17);
  if (parts > 1) { px(g, "rgba(70, 96, 150, 0.45)", bx - 9, y - 28, 18, 2); snowBall(g, bx, by, 13); }
  const hug = look?.arms === "hug", wave = look?.arms === "wave";
  if (parts > 2) { px(g, "rgba(70, 96, 150, 0.45)", hx - 7, y - 49, 14, 2); snowBall(g, hx, hy, 10); }
  if (bare || parts < 3) return;
  for (const dy of [-1, 5]) { px(g, INK, bx - 1, by + dy + 1, 3, 3); px(g, "#58627a", bx - 1, by + dy + 1); }
  if (heart) pixelHeart(g, bx, by + 2, "#ff5c7a", heart);
  // Tay bên trái người xem cầm đồ, tay bên phải để vẫy.
  if (hug) {
    if (look.held !== "none") drawHeld(g, look.held, x - 14, y + 2);
  } else {
    const swing = wave ? (time ? Math.round(Math.sin(time * 7) * 3) : 0) : 0;
    stick(g, bx - 11, by - 3, bx - 21, by - 7, look.held === "none");
    if (wave) stick(g, bx + 11, by - 4, bx + 20 + swing, by - 19); else stick(g, bx + 11, by - 3, bx + 22, by - 9);
    if (look.held !== "none") { drawHeld(g, look.held, bx - 23, by - (look.held === "coffee" ? 2 : 3)); px(g, "#7d5232", bx - 21, by - 6, 2, 2); }
  }
  const [main, dark] = SCARF[look.scarf];
  const sx = Math.round((bx + hx) / 2);
  px(g, INK, sx - 10, y - 50, 21, 6); px(g, INK, sx + 3, y - 46, 7, 12);
  px(g, main, sx - 9, y - 49, 19, 4); px(g, dark, sx - 9, y - 46, 19); px(g, main, sx + 4, y - 45, 5, 9);
  for (const dy of [-43, -39]) px(g, WP.cream, sx + 4, y + dy, 5); px(g, dark, sx + 8, y - 45, 1, 9);
  for (const dx of [4, 6, 8]) px(g, main, sx + dx, y - 36, 1, 1);
  if (hug) {
    pixelHeart(g, bx, by + 4, "#ff5c7a", heart);
    stick(g, bx - 13, by - 2, bx - 5, by + 6, false); stick(g, bx + 13, by - 2, bx + 5, by + 6, false);
  }
  drawFace(g, look, hx, hy, awake, time);
  drawHat(g, look.hat, hx, hy - 10);
}

// ---- Cỡ nhỏ trong vườn: vẽ riêng từng nét theo điểm ảnh bản đồ ----
export function drawFriendSmall(g, x, y, look, { lean = [0, 0], time = 0, nod = 0, near = false } = {}) {
  const r = (c, dx, dy, w = 1, h = 1) => px(g, c, x + dx, y + dy, w, h);
  const bx = Math.round(lean[0] * 9), hx = bx + Math.round(lean[1] * 7) + nod;
  r("rgba(48, 70, 112, 0.32)", -11, -1, 23, 4);
  if (near) { r("rgba(255, 236, 150, 0.5)", -13, 1, 27, 2); }
  snowBall(g, x, y - 7, 9);
  snowBall(g, x + bx, y - 18, 7);
  const hug = look.arms === "hug";
  r(INK, bx, -20, 1, 1); r(INK, bx, -15, 1, 1);
  if (hug) {
    r("#7d5232", bx - 6, -19, 3); r("#7d5232", bx - 4, -18, 2); r("#7d5232", bx + 4, -19, 3); r("#7d5232", bx + 3, -18, 2);
    r("#c2264a", bx - 3, -19, 3, 2); r("#c2264a", bx + 1, -19, 3, 2); r("#ff5c7a", bx - 3, -18, 7, 2); r("#ff5c7a", bx - 2, -16, 5); r("#ff5c7a", bx - 1, -15, 3); r("#ff5c7a", bx, -14); r("#ffd0da", bx - 2, -18);
  } else {
    r("#4a2e1b", bx - 13, -21, 7, 2); r("#7d5232", bx - 13, -21, 7);
    if (look.held === "none") r("#7d5232", bx - 13, -24, 1, 3);
    if (look.arms === "wave") {
      const s = time ? Math.round(Math.sin(time * 7)) : 0;
      for (let i = 0; i < 6; i++) r("#7d5232", bx + 6 + i + (i > 3 ? s : 0), -21 - i * 1.5 | 0, 1, 3);
      r("#7d5232", bx + 13 + s, -31, 1, 3); r("#7d5232", bx + 10 + s, -31, 1, 2);
    } else { r("#4a2e1b", bx + 7, -21, 7, 2); r("#7d5232", bx + 7, -21, 7); r("#7d5232", bx + 13, -24, 1, 3); }
  }
  const at = hug ? [-15, 1] : [bx - 14, -20];
  const o = (c, dx, dy, w = 1, h = 1) => r(c, at[0] + dx, at[1] + dy, w, h);
  if (look.held === "coffee") { o(INK, -3, -7, 6, 8); o("#dcecf5", -2, -6, 4, 6); o("#3a2013", -2, -4, 4, 4); o(WP.red, 1, -9, 1, 4); }
  else if (look.held === "book") { o(INK, -4, -6, 9, 7); o("#a3283a", -3, -5, 7, 5); o("#fff6df", -2, -5, 2, 4); o("#fff6df", 1, -5, 2, 4); }
  else if (look.held === "ball") { o(INK, -3, -7, 7, 7); o(INK, -2, -8, 5, 9); o("#e27428", -2, -6, 5, 5); o("#e27428", -1, -7, 3, 7); o(INK, 0, -7, 1, 7); o(INK, -2, -4, 5); }
  else if (look.held === "fish") { o(INK, -8, -6, 9, 6); o(INK, -6, -7, 5, 8); o(INK, 1, -7, 4, 8); o("#4fa8dc", -7, -5, 7, 4); o("#cdeefc", -6, -2, 5); o("#2f7fb8", 0, -4, 2, 2); o("#2f7fb8", 2, -6, 2, 2); o("#2f7fb8", 2, -2, 2, 2); o("#ffffff", -6, -5); }
  snowBall(g, x + hx, y - 28, 6);
  const [main, dark] = SCARF[look.scarf];
  const sx = Math.round((bx + hx) / 2);
  r(INK, sx - 7, -25, 14, 4); r(main, sx - 6, -24, 12, 2); r(dark, sx - 6, -23, 12); r(INK, sx + 2, -22, 4, 6); r(main, sx + 3, -22, 2, 5);
  // Mắt mở là chấm cao, mắt nhắm là vạch ngang
  const f = (c, dx, dy, w = 1, h = 1) => r(c, hx + dx, dy, w, h);
  if (look.eyes === "happy") { f(INK, -4, -30, 1, 1); f(INK, -3, -31); f(INK, -2, -30); f(INK, 1, -30); f(INK, 2, -31); f(INK, 3, -30); }
  else if (look.eyes === "dazed") { f(INK, -5, -32, 4, 3); f("#ffffff", -4, -32, 2, 2); f(INK, 2, -31, 2, 2); }
  else { f(INK, -4, -30, 3); f(INK, 1, -30, 3); if (look.eyes === "closed") { f(INK, -3, -29); f(INK, 2, -29); f(SHADE[1], -3, -30); f(SHADE[1], 2, -30); } }
  if (look.nose === "carrot") { f(INK, 0, -29, 5, 3); f("#ff8a3d", 0, -28, 4); } else f(look.nose === "pebble" ? "#6b7384" : "#2f7fc4", -1, -28, 2, 2);
  const h = (c, dx, dy, w = 1, hh = 1) => r(c, hx + dx, dy, w, hh);
  if (look.hat === "santa") { h(INK, -6, -40, 12, 7); h(WP.red, -5, -39, 9, 4); h(INK, 1, -41, 7, 4); h(WP.red, 1, -40, 4, 2); h(INK, 4, -40, 5, 5); h(WP.snow[0], 5, -39, 3, 3); h(INK, -7, -36, 14, 4); h(WP.snow[0], -6, -35, 12, 2); }
  else if (look.hat === "cone") { h(INK, -5, -42, 10, 9); h("#443c60", -4, -41, 8, 6); h(WP.red, -4, -37, 8, 2); h(INK, -7, -35, 14, 2); }
  else if (look.hat === "cap") { h(INK, -6, -38, 12, 5); h(INK, -4, -39, 8, 2); h("#e27428", -5, -37, 10, 3); h("#e27428", -3, -38, 6); h(INK, 0, -38, 1, 4); h(INK, 4, -35, 7, 2); }
  else if (look.hat === "crown") { h(INK, -6, -38, 12, 5); h(INK, -6, -41, 3, 4); h(INK, -1, -41, 3, 4); h(INK, 3, -41, 3, 4); h(WP.gold, -5, -37, 10, 3); h(WP.gold, -5, -40, 1, 3); h(WP.gold, 0, -40, 1, 3); h(WP.gold, 4, -40, 1, 3); h(WP.red, 0, -36, 1, 1); }
}

// ---- Phông sân tuyết: 640 × 384, khung chơi 320 × 320 nằm ở (160, 32) ----
export const YARD_ORIGIN = { x: 160, y: 32 };
let yardCache = null;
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
export function yardBackdrop() {
  if (yardCache) return yardCache;
  yardCache = makeOffscreen(640, 384);
  const g = yardCache.getContext("2d"), top = YARD_ORIGIN.y + SNOW_YARD.horizon;
  let s = 90210;
  const rnd = (n) => (s = (s * 16807) % 2147483647) % n;
  const sky = ["#1b2150", "#252c66", "#33397c", "#474a92", "#625ea6", "#8779b8", "#ab95c8"];
  for (let y = 0; y < top; y++) {
    const f = y / top * (sky.length - 1), i = Math.floor(f);
    for (let x = 0; x < 640; x += 2) px(g, sky[Math.min(sky.length - 1, i + (f - i > ((x * 3 + y * 5) % 8) / 8 ? 1 : 0))], x, y, 2);
  }
  for (let i = 0; i < 90; i++) px(g, i % 3 ? "#c9cff5" : "#fff6d8", rnd(640), rnd(top - 50), i % 9 ? 1 : 2, i % 9 ? 1 : 2);
  for (const [color, cap, base, amp, k] of [["#4d5190", "#b9bfe6", 34, 26, 0.021], ["#363d78", "#8e9ad0", 16, 20, 0.034]]) {
    for (let x = 0; x < 640; x++) {
      const h = Math.round(base + amp * (Math.abs(Math.sin(x * k + base)) * 0.7 + Math.abs(Math.sin(x * k * 2.3)) * 0.3));
      px(g, color, x, top - h, 1, h);
      if (h > base + amp * 0.35) px(g, cap, x, top - h, 1, 2 + (h - base) * 0.22 + (x % 3));
    }
  }
  const snow = ["#a9bbe0", "#bccbe9", "#ccd8f0", "#d9e3f5", "#e3ebf9"];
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
  return yardCache;
}
// Dải cực quang lướt chậm sau rặng núi, theo tọa độ phông 640 × 384.
export function drawAurora(g, time) {
  for (const [y0, h, color, k, speed] of [[34, 34, "92, 240, 196", 0.018, 0.22], [54, 26, "150, 140, 255", 0.026, -0.16]]) {
    for (let x = 0; x < 640; x += 4) {
      const y = Math.round(y0 + Math.sin(x * k + time * speed) * 12 + Math.sin(x * k * 2.7 - time * speed) * 5);
      const a = 0.1 + 0.09 * Math.sin(x * 0.05 + time * 0.5);
      px(g, `rgba(${color}, ${Math.max(0, a).toFixed(3)})`, x, y, 4, h);
      px(g, `rgba(${color}, ${Math.max(0, a * 1.3).toFixed(3)})`, x, y + h - 8, 4, 6);
    }
  }
}

// Cảnh gần giữa sân, dùng cho khung trang trí, trò chuyện và tấm ảnh. Mặt đất cao 100 tính từ đáy.
export function drawSnowScene(g, w, h, { time = 0, friend = null, me = null, nam = true, together = 0, draw = null } = {}) {
  const cw = w / 2, ch = h / 2, ox = YARD_ORIGIN.x + 160 - cw / 2, oy = YARD_ORIGIN.y + SNOW_YARD.horizon - (h - 100) / 2;
  g.save();
  g.beginPath(); g.rect(0, 0, w, h); g.clip();
  g.scale(2, 2);
  g.translate(-ox, -oy);
  const back = yardBackdrop();
  g.drawImage(back, 0, 0);
  g.save();
  g.beginPath(); g.rect(0, 0, 640, YARD_ORIGIN.y + SNOW_YARD.horizon - 42); g.clip();
  drawAurora(g, time);
  g.restore();
  g.translate(ox + cw / 2, oy + ch - 9);
  if (friend) drawFriend(g, 0, 0, friend.look, { ...friend, time });
  draw?.(g);
  g.restore();
  const step = together * 10;
  for (const [who, x, dir] of [[me, w / 2 - 84 + step, "right"], [nam && NAM_APPEARANCE, w / 2 + 84 - step, "left"]]) {
    if (!who) continue;
    g.save();
    g.translate(Math.round(x), h - 20);
    g.scale(3, 3);
    drawCharacterSprite(g, 0, 0, { dir, appearance: who, shadowColor: "rgba(48, 66, 118, 0.3)", bob: time && Math.sin(time * 3 + x) > 0.86 ? 1 : 0 });
    g.restore();
  }
  for (let i = 0; i < 26; i++) {
    const x = (i * 71 + Math.sin(time * 0.7 + i) * 6 + w) % w, y = (i * 43 + time * (14 + (i % 3) * 9)) % h;
    px(g, "rgba(255, 255, 255, 0.85)", Math.round(x), Math.round(y), i % 4 ? 2 : 3, i % 4 ? 2 : 3);
  }
}
