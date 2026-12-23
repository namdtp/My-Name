// Bốn món trên quầy nhìn gần: tấm ảnh, cuốn sổ, cửa sổ, radio. Vẽ thay cho cảnh quầy, cùng khổ 320 × 160.
// time = 0 khi khách chọn giảm chuyển động; age là số giây từ lúc mở cận cảnh.
import { WINTER, WINTER_PALETTE as P } from "../data/season.js";
import { getLunarPhase, moonLit, rgbStr } from "./sky.js";

const INK = "#281626", HONEY = "#f9c173";
const rect = (g, c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
function disc(g, c, x, y, r) {
  for (let i = -r; i <= r; i++) { const half = Math.floor(Math.sqrt(r * r - i * i)); rect(g, c, x - half, y + i, half * 2 + 1); }
}

function wall(g) {
  for (let i = 0; i < 20; i++) { rect(g, i % 2 ? "#6d3936" : "#613031", i * 16, 0, 16, 160); rect(g, "#7f4438", i * 16, 0, 1, 160); }
}
function wood(g) {
  rect(g, "#9a5032", 0, 0, 320, 160);
  for (let y = 0; y < 160; y += 32) {
    rect(g, "#7c3d28", 0, y, 320, 2);
    for (let i = 0; i < 12; i++) rect(g, "#b3623f", (i * 53 + y * 3) % 320, y + 6 + (i * 11) % 22, 18 + (i % 4) * 9, 1);
  }
}

// ---- Tấm ảnh cuối phố: người vừa ra khỏi khung hình, chỉ còn cái bóng ----
function photo(g, { time }) {
  wall(g);
  rect(g, "#00000055", 52, 14, 224, 140);
  rect(g, INK, 46, 8, 226, 142); rect(g, HONEY, 49, 11, 220, 136); rect(g, "#c98a4e", 49, 143, 220, 4); rect(g, "#fff3d6", 56, 18, 206, 122);
  const L = 62, T = 24, W = 194, H = 110;
  ["#f7c98b", "#f4b07a", "#ee9470", "#d97f72"].forEach((c, i) => rect(g, c, L, T + i * 15, W, i < 3 ? 15 : 30));
  disc(g, "#fff1c2", L + 92, T + 48, 10);
  // Hai dãy nhà thấp dần về cuối phố
  const house = (x, w, top, color, dark) => {
    rect(g, color, x, top, w, T + 76 - top); rect(g, dark, x, top, w, 3);
    for (let y = top + 9; y < T + 62; y += 14) for (let k = x + 4; k < x + w - 6; k += 11) rect(g, (k * 7 + y) % 5 ? dark : "#ffe08a", k, y, 5, 7);
  };
  house(L, 34, T + 8, "#8f5560", "#6d3e4c"); house(L + 34, 24, T + 22, "#a4666a", "#7c4854"); house(L + 58, 16, T + 34, "#b97a73", "#8e5a5d");
  house(L + 158, 36, T + 2, "#7f4d5c", "#5f3746"); house(L + 134, 24, T + 18, "#985d66", "#734450"); house(L + 116, 18, T + 32, "#b0716f", "#855358");
  rect(g, "#a9685f", L, T + 74, W, 36);
  for (let y = 0; y < 36; y++) { const half = 10 + y * 2.4; rect(g, y % 9 < 1 ? "#c98c78" : "#bd7d6c", L + 95 - half, T + 74 + y, half * 2); }
  if (WINTER) {
    for (const [x, w, y] of [[0, 34, 8], [34, 24, 22], [58, 16, 34], [158, 36, 2], [134, 24, 18], [116, 18, 32]]) rect(g, P.snow[1], L + x, T + y - 2, w, 3);
    for (let i = 0; i < 26; i++) rect(g, "#fff7ea", L + (i * 47) % W, T + 78 + (i * 13) % 30, 6 + i % 5, 1);
  }
  // Đèn đường
  rect(g, INK, L + 40, T + 28, 3, 60); rect(g, INK, L + 40, T + 28, 13, 3); disc(g, "#fff0a8", L + 52, T + 34, 3);
  // Cái bóng dài đổ từ mép phải vào trong ảnh
  for (let i = 0; i < 58; i++) rect(g, "#6b3b4699", L + W - 4 - i, T + 96 - Math.round(i * 0.16), 1, i > 44 ? 6 : i > 40 ? 3 : 7);
  rect(g, "#4b2836", L + W - 5, T + 88, 5, 12);
  const shine = time ? (time * 26) % 420 : -99; // vệt sáng lướt qua mặt kính
  for (let y = 0; y < H; y++) { const x = L + shine - y * 0.6; if (x > L && x < L + W - 9) rect(g, "#ffffff22", x, T + y, 9); }
}

// ---- Cuốn sổ đang mở: trang trái vẽ nguệch ngoạc, trang phải là lời dặn cho ngày mai ----
function journal(g, { time, age, heading }) {
  wood(g);
  rect(g, "#3a1c1a66", 44, 20, 240, 134);
  rect(g, INK, 38, 12, 244, 136); rect(g, "#8d3b3b", 40, 14, 240, 132);
  for (const x of [46, 162]) { rect(g, "#d9b886", x, 18, 112, 124); rect(g, "#ffeecb", x, 18, 110, 121); }
  for (let i = 0; i < 6; i++) rect(g, ["#c9a36d", "#dfc08d", "#f3dcae"][i >> 1], 154 + i, 18, 1, 121), rect(g, ["#c9a36d", "#dfc08d", "#f3dcae"][i >> 1], 165 - i, 18, 1, 121);
  // Trang trái: mặt mèo, quân mã, ly nước
  const pen = "#7a4a5a", line = (pts) => { for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) || 1; for (let k = 0; k <= n; k++) rect(g, pen, a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n); } };
  line([[60, 52], [60, 32], [68, 40], [82, 40], [90, 32], [90, 52], [82, 60], [68, 60], [60, 52]]);
  rect(g, pen, 68, 48, 2, 3); rect(g, pen, 80, 48, 2, 3); rect(g, "#d9788b", 74, 52, 3, 2);
  line([[54, 50], [64, 52]]); line([[96, 50], [86, 52]]); line([[54, 56], [64, 55]]); line([[96, 56], [86, 55]]);
  line([[112, 66], [134, 66], [130, 58], [132, 46], [124, 34], [118, 38], [110, 48], [114, 52], [120, 48], [114, 58], [112, 66]]); rect(g, pen, 121, 42, 2, 2);
  line([[66, 84], [70, 112], [86, 112], [90, 84], [66, 84]]); line([[68, 94], [88, 94]]); line([[82, 78], [78, 104]]);
  const steam = time ? Math.round(Math.sin(time * 2)) : 0;
  line([[74 + steam, 80], [72 - steam, 74]]);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) rect(g, "#b98a8f", 108 + i * 7, 88 + j * 7, 7, 7);
  line([[107, 87], [136, 87], [136, 116], [107, 116], [107, 87]]);
  // Trang phải: chữ hiện dần như đang viết
  g.fillStyle = "#8f3340"; g.font = "bold 11px 'IBM Plex Mono', monospace"; g.textAlign = "left"; g.textBaseline = "alphabetic";
  g.fillText(heading, 174, 38);
  const done = time ? age * 70 : 1e4;
  let written = 0;
  [88, 80, 91, 60, 84, 46].forEach((len, row) => {
    rect(g, "#d8c49a", 172, 58 + row * 13, 92);
    for (let x = 0; x < len; x++, written++) if (written < done && (x * 7 + row * 5) % 13 > 1) rect(g, "#4a3550", 174 + x, 55 + row * 13 - ((x * 5 + row * 3) % 4), 1, 2);
  });
  // Góc trang gấp và cây bút
  for (let i = 0; i < 16; i++) { rect(g, "#8d3b3b", 272 - i, 123 + i, i); rect(g, "#e8cc98", 256, 139 - i, 16 - i); }
  const at = time && written > done ? [174 + (done % 85), 52 + Math.min(5, Math.floor(done / 85)) * 13] : [236, 128];
  for (let i = 0; i < 34; i++) rect(g, i < 4 ? INK : i > 28 ? HONEY : "#2f6f73", at[0] + i, at[1] - i, 3, 3);
}

