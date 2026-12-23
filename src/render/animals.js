import { poseCache } from "./pose-cache.js";
import { REDUCED_MOTION } from "../data/world.js";
import { ctx as gameCtx } from "../core/canvas.js";
import { INK_OUTLINE } from "./terrain.js";
import { progress } from "../core/profile.js";
import { WINTER, WINTER_PALETTE as WP } from "../data/season.js";

const ctx = gameCtx;
const petNameWidths = new Map();
if (typeof document !== "undefined" && document.fonts?.ready) {
  document.fonts.ready.then(() => { petNameWidths.clear(); }).catch(() => {});
}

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
  brown_tabby: {
    // Mèo vằn Xám: lông nâu xám với vằn đen nâu đậm, ngực/yếm trắng, mắt hổ phách xanh lục
    body: "#9a8b76",
    bodyHi: "#bcae98",
    stripe: "#3f362e",
    head: "#a3957f",
    ear: "#8a7a66",
    earInner: "#e3a8a0",
    tail: "#9a8b76",
    tailTip: "#3f362e",
    paw: "#c9bba4",
    muzzle: "#efe8da",
    nose: "#b9786c",
    eyeBg: "#c9a23a",
    eyePupil: "#1d1712",
    tagBg: "#efe6d3",
    tagText: "#3f362e"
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

const petPose = poseCache(36, 32, 120);
function paintPet(ctx, cat, pal, isNapping, isHappy, step, tailWag, breath, nightFactor) {
  const x = 18, y = 24;
  const hy = isNapping ? y + 3 + breath : y;
  const hx = x + cat.dir * (isNapping ? 4 : 5);

  // Ground shadow
  ctx.fillStyle = "rgba(18, 36, 18, 0.3)";
  ctx.fillRect(x - 7, y + 2, 14, 4);

  // Curled outlined tail
  ctx.fillStyle = INK_OUTLINE;
  if (isNapping) {
    ctx.fillRect(x - cat.dir * 8, y - 3 + tailWag, 6, 4);
    ctx.fillStyle = pal.tail;
    ctx.fillRect(x - cat.dir * 7, y - 2 + tailWag, 4, 2);
  } else {
    ctx.fillRect(x - cat.dir * 9, y - 7 + tailWag, 6, 5);
    ctx.fillRect(x - cat.dir * 10, y - 10 + tailWag, 4, 4);
    ctx.fillStyle = pal.tail;
    ctx.fillRect(x - cat.dir * 8, y - 6 + tailWag, 4, 3);
    ctx.fillStyle = pal.tailTip;
    ctx.fillRect(x - cat.dir * 9, y - 9 + tailWag, 2, 3);
  }

  // Body & head dark pixel outlines
  ctx.fillStyle = INK_OUTLINE;
  if (isNapping) {
    ctx.fillRect(x - 7, y - 5 + breath, 14, 7);
  } else {
    ctx.fillRect(x - 7, y - 8, 14, 9);
  }
  ctx.fillRect(hx - 6, hy - 14, 12, 9);
  ctx.fillRect(hx - 6, hy - 16, 4, 3);
  ctx.fillRect(hx + 2, hy - 16, 4, 3);

  // Body coat, back sheen & tabby/saddle markings
  const bodyTop = isNapping ? y - 4 + breath : y - 7;
  const bodyH = isNapping ? 5 : 7;
  ctx.fillStyle = pal.body;
  ctx.fillRect(x - 6, bodyTop, 12, bodyH);
  ctx.fillStyle = pal.bodyHi;
  ctx.fillRect(x - 5, bodyTop, 10, 2);
  if (cat.coat === "tabby") {
    // Classic Vietnamese mèo mướp dark tabby stripes
    ctx.fillStyle = pal.stripe;
    ctx.fillRect(x - 4, bodyTop, 2, Math.min(4, bodyH));
    ctx.fillRect(x, bodyTop, 2, Math.min(5, bodyH));
    ctx.fillRect(x + 3, bodyTop, 2, Math.min(3, bodyH));
  } else if (cat.coat === "brown_tabby") {
    // Xám (vằn nâu): vằn ngang đậm dọc sống lưng + yếm trắng ở ngực phía đầu
    ctx.fillStyle = pal.stripe;
    ctx.fillRect(x - 5, bodyTop, 1, Math.min(5, bodyH));
    ctx.fillRect(x - 2, bodyTop, 2, Math.min(4, bodyH));
    ctx.fillRect(x + 1, bodyTop, 1, Math.min(5, bodyH));
    ctx.fillRect(x + 4, bodyTop, 1, Math.min(4, bodyH));
    ctx.fillStyle = pal.muzzle;
    ctx.fillRect(x + cat.dir * 4 - 1, bodyTop + 2, 3, Math.max(2, bodyH - 3));
  } else if (cat.coat === "gray_husky") {
    // Husky darker gray saddle & snowy white belly stripe
    ctx.fillStyle = pal.stripe;
    ctx.fillRect(x - 4, bodyTop, 7, 2);
    ctx.fillStyle = pal.paw;
    ctx.fillRect(x - 4, bodyTop + bodyH - 2, 8, 2);
  }

  // Paws (tucked cleanly when napping)
  if (!isNapping) {
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(x - 6, y + step, 5, 3);
    ctx.fillRect(x + 1, y - step, 5, 3);
    ctx.fillStyle = pal.paw;
    ctx.fillRect(x - 5, y + step, 3, 2);
    ctx.fillRect(x + 2, y - step, 3, 2);
  } else {
    ctx.fillStyle = pal.paw;
    ctx.fillRect(x - 4, y, 3, 2);
    ctx.fillRect(x + 2, y, 3, 2);
  }

  // Head & pointy ears
  ctx.fillStyle = pal.head;
  ctx.fillRect(hx - 5, hy - 13, 10, 7);
  ctx.fillStyle = pal.ear;
  ctx.fillRect(hx - 5, hy - 15, 3, 2);
  ctx.fillRect(hx + 2, hy - 15, 3, 2);
  ctx.fillStyle = pal.earInner;
  ctx.fillRect(hx - 4, hy - 14, 1, 1);
  ctx.fillRect(hx + 3, hy - 14, 1, 1);

  if (cat.coat === "tabby") {
    // Tabby forehead 'M' stripes on Sữa
    ctx.fillStyle = pal.stripe;
    ctx.fillRect(hx - 2, hy - 13, 1, 2);
    ctx.fillRect(hx, hy - 13, 1, 2);
    ctx.fillRect(hx + 2, hy - 13, 1, 2);
  } else if (cat.coat === "brown_tabby") {
    // Chữ 'M' trán + vằn má đậm, cằm/yếm trắng
    ctx.fillStyle = pal.stripe;
    ctx.fillRect(hx - 2, hy - 13, 1, 2);
    ctx.fillRect(hx, hy - 13, 1, 3);
    ctx.fillRect(hx + 2, hy - 13, 1, 2);
    ctx.fillRect(hx - 5, hy - 9, 1, 1);
    ctx.fillRect(hx + 4, hy - 9, 1, 1);
    ctx.fillStyle = pal.muzzle;
    ctx.fillRect(hx - 1, hy - 7, 2, 2);
  } else if (cat.coat === "gray_husky") {
    // White Husky facial mask & forehead blaze
    ctx.fillStyle = pal.muzzle;
    ctx.fillRect(hx - 4, hy - 10, 8, 4);
    ctx.fillRect(hx - 1, hy - 12, 2, 2);
  }

  // Muzzle
  ctx.fillStyle = pal.muzzle;
  ctx.fillRect(hx - 2, hy - 8, 4, 2);

  // Eyes: sleeping slits when napping, happy '^ ^' + rosy blush when just petted, or glowing at night for Mực/Husky
  if (isNapping) {
    ctx.fillStyle = pal.eyeBg || pal.eyePupil;
    ctx.fillRect(hx - 3, hy - 10, 2, 1);
    ctx.fillRect(hx + 1, hy - 10, 2, 1);
  } else if (isHappy) {
    ctx.fillStyle = pal.eyeBg || pal.eyePupil;
    // Symmetrical 3px pixel '^  ^' smiling eyes
    ctx.fillRect(hx - 3, hy - 11, 1, 1);
    ctx.fillRect(hx - 4, hy - 10, 1, 1);
    ctx.fillRect(hx - 2, hy - 10, 1, 1);
    ctx.fillRect(hx + 2, hy - 11, 1, 1);
    ctx.fillRect(hx + 1, hy - 10, 1, 1);
    ctx.fillRect(hx + 3, hy - 10, 1, 1);
    // Subtle rosy cheek blush while purring
    ctx.fillStyle = "#ff8fa3";
    ctx.fillRect(hx - 4, hy - 9, 1, 1);
    ctx.fillRect(hx + 3, hy - 9, 1, 1);
  } else if (pal.eyeBg) {
    if (nightFactor > 0.45) {
      ctx.fillStyle = cat.coat === "black" ? "rgba(255, 214, 77, 0.42)" : cat.coat === "brown_tabby" ? "rgba(201, 162, 58, 0.38)" : "rgba(82, 206, 247, 0.36)";
      ctx.fillRect(hx - 4, hy - 12, 4, 4);
      ctx.fillRect(hx, hy - 12, 4, 4);
    }
    ctx.fillStyle = pal.eyeBg;
    ctx.fillRect(hx - 3, hy - 11, 2, 2);
    ctx.fillRect(hx + 1, hy - 11, 2, 2);
    ctx.fillStyle = pal.eyePupil;
    ctx.fillRect(hx - 2, hy - 11, 1, 2);
    ctx.fillRect(hx + 2, hy - 11, 1, 2);
  } else {
    ctx.fillStyle = pal.eyePupil;
    ctx.fillRect(hx - 3, hy - 11, 2, 2);
    ctx.fillRect(hx + 1, hy - 11, 2, 2);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(hx - 3, hy - 11, 1, 1);
    ctx.fillRect(hx + 1, hy - 11, 1, 1);
  }

  // Cute pink nose
  ctx.fillStyle = pal.nose;
  ctx.fillRect(hx - 1, hy - 9, 2, 1);
  if (WINTER) {
    // Winter dressing: red collar with gold bell, snow dust on back, tiny Santa hat
    ctx.fillStyle = WP.red;
    ctx.fillRect(hx - 3, hy - 6, 6, 1);
    ctx.fillStyle = WP.gold;
    ctx.fillRect(hx, hy - 5, 2, 2);
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(hx + 1, hy - 4, 1, 1);
    ctx.fillStyle = WP.snow[0];
    ctx.fillRect(x - 4, bodyTop - 1, 3, 1);
    ctx.fillRect(x + 1, bodyTop - 1, 2, 1);
    ctx.fillRect(x - 2, bodyTop, 1, 1);
    if (cat.coat === "husky" || cat.id === "husky") {
      drawAntlers(ctx, hx - 4, hy - 21);
      return;
    }
    // Santa hat sits between the ears, tip flops behind the head
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(hx - 4, hy - 20, 8, 5);
    ctx.fillRect(hx - cat.dir * 5 - 2, hy - 19, 5, 5);
    ctx.fillStyle = WP.red;
    ctx.fillRect(hx - 3, hy - 19, 6, 3);
    ctx.fillRect(hx - cat.dir * 5 - 1, hy - 18, 3, 3);
    ctx.fillStyle = WP.snow[0];
    ctx.fillRect(hx - 4, hy - 16, 8, 2);
    ctx.fillRect(hx - cat.dir * 5 - 1, hy - 16, 3, 2);
  }
}

// Bờm sừng tuần lộc của Husky, dùng chung cho ngoài vườn và quầy bar. (x, y) là góc trên trái.
const ANTLERS = ["a.a...a.a", "a.a...a.a", "aaa...aaa", ".a.....a.", ".a.....a.", "rrrrrrrrr"];
export function drawAntlers(ctx, x, y, s = 1, ink = INK_OUTLINE) {
  const cells = (paint) => ANTLERS.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) if (row[i] !== ".") paint(x + i * s, y + j * s, row[i]);
  });
  if (ink) cells((px, py) => { ctx.fillStyle = ink; ctx.fillRect(px - 1, py - 1, s + 2, s + 2); });
  cells((px, py, c) => { ctx.fillStyle = c === "r" ? WP.red : "#b98452"; ctx.fillRect(px, py, s, s); });
}

