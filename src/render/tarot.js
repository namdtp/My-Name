import { BAR_TAROT_COPY } from "../data/content.js";

const INK = "#241426";
const GOLD = "#f8c962";
const GOLD_HI = "#fff2b5";
const GOLD_SHADE = "#b87939";
const CREAM = "#fff1c9";

function px(g, color, x, y, w = 1, h = 1) {
  g.fillStyle = color;
  g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function disc(g, color, cx, cy, r) {
  for (let dy = -r; dy <= r; dy++) {
    const dx = Math.round(Math.sqrt(r * r - dy * dy));
    px(g, color, cx - dx, cy + dy, dx * 2 + 1, 1);
  }
}

function star4(g, color, cx, cy, arm = 4) {
  px(g, color, cx - arm, cy, arm * 2 + 1, 1);
  px(g, color, cx, cy - arm, 1, arm * 2 + 1);
  px(g, GOLD_HI, cx, cy, 1, 1);
}

function diamond(g, color, cx, cy, r) {
  for (let dy = -r; dy <= r; dy++) {
    const w = (r - Math.abs(dy)) * 2 + 1;
    px(g, color, cx - (r - Math.abs(dy)), cy + dy, w, 1);
  }
}

function drawEmblem(g, art, cx, cy, accent, glow) {
  const r = (c, x, y, w = 1, h = 1) => px(g, c, x, y, w, h);

  switch (art) {
    case "fool": {
      // Rising sun + cliff edge + tiny fluttering flower
      disc(g, glow, cx + 10, cy - 16, 7);
      disc(g, accent, cx + 10, cy - 16, 5);
      r("#49334d", cx - 22, cy + 8, 22, 16);
      r("#7a556e", cx - 22, cy + 8, 20, 3);
      // Traveler staff & white rose
      r(GOLD_SHADE, cx - 8, cy - 10, 2, 22);
      r("#d95b5b", cx - 15, cy - 12, 8, 6);
      r(GOLD_HI, cx - 12, cy - 10, 3, 2);
      star4(g, glow, cx + 6, cy + 4, 4);
      break;
    }
    case "magician": {
      // Infinity lemniscate above glowing wand & 4 elemental dots
      for (const sx of [-6, 6]) {
        disc(g, accent, cx + sx, cy - 16, 4);
        disc(g, "#4a1e38", cx + sx, cy - 16, 2);
      }
      r(GOLD_HI, cx - 2, cy - 17, 5, 3);
      r(GOLD_SHADE, cx - 1, cy - 6, 3, 24);
      r(GOLD_HI, cx, cy - 6, 1, 22);
      star4(g, glow, cx, cy - 8, 5);
      r("#ff7a7a", cx - 15, cy + 12, 4, 4);
      r("#72d1ff", cx + 11, cy + 12, 4, 4);
      r("#80e07b", cx - 15, cy - 2, 4, 4);
      r("#ffe266", cx + 11, cy - 2, 4, 4);
      break;
    }
    case "priestess": {
      // Twin temple pillars + glowing crescent moon + veil wave
      r("#20243d", cx - 20, cy - 18, 6, 38);
      r("#d9e4ff", cx + 14, cy - 18, 6, 38);
      r(GOLD, cx - 21, cy - 20, 8, 3);
      r(GOLD, cx + 13, cy - 20, 8, 3);
      disc(g, glow, cx, cy - 2, 10);
      disc(g, "#243663", cx + 4, cy - 4, 9);
      star4(g, accent, cx + 6, cy - 13, 3);
      for (let i = -10; i <= 10; i += 4) r(accent, cx + i, cy + 14 + (i % 8 === 0 ? 1 : 0), 3, 2);
      break;
    }
    case "empress": {
      // Crown of stars + lush heart + golden wheat stalks
      for (const sx of [-10, 0, 10]) star4(g, glow, cx + sx, cy - 17 + Math.abs(sx) / 4, 3);
      disc(g, "#ff7d95", cx - 5, cy - 2, 6);
      disc(g, "#ff7d95", cx + 5, cy - 2, 6);
      diamond(g, "#ff7d95", cx, cy + 2, 9);
      r("#ffd1dc", cx - 6, cy - 4, 3, 2);
      // Wheat stalks
      for (const s of [-1, 1]) {
        r(accent, cx + s * 13, cy - 2, 2, 20);
        for (let k = 0; k < 4; k++) r(glow, cx + s * (13 + (k % 2 ? 2 : -2)), cy + k * 4, 3, 2);
      }
      break;
    }
    case "emperor": {
      // Bold pixel crown over ruby shield
      r(accent, cx - 14, cy - 4, 28, 10);
      r(accent, cx - 14, cy - 12, 5, 8);
      r(accent, cx - 3, cy - 15, 6, 11);
      r(accent, cx + 9, cy - 12, 5, 8);
      r(glow, cx - 12, cy - 10, 2, 2);
      r(glow, cx - 1, cy - 13, 2, 2);
      r(glow, cx + 10, cy - 10, 2, 2);
      r("#d94c4c", cx - 2, cy - 1, 4, 4);
      r(GOLD_SHADE, cx - 10, cy + 9, 20, 10);
      r(accent, cx - 8, cy + 11, 16, 6);
      r(glow, cx - 1, cy + 11, 2, 6);
      break;
    }
    case "hierophant": {
      // Archway + crossed golden keys
      r(accent, cx - 14, cy - 16, 28, 3);
      r(accent, cx - 14, cy - 16, 3, 34);
      r(accent, cx + 11, cy - 16, 3, 34);
      // Crossed keys
      for (let i = -9; i <= 9; i++) {
        r(glow, cx + i, cy + i, 3, 2);
        r(accent, cx + i, cy - i, 3, 2);
      }
      disc(g, glow, cx - 7, cy - 7, 4);
      disc(g, "#4c325e", cx - 7, cy - 7, 2);
      disc(g, accent, cx + 7, cy - 7, 4);
      disc(g, "#4c325e", cx + 7, cy - 7, 2);
      break;
    }
    case "lovers": {
      // Radiant sun above twin intertwined hearts
      disc(g, glow, cx, cy - 14, 7);
      star4(g, glow, cx, cy - 14, 10);
      for (const [hx, col] of [[-7, "#ff87a2"], [7, "#ffd278"]]) {
        disc(g, col, cx + hx - 3, cy + 5, 4);
        disc(g, col, cx + hx + 3, cy + 5, 4);
        diamond(g, col, cx + hx, cy + 8, 6);
      }
      star4(g, "#ffffff", cx, cy + 7, 3);
      break;
    }
    case "chariot": {
      // Winged star crest + chariot shield & wheels
      star4(g, glow, cx, cy - 15, 5);
      r(accent, cx - 12, cy - 5, 24, 16);
      r("#204166", cx - 9, cy - 2, 18, 10);
      star4(g, glow, cx, cy + 3, 4);
      for (const wx of [-14, 14]) {
        disc(g, accent, cx + wx, cy + 12, 6);
        disc(g, "#1b3252", cx + wx, cy + 12, 3);
        r(glow, cx + wx, cy + 12, 1, 1);
      }
      break;
    }
    case "strength": {
      // Golden lion sunburst + infinity halo above
      for (const sx of [-5, 5]) {
        disc(g, glow, cx + sx, cy - 17, 3);
        disc(g, "#5c301b", cx + sx, cy - 17, 1);
      }
      disc(g, "#d6772b", cx, cy + 3, 14);
      disc(g, accent, cx, cy + 3, 10);
      r(INK, cx - 4, cy + 1, 2, 2);
      r(INK, cx + 2, cy + 1, 2, 2);
      r("#a64428", cx - 1, cy + 4, 2, 2);
      r(glow, cx - 4, cy + 7, 8, 2);
      break;
    }
    case "hermit": {
      // Glowing pixel lantern suspended over mountain peak
      r(GOLD_SHADE, cx, cy - 20, 2, 8);
      r(accent, cx - 7, cy - 12, 16, 3);
      r(accent, cx - 7, cy + 5, 16, 3);
      r(accent, cx - 6, cy - 9, 2, 14);
      r(accent, cx + 6, cy - 9, 2, 14);
      r("#ffe99455", cx - 10, cy - 10, 22, 18);
      star4(g, glow, cx + 1, cy - 2, 6);
      // Mountain peak
      for (let i = 0; i < 12; i++) r("#141a2b", cx - 14 + i, cy + 20 - i, 28 - i * 2, 1);
      break;
    }
    case "wheel": {
      // Concentric golden Wheel of Fortune with 8 spokes
      disc(g, accent, cx, cy, 16);
      disc(g, "#2a2352", cx, cy, 12);
      disc(g, accent, cx, cy, 5);
      disc(g, glow, cx, cy, 2);
      r(accent, cx - 15, cy, 31, 2);
      r(accent, cx, cy - 15, 2, 31);
      for (let i = -10; i <= 10; i++) {
        r(accent, cx + i, cy + i, 2, 1);
        r(accent, cx + i, cy - i, 2, 1);
      }
      for (const [sx, sy] of [[-18, -17], [18, -17], [-18, 17], [18, 17]]) star4(g, glow, cx + sx, cy + sy, 2);
      break;
    }
    case "justice": {
      // Balanced golden scales + upright sword
      r(glow, cx - 1, cy - 19, 3, 38);
      r(accent, cx - 6, cy + 12, 13, 3);
      r(accent, cx - 17, cy - 9, 35, 3);
      for (const sx of [-14, 14]) {
        r(glow, cx + sx, cy - 6, 1, 12);
        r(accent, cx + sx - 6, cy + 6, 13, 3);
        r(glow, cx + sx - 4, cy + 9, 9, 2);
      }
      break;
    }
    case "hanged": {
      // Wooden T-beam + serene suspended glowing halo upside down
      r(GOLD_SHADE, cx - 18, cy - 16, 36, 4);
      r(GOLD_SHADE, cx - 1, cy - 12, 3, 12);
      disc(g, glow, cx, cy + 10, 9);
      disc(g, accent, cx, cy + 10, 6);
      disc(g, "#1e384a", cx, cy + 10, 3);
      star4(g, "#ffffff", cx, cy + 10, 11);
      break;
    }
    case "death": {
      // Pale rising dawn sun + blooming white/coral pixel rose (rebirth!)
      disc(g, glow, cx, cy + 10, 12);
      r("#211c33", cx - 16, cy + 12, 32, 12);
      // Stem & leaves
      r("#4e9e63", cx - 1, cy - 4, 2, 20);
      r("#72c47b", cx - 6, cy + 4, 5, 2);
      r("#72c47b", cx + 2, cy + 7, 5, 2);
      // Blooming rose
      disc(g, accent, cx, cy - 8, 8);
      disc(g, glow, cx, cy - 8, 4);
      star4(g, glow, cx + 12, cy - 15, 3);
      break;
    }
    case "temperance": {
      // Two golden chalices pouring a shimmering arc of water between them
      r(accent, cx - 17, cy - 12, 10, 8);
      r(accent, cx - 13, cy - 4, 2, 6);
      r(accent, cx + 8, cy + 6, 10, 8);
      r(accent, cx + 12, cy + 14, 2, 6);
      // Shimmering water arc
      for (let i = 0; i <= 18; i++) {
        const wx = cx - 9 + i;
        const wy = cy - 8 + Math.round(i * 0.9 - Math.sin((i / 18) * Math.PI) * 7);
        r(glow, wx, wy, 2, 3);
      }
      star4(g, accent, cx + 10, cy - 14, 4);
      break;
    }
    case "devil": {
      // Open broken chain link & glowing flame of liberation
      for (const sx of [-11, 11]) {
        r(GOLD_SHADE, cx + sx - 5, cy + 4, 10, 8);
        r("#331926", cx + sx - 3, cy + 6, 6, 4);
      }
      // Flame
      diamond(g, accent, cx, cy - 5, 10);
      diamond(g, glow, cx, cy - 3, 6);
      r("#ffffff", cx - 1, cy - 3, 2, 4);
      break;
    }
    case "tower": {
      // Stone pixel tower + dramatic golden lightning spark
      r("#4f4663", cx - 9, cy - 10, 18, 30);
      r("#6b6182", cx - 7, cy - 8, 5, 26);
      r(accent, cx - 11, cy - 15, 22, 5);
      r(glow, cx - 2, cy - 2, 4, 6);
      // Lightning bolt
      for (let i = 0; i < 8; i++) r(accent, cx + 15 - i, cy - 21 + i * 2, 3, 3);
      for (let i = 0; i < 6; i++) r(glow, cx + 10 - i, cy - 7 + i * 2, 2, 2);
      break;
    }
    case "star": {
      // Iconic bright 8-point golden star + 4 companion stars + calm water ripples
      star4(g, accent, cx, cy - 6, 12);
      for (let i = -7; i <= 7; i++) {
        r(accent, cx + i, cy - 6 + i, 1, 1);
        r(accent, cx + i, cy - 6 - i, 1, 1);
      }
      disc(g, glow, cx, cy - 6, 3);
      for (const [sx, sy] of [[-14, -15], [15, -13], [-15, 5], [14, 4]]) star4(g, glow, cx + sx, cy + sy, 2);
      for (let k = 0; k < 3; k++) r(glow, cx - 14 + k * 4, cy + 13 + k * 3, 28 - k * 8, 2);
      break;
    }
    case "moon": {
      // Luminous crescent moon + twin silhouette towers + starry lake
      disc(g, accent, cx, cy - 13, 10);
      disc(g, "#191f45", cx + 4, cy - 15, 9);
      r("#121736", cx - 20, cy + 4, 7, 18);
      r("#121736", cx + 13, cy + 4, 7, 18);
      r(accent, cx - 17, cy + 9, 2, 3);
      r(accent, cx + 15, cy + 9, 2, 3);
      for (let k = 0; k < 3; k++) r(glow, cx - 6 + k * 2, cy + 12 + k * 3, 12 - k * 4, 2);
      break;
    }
    case "sun": {
      // Radiant smiling sun disc with alternating pixel rays
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        const rx = cx + Math.round(Math.cos(a) * 16);
        const ry = cy - 2 + Math.round(Math.sin(a) * 16);
        r(accent, rx - 1, ry - 1, 3, 3);
      }
      disc(g, accent, cx, cy - 2, 11);
      disc(g, glow, cx, cy - 2, 8);
      r("#8c3e16", cx - 3, cy - 4, 2, 2);
      r("#8c3e16", cx + 2, cy - 4, 2, 2);
      r("#8c3e16", cx - 2, cy, 5, 1);
      // Tiny sunflower below
      r("#4fa844", cx, cy + 12, 2, 8);
      disc(g, accent, cx + 1, cy + 12, 3);
      break;
    }
    case "judgement": {
      // Radiant golden horn & rising wings of light
      for (let i = 0; i < 10; i++) r(glow, cx - 10 + i, cy - 14 + i, 2, 4);
      r(accent, cx - 1, cy - 18, 3, 16);
      r(accent, cx - 7, cy - 5, 15, 5);
      // Rising sunburst horizon
      for (let i = -14; i <= 14; i += 4) r(glow, cx + i, cy + 8, 2, 10 - Math.abs(i) / 2);
      r(accent, cx - 16, cy + 16, 32, 3);
      break;
    }
    case "world":
    default: {
      // Emerald laurel wreath circling a glowing golden pixel globe
      disc(g, "#49ab7c", cx, cy, 16);
      disc(g, "#17423c", cx, cy, 11);
      disc(g, "#4296c9", cx, cy, 8);
      r("#6be093", cx - 4, cy - 3, 5, 4);
      r("#6be093", cx + 1, cy + 1, 4, 4);
      r("#ff7a90", cx - 3, cy + 14, 7, 3);
      for (const [sx, sy] of [[-17, -16], [17, -16], [-17, 16], [17, 16]]) star4(g, accent, cx + sx, cy + sy, 2);
      break;
    }
  }
}

