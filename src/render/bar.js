import { NAM_APPEARANCE } from "../data/content.js";
import { drawCharacterSprite } from "./character.js";
import { drawAntlers } from "./animals.js";
import { getTimeState, rgbStr } from "./sky.js";
import { WINTER, WINTER_PALETTE as P, lightColor } from "../data/season.js";
import { REDUCED_MOTION } from "../data/world.js";

const ink = "#281626";
const honey = "#f9c173";

function rect(g, color, x, y, w, h) {
  g.fillStyle = color;
  g.fillRect(Math.round(x), Math.round(y), w, h);
}

function disc(g, color, x, y, radius) {
  for (let row = -radius; row <= radius; row++) {
    const half = Math.round(Math.sqrt(radius * radius - row * row));
    rect(g, color, x - half, y + row, 2 * half + 1, 1);
  }
}

export function drawDrink(g, drink, fill = 1) {
  // Origin at the middle of the coaster, in pixel units.
  const box = (...args) => rect(g, ...args);
  const { glass, color, topColor, topping } = drink;
  const stem = glass === "stem";
  const height = glass === "tall" ? 28 : 21;
  const bottom = stem ? -10 : -2;
  box("#603340", -16, -1, 32, 4);
  box(honey, -14, -2, 28, 3);
  if (stem) {
    box("#ffebd2", -1, -12, 3, 12);
    box("#ffebd2", -7, -2, 15, 2);
  }
  if (glass === "mug") {
    box("#ffe0a2", 9, -20, 10, 14);
    box("#854233", 11, -17, 5, 8);
  }
  const fillLimit = fill * (height - 2);
  const splitRow = Math.round(height * 0.52);
  for (let i = 0; i < height; i++) {
    const w = stem ? 3 + Math.floor(i / 2) : glass === "round" ? 9 + Math.round(Math.sin(i / 6) * 3) : 10;
    box("#ffedcd", -w, bottom - i, w * 2, 1);
    if (i > 0) {
      let liqColor = "#b89588";
      if (i < fillLimit) liqColor = topColor && i >= splitRow ? topColor : color;
      box(liqColor, 2 - w, bottom - i, 2 * w - 4, 1);
      if (topColor && i === splitRow && i < fillLimit) {
        for (let dx = 2 - w; dx < w - 2; dx += 2) box(color, dx, bottom - i, 1, 1);
      }
      box("#ffffff77", 3 - w, bottom - i, 2, 1);
    }
  }
  // Trân châu đường đen nằm dưới đáy ly
  if (topping === "boba" && fill > 0.25) {
    for (const [bx, by] of [[-5, bottom - 3], [0, bottom - 3], [5, bottom - 3], [-3, bottom - 6], [3, bottom - 6]]) {
      disc(g, "#2a1724", bx, by, 2);
      box("#7c5868", bx - 1, by - 1, 1, 1);
    }
  }
  const rim = bottom - height;
  if (fill >= 1) {
    if (topping === "cream") {
      box("#ffe794", 4, rim - 10, 2, 14);
      for (let i = -2; i <= 2; i++) disc(g, "#fff6df", i * 3, rim - (Math.abs(i) < 2 ? 2 : 0), 3);
      for (const [cx, cy] of [[-4, rim - 3], [0, rim - 4], [3, rim - 2], [-1, rim - 1]]) {
        box("#7a3e24", cx, cy, 1, 1);
      }
    } else if (topping === "boba") {
      box("#3e2030", 3, rim - 11, 4, 15);
      box("#7b4d63", 4, rim - 11, 1, 15);
      for (let i = -2; i <= 2; i++) disc(g, "#fff6e5", i * 3, rim - 1, 3);
      box("#86c660", -6, rim - 5, 5, 2);
    } else if (topping === "berry") {
      box("#ffe794", 3, rim - 9, 2, 14);
      box("#ffffff96", -4, rim + 4, 4, 4);
      box("#ffffff96", 1, rim + 6, 4, 4);
      disc(g, "#e63956", -7, rim - 1, 4);
      box("#ffd7df", -8, rim - 2, 1, 1);
      box("#ffd7df", -6, rim, 1, 1);
      box("#6ec25a", -8, rim - 6, 5, 2);
      box("#ffd1e0", -1, rim - 4, 2, 2);
      box("#ffd1e0", 5, rim - 2, 1, 1);
    } else if (topping === "citrus") {
      box("#ffe794", 3, rim - 10, 2, 14);
      box("#ffffff96", -5, rim + 3, 5, 5);
      box("#ffffff96", 1, rim + 6, 4, 4);
      disc(g, "#ff9933", -8, rim, 5);
      disc(g, "#ffe68a", -8, rim, 3);
      box("#7ac756", -6, rim - 8, 2, 8);
      box("#a3e072", -4, rim - 6, 4, 2);
    } else if (topping === "marshmallow") {
      box("#8a4120", 4, rim - 9, 3, 12);
      box("#b86438", 5, rim - 9, 1, 10);
      box("#fff7e8", -6, rim - 3, 5, 4);
      box("#e3c8ab", -6, rim, 5, 1);
      box("#fff7e8", 0, rim - 4, 5, 4);
      box("#e3c8ab", 0, rim - 1, 5, 1);
      box("#fff3d588", -3, rim - 9, 2, 3);
      box("#fff3d566", 1, rim - 12, 2, 3);
    } else if (topping === "star") {
      box("#f8d77a", 4, rim - 10, 2, 14);
      box("#d8c2ffaa", -6, rim + 2, 12, 3);
      box("#ffe875", -5, rim - 6, 5, 1);
      box("#ffe875", -3, rim - 8, 1, 5);
      box("#ffffff", -3, rim - 6, 1, 1);
      box("#ffe875", 1, rim - 3, 3, 1);
      box("#ffe875", 2, rim - 4, 1, 3);
      box("#fff7c2", -8, rim - 2, 2, 2);
    } else if (topping === "foam") {
      box("#ffe794", 4, rim - 9, 2, 13);
      for (let i = -2; i <= 2; i++) disc(g, "#faf3ff", i * 3, rim - (Math.abs(i) < 2 ? 2 : 0), 3);
      box("#8e5dc9", -4, rim - 3, 2, 2);
      box("#a97ce0", 0, rim - 4, 2, 2);
      box("#8e5dc9", 3, rim - 2, 2, 1);
    } else if (glass === "mug") {
      for (let i = -1; i <= 1; i++) disc(g, "#fff2cb", i * 5, rim - (i ? 0 : 3), 4);
    } else {
      box("#ffe794", 3, rim - 9, 2, 14);
      box("#ffffff96", -5, rim + 3, 5, 4);
      box("#ffffff96", 1, rim + 6, 5, 4);
      disc(g, "#ffbf46", -8, rim, 5);
      disc(g, "#fff0a2", -8, rim, 3);
      box("#86c660", -7, rim - 7, 7, 3);
    }
  }
}

