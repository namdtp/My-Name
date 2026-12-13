import { REDUCED_MOTION } from "../data/world.js";
import { ctx } from "../core/canvas.js";
import { INK_OUTLINE } from "./terrain.js";
import { progress } from "../core/profile.js";

const CAT_PALETTES = {
  tabby: {
    // Mèo mướp Sữa: lông kem-be ấm với vằn mướp nâu xám đậm & tất trắng sữa
    body: "#d9ccb7",
    bodyHi: "#efe5d4",
    stripe: "#6a5c4e",
    head: "#e3d6c2",
    ear: "#c7b8a1",
    earInner: "#f2aeb9",
    tail: "#cfc0aa",
    tailTip: "#6a5c4e",
    paw: "#fffaf0",
    muzzle: "#fffaf0",
    nose: "#e8788a",
    eyeBg: null,
    eyePupil: INK_OUTLINE,
    tagBg: "#fff6df",
    tagText: "#4f3622"
  },
  black: {
    // Mèo đen Mực: lông đen tuyền ánh xám xanh + mắt vàng hổ phách nổi bật
    body: "#282a38",
    bodyHi: "#444861",
    stripe: null,
    head: "#2d2f40",
    ear: "#282a38",
    earInner: "#d9879b",
    tail: "#282a38",
    tailTip: "#3e4259",
    paw: "#36394d",
    muzzle: "#3f4359",
    nose: "#cf7a8b",
    eyeBg: "#ffd64d",
    eyePupil: "#1a121b",
    tagBg: "#2e2b3e",
    tagText: "#ffe078"
  },
  gray_husky: {
    // Mèo xám Husky: lông xám bạc + mặt nạ/tất chân trắng kiểu Husky + mắt xanh băng
    body: "#8b96a6",
    bodyHi: "#b8c3d2",
    stripe: "#5f6978",
    head: "#8692a3",
    ear: "#677282",
    earInner: "#e6a8b6",
    tail: "#8b96a6",
    tailTip: "#f7f9fc",
    paw: "#f7f9fc",
    muzzle: "#f7f9fc",
    nose: "#c97f90",
    eyeBg: "#52cef7",
    eyePupil: "#1a2333",
    tagBg: "#eaf5ff",
    tagText: "#234566"
  }
};

