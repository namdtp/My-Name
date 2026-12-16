import { NAM_APPEARANCE } from "../data/content.js";
import { drawCharacterSprite } from "./character.js";
import { getTimeState, rgbStr } from "./sky.js";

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

function drawWindow(g) {
  const sky = getTimeState();
  rect(g, ink, 7, 16, 68, 76);
  rect(g, "#b26241", 10, 19, 62, 70);
  for (let i = 0; i < 3; i++) rect(g, rgbStr([sky.top, sky.mid, sky.bot][i]), 13, 22 + 16 * i, 56, 17);
  disc(g, "#fff0ad", 53, 36, 7);
  for (let i = 0; i < 14; i++) {
    const x = 15 + i * 4;
    const y = 59 + Math.round(Math.sin(i * 1.3) * 5);
    rect(g, sky.nightFactor > 0.5 ? "#224251" : "#46745b", x - 2, y, 4, 85 - y);
    rect(g, "#273945", x - 2, y + 9, 4, 76 - y);
  }
  rect(g, ink, 39, 22, 4, 64);
  rect(g, ink, 13, 48, 56, 3);
  rect(g, honey, 6, 88, 70, 2);
}

function drawShelves(g) {
  const colors = ["#6fbb99", "#e79739", "#c85960", "#96a2be", "#ad7499"];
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
  }
}

function drawLamp(g, x, y) {
  rect(g, ink, x - 1, 0, 3, y);
  const light = g.createRadialGradient(x, y, 2, x, y, 42);
  light.addColorStop(0, "#ffb33e90");
  light.addColorStop(1, "#ff930000");
  rect(g, light, x - 42, y - 42, 84, 84);
  disc(g, "#fff0a2", x, y + 2, 5);
  for (let i = 0; i < 6; i++) rect(g, i === 5 ? honey : "#215154", x - 4 - 2*i, y - 9 + i*2, 8 + i*4, 2);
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
  // Gilded landscape photograph and tabletop radio.
  box(ink, 251, 18, 56, 38);
  box(honey, 254, 21, 50, 32);
  box("#e88964", 257, 24, 44, 26);
  disc(g, "#ffe7a2", 287, 34, 6);
  for (let i = 0; i < 11; i++) {
    const h = 6 + Math.round(4 * Math.sin(i * .85));
    box("#385054", 257 + i * 4, 50 - h, 4, h);
  }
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
}

// Cache the wooden walls, shelves, lamps and changing sky at native resolution.
const backdrop = document.createElement("canvas");
backdrop.width = 320;
backdrop.height = 160;
let backdropMinute = -1;

export function drawBar(g, { drink, fill, time, playing, petting, seated, pouring }) {
  const minute = Math.floor(getTimeState().second / 60);
  if (minute !== backdropMinute) {
    paintBackdrop(backdrop.getContext("2d"));
    backdropMinute = minute;
  }
  g.drawImage(backdrop, 0, 0);
  const box = (...args) => rect(g, ...args);
  for (let i = 0; i < 14; i++) {
    const x = 15 + i * 4;
    if (x !== 39) box("#ffed9699", x, 51 + (i * 17 + time * 4) % 28, 1, 2);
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
  // Polished walnut counter, brass rail and stools.
  box(ink, 0, 99, 320, 61);
  box("#a45635", 0, 101, 320, 28);
  for (let i = 0; i < 28; i++) box("#c6724088", (i*47)%310, 102+(i*7)%26, 9+i%20, 1);
  box("#ffbc65", 0, 128, 320, 3);
  for (let x = 0; x < 320; x += 16) box("#67302b", x, 134, 14, 26);
  box("#b97239", 0, 151, 320, 2);
  for (const x of [62, 160, 258]) {
    if (seated && x === 160) continue;
    box(ink, x-18, 142, 36, 18);
    box("#b4463d", x-16, 144, 32, 9);
    box("#ff9961", x-13, 144, 26, 2);
  }
  // Record player, open notebook and sleeping tabby.
  box(ink, 13, 99, 47, 22);
  box("#c97d40", 15, 101, 43, 16);
  disc(g, "#201e30", 34, 104, 13);
  disc(g, "#ba4845", 34, 104, 5);
  box("#fff1b8", 34 + Math.cos(time * 4)*8, 104 + Math.sin(time * 4)*8, 2, 2);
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
  // Mèo mướp Sữa cuộn tròn ngủ trên quầy bar
  const y = petting ? 99 : 105;
  disc(g, "#cfc0aa", 272, 106, 14);
  box("#6a5c4e", 264, 98, 3, 8);
  box("#6a5c4e", 270, 96, 3, 9);
  box("#e3d6c2", 274, y - 10, 21, 19);
  box("#6a5c4e", 280, y - 10, 2, 4);
  box("#6a5c4e", 284, y - 10, 2, 4);
  box("#6a5c4e", 288, y - 10, 2, 4);
  box("#fffaf0", 279, y + 2, 11, 5);
  for (const x of [274, 290]) {
    box("#c7b8a1", x, y - 15, 5, 6);
    box("#f2aeb9", x + 1, y - 13, 3, 3);
    box(ink, x === 274 ? 278 : 287, y, 4, petting ? 3 : 1);
  }
  box("#d9788b", 283, y + 3, 3, 2);
  if (petting) {
    g.fillStyle = "#ffaea3";
    g.fillText("♥", 281, 80);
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