export function drawSecretDrinkIcon(g) {
  const box = (...args) => rect(g, ...args);
  box("#381f47", -15, -1, 30, 4);
  box("#f8c962", -13, -2, 26, 3);
  box("#f8c962", -1, -11, 3, 11);
  box("#f8c962", -7, -2, 15, 2);
  const height = 21;
  const bottom = -10;
  for (let i = 0; i < height; i++) {
    const w = 3 + Math.floor(i / 2);
    box("#f8c962", -w, bottom - i, w * 2, 1);
    if (i > 0) {
      box(i > 11 ? "#673694" : "#381c59", 2 - w, bottom - i, 2 * w - 4, 1);
    }
  }
  // Dấu ? mạ vàng ở giữa ly bí mật
  box("#ffe99c", -3, -27, 6, 2);
  box("#ffe99c", 2, -25, 2, 3);
  box("#ffe99c", -1, -22, 4, 2);
  box("#ffe99c", -1, -20, 2, 2);
  box("#ffe99c", -1, -16, 2, 2);
  // 3 đốm sao lấp lánh trên miệng ly
  box("#ffe875", -9, -35, 5, 1);
  box("#ffe875", -7, -37, 1, 5);
  box("#fff6c4", -7, -35, 1, 1);
  box("#ffe875", 6, -34, 3, 1);
  box("#ffe875", 7, -35, 1, 3);
  box("#fff6c4", 1, -38, 2, 2);
}