export function drawPet(cat, timeSec, nearPet) {
  const pal = CAT_PALETTES[cat.coat] || CAT_PALETTES.tabby;
  const x = Math.round(cat.x);
  const y = Math.round(cat.y);
  const phaseOff = cat.id === "muc" ? 1.8 : cat.id === "husky" ? 3.5 : 0;
  const step = cat.state === "walk" && !REDUCED_MOTION ? Math.round(Math.sin(cat.walkPhase * 12) * 1.5) : 0;
  const tailWag = REDUCED_MOTION ? 0 : Math.round(Math.sin(timeSec * 6 + phaseOff) * 2);
  const hx = x + cat.dir * 5;

  // Ground shadow
  ctx.fillStyle = "rgba(18, 36, 18, 0.3)";
  ctx.fillRect(x - 7, y + 2, 14, 4);

  // Curled outlined tail
  ctx.fillStyle = INK_OUTLINE;
  ctx.fillRect(x - cat.dir * 9, y - 7 + tailWag, 6, 5);
  ctx.fillRect(x - cat.dir * 10, y - 10 + tailWag, 4, 4);
  ctx.fillStyle = pal.tail;
  ctx.fillRect(x - cat.dir * 8, y - 6 + tailWag, 4, 3);
  ctx.fillStyle = pal.tailTip;
  ctx.fillRect(x - cat.dir * 9, y - 9 + tailWag, 2, 3);

  // Body & head dark pixel outlines
  ctx.fillStyle = INK_OUTLINE;
  ctx.fillRect(x - 7, y - 8, 14, 9);
  ctx.fillRect(hx - 6, y - 14, 12, 9);
  ctx.fillRect(hx - 6, y - 16, 4, 3);
  ctx.fillRect(hx + 2, y - 16, 4, 3);

  // Body coat, back sheen & tabby/saddle markings
  ctx.fillStyle = pal.body;
  ctx.fillRect(x - 6, y - 7, 12, 7);
  ctx.fillStyle = pal.bodyHi;
  ctx.fillRect(x - 5, y - 7, 10, 2);
  if (cat.coat === "tabby") {
    // Classic Vietnamese mèo mướp dark tabby stripes
    ctx.fillStyle = pal.stripe;
    ctx.fillRect(x - 4, y - 7, 2, 4);
    ctx.fillRect(x, y - 7, 2, 5);
    ctx.fillRect(x + 3, y - 7, 2, 3);
  } else if (cat.coat === "gray_husky") {
    // Husky darker gray saddle & snowy white belly stripe
    ctx.fillStyle = pal.stripe;
    ctx.fillRect(x - 4, y - 7, 7, 2);
    ctx.fillStyle = pal.paw;
    ctx.fillRect(x - 4, y - 2, 8, 2);
  }

  // Paws
  ctx.fillStyle = INK_OUTLINE;
  ctx.fillRect(x - 6, y + step, 5, 3);
  ctx.fillRect(x + 1, y - step, 5, 3);
  ctx.fillStyle = pal.paw;
  ctx.fillRect(x - 5, y + step, 3, 2);
  ctx.fillRect(x + 2, y - step, 3, 2);

  // Head & pointy ears
  ctx.fillStyle = pal.head;
  ctx.fillRect(hx - 5, y - 13, 10, 7);
  ctx.fillStyle = pal.ear;
  ctx.fillRect(hx - 5, y - 15, 3, 2);
  ctx.fillRect(hx + 2, y - 15, 3, 2);
  ctx.fillStyle = pal.earInner;
  ctx.fillRect(hx - 4, y - 14, 1, 1);
  ctx.fillRect(hx + 3, y - 14, 1, 1);

  if (cat.coat === "tabby") {
    // Tabby forehead 'M' stripes on Sữa
    ctx.fillStyle = pal.stripe;
    ctx.fillRect(hx - 2, y - 13, 1, 2);
    ctx.fillRect(hx, y - 13, 1, 2);
    ctx.fillRect(hx + 2, y - 13, 1, 2);
  } else if (cat.coat === "gray_husky") {
    // White Husky facial mask & forehead blaze
    ctx.fillStyle = pal.muzzle;
    ctx.fillRect(hx - 4, y - 10, 8, 4);
    ctx.fillRect(hx - 1, y - 12, 2, 2);
  }

  // Muzzle
  ctx.fillStyle = pal.muzzle;
  ctx.fillRect(hx - 2, y - 8, 4, 2);

  // Eyes (bright amber for Mực, icy-blue for Husky, expressive dark-sparkle for Sữa)
  if (pal.eyeBg) {
    ctx.fillStyle = pal.eyeBg;
    ctx.fillRect(hx - 3, y - 11, 2, 2);
    ctx.fillRect(hx + 1, y - 11, 2, 2);
    ctx.fillStyle = pal.eyePupil;
    ctx.fillRect(hx - 2, y - 11, 1, 2);
    ctx.fillRect(hx + 2, y - 11, 1, 2);
  } else {
    ctx.fillStyle = pal.eyePupil;
    ctx.fillRect(hx - 3, y - 11, 2, 2);
    ctx.fillRect(hx + 1, y - 11, 2, 2);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(hx - 3, y - 11, 1, 1);
    ctx.fillRect(hx + 1, y - 11, 1, 1);
  }

  // Cute pink nose
  ctx.fillStyle = pal.nose;
  ctx.fillRect(hx - 1, y - 9, 2, 1);

  // Miniature pixel nameplate so Sữa, Mực, and Husky are recognizable at a glance
  if (cat.name) {
    ctx.font = "bold 8px 'IBM Plex Mono', monospace";
    const tw = Math.ceil(ctx.measureText(cat.name).width);
    const pw = tw + 6;
    const px = Math.round(x - pw / 2);
    const py = y - 29;
    ctx.fillStyle = "rgba(22, 14, 24, 0.82)";
    ctx.fillRect(px - 1, py - 1, pw + 2, 12);
    ctx.fillStyle = pal.tagBg;
    ctx.fillRect(px, py, pw, 10);
    ctx.fillStyle = pal.tagText;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(cat.name, x, py + 5.5);
    ctx.textAlign = "start";
    ctx.textBaseline = "alphabetic";
  }

  if (nearPet) {
    const bob = REDUCED_MOTION ? 0 : Math.round(Math.sin(timeSec * 5) * 2);
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(x - 5, y - 37 + bob, 10, 8);
    ctx.fillStyle = "#ff5c7a";
    ctx.fillRect(x - 3, y - 36 + bob, 2, 2);
    ctx.fillRect(x + 1, y - 36 + bob, 2, 2);
    ctx.fillRect(x - 4, y - 34 + bob, 8, 3);
    ctx.fillRect(x - 2, y - 31 + bob, 4, 2);
  }
}

