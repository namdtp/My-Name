import { plant, paintPixels } from "./garden.js";
import { GARDEN_SEEDS as seeds, GARDEN_COPY } from "../data/content.js";

function print(width, height, scale) {
  const canvas = document.createElement("canvas");
  canvas.width = width * scale;
  canvas.height = height * scale;
  const g = canvas.getContext("2d");
  g.scale(scale, scale);
  g.imageSmoothingEnabled = false;
  g.textAlign = "center";
  g.fillStyle = "#fff2cb";
  g.fillRect(0, 0, width, height);
  return g;
}

export function photo(scene, x, y, name) {
  const g = print(240, 222, 4);
  g.drawImage(scene, x, y, 108, 84, 12, 12, 216, 168);
  g.fillStyle = "#235543";
  g.font = "bold 11px 'IBM Plex Mono', monospace";
  g.fillText(`${GARDEN_COPY.photoCaptionPrefix} · ${name}`, 120, 204, 216);
  return g.canvas;
}

export function drawing(pixels) {
  const g = print(10, 10, 80);
  paintPixels(g, pixels, 1, 1, 1);
  return g.canvas;
}

export function seedCard({ type, name, date, wish }) {
  const g = print(360, 640, 3);
  const [label, color, note] = seeds[type];
  const rect = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  function line(value, y, size = 14, c = "#244439") {
    g.fillStyle = c;
    g.font = "bold " + size + "px 'IBM Plex Mono', monospace";
    g.fillText(value, 180, y, 282);
  }
  rect("#153e35", 0, 0, 360, 640);
  rect("#bd914b", 17, 24, 326, 592);
  rect("#fff1c7", 20, 27, 320, 586);
  rect("#245647", 30, 37, 300, 252);
  for (let i = 0; i < 23; i++) {
    const x = 42 + (i * 151) % 275, y = 98 + (i * 41) % 160;
    rect(color, x, y, 3, 3);
    if (i % 4 === 0) {
      rect(color, x - 3, y + 1, 9, 1);
      rect(color, x + 1, y - 3, 1, 9);
    }
  }
  line(GARDEN_COPY.cardHeader, 75, 19, "#fff1c7");
  g.save();
  g.translate(180, 258);
  g.scale(4, 4);
  plant(g, 5, 0, 0, true, type);
  g.restore();
  line("Hạt giống " + label.toLowerCase(), 332, 21);
  line("Người gieo · " + name, 360);
  line(date, 382, 13);
  const letters = Array.from(wish);
  const rows = [];
  while (letters.length) {
    const space = letters.slice(0, 28).lastIndexOf(" ");
    const count = letters.length > 28 && space >= 19 ? space + 1 : 28;
    rows.push(letters.splice(0, count).join("").trim());
  }
  rows.forEach((value, i) => line(value, 454 + (i - (rows.length - 1) / 2) * 23, 16, "#81472f"));
  for (let x = 45; x < 316; x += 10) rect("#c39857", x, 514, 5, 2);
  // Wrap bloom note cleanly onto 1-2 lines so longer messages stay crisp on 1080x1920 PNG cards
  if (note.length > 38) {
    const words = note.split(" ");
    const mid = Math.ceil(words.length / 2);
    line(words.slice(0, mid).join(" "), 540, 12.5);
    line(words.slice(mid).join(" "), 558, 12.5);
  } else {
    line(note, 549, 13);
  }
  line(GARDEN_COPY.cardSignature, 586, 16);
  return g.canvas;
}