// Cây thông Giáng sinh nhỏ ở góc phải quầy: bán kính từng hàng theo độ cao k.
const TREE_X = 311, TREE_BASE = 99, TREE_H = 38;
function treeHalf(k) {
  return Math.max(0, Math.round((TREE_H - k) / TREE_H * 8) + (k % 12 < 4 ? 1 : 0));
}

// Đèn dây: [x, y] phẳng; dây treo 5 nhịp võng trên tường + đèn trên cây thông.
function swagY(x) { return 11 + Math.round(5 * Math.sin(Math.PI * ((x % 64) / 64))); }
const bulbs = [];
if (WINTER) {
  for (let x = 6; x < 320; x += 10) bulbs.push(x, swagY(x) + 3);
  for (let j = 0; j < 7; j++) {
    const k = 4 + j * 5;
    bulbs.push(TREE_X + (j % 2 ? -1 : 1) * Math.max(1, treeHalf(k) - 2), TREE_BASE - 5 - k);
  }
}

const BULB_GLOW = {}, BULB_DIM = {};
if (WINTER) {
  for (const c of P.lights) { BULB_GLOW[c] = c + "55"; BULB_DIM[c] = c + "99"; }
}

// Quầng sáng nến vẽ sẵn một lần (không tạo gradient mỗi khung hình).
const glow = (() => {
  const c = document.createElement("canvas");
  c.width = c.height = 32;
  const k = c.getContext("2d");
  const gr = k.createRadialGradient(16, 16, 1, 16, 16, 16);
  gr.addColorStop(0, "#ffd98ab0");
  gr.addColorStop(1, "#ffb34700");
  k.fillStyle = gr;
  k.fillRect(0, 0, 32, 32);
  return c;
})();

function drawPine(g, x, y, h, color) {
  for (let k = 0; k < h; k++) {
    const w = 1 + Math.floor(k * 0.7);
    rect(g, color, x - w, y + k, 2 * w + 1, 1);
  }
  rect(g, P.snow[0], x, y, 1, 1);
}

function drawTree(g) {
  rect(g, P.trunk, TREE_X - 1, TREE_BASE - 5, 3, 5);
  for (let k = 0; k < TREE_H; k++) {
    const y = TREE_BASE - 5 - k, half = treeHalf(k);
    rect(g, P.pine[0], TREE_X - half, y, 2 * half + 1, 1);
    if (half > 1) {
      rect(g, P.pine[1], TREE_X - half + 1, y, 2 * half - 1, 1);
      rect(g, P.pine[3], TREE_X - half + 1, y, Math.min(2, half - 1), 1);
    }
    if (k % 12 === 3 && half > 2) {
      rect(g, P.snow[0], TREE_X - half + 1, y, 3, 1);
      rect(g, P.snow[1], TREE_X + half - 3, y, 3, 1);
    }
  }
  const top = TREE_BASE - 5 - TREE_H;
  rect(g, P.gold, TREE_X - 1, top - 2, 3, 3);
  rect(g, P.gold, TREE_X, top - 4, 1, 7);
  rect(g, P.gold, TREE_X - 3, top - 1, 7, 1);
  rect(g, "#fff8d4", TREE_X, top - 1, 1, 1);
  for (const [dx, dy, c] of [[-4, 12, P.red], [3, 20, P.gold], [-1, 28, P.red], [5, 7, P.snow[0]], [-5, 21, P.snow[0]]]) {
    rect(g, c, TREE_X + dx, TREE_BASE - 5 - dy, 2, 2);
  }
}

