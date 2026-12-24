import { makeOffscreen } from "./terrain.js";

// Ông già Noel lái xe tuần lộc bay ngang khu vườn (bản gần, đủ màu; bản xa trong kính thiên văn ở sleigh.js).
// Vẽ quay mặt sang phải, mỗi nhịp phi và vẫy tay là một tấm dựng sẵn.
export const SANTA_W = 124;
const H = 50, INK = "#23140b", RED = "#c62f3a", DEEP = "#8f1d2a", GOLD = "#ffd247", WHITE = "#fff7ec", SKIN = "#f3b88b";
const COAT = "#9a6238", LIT = "#bd8352", SHADE = "#6f4426", CREAM = "#f0d9b0";

// Mỗi khối là [màu, x, y, rộng, cao]
const DEER = [
  [COAT, 5, 11, 15, 6], [LIT, 6, 11, 12, 1], [CREAM, 7, 16, 9, 1], [COAT, 17, 9, 4, 7], [COAT, 19, 6, 4, 6],
  [COAT, 20, 5, 7, 4], [LIT, 25, 6, 4, 3], ["#ff4b4b", 28, 5, 2, 2], [INK, 24, 6, 1, 1], [SHADE, 18, 5, 3, 1],
  [CREAM, 21, 0, 1, 5], [CREAM, 19, 1, 2, 1], [CREAM, 24, 0, 1, 5], [CREAM, 25, 2, 2, 1], [CREAM, 26, 1, 1, 1], [CREAM, 19, 0, 1, 1],
  [WHITE, 3, 10, 3, 2], [RED, 18, 10, 5, 2], [GOLD, 20, 12, 2, 2]
];
const LEGS = [
  [ // sải dài
    [COAT, 18, 15, 3, 2], [COAT, 21, 16, 3, 2], [INK, 24, 17, 2, 1], [SHADE, 16, 16, 2, 3], [SHADE, 18, 18, 3, 2], [INK, 21, 19, 2, 1],
    [COAT, 5, 16, 3, 2], [COAT, 3, 17, 2, 2], [INK, 1, 18, 2, 1], [SHADE, 8, 17, 2, 2], [SHADE, 6, 19, 2, 2], [INK, 4, 20, 2, 1]
  ],
  [ // thu chân
    [COAT, 18, 15, 2, 4], [COAT, 16, 18, 2, 2], [INK, 15, 20, 2, 1], [SHADE, 15, 16, 2, 3], [SHADE, 13, 18, 2, 1], [INK, 12, 19, 2, 1],
    [COAT, 6, 16, 3, 3], [COAT, 8, 18, 2, 2], [INK, 9, 20, 2, 1], [SHADE, 9, 16, 2, 3], [SHADE, 11, 18, 1, 1], [INK, 12, 19, 1, 1]
  ]
];
const SLED = [
  // bao quà sau lưng ông
  ["#7a4a30", 6, 10, 12, 13], ["#96603f", 7, 9, 9, 3], ["#1f7a4d", 6, 5, 6, 6], [GOLD, 8, 5, 2, 6], ["#3b82c4", 12, 6, 5, 5], [WHITE, 14, 6, 1, 5],
  // ông già Noel
  [RED, 17, 14, 11, 9], [WHITE, 21, 14, 3, 8], [INK, 17, 20, 11, 2], [GOLD, 21, 20, 3, 2],
  [SKIN, 19, 7, 7, 4], [INK, 23, 8, 1, 1], ["#e59a78", 26, 9, 1, 1], [WHITE, 18, 10, 9, 4], [WHITE, 19, 14, 6, 2], [WHITE, 24, 9, 2, 1],
  [WHITE, 17, 5, 10, 2], [RED, 18, 2, 8, 3], [RED, 16, 1, 7, 2], [RED, 14, 2, 3, 2], [WHITE, 12, 3, 3, 3],
  // thân xe, viền vàng, càng trượt
  [RED, 3, 15, 4, 12], [RED, 4, 21, 28, 7], [DEEP, 6, 26, 25, 2], [RED, 30, 17, 4, 10], [RED, 32, 14, 3, 6],
  [GOLD, 3, 14, 4, 1], [GOLD, 7, 21, 23, 1], [GOLD, 32, 13, 4, 1], [GOLD, 13, 24, 2, 2], [GOLD, 21, 24, 2, 2],
  [GOLD, 9, 28, 2, 3], [GOLD, 26, 28, 2, 3], [GOLD, 2, 31, 34, 2], [GOLD, 36, 29, 2, 3], [GOLD, 37, 27, 1, 2]
];
const WAVE = [
  [[RED, 26, 14, 4, 3], [RED, 28, 10, 3, 5], [WHITE, 28, 9, 3, 1], ["#1f7a4d", 28, 5, 4, 4]],
  [[RED, 26, 14, 5, 3], [RED, 30, 11, 3, 4], [WHITE, 31, 10, 3, 1], ["#1f7a4d", 32, 7, 4, 4]]
];