export function drawSecretItem(s, timeSec) {
  if (progress.secrets.includes(s.id)) return;
  const bob = REDUCED_MOTION ? 0 : Math.round(Math.sin(timeSec * 3.8 + s.x) * 2);
  const pulse = 0.55 + 0.45 * Math.sin(timeSec * 5 + s.y);
  const sx = Math.round(s.x);
  const sy = Math.round(s.y + bob);

  // Soft warm aura
  ctx.fillStyle = `rgba(255, 244, 150, ${(pulse * 0.38).toFixed(2)})`;
  ctx.fillRect(sx - 8, sy - 8, 16, 16);

  if (s.id === "clover") {
    // 16-bit four-leaf clover with rounded organic pixel silhouette
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(sx - 5, sy - 6, 10, 12);
    ctx.fillRect(sx - 6, sy - 5, 12, 10);
    ctx.fillRect(sx - 1, sy + 5, 3, 4);
    ctx.fillStyle = "#34b84a";
    ctx.fillRect(sx - 5, sy - 4, 4, 3);
    ctx.fillRect(sx - 4, sy - 5, 3, 4);
    ctx.fillRect(sx + 1, sy - 4, 4, 3);
    ctx.fillRect(sx + 1, sy - 5, 3, 4);
    ctx.fillRect(sx - 5, sy + 1, 4, 3);
    ctx.fillRect(sx - 4, sy + 1, 3, 4);
    ctx.fillRect(sx + 1, sy + 1, 4, 3);
    ctx.fillRect(sx + 1, sy + 1, 3, 4);
    ctx.fillStyle = "#98ff82";
    ctx.fillRect(sx - 4, sy - 4, 2, 2);
    ctx.fillRect(sx + 2, sy - 4, 2, 2);
    ctx.fillRect(sx - 4, sy + 2, 2, 1);
    ctx.fillRect(sx + 2, sy + 2, 2, 1);
    ctx.fillStyle = "#1f6e2b";
    ctx.fillRect(sx - 1, sy - 1, 2, 2);
    ctx.fillStyle = "#4cd459";
    ctx.fillRect(sx, sy + 5, 1, 3);
  } else if (s.id === "star") {
    // Glowing golden star fragment
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(sx - 2, sy - 7, 4, 14);
    ctx.fillRect(sx - 7, sy - 2, 14, 4);
    ctx.fillRect(sx - 5, sy - 5, 10, 10);
    ctx.fillStyle = "#ffcb38";
    ctx.fillRect(sx - 1, sy - 6, 2, 12);
    ctx.fillRect(sx - 6, sy - 1, 12, 2);
    ctx.fillRect(sx - 4, sy - 4, 8, 8);
    ctx.fillStyle = "#fff9cc";
    ctx.fillRect(sx - 2, sy - 2, 4, 4);
  } else {
    // Antique bronze pixel key
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(sx - 6, sy - 6, 8, 8);
    ctx.fillRect(sx + 1, sy - 3, 7, 4);
    ctx.fillRect(sx + 4, sy + 1, 4, 3);
    ctx.fillStyle = "#e8a245";
    ctx.fillRect(sx - 5, sy - 5, 6, 6);
    ctx.fillRect(sx + 1, sy - 2, 6, 2);
    ctx.fillRect(sx + 5, sy, 2, 3);
    ctx.fillStyle = "#ffe099";
    ctx.fillRect(sx - 4, sy - 4, 2, 2);
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(sx - 3, sy - 3, 2, 2);
  }

  // Twinkling sparkle dot
  if (pulse > 0.72) {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(sx + 5, sy - 7, 2, 2);
  }
}