// ---- Cửa sổ theo giờ thật và theo mùa ----
function bigWindow(g, { time, ts }) {
  wall(g);
  const L = 44, T = 12, W = 232, H = 122, night = ts.nightFactor > 0.55;
  rect(g, INK, L - 10, T - 10, W + 20, H + 22); rect(g, "#b26241", L - 7, T - 7, W + 14, H + 14); rect(g, "#d08a55", L - 7, T - 7, W + 14, 2);
  for (let i = 0; i < 6; i++) {
    const [a, b, k] = i < 3 ? [ts.top, ts.mid, i / 3] : [ts.mid, ts.bot, (i - 3) / 3];
    rect(g, rgbStr(a.map((v, n) => v + (b[n] - v) * k)), L, T + i * 21, W, i < 5 ? 21 : H - 105);
  }
  if (night) {
    for (let i = 0; i < 34; i++) if (!time || Math.sin(time * 2 + i * 1.9) > -0.6) rect(g, "#fff6d0", L + (i * 61 + 9) % W, T + (i * 29 + 5) % 62);
    const phase = getLunarPhase(ts.now);
    for (let y = -11; y <= 11; y++) for (let x = -11; x <= 11; x++) if (x * x + y * y <= 121 && moonLit(phase, x, y, 11)) rect(g, "#fff5cf", L + 190 + x, T + 24 + y);
  } else {
    disc(g, ts.period === "sunset" ? "#ffcf8a" : "#fff6cf", L + 190, T + (ts.period === "day" ? 22 : 50), 11);
    for (const [x, y] of [[20, 20], [110, 34]]) { const d = time ? (time * 3) % 60 : 0; rect(g, "#ffffffcc", L + x + d, T + y, 30, 5); rect(g, "#ffffffcc", L + x + 7 + d, T + y - 4, 15, 4); }
  }
  const [far, near] = WINTER ? (night ? ["#5b74a0", "#8ea6cc"] : ["#c3d8ea", "#f4f9ff"]) : (night ? ["#1d3b46", "#234a3c"] : ["#6fa57e", "#6fb55a"]);
  for (let x = 0; x < W; x++) {
    const a = 70 + Math.round(Math.sin(x * 0.045) * 8), b = 88 + Math.round(Math.sin(x * 0.03 + 2) * 5);
    rect(g, far, L + x, T + a, 1, H - a); rect(g, near, L + x, T + b, 1, H - b);
  }
  // Căn nhà nhỏ của Nam ở xa, tối lên đèn
  const hx = L + 62, hy = T + 62;
  rect(g, INK, hx - 1, hy + 11, 36, 22); rect(g, "#e8c08d", hx, hy + 12, 34, 20);
  for (let i = 0; i < 13; i++) rect(g, WINTER && i < 6 ? P.snow[night ? 3 : 0] : "#a8473a", hx + 17 - 7 - i, hy + i, 14 + i * 2);
  rect(g, "#6b3d26", hx + 14, hy + 19, 7, 13);
  for (const x of [4, 24]) { rect(g, INK, hx + x - 1, hy + 17, 8, 8); rect(g, night ? "#ffd874" : "#9fd0ea", hx + x, hy + 18, 6, 6); }
  if (night) { rect(g, "#ffd87433", hx - 6, hy + 12, 46, 26); rect(g, "#ffe9a855", hx + 2, hy + 33, 30, 4); }
  if (time) for (let i = 0; i < 3; i++) { const k = (time * 0.35 + i / 3) % 1; rect(g, `rgba(240, 244, 250, ${(0.6 * (1 - k)).toFixed(2)})`, hx + 27 + Math.sin(k * 5) * 3, hy - 2 - k * 18, 4, 3); }
  // Cây hai bên
  for (const [x, h] of [[14, 40], [34, 28], [140, 34], [172, 46], [212, 36]]) {
    const base = T + 98;
    rect(g, "#5a3a22", L + x - 1, base, 3, 6);
    for (let i = 0; i < h; i++) { const w = 1 + Math.round((i % (h / 3)) * 0.55 + i * 0.14); rect(g, WINTER && i % Math.round(h / 3) < 3 ? P.snow[night ? 3 : 0] : (WINTER ? P.pine : ["#1d4d35", "#2b6b40", "#357d47"])[night ? 0 : 1 + (x % 2)], L + x - w, base - h + i, w * 2 + 1); }
  }
  for (let i = 0; i < 40; i++) {
    if (WINTER) { const x = (i * 57 + Math.sin(time + i) * 5 + W) % W, y = (i * 31 + time * (12 + i % 5 * 3)) % H; rect(g, "#ffffffdd", L + x, T + y, i % 4 ? 1 : 2, i % 4 ? 1 : 2); }
    else if (i < 10 && night) { if (!time || Math.sin(time * 2 + i * 2) > 0) rect(g, "#ffe97a", L + (i * 43 + 14) % W + Math.sin(time * 0.6 + i) * 5, T + 82 + (i * 11) % 30, 2, 2); }
  }
  rect(g, INK, L + W / 2 - 3, T, 6, H); rect(g, "#b26241", L + W / 2 - 1, T, 3, H); rect(g, INK, L, T + 56, W, 5); rect(g, "#b26241", L, T + 57, W, 3);
  if (WINTER) for (let k = 0; k < 16; k++) { rect(g, "#ffffff99", L, T + k, 16 - k); rect(g, "#ffffff99", L + W - 16 + k, T + H - 1 - k, 16 - k); }
  // Bậu cửa với một ly đá
  rect(g, INK, 22, T + H + 5, 276, 21); rect(g, "#c97d4a", 24, T + H + 7, 272, 19); rect(g, "#e8a468", 24, T + H + 7, 272, 2);
  rect(g, INK, 239, 112, 24, 32); rect(g, "#d9ecf5", 241, 113, 20, 29); rect(g, "#4a2618", 242, 121, 18, 20);
  for (const [x, y] of [[244, 122], [252, 125], [247, 131]]) { rect(g, "#ffffffaa", x, y, 6, 6); rect(g, "#ffffff", x, y, 6); }
  rect(g, "#ffffff88", 243, 115, 2, 24);
}