function fill(g, blocks, dx, dy) {
  for (const [color, x, y, w, h] of blocks) { g.fillStyle = color; g.fillRect(x + dx, y + dy, w, h); }
}

// Viền tối 1px quanh mọi khối, giống các nhân vật khác trong vườn.
function outline(g) {
  const image = g.getImageData(0, 0, SANTA_W, H), src = image.data.slice(), solid = (x, y) => x >= 0 && y >= 0 && x < SANTA_W && y < H && src[(y * SANTA_W + x) * 4 + 3] > 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < SANTA_W; x++) {
    if (solid(x, y) || !(solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) continue;
    image.data.set([35, 20, 11, 255], (y * SANTA_W + x) * 4);
  }
  g.putImageData(image, 0, 0);
}

const frames = [];
function frameOf(gait, wave) {
  const key = gait * 2 + wave;
  if (!frames[key]) {
    const canvas = makeOffscreen(SANTA_W, H), g = canvas.getContext("2d");
    fill(g, SLED, 1, 12);
    fill(g, WAVE[wave], 1, 12);
    [[52, 13 + gait], [86, 12 - gait]].forEach(([x, y], i) => {
      fill(g, DEER, x, y);
      fill(g, LEGS[(gait + i) % 2], x, y);
    });
    outline(g);
    g.fillStyle = "#6b3f22"; // dây cương, vẽ sau viền cho mảnh
    for (let x = 31; x < 105; x++) if (x < 58 || x > 71 && x < 91) g.fillRect(x, 26 - Math.round(3 * (x - 31) / 74) + Math.round(1.6 * Math.sin((x - 31) / 9)), 1, 1);
    frames[key] = canvas;
  }
  return frames[key];
}

/** (x, y) là giữa đoàn xe trên khung nhìn; dir 1 bay sang phải, -1 bay sang trái. */
export function drawSanta(g, x, y, dir, time, ground) {
  x = Math.round(x); y = Math.round(y);
  // Bóng dưới đất cho biết đoàn xe đang ở trên cao
  g.fillStyle = "rgba(20, 32, 66, 0.2)";
  for (const [w, dy] of [[70, 0], [92, 2], [70, 4]]) g.fillRect(x - w / 2, ground + dy, w, 2);

  g.save();
  g.translate(x, y);
  g.scale(dir, 1);
  g.drawImage(frameOf(Math.floor(time * 6) % 2, Math.floor(time * 3) % 2), -SANTA_W / 2, -H / 2);
  g.restore();
}

export function drawFallingGift(g, x, y, time) {
  x = Math.round(x + Math.sin(time * 5) * 3); y = Math.round(y);
  const put = (color, dx, dy, w, h) => { g.fillStyle = color; g.fillRect(x + dx, y + dy, w, h); };
  // dù
  put(INK, -9, -19, 18, 8); put(INK, -6, -21, 12, 2);
  put(RED, -8, -18, 16, 6); put(RED, -5, -20, 10, 2); put(WHITE, -3, -20, 6, 8);
  put(INK, -8, -11, 1, 5); put(INK, 7, -11, 1, 5); put(INK, -6, -7, 1, 3); put(INK, 5, -7, 1, 3);
  // hộp quà
  put(INK, -6, -5, 12, 11); put("#1f7a4d", -5, -4, 10, 9); put(GOLD, -1, -4, 2, 9); put(GOLD, -5, -1, 10, 2); put(GOLD, -3, -6, 2, 2); put(GOLD, 1, -6, 2, 2);
}

const DUST = ["#ffb52e", "#ffffff", "#e8486a", "#ffd247", "#3fa9e8"];
const NOTE = ["..##", "..#.#", "..#..", "###..", "###.."];