export function drawTarotBack(canvas) {
  canvas.width = 64;
  canvas.height = 104;
  const g = canvas.getContext("2d");
  g.imageSmoothingEnabled = false;
  const r = (c, x, y, w = 1, h = 1) => px(g, c, x, y, w, h);

  // Outer gilded pixel card frame
  r(INK, 0, 0, 64, 104);
  r(GOLD, 2, 2, 60, 100);
  r("#2b183d", 4, 4, 56, 96);
  r("#3a2254", 6, 6, 52, 92);

  // Inner filigree border
  r(GOLD_SHADE, 8, 8, 48, 1);
  r(GOLD_SHADE, 8, 95, 48, 1);
  r(GOLD_SHADE, 8, 8, 1, 88);
  r(GOLD_SHADE, 55, 8, 1, 88);

  // Corner sparkles
  for (const [cx, cy] of [[13, 14], [50, 14], [13, 89], [50, 89]]) {
    star4(g, GOLD, cx, cy, 2);
  }

  // Central diamond & mystic crescent + 8-point star
  diamond(g, "#261538", 32, 52, 18);
  diamond(g, GOLD_SHADE, 32, 52, 15);
  diamond(g, "#2f1b47", 32, 52, 13);
  star4(g, GOLD, 32, 52, 8);
  disc(g, GOLD_HI, 32, 52, 2);

  // Top & bottom crescents
  disc(g, GOLD, 32, 25, 5);
  disc(g, "#3a2254", 34, 24, 4);
  disc(g, GOLD, 32, 79, 5);
  disc(g, "#3a2254", 30, 80, 4);
}