export function drawPet(cat, timeSec, nearPet, nightFactor = 0, ctx = gameCtx) {
  const pal = CAT_PALETTES[cat.coat] || CAT_PALETTES.tabby;
  const x = Math.round(cat.x);
  const y = Math.round(cat.y);
  const phaseOff = cat.id === "muc" ? 1.8 : cat.id === "husky" ? 3.5 : cat.id === "xam" ? 5.1 : 0;
  const isNapping = cat.state === "nap";
  const isHappy = cat.heartTimer > 0;
  const step = cat.state === "walk" && !REDUCED_MOTION ? Math.round(Math.sin(cat.walkPhase * 12) * 1.5) : 0;
  const wagSpeed = isHappy ? 12 : isNapping ? 1.8 : 6;
  const tailWag = REDUCED_MOTION ? 0 : Math.round(Math.sin(timeSec * wagSpeed + phaseOff) * (isNapping ? 1 : 2));
  const breath = isNapping && !REDUCED_MOTION ? Math.round(Math.sin(timeSec * 2.4 + phaseOff) * 0.6) : 0;
  const hy = isNapping ? y + 3 + breath : y;
  const hx = x + cat.dir * (isNapping ? 4 : 5);

  const key = [cat.coat, cat.dir, isNapping, isHappy, step, tailWag, breath, nightFactor > 0.45].join("|");
  const image = petPose(key, layer => {
    paintPet(layer, cat, pal, isNapping, isHappy, step, tailWag, breath, nightFactor);
  });
  ctx.drawImage(image, x - 18, y - 24);

  // Floating pixel 'z' with dark shadow when napping
  if (isNapping && !REDUCED_MOTION) {
    const zCycle = (timeSec * 0.9 + phaseOff) % 1;
    const zx = hx + cat.dir * 5 + Math.round(zCycle * 4);
    const zy = hy - 14 - Math.round(zCycle * 7);
    ctx.save();
    ctx.globalAlpha = Math.max(0.25, Math.sin(zCycle * Math.PI));
    ctx.font = "bold 7px 'IBM Plex Mono', monospace";
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillText("z", zx + 1, zy + 1);
    ctx.fillStyle = "#fff9df";
    ctx.fillText("z", zx, zy);
    ctx.restore();
  }

  // Miniature pixel nameplate so Sữa, Mực, and Husky are recognizable at a glance
  if (cat.name && !cat.noTag) {
    ctx.font = "bold 8px 'IBM Plex Mono', monospace";
    let tw = petNameWidths.get(cat.name);
    if (tw === undefined) {
      tw = Math.ceil(ctx.measureText(cat.name).width);
      petNameWidths.set(cat.name, tw);
    }
    const pw = tw + 6;
    const px = Math.round(x - pw / 2);
    const py = hy - (WINTER ? 33 : 29);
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
    ctx.fillRect(x - 5, hy - (WINTER ? 41 : 37) + bob, 10, 8);
    ctx.fillStyle = "#ff5c7a";
    ctx.fillRect(x - 3, hy - (WINTER ? 40 : 36) + bob, 2, 2);
    ctx.fillRect(x + 1, hy - (WINTER ? 40 : 36) + bob, 2, 2);
    ctx.fillRect(x - 4, hy - (WINTER ? 38 : 34) + bob, 8, 3);
    ctx.fillRect(x - 2, hy - (WINTER ? 35 : 31) + bob, 4, 2);
  }
}