let shade = null;
/** Phủ tối cả khung nhìn, chừa các vùng sáng; beam là chỗ luồng đèn từ trên trời rọi xuống. */
export function drawSpotlight(g, w, h, dark, lights, beam) {
  if (dark <= 0.01) return;
  if (shade?.width !== w || shade?.height !== h) shade = makeOffscreen(w, h);
  const s = shade.getContext("2d");
  s.globalCompositeOperation = "copy";
  s.fillStyle = `rgba(4, 7, 24, ${0.78 * dark})`;
  s.fillRect(0, 0, w, h);
  s.globalCompositeOperation = "destination-out";
  for (const { x, y, r } of lights) {
    const hole = s.createRadialGradient(x, y, r * 0.45, x, y, r);
    hole.addColorStop(0, "rgba(0, 0, 0, 1)");
    hole.addColorStop(0.55, "rgba(0, 0, 0, 0.7)");
    hole.addColorStop(1, "rgba(0, 0, 0, 0)");
    s.fillStyle = hole;
    s.fillRect(x - r, y - r, r * 2, r * 2);
  }
  g.drawImage(shade, 0, 0);
  if (!beam) return;
  g.save();
  g.globalCompositeOperation = "lighter";
  const { x, y } = beam, top = x + (w / 2 - x) * 0.35, ray = g.createLinearGradient(0, 0, 0, y + 40);
  ray.addColorStop(0, `rgba(255, 240, 190, ${0.17 * dark})`);
  ray.addColorStop(1, "rgba(255, 240, 190, 0)");
  g.fillStyle = ray;
  for (const [a, b] of [[8, 78], [4, 52]]) {
    g.beginPath();
    g.moveTo(top - a, 0); g.lineTo(top + a, 0); g.lineTo(x + b, y + 40); g.lineTo(x - b, y + 40);
    g.fill();
  }
  g.restore();
}

/** Quầng sáng ấm quanh xe, bụi sao rơi dọc đường bay và nốt nhạc bay lên khi đang có nhạc. at(t) là chỗ của xe lúc t. */
export function drawSantaMagic(g, at, t, flight, music) {
  const fade = Math.min(1, (flight - t) / 0.6), { x, y } = at(t);
  g.save();
  g.globalCompositeOperation = "lighter";
  const glow = g.createRadialGradient(x, y, 6, x, y, 92);
  glow.addColorStop(0, `rgba(255, 206, 120, ${0.24 + 0.05 * Math.sin(t * 7)})`);
  glow.addColorStop(1, "rgba(255, 190, 110, 0)");
  g.fillStyle = glow;
  g.fillRect(x - 92, y - 92, 184, 184);
  g.globalCompositeOperation = "source-over";
  for (let i = Math.max(0, Math.ceil((t - 2.4) / 0.045)); i * 0.045 < t; i++) {
    const age = t - i * 0.045, from = at(i * 0.045), r = (i * 37) % 23;
    g.globalAlpha = Math.max(0, (1 - age / 2.4) * fade * (0.6 + 0.4 * Math.sin(t * 9 + i)));
    g.fillStyle = DUST[i % DUST.length];
    const px = Math.round(from.x - from.dir * 48 + r - 11 + Math.sin(age * 3 + i) * 3), py = Math.round(from.y + 10 + r / 3 + age * age * 12);
    if (i % 6) g.fillRect(px, py, i % 3 ? 2 : 3, i % 3 ? 2 : 3);
    else { g.fillRect(px - 3, py, 8, 2); g.fillRect(px, py - 3, 2, 8); }
  }
  if (music) for (let i = Math.max(1, Math.ceil((t - 1.7) / 0.55)); i * 0.55 < t; i++) {
    const age = t - i * 0.55, from = at(i * 0.55);
    const nx = Math.round(from.x - from.dir * 30 + Math.sin(age * 4 + i) * 5), ny = Math.round(from.y - 26 - age * 15);
    g.globalAlpha = Math.max(0, (1 - age / 1.7) * fade);
    for (const [color, d] of [["#23140b", 1], [i % 2 ? "#ffd247" : "#ffffff", 0]]) {
      g.fillStyle = color;
      NOTE.forEach((row, j) => [...row].forEach((c, k) => { if (c === "#") g.fillRect(nx + k * 2 + d, ny + j * 2 + d, 2, 2); }));
    }
  }
  g.restore();
}