export function drawTarotFront(canvas, card) {
  canvas.width = 88;
  canvas.height = 140;
  const g = canvas.getContext("2d");
  g.imageSmoothingEnabled = false;
  const r = (c, x, y, w = 1, h = 1) => px(g, c, x, y, w, h);
  const [bgTop, bgBot, accent, glow] = card.palette;

  // Crisp 16-bit card border
  r(INK, 0, 0, 88, 140);
  r(CREAM, 2, 2, 84, 136);
  r(GOLD_SHADE, 4, 4, 80, 132);
  r(INK, 5, 5, 78, 130);

  // Stepped pixel sky artwork interior (x: 6..81, y: 20..112)
  r(bgTop, 6, 6, 76, 128);
  r(bgBot, 6, 74, 76, 38);
  // Subtle dithered horizon seam
  for (let x = 6; x < 82; x += 2) {
    r(bgBot, x, 72, 1, 2);
    r(bgTop, x + 1, 74, 1, 2);
  }

  // Tiny background stars
  for (let i = 0; i < 12; i++) {
    const sx = 10 + ((i * 23 + card.numeral.length * 7) % 68);
    const sy = 22 + ((i * 19) % 34);
    r(glow + "99", sx, sy, 1, 1);
  }

  // Top Roman numeral header bar
  r("#1d1224", 6, 6, 76, 14);
  r(GOLD_SHADE, 6, 20, 76, 1);
  g.fillStyle = GOLD_HI;
  g.font = "bold 9px 'IBM Plex Mono', monospace";
  g.textAlign = "center";
  g.fillText(card.numeral, 44, 16);

  // Bespoke 16-bit Major Arcana emblem
  drawEmblem(g, card.art, 44, 68, accent, glow);

  // Bottom nameplate ribbon
  r(GOLD_SHADE, 6, 112, 76, 1);
  r("#1d1224", 6, 113, 76, 21);
  const shortTitle = card.name.split("·")[0].trim().toUpperCase();
  g.fillStyle = CREAM;
  g.font = "bold 7.5px 'IBM Plex Mono', monospace";
  g.fillText(shortTitle, 44, 126, 70);
}