function drawStocking(g, x, y, color) {
  rect(g, P.gold, x + 1, y - 2, 1, 2);
  rect(g, P.snow[0], x - 1, y, 6, 2);
  rect(g, color, x, y + 2, 4, 6);
  rect(g, color, x, y + 8, 7, 3);
  rect(g, "#ffffff55", x, y + 2, 1, 6);
}

function drawGarland(g) {
  for (let x = 0; x < 320; x++) {
    const y = swagY(x);
    rect(g, P.pine[1], x, y, 1, 3);
    rect(g, P.pine[x % 3 === 0 ? 3 : 2], x, y, 1, 1);
    if (x % 9 === 4) rect(g, P.pine[0], x, y + 2, 1, 2);
  }
  for (let x = 64; x < 320; x += 64) {
    rect(g, P.redDark, x - 4, 10, 9, 5);
    rect(g, P.red, x - 4, 10, 4, 4);
    rect(g, P.red, x + 1, 10, 4, 4);
    rect(g, P.gold, x - 1, 11, 3, 3);
  }
}

function drawWindow(g) {
  const sky = getTimeState();
  rect(g, ink, 7, 16, 68, 76);
  rect(g, "#b26241", 10, 19, 62, 70);
  for (let i = 0; i < 3; i++) rect(g, rgbStr([sky.top, sky.mid, sky.bot][i]), 13, 22 + 16 * i, 56, 17);
  disc(g, "#fff0ad", 53, 36, 7);
  const night = WINTER ? sky.nightFactor > 0.5 : undefined;
  // Đồi tuyết và vài cây thông ngoài cửa sổ
  for (let i = 0; i < 14; i++) {
    const x = 15 + i * 4;
    const y = 59 + Math.round(Math.sin(i * 1.3) * 5);
    rect(g, WINTER ? (night ? "#7f98b8" : P.snow[2]) : (sky.nightFactor > 0.5 ? "#224251" : "#46745b"), x - 2, y, 4, 85 - y);
    rect(g, WINTER ? (night ? "#5f7aa0" : P.snow[3]) : "#273945", x - 2, y + 9, 4, 76 - y);
  }
  if (WINTER) {
    for (const [px, py, ph] of [[20, 58, 9], [31, 61, 8], [58, 56, 10], [65, 62, 7]]) {
      drawPine(g, px, py, ph, night ? P.pine[0] : P.pine[1]);
    }
  }
  rect(g, ink, 39, 22, 4, 64);
  rect(g, ink, 13, 48, 56, 3);
  if (WINTER) {
    // Sương giá ở hai góc kính và tuyết đọng trên bậu cửa
    for (let k = 0; k < 7; k++) {
      rect(g, "#ffffffaa", 13, 22 + k, 7 - k, 1);
      rect(g, "#ffffffaa", 62 + k, 85 - k, 7 - k, 1);
    }
    rect(g, P.snow[1], 6, 87, 70, 3);
    rect(g, P.snow[3], 6, 89, 70, 1);
    rect(g, P.snow[0], 8, 86, 14, 1);
    rect(g, P.snow[0], 50, 86, 20, 1);
  } else {
    rect(g, honey, 6, 88, 70, 2);
  }
}

function drawShelves(g) {
  const colors = WINTER ? ["#2a8a5a", "#e0a62c", P.red, P.ice[2], "#a3577f"] : ["#6fbb99", "#e79739", "#c85960", "#96a2be", "#ad7499"];
  for (const x of [84, 190]) {
    rect(g, "#321c2a", x, 25, 46, 65);
    for (const y of [52, 81]) {
      for (let i = 0; i < 5; i++) {
        const left = x + 3 + i * 8;
        const height = 9 + (i * 7 + y + x) % 9;
        const color = colors[(i + x + y) % colors.length];
        rect(g, color, left, y - height, 6, height);
        rect(g, color, left + 2, y - height - 5, 2, 5);
        rect(g, honey, left + 1, y - height - 6, 4, 2);
        rect(g, "#fff1bf", left + 1, y - 7, 4, 4);
        rect(g, "#ffffff66", left, y - height, 1, height);
      }
      rect(g, "#a75a39", x - 2, y, 50, 5);
      rect(g, honey, x - 2, y, 50, 1);
    }
    if (WINTER) {
      // Vòng lá thông, quả đỏ và tuyết trên đỉnh kệ
      rect(g, P.pine[1], x - 2, 22, 50, 3);
      rect(g, P.pine[2], x - 2, 22, 50, 1);
      for (let i = 0; i < 8; i++) rect(g, P.pine[3], x + i * 6, 21, 2, 1);
      for (let i = 0; i < 4; i++) rect(g, P.red, x + 3 + i * 12, 23, 2, 2);
      rect(g, P.snow[0], x + 6, 20, 10, 1);
      rect(g, P.snow[0], x + 28, 20, 8, 1);
    }
  }
}