const secretPose = poseCache(20, 20, 3);
// Chỉ hình món bí mật, tâm tại (x, y), dùng cho cuộn phim.
export function drawSecretIcon(g, id, x, y) {
  g.drawImage(secretPose(id, (layer) => paintSecret(layer, { id }, 10, 10)), Math.round(x) - 10, Math.round(y) - 10);
}

export function drawSecretItem(s, timeSec) {
  if (progress.secrets.includes(s.id)) return;
  const bob = REDUCED_MOTION ? 0 : Math.round(Math.sin(timeSec * 3.8 + s.x) * 2);
  const pulse = REDUCED_MOTION ? 0.8 : 0.55 + 0.45 * Math.sin(timeSec * 5 + s.y);
  const sx = Math.round(s.x);
  const sy = Math.round(s.y + bob);

  // Soft warm aura
  ctx.fillStyle = WINTER ? "#ffec96" : "#fff496";
  ctx.globalAlpha = pulse * 0.38;
  ctx.fillRect(sx - 8, sy - 8, 16, 16);
  ctx.globalAlpha = 1;
  const icon = secretPose(s.id, layer => paintSecret(layer, s, 10, 10));
  ctx.drawImage(icon, sx - 10, sy - 10);

  // Twinkling sparkle dot
  if (pulse > 0.72) {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(sx + 5, sy - 7, 2, 2);
  }
}