// ---- Radio: kim dò qua lại rồi dừng ở tần số của Nam ----
function radio(g, { time, age, seed }) {
  wall(g);
  rect(g, "#9a5032", 0, 132, 320, 28); rect(g, "#d08a55", 0, 132, 320, 2);
  rect(g, "#00000044", 50, 134, 226, 6);
  rect(g, INK, 44, 26, 232, 110); rect(g, "#cb7541", 47, 29, 226, 104); rect(g, "#e8985c", 47, 29, 226, 3); rect(g, "#a4562f", 47, 126, 226, 7);
  rect(g, INK, 120, 14, 80, 12); rect(g, "#7c3d28", 123, 17, 74, 9);
  for (let i = 0; i < 34; i++) rect(g, "#c9ced9", 252 + i * 0.7, 26 - i * 0.75, 2, 2);
  disc(g, "#eef1f6", 277, 2, 3);
  rect(g, INK, 56, 40, 94, 80); rect(g, "#582b30", 58, 42, 90, 76);
  const beat = time ? Math.sin(time * 9) : 0;
  for (let y = 46; y < 116; y += 6) for (let x = 62; x < 146; x += 6) rect(g, (x - 103) ** 2 + (y - 80) ** 2 < (24 + beat * 4) ** 2 ? "#e0a05c" : "#8a4a3a", x, y, 3, 3);
  // Mặt số và kim
  const target = 186 + (seed * 23) % 56, hunt = 1.8;
  const near = time && age < hunt ? 1 - age / hunt : 0;
  const needle = Math.max(166, Math.min(258, target + Math.sin(age * 6) * 44 * near)), tuned = !near;
  rect(g, INK, 158, 40, 108, 34); rect(g, tuned ? "#ffe9a8" : "#f3cf86", 160, 42, 104, 30);
  for (let i = 0; i <= 18; i++) rect(g, "#6b3d26", 165 + i * 5.2, 46, 1, i % 3 ? 5 : 9);
  rect(g, "#b9804a", 164, 64, 96);
  if (tuned) disc(g, "#ff8a5c55", target, 58, 7);
  rect(g, "#d13f3f", needle, 43, 2, 28);
  rect(g, tuned ? "#7be07a" : "#6a4040", 254, 66, 5, 4);
  for (const [x, turn] of [[184, needle * 0.09], [238, 2]]) {
    disc(g, INK, x, 98, 17); disc(g, "#f3d9ae", x, 98, 15); disc(g, "#c98a4e", x, 98, 10);
    for (let i = 4; i < 14; i++) rect(g, INK, x + Math.cos(turn) * i, 98 + Math.sin(turn) * i, 2, 2);
  }
  // Sóng bay ra khi đã bắt trúng
  if (tuned) for (let i = 0; i < 3; i++) {
    const k = time ? (time * 0.6 + i / 3) % 1 : (i + 1) / 4, r = 8 + k * 26;
    g.globalAlpha = 1 - k;
    for (let a = -0.7; a <= 0.7; a += 0.08) rect(g, "#ffe08a", 40 - Math.cos(a) * r + 6, 78 + Math.sin(a) * r, 2, 2);
    g.globalAlpha = 1;
  }
}

const SCENES = { photo, journal, window: bigWindow, radio };
export function drawCloseup(g, { kind, ...info }) {
  g.save();
  SCENES[kind](g, info);
  g.restore();
}