function drawLamp(g, x, y) {
  rect(g, ink, x - 1, 0, 3, y);
  const light = g.createRadialGradient(x, y, 2, x, y, 42);
  light.addColorStop(0, "#ffb33e90");
  light.addColorStop(1, "#ff930000");
  rect(g, light, x - 42, y - 42, 84, 84);
  disc(g, "#fff0a2", x, y + 2, 5);
  for (let i = 0; i < 6; i++) rect(g, i === 5 ? honey : (WINTER ? P.redDark : "#215154"), x - 4 - 2*i, y - 9 + i*2, 8 + i*4, 2);
}

function paintBackdrop(g) {
  const box = (...args) => rect(g, ...args);
  box("#472437", 0, 0, 320, 160);
  for (let i = 0; i < 20; i++) {
    box(i % 2 ? "#753d39" : "#693334", i * 16, 6, 15, 101);
    box("#88493b", i * 16, 7, 1, 96);
  }
  box(ink, 0, 0, 320, 9);
  box("#b5653f", 0, 8, 320, 2);
  drawWindow(g);
  drawShelves(g);
  if (WINTER) {
    drawGarland(g);
    drawTree(g);
  }
  // Tấm ảnh cuối phố và chiếc radio.
  box(ink, 251, 18, 56, 38);
  box(honey, 254, 21, 50, 32);
  box("#e88964", 257, 24, 44, 26);
  disc(g, "#ffe7a2", 279, 36, 4);
  for (const [x, w, h, c] of [[257, 8, 20, "#7a4655"], [265, 6, 14, "#96606a"], [292, 9, 22, "#6d3e4c"], [286, 6, 15, "#8a5360"]]) box(c, x, 46 - h, w, h);
  for (const [x, y] of [[259, 31], [260, 38], [294, 29], [297, 36]]) box("#ffe08a", x, y, 2, 3);
  box("#b06a5e", 257, 45, 44, 5);
  box("#5b3040", 288, 47, 13, 2);
  box(ink, 255, 64, 48, 29);
  box("#cb7541", 257, 66, 44, 24);
  for (let i = 0; i < 7; i++) box("#582b30", 260 + i*3, 70, 2, 16);
  box("#ffdc79", 282, 70, 16, 5);
  disc(g, ink, 290, 82, 4);
  box("#bc6d40", 0, 92, 320, 6);
  // Espresso machine.
  box(ink, 67, 66, 45, 34);
  box("#37726c", 69, 68, 41, 13);
  box("#91b88a", 69, 68, 41, 2);
  disc(g, "#ffdc9c", 78, 75, 4);
  box(honey, 92, 74, 12, 2);
  box("#c47e53", 71, 83, 37, 13);
  box("#ffebbf", 82, 88, 13, 8);
  drawLamp(g, 80, 25);
  drawLamp(g, 240, 25);
  box(ink, 132, 14, 56, 19);
  if (WINTER) {
    box(P.snow[0], 132, 13, 56, 2);
    box(P.snow[2], 134, 15, 20, 1);
    for (const [sx, sc] of [[136, P.red], [144, P.green], [176, P.green], [184, P.red]]) drawStocking(g, sx, 35, sc);
  }
}

// Cache the wooden walls, shelves, lamps and changing sky at native resolution.
const backdrop = document.createElement("canvas");
backdrop.width = 320;
backdrop.height = 160;
let backdropMinute = -1;