function paintSecret(ctx, s, sx, sy) {
  if (WINTER) {
    if (s.id === "clover") {
      // Candy cane: red/white striped stick with hooked top
      ctx.fillStyle = INK_OUTLINE;
      ctx.fillRect(sx - 2, sy - 7, 7, 3);
      ctx.fillRect(sx + 3, sy - 6, 3, 5);
      ctx.fillRect(sx - 3, sy - 6, 4, 14);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(sx - 2, sy - 5, 2, 12);
      ctx.fillRect(sx - 1, sy - 6, 5, 1);
      ctx.fillRect(sx + 3, sy - 5, 2, 3);
      ctx.fillStyle = WP.red;
      ctx.fillRect(sx - 2, sy - 3, 2, 2);
      ctx.fillRect(sx - 2, sy + 1, 2, 2);
      ctx.fillRect(sx - 2, sy + 5, 2, 2);
      ctx.fillRect(sx + 1, sy - 6, 2, 1);
      ctx.fillRect(sx + 3, sy - 3, 2, 1);
    } else if (s.id === "star") {
      // Glowing Christmas star ornament with hanger
      ctx.fillStyle = INK_OUTLINE;
      ctx.fillRect(sx - 2, sy - 8, 4, 16);
      ctx.fillRect(sx - 8, sy - 2, 16, 4);
      ctx.fillRect(sx - 5, sy - 5, 10, 10);
      ctx.fillStyle = WP.gold;
      ctx.fillRect(sx - 1, sy - 7, 2, 14);
      ctx.fillRect(sx - 7, sy - 1, 14, 2);
      ctx.fillRect(sx - 4, sy - 4, 8, 8);
      ctx.fillStyle = WP.goldWarm;
      ctx.fillRect(sx - 4, sy + 1, 8, 3);
      ctx.fillStyle = "#fff9cc";
      ctx.fillRect(sx - 2, sy - 3, 4, 4);
      ctx.fillStyle = WP.red;
      ctx.fillRect(sx - 1, sy - 9, 2, 2);
    } else {
      // Golden jingle bell with red bow
      ctx.fillStyle = INK_OUTLINE;
      ctx.fillRect(sx - 6, sy - 3, 12, 10);
      ctx.fillRect(sx - 4, sy - 6, 8, 4);
      ctx.fillRect(sx - 2, sy + 6, 4, 3);
      ctx.fillStyle = WP.gold;
      ctx.fillRect(sx - 5, sy - 2, 10, 8);
      ctx.fillRect(sx - 3, sy - 5, 6, 4);
      ctx.fillStyle = WP.goldWarm;
      ctx.fillRect(sx - 5, sy + 3, 10, 3);
      ctx.fillStyle = "#fff3b0";
      ctx.fillRect(sx - 4, sy - 4, 2, 5);
      ctx.fillStyle = INK_OUTLINE;
      ctx.fillRect(sx - 3, sy + 5, 6, 1);
      ctx.fillStyle = "#c98a1d";
      ctx.fillRect(sx - 1, sy + 6, 2, 2);
      ctx.fillStyle = WP.red;
      ctx.fillRect(sx - 3, sy - 7, 2, 2);
      ctx.fillRect(sx + 1, sy - 7, 2, 2);
      ctx.fillRect(sx - 1, sy - 6, 2, 1);
    }
  } else {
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
  }
}