export function makeTarotPrint(visitorName, card, message) {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1920;
  const g = canvas.getContext("2d");
  g.scale(3, 3);
  g.imageSmoothingEnabled = false;

  const r = (c, x, y, w, h) => {
    g.fillStyle = c;
    g.fillRect(x, y, w, h);
  };

  function text(value, y, size = 14, color = "#3a1e2e") {
    g.fillStyle = color;
    g.font = `bold ${size}px 'IBM Plex Mono', monospace`;
    g.textAlign = "center";
    g.fillText(value, 180, y, 276);
  }

  // Cozy midnight-plum backdrop + cream-gold Tarot keepsake card
  r("#1e1429", 0, 0, 360, 640);
  r(GOLD_SHADE, 18, 22, 324, 596);
  r(CREAM, 22, 26, 316, 588);
  r("#291836", 32, 36, 296, 274);

  // Starfield sparkles behind the card
  for (let i = 0; i < 18; i++) {
    const sx = 42 + ((i * 53) % 276);
    const sy = 80 + ((i * 37) % 210);
    r(card.palette[3], sx, sy, 2, 2);
  }

  text(BAR_TAROT_COPY.cardHeader, 64, 14, GOLD_HI);

  // Blit crisp pixel-art front card centered in the midnight frame
  const artCanvas = document.createElement("canvas");
  drawTarotFront(artCanvas, card);
  g.drawImage(artCanvas, 0, 0, 88, 140, 114, 80, 132, 210);

  // Card title: numeral + English name, then the Vietnamese name
  const [nameEn, nameVi] = card.name.split(" · ");
  text(`${card.numeral} · ${nameEn}`, 341, 13, "#7d4a30");
  text(nameVi, 367, 19, "#2c1724");

  // Dotted gold rule
  for (let x = 48; x < 312; x += 10) r(GOLD_SHADE, x, 386, 5, 2);

  // Clean word-wrapped random Vietnamese message
  const words = message.split(" ");
  const lines = [];
  let line = "";
  g.font = "bold 13.5px 'IBM Plex Mono', monospace";
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (g.measureText(test).width > 268 && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);

  const startY = 468 - ((lines.length - 1) * 22) / 2;
  lines.forEach((ln, idx) => text(ln, startY + idx * 22, 13.5, "#42212c"));

  for (let x = 48; x < 312; x += 10) r(GOLD_SHADE, x, 540, 5, 2);

  text(`Gửi ${visitorName} · ${new Date().toLocaleDateString("vi-VN")}`, 568, 12.5, "#6b3e2b");
  text(BAR_TAROT_COPY.cardFooter, 594, 13, "#4a2433");

  return canvas;
}