// Màu của bé mèo nằm trên quầy, khớp bảng màu ngoài vườn (render/animals.js).
const BAR_CAT_COATS = {
  sua:   { tail: "#cfc0aa", stripe: "#6a5c4e", body: "#e3d6c2", ear: "#c7b8a1", inner: "#f2aeb9", belly: "#fffaf0", nose: "#d9788b", eye: ink, rim: null },
  muc:   { tail: "#2d2f40", stripe: "#444861", body: "#2d2f40", ear: "#3a3d52", inner: "#d9879b", belly: "#454963", nose: "#cf7a8b", eye: "#ffd64d", rim: "#5a5f7d" },
  husky: { tail: "#8b96a6", stripe: "#5f6978", body: "#8692a3", ear: "#677282", inner: "#e6a8b6", belly: "#f7f9fc", nose: "#c97f90", eye: "#2c6f9a", rim: null },
  xam:   { tail: "#9a8b76", stripe: "#3f362e", body: "#a3957f", ear: "#8a7a66", inner: "#e3a8a0", belly: "#efe8da", nose: "#b9786c", eye: "#3b3024", rim: null }
};

// Mặt quầy và ba ghế chỉ thay đổi khi khách ngồi xuống hoặc đứng lên.
let counter, counterSeated;
function counterLayer(seated) {
  if (counter && counterSeated === seated) return counter;
  if (!counter) {
    counter = document.createElement("canvas");
    counter.width = 320;
    counter.height = 62;
  }
  counterSeated = seated;
  const g = counter.getContext("2d");
  const box = (color, x, y, w, h) => rect(g, color, x, y - 98, w, h);
  // Polished walnut counter, brass rail and stools.
  box(ink, 0, 99, 320, 61);
  box("#a45635", 0, 101, 320, 28);
  for (let i = 0; i < 28; i++) box("#c6724088", (i*47)%310, 102+(i*7)%26, 9+i%20, 1);
  box("#ffbc65", 0, 128, 320, 3);
  for (let x = 0; x < 320; x += 16) box("#67302b", x, 134, 14, 26);
  box("#b97239", 0, 151, 320, 2);
  if (WINTER) {
    // Vòng lá thông và quả holly dọc mép quầy
    box(P.pine[1], 0, 99, 320, 3);
    box(P.pine[2], 0, 99, 320, 1);
    for (let x = 2; x < 320; x += 8) {
      box(P.pine[3], x, 98, 3, 1);
      box(P.pine[0], x + 3, 101, 3, 1);
    }
    for (let x = 12; x < 320; x += 28) {
      box(P.green, x - 3, 99, 3, 2);
      box(P.red, x, 100, 2, 2);
      box(P.red, x + 3, 101, 2, 2);
      box("#ffffff", x, 100, 1, 1);
    }
  }
  for (const x of [62, 160, 258]) {
    if (seated && x === 160) continue;
    box(ink, x-18, 142, 36, 18);
    box("#b4463d", x-16, 144, 32, 9);
    box("#ff9961", x-13, 144, 26, 2);
  }
  return counter;
}

export function drawBar(g, { drink, fill, time, playing, petting, seated, pouring, cat = "sua" }) {
  const minute = Math.floor(getTimeState().second / 60);
  if (minute !== backdropMinute) {
    paintBackdrop(backdrop.getContext("2d"));
    backdropMinute = minute;
  }
  g.drawImage(backdrop, 0, 0);
  const box = (...args) => rect(g, ...args);
  // Tuyết rơi ngoài cửa sổ
  for (let i = 0; i < 14; i++) {
    if (WINTER) {
      const x = 15 + (i * 37) % 54 + Math.round(Math.sin(time * 1.3 + i) * 2);
      if (x < 38 || x > 43) box("#ffffffdd", x, 22 + (i * 13 + time * 9) % 62, i % 3 ? 1 : 2, i % 3 ? 1 : 2);
    } else {
      const x = 15 + i * 4;
      if (x !== 39) box("#ffed9699", x, 51 + (i * 17 + time * 4) % 28, 1, 2);
    }
  }
  if (WINTER) {
    // Đèn dây nhấp nháy (đứng yên khi giảm chuyển động)
    for (let i = 0, n = 0; i < bulbs.length; i += 2, n++) {
      const bx = bulbs[i], by = bulbs[i + 1];
      const c = lightColor(n, time, REDUCED_MOTION);
      const dim = !REDUCED_MOTION && time > 0 && ((Math.floor(time * 3) + n) & 3) === 0;
      if (!dim) box(BULB_GLOW[c], bx - 1, by - 1, 4, 5);
      box(dim ? BULB_DIM[c] : c, bx, by, 2, 3);
    }
  }
  for (let i = 0; i < 4; i++) box("#fff3d582", 88 + Math.sin(time*3+i)*2, 87-(time*8+i*4)%17, 2, 3);
  g.font = "bold 11px 'IBM Plex Mono', monospace";
  g.textAlign = "center";
  g.fillStyle = "#ffd585";
  g.fillText("• BAR •", 160, 27);
  g.save();
  g.translate(160, 103);
  g.scale(2, 2);
  drawCharacterSprite(g, 0, 0, { appearance: NAM_APPEARANCE, bob: Math.round(Math.sin(time*2)), armSwing: pouring ? Math.round(3*Math.sin(time*12)) : 0 });
  g.restore();
  g.drawImage(counterLayer(seated), 0, 98);
  // Record player, open notebook and sleeping tabby.
  box(ink, 13, 99, 47, 22);
  box("#c97d40", 15, 101, 43, 16);
  disc(g, "#201e30", 34, 104, 13);
  disc(g, "#ba4845", 34, 104, 5);
  box("#fff1b8", 34 + Math.cos(playing ? time * 4 : 0)*8, 104 + Math.sin(playing ? time * 4 : 0)*8, 2, 2);
  box("#f7d297", 48, 98, 3, 12);
  if (playing) {
    g.fillStyle = "#fff2aa";
    g.fillText("♫", 53, 88 + 2*Math.sin(time*4));
  }
  box("#583037", 84, 107, 37, 16);
  box("#ffe3a8", 86, 105, 33, 16);
  for (let i = 0; i < 3; i++) box("#ac6846", 90, 109 + i*4, 10, 1);
  box("#bf7943", 102, 105, 2, 16);
  box("#bf4540", 110, 105, 3, 10);
  // Small indigo-and-gold Tarot deck resting beside Sữa (tabby cat)
  box("#241426", 225, 106, 17, 15);
  box("#522d73", 226, 107, 15, 12);
  box("#381d52", 227, 108, 13, 10);
  box("#f8c962", 228, 109, 11, 1);
  box("#f8c962", 228, 116, 11, 1);
  box("#fff2b5", 233, 111, 2, 4);
  box("#f8c962", 232, 112, 4, 2);
  box("#d9a959", 226, 119, 15, 2);
  if (WINTER) {
    // Cốc ca cao nóng với marshmallow cạnh bàn xoay đĩa
    box("#f4f9ff", 66, 112, 9, 9);
    box("#f4f9ff", 75, 114, 2, 5);
    box("#5a2f1c", 67, 112, 7, 2);
    box(P.cream, 68, 111, 3, 2);
    box(P.red, 66, 117, 9, 1);
    box("#ffffff88", 69 + Math.round(Math.sin(time * 2)), 108 - (time * 6) % 6, 1, 2);
    // Nhà bánh gừng
    box("#8a4a28", 133, 113, 13, 8);
    box(P.snow[0], 133, 113, 13, 1);
    box(P.snow[0], 131, 111, 15, 2);
    box(P.snow[0], 133, 109, 11, 2);
    box(P.snow[0], 136, 107, 5, 2);
    box(P.red, 138, 116, 4, 5);
    box(P.gold, 134, 115, 2, 2);
    box(P.green, 143, 115, 2, 2);
    // Nến ấm áp
    g.globalAlpha = REDUCED_MOTION ? 0.85 : 0.75 + 0.15 * Math.sin(time * 7);
    g.drawImage(glow, 112, 92);
    g.globalAlpha = 1;
    box(P.cream, 126, 111, 4, 9);
    box(P.red, 126, 114, 4, 1);
    box(P.gold, 127, 108 - (time > 0 && Math.sin(time * 9) > 0 ? 1 : 0), 2, 3);
    // Quà Giáng sinh cạnh cây thông
    box(P.red, 301, 112, 12, 9);
    box(P.gold, 306, 112, 2, 9);
    box(P.gold, 301, 116, 12, 2);
    box(P.gold, 304, 110, 3, 2);
    box(P.gold, 308, 110, 3, 2);
    box(P.green, 311, 116, 7, 5);
    box(P.cream, 314, 116, 1, 5);
  }
  // Gentle staggered glint pixels on interactive props (vinyl, journal, tarot, photo, radio)
  const glints = [
    [20, 95, 0],
    [116, 102, 1.4],
    [240, 104, 2.5],
    [298, 23, 3.6],
    [295, 68, 4.9]
  ];
  for (const [gx, gy, phase] of glints) {
    const pulse = time > 0 ? Math.sin(time * 2.4 + phase) : 0.7;
    if (pulse > 0.35) {
      const bright = pulse > 0.75;
      box(bright ? "#fff8d4" : "#ffdf8599", gx, gy, 2, 2);
      if (bright) {
        box("#fff8d488", gx - 1, gy, 4, 1);
        box("#fff8d488", gx, gy - 1, 1, 4);
      }
    }
  }
  // Bé mèo luân phiên (Sữa · Mực · Husky · Xám) cuộn tròn ngủ trên quầy bar
  const c = BAR_CAT_COATS[cat] || BAR_CAT_COATS.sua;
  const y = petting ? 99 : 105;
  if (c.rim) box(c.rim, 273, y - 11, 23, 1);
  disc(g, c.tail, 272, 106, 14);
  box(c.stripe, 264, 98, 3, 8);
  box(c.stripe, 270, 96, 3, 9);
  box(c.body, 274, y - 10, 21, 19);
  box(c.stripe, 280, y - 10, 2, 4);
  box(c.stripe, 284, y - 10, 2, 4);
  box(c.stripe, 288, y - 10, 2, 4);
  box(c.belly, 279, y + 2, 11, 5);
  for (const x of [274, 290]) {
    box(c.ear, x, y - 15, 5, 6);
    box(c.inner, x + 1, y - 13, 3, 3);
    box(c.eye, x === 274 ? 278 : 287, y, 4, petting ? 3 : 1);
  }
  box(c.nose, 283, y + 3, 3, 2);
  if (WINTER && cat === "husky") {
    drawAntlers(g, 275, y - 28, 2, ink);
  } else if (WINTER) {
    // Mũ ông già Noel, giống ngoài vườn; riêng Husky đội sừng tuần lộc
    box(P.red, 277, y - 23, 15, 5);
    box(P.red, 280, y - 27, 10, 4);
    box(P.red, 291, y - 27, 4, 3);
    box(P.red, 294, y - 25, 3, 3);
    box(P.snow[0], 296, y - 24, 4, 4);
    box(P.snow[0], 275, y - 18, 19, 3);
  }
  if (petting) {
    g.fillStyle = "#ffaea3";
    g.fillText("♥", WINTER ? 268 : 281, WINTER ? 86 : 80);
  }
  if (drink) {
    g.save();
    g.translate(203 - Math.round(fill*43), 113 + Math.round(fill*8));
    if (pouring) {
      box(drink.color, -1, -48, 3, 36);
      box("#30313f", -3, -54, 12, 8);
      box("#c5d7d7", 3, -64, 16, 17);
      box("#71859a", 5, -61, 10, 12);
      box("#ffedc9", 6, -61, 3, 12);
    }
    drawDrink(g, drink, fill);
    g.restore();
  }
}
