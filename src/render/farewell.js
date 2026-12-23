import { BAR_DRINKS, BAR_SECRET_DRINKS, FAREWELL_COPY, NAM_APPEARANCE, GARDEN_SEEDS, SNOWMAN_COPY } from "../data/content.js";
import { WINTER } from "../data/season.js";
import { pets } from "../game/entities.js";
import { INK_OUTLINE as INK, mapCache } from "./terrain.js";
import { roomHomeCache } from "./room-art.js";
import { drawProp, drawTankLive, drawDeskLive, drawArcadeLive, drawHearthLive, drawRoomWindows } from "./room-props.js";
import { drawCharacterSprite } from "./character.js";
import { drawPet, drawSecretIcon } from "./animals.js";
import { drawFacade } from "./buildings.js";
import { drawSleigh } from "./sleigh.js";
import { BUILDINGS } from "../data/world.js";
import { drawDrink, drawBar } from "./bar.js";
import { drawPond } from "./pond.js";
import { drawOldBox } from "./old-box.js";
import { plant } from "./garden.js";
import { getTimeState, timeStateAt } from "./sky.js";
import { drawYardBackdrop } from "./snow-sky.js";
import { drawFriendSmall, drawSnowScene } from "./snowman.js";

const FONT = "'IBM Plex Mono', ui-monospace, monospace";
const W = 120, H = 80; // một khung phim, tính theo pixel của bản đồ
const px = (g, color, x, y, w = 1, h = 1) => { g.fillStyle = color; g.fillRect(x, y, w, h); };

// ---- Cổng "Ra về" ngoài vườn, (x, y) là giữa chân cổng ----
export function drawGate(g, gate, near) {
  const { x, y } = gate;
  const r = (color, dx, dy, w = 1, h = 1) => px(g, color, x + dx, y + dy, w, h);
  r("rgba(18, 36, 18, 0.3)", -27, -2, 56, 5);
  for (const side of [-24, 18]) {
    r(INK, side - 1, -31, 8, 32); r("#8b5228", side, -30, 6, 30); r("#b6753e", side, -30, 2, 30);
    r(INK, side - 2, -34, 10, 4); r(WINTER ? "#f4f9ff" : "#c98a4e", side - 1, -33, 8, 2);
  }
  r(INK, -18, -17, 36, 4); r("#b6753e", -18, -16, 36, 2);
  r(INK, -18, -7, 36, 4); r("#b6753e", -18, -6, 36, 2);
  for (let i = -15; i < 16; i += 7) { r(INK, i - 1, -21, 5, 20); r("#a9682f", i, -20, 3, 18); r("#cf9152", i, -20, 1, 18); }
  r(INK, -21, -44, 42, 12); r(near ? "#ffe07a" : "#f1ddb0", -20, -43, 40, 10); r("#c7a56c", -20, -34, 40);
  g.fillStyle = "#4a2a16";
  g.font = `bold 8px ${FONT}`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(FAREWELL_COPY.gateSign, x, y - 37.5);
  g.textAlign = "start";
  g.textBaseline = "alphabetic";
}

// ---- Từng cảnh phim ----
const crop = (g, source, x, y) => g.drawImage(source, x, y, W, H, 0, 0, W, H);
const hero = (g, who, x, y, dir = "down", seated = false) => drawCharacterSprite(g, x, y, { dir, appearance: who, seated });
function heart(g, x, y) {
  px(g, "#ff5c7a", x - 3, y - 2, 3, 2); px(g, "#ff5c7a", x + 1, y - 2, 3, 2); px(g, "#ff5c7a", x - 3, y, 7, 2); px(g, "#ff5c7a", x - 1, y + 2, 3, 2);
}
function cat(g, id, x, y, dir, time, happy = false) {
  const model = pets.find((p) => p.id === id);
  // heartTimer chỉ đổi nét mặt; tim được vẽ riêng để không dính nhịp của mèo ngoài vườn.
  if (model) drawPet({ ...model, x, y, dir, state: "idle", heartTimer: 0, walkPhase: 0, noTag: true }, time, false, 0, g);
  if (happy) heart(g, x, y - 36 - (time ? Math.round((time * 6) % 5) : 0));
}
function outdoors(g, x, y) {
  crop(g, mapCache, x, y);
  if (getTimeState().nightFactor > 0.55) px(g, "rgba(16, 24, 64, 0.38)", 0, 0, W, H);
}
function indoors(g, x, y, time = 0) {
  crop(g, roomHomeCache, x, y);
  inRoom(g, x, y, () => {
    drawArcadeLive(g, time);
    drawDeskLive(g, time, getTimeState().nightFactor > 0.55);
    if (WINTER) drawHearthLive(g, time);
  });
  px(g, "rgba(255, 190, 110, 0.08)", 0, 0, W, H);
}
// Vẽ thêm phần động theo tọa độ của căn phòng lên khung đã cắt tại (x, y).
function inRoom(g, x, y, paint) {
  g.save();
  g.translate(-x, -y);
  paint();
  g.restore();
}
// Khách đứng bên kính thiên văn trong nhà; vòng tròn góc trái là thứ nhìn thấy qua ống kính.
function skyScene(g, me, night, time) {
  const cx = 28, cy = 28, r = 24;
  crop(g, roomHomeCache, 176, 92);
  inRoom(g, 176, 92, () => {
    drawRoomWindows(g, night ? { nightFactor: 1, period: "night" } : { nightFactor: 0, period: "sunset" }, time);
    for (const kind of ["arcade", "aquarium", "telescope"]) drawProp(g, kind);
    drawArcadeLive(g, time);
    drawTankLive(g, time, [], time, 0);
  });
  px(g, night ? "rgba(10, 12, 34, 0.42)" : "rgba(255, 170, 90, 0.12)", 0, 0, W, H);
  hero(g, me, 58, 76, "right");
  const disc = (radius, color) => {
    for (let y = -radius; y <= radius; y++) {
      const half = Math.floor(Math.sqrt(radius * radius - y * y));
      px(g, typeof color === "function" ? color(y) : color, cx - half, cy + y, half * 2 + 1);
    }
  };
  disc(r + 2, INK);
  disc(r + 1, "#d9a441");
  const bands = night ? ["#0c1438", "#16214f", "#22306a", "#34437f"] : ["#8a6fae", "#d98a86", "#f0a27c", "#ffd9a0"];
  disc(r, (y) => bands[Math.min(3, Math.floor((y + r) / (r * 2 + 1) * 4))]);
  if (night) {
    for (let i = 0; i < 16; i++) {
      const x = ((i * 17) % 37) - 18, y = ((i * 23) % 35) - 17;
      if (x * x + y * y < 380) px(g, `rgba(255, 250, 220, ${(time ? 0.55 + 0.4 * Math.sin(time * 2 + i) : 0.8).toFixed(2)})`, cx + x, cy + y);
    }
    for (let y = -8; y <= 8; y++) { const half = Math.floor(Math.sqrt(68 - y * y)); px(g, "#fff3c4", cx + 5 - half, cy - 4 + y, half * 2 + 1); }
    if (WINTER) {
      g.save();
      g.beginPath(); g.arc(cx + 0.5, cy + 0.5, r - 1, 0, Math.PI * 2); g.clip();
      drawSleigh(g, cx + (time ? ((time * 14) % 90) - 40 : 2), cy - 3, time);
      g.restore();
    }
  } else {
    for (let y = -7; y <= 7; y++) { const half = Math.floor(Math.sqrt(52 - y * y)); px(g, "#fff1b8", cx + 2 - half, cy + 6 + y, half * 2 + 1); }
    for (let x = -16; x <= 16; x++) px(g, "#6d4a6e", cx + x, cy + 14 + Math.round(Math.sin(x * 0.5) * 2), 1, 4);
    for (const [bx, by] of [[-12, -8], [-5, -11], [1, -7]]) { px(g, INK, cx + bx, cy + by, 2); px(g, INK, cx + bx + 2, cy + by + 1); px(g, INK, cx + bx + 3, cy + by, 2); }
  }
  px(g, "rgba(255, 255, 255, 0.35)", cx - 15, cy - 13, 2, 7); px(g, "rgba(255, 255, 255, 0.35)", cx - 13, cy - 16, 3, 2);
}

// Khung phim quanh cửa mỗi góc: [góc trái, góc trên, chỗ khách đứng]. Tính từ chỗ đứng trước cửa của BUILDINGS.
const CORNER_VIEW = { home: [-60, -74, 38, 74], shop: [-60, -74, 38, 74], board: [-60, -76, 34, 76], crops: [-34, -34, 78, 36], mail: [-60, -70, 40, 70] };

const SCENES = {
  drink(g, m, me, time) {
    g.save();
    g.translate(-52, -42);
    const drink = [...BAR_DRINKS, ...BAR_SECRET_DRINKS].find((d) => (m.drinkId && d.id === m.drinkId) || d.name === m.name) || BAR_DRINKS[0];
    drawBar(g, { drink: null, fill: 0, time, playing: false, petting: false, seated: false });
    g.restore();
    px(g, "rgba(20, 10, 16, 0.45)", 0, 0, W, H);
    px(g, INK, 0, 60, W, 20); px(g, "#8a5232", 0, 61, W, 19); px(g, "#b8744a", 0, 61, W, 2);
    g.save();
    g.translate(60, 59);
    g.scale(1.6, 1.6);
    drawDrink(g, drink);
    g.restore();
  },
  pet(g, m, me, time, cats) {
    outdoors(g, 396, 120);
    hero(g, me, 24, 58, "right");
    cats.forEach((id, i) => cat(g, id, cats.length === 1 ? 60 : 48 + i * 19, 50 + (i % 2) * 14, -1, time, i === 0));
  },
  kiss(g, m, me, time) {
    outdoors(g, 396, 120);
    g.save();
    g.translate(-60, -58);
    g.scale(2, 2);
    hero(g, me, 52, 62, "right");
    cat(g, "muc", 70, 60, -1, time);
    g.restore();
    heart(g, 62, 18 - (time ? Math.round((time * 7) % 6) : 0));
    heart(g, 74, 11);
  },
  boardgame(g, m, me, time) { // ngồi đối diện nhau bên bàn trà để thấy mặt cả hai
    indoors(g, 100, 100, time);
    hero(g, me, 26, 66, "right", true);
    hero(g, NAM_APPEARANCE, 94, 66, "left", true);
  },
  arcade(g, m, me, time) {
    indoors(g, 148, 52, time);
    hero(g, me, 42, 72, "right");
  },
  seed(g, m, me, time) {
    outdoors(g, 520, 184);
    px(g, INK, 58, 52, 46, 18); px(g, "#8b5228", 59, 53, 44, 16); px(g, "#5a321f", 62, 53, 38, 7); px(g, "#b6753e", 59, 61, 44, 2);
    plant(g, 5, 81, 57, true, m.type);
    hero(g, me, 34, 64, "right");
    const color = GARDEN_SEEDS[m.type]?.[1] || "#ffd247";
    for (let i = 0; i < 5; i++) px(g, color, 66 + i * 8, Math.round(24 + Math.sin((time || 1) * 2 + i) * 4), 2, 2);
  },
  sky: (g, m, me, time) => skyScene(g, me, m.night, time),
  pond(g, m, me, time) {
    outdoors(g, 372, 168);
    g.save();
    g.translate(-372, -168);
    drawPond(g, getTimeState(), time);
    g.restore();
    hero(g, me, 60, 30, "down");
  },
  tarot(g, m, me) {
    px(g, "#241a33", 0, 0, W, H); px(g, "#34264a", 0, 54, W, 26); px(g, "#4a3766", 0, 54, W, 2);
    [[22, "#6b4fa0"], [50, "#8a63b8"], [78, "#6b4fa0"]].forEach(([x, c], i) => {
      const y = i === 1 ? 18 : 24;
      px(g, INK, x - 1, y - 1, 22, 34); px(g, "#f0d79a", x, y, 20, 32); px(g, c, x + 2, y + 2, 16, 28);
      px(g, "#ffe9a8", x + 9, y + 10, 2, 12); px(g, "#ffe9a8", x + 5, y + 15, 10, 2);
    });
  },
  secret(g, m, me, time) {
    outdoors(g, 380, 276);
    hero(g, me, 34, 58, "right");
    (m.items ?? []).forEach((id, i) => { // đúng những món đã nhặt, theo thứ tự nhặt
      const x = 60 + i * 20, y = 44 - (time ? Math.round(Math.sin(time * 3 + i) * 2) : 0);
      px(g, "rgba(255, 236, 150, 0.4)", x - 8, y - 8, 16, 16);
      drawSecretIcon(g, id, x, y);
      if (!time || Math.sin(time * 4 + i * 2) > 0) px(g, "#ffffff", x + 6, y - 8, 2, 2);
    });
  },
  fish(g, m, me, time) {
    indoors(g, 200, 124, time);
    inRoom(g, 200, 124, () => drawTankLive(g, time, [], time * 1.8, 1));
    hero(g, me, 66, 70, "right");
  },
  book(g, m, me) {
    indoors(g, 4, 118);
    hero(g, me, 54, 72, "left");
  },
  cheer(g, m, me, time) {
    indoors(g, 96, 60, time);
    hero(g, me, 44, 72, "right");
    hero(g, NAM_APPEARANCE, 76, 72, "left");
    heart(g, 60, 46);
  },
  oldbox(g, m, me, time) {
    indoors(g, 66, 134, time);
    hero(g, me, 30, 48, "right");
    drawOldBox(g, 52, 62, time, false);
  },
  thoughts(g, m, me, time) {
    indoors(g, 28, 76, time);
    inRoom(g, 28, 76, () => { drawRoomWindows(g, { nightFactor: 1, period: "night" }, time); for (const kind of ["bookshelf", "desk", "chair"]) drawProp(g, kind); });
    px(g, "rgba(10, 12, 34, 0.5)", 0, 0, W, H);
    inRoom(g, 28, 76, () => drawDeskLive(g, time, true));
    hero(g, me, 80, 74, "left");
    for (let i = 0; i < 6; i++) px(g, "#ffe9b0", 14 + i * 17, Math.round(12 + ((i * 11) % 22) + Math.sin((time || 0) + i) * 3), 3, 2);
  },
  snowman(g, m, me, time) {
    g.save();
    g.translate(W / 2, 36);
    g.scale(0.4, 0.4);
    g.translate(-320, -144);
    drawYardBackdrop(g, time, timeStateAt(m.at));
    g.restore();
    hero(g, me, 28, 66, "right");
    drawFriendSmall(g, 60, 70, m.look, { lean: m.lean, time });
    hero(g, NAM_APPEARANCE, 92, 66, "left");
  },
  corners(g, m, me, time) {
    const spot = BUILDINGS.find((b) => b.id === m.corner);
    if (!spot) { // ghé vườn mà chưa vào góc nào
      outdoors(g, 232, 128);
      return hero(g, me, 60, 56);
    }
    const [dx, dy, x, y] = CORNER_VIEW[spot.id], left = spot.doorX + dx, top = spot.doorY + dy, ts = getTimeState();
    crop(g, mapCache, left, top);
    inRoom(g, left, top, () => drawFacade(g, spot, ts, time));
    if (ts.nightFactor > 0.55) px(g, "rgba(16, 24, 64, 0.34)", 0, 0, W, H);
    hero(g, me, x, y, "right");
  }
};

export function drawFilmScene(g, moment, me, cats, time) {
  g.save();
  g.beginPath();
  g.rect(0, 0, W, H);
  g.clip();
  (SCENES[moment.id] || SCENES.corners)(g, moment, me, time, cats);
  g.restore();
}

// Một khung phim 240 × 180: viền đục lỗ, cảnh phóng 2 lần.
export function drawFilmFrame(g, moment, me, cats, time) {
  px(g, "#0b0a10", 0, 0, 240, 180);
  const roll = time ? Math.round(time * 14) % 16 : 0;
  for (let x = -16; x < 256; x += 16) {
    px(g, "#e9e2cf", x - roll, 3, 8, 5);
    px(g, "#e9e2cf", x - roll, 172, 8, 5);
  }
  g.save();
  g.translate(0, 10);
  g.scale(2, 2);
  drawFilmScene(g, moment, me, cats, time);
  g.restore();
}

// ---- Ảnh kỷ niệm 1080 × 1920 ----
function wrap(g, text, width, maxLines) {
  const lines = [];
  let line = "";
  for (const word of text.split(" ")) {
    // Một từ dài hơn cả dòng thì phải bẻ, nếu không sẽ tràn ra ngoài khung.
    for (const part of g.measureText(word).width > width ? word.match(/.{1,24}/gu) : [word]) {
      const next = line ? `${line} ${part}` : part;
      if (line && g.measureText(next).width > width) { lines.push(line); line = part; }
      else line = next;
    }
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) {
    lines.length = maxLines;
    lines[maxLines - 1] = lines[maxLines - 1].replace(/.?$/u, "…");
  }
  return lines;
}

// Khung giấy chung của các tấm ảnh 9:16: nền, viền, tiêu đề, ngày. Bên trong tính theo 360 × 640.
function photoSheet(title, date) {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1920;
  const g = canvas.getContext("2d");
  g.scale(3, 3);
  g.imageSmoothingEnabled = false;
  const theme = WINTER
    ? { back: "#16264a", dot: "#2c4a78", card: "#fff7e6", rim: "#c62f3a", ink: "#1b2d5a", soft: "#52658c" }
    : { back: "#2c5a3b", dot: "#3f7a4d", card: "#fff3d2", rim: "#b6753e", ink: "#43240f", soft: "#80603c" };
  px(g, theme.back, 0, 0, 360, 640);
  for (let i = 0; i < 90; i++) px(g, theme.dot, (i * 83 + 11) % 360, (i * 139 + 7) % 640, i % 4 ? 2 : 3, i % 4 ? 2 : 3);
  px(g, INK, 17, 35, 326, 570); px(g, theme.rim, 20, 38, 320, 564); px(g, theme.card, 24, 42, 312, 556);

  const text = (value, x, y, size, color = theme.ink, align = "center", width = 288) => {
    g.fillStyle = color;
    g.font = `bold ${size}px ${FONT}`;
    g.textAlign = align;
    g.fillText(value, x, y, width);
  };
  text(title, 180, 72, 22);
  if (date) text(date.toLocaleDateString("vi-VN"), 180, 90, 11, theme.soft);
  return { canvas, g, theme, text };
}

// Ảnh trong sân tuyết: khách, bạn tuyết và Nam đúng như lúc chụp. Tên trống nghĩa là khách chọn ẩn.
export function makeSnowmanPhoto({ friend, guest, name }) {
  const { canvas, g, theme, text } = photoSheet(SNOWMAN_COPY.title);
  px(g, INK, 33, 91, 294, 404); px(g, "#ffffff", 35, 93, 290, 400);
  g.save();
  g.translate(40, 98);
  g.scale(4 / 3, 4 / 3);
  drawSnowScene(g, 210, 285, { ts: timeStateAt(friend.at), friend: { ...friend, heart: 1 }, me: friend.me, together: 1 });
  g.restore();
  g.font = `bold 17px ${FONT}`;
  let y = 522;
  for (const line of name ? wrap(g, name, 280, 2) : []) { text(line, 180, y, 17); y += 20; }
  if (guest) { g.font = `bold 12px ${FONT}`; for (const line of wrap(g, guest, 280, 2)) { text(line, 180, y, 12, theme.soft); y += 14; } }
  text(`${friend.at.toLocaleDateString("vi-VN")} · ${SNOWMAN_COPY.photoFooter}`, 180, 588, 11, theme.soft);
  return canvas;
}

export function makeKeepsakePhoto({ appearance, moments, cats, name, tarot, wish }) {
  const { canvas, g, theme, text } = photoSheet(FAREWELL_COPY.photoTitle, new Date());

  // Tấm ảnh chụp chung: khách, Nam và những bé mèo đã gặp
  px(g, INK, 33, 101, 294, 198); px(g, "#ffffff", 35, 103, 290, 194);
  g.save();
  g.beginPath();
  g.rect(40, 108, 280, 184);
  g.clip();
  g.translate(40, 108);
  g.scale(2, 2);
  g.drawImage(mapCache, 380, 104, 140, 92, 0, 0, 140, 92);
  const night = getTimeState().nightFactor > 0.55;
  if (night) px(g, "rgba(16, 24, 64, 0.36)", 0, 0, 140, 92);
  const crowd = cats.length ? 54 : 62;
  hero(g, appearance, 58, crowd);
  hero(g, NAM_APPEARANCE, 84, crowd);
  cats.forEach((id, i) => cat(g, id, Math.round(70 + (i - (cats.length - 1) / 2) * 30), 84, i % 2 ? -1 : 1, 0));
  g.restore();

  text(name ? FAREWELL_COPY.photoLead(name) : FAREWELL_COPY.lead, 180, 324, 14);
  let y = 350;
  for (const moment of moments) {
    const [icon, line] = describeMoment(moment);
    text(icon, 42, y, 14, theme.ink, "left", 24);
    text(line, 66, y, 12.5, theme.ink, "left", 256);
    y += 25;
  }
  if (!moments.length) {
    text(FAREWELL_COPY.quietVisit, 180, y, 12.5);
    y += 25;
  }
  g.font = `bold 11px ${FONT}`;
  const notes = [
    ...(tarot ? wrap(g, FAREWELL_COPY.tarotLine(tarot), 276, 1) : []),
    ...(wish ? wrap(g, FAREWELL_COPY.wishLine(wish), 276, 3) : [])
  ];
  if (notes.length) {
    y = Math.max(y + 2, 372);
    px(g, theme.rim, 42, y - 12, 276);
    for (const line of notes) { y += 5; text(line, 180, y, 11, theme.soft); y += 11; }
  }
  // Chuyến ghé ngắn còn nhiều chỗ trống: đóng thêm dấu cổng vườn hẹn gặp lại.
  if (y < 452) {
    g.save();
    g.translate(180, 548);
    g.scale(1.6, 1.6);
    drawGate(g, { x: 0, y: 0 }, false);
    g.restore();
    text(FAREWELL_COPY.seeYou, 180, 570, 12);
  }
  text(FAREWELL_COPY.photoFooter, 180, 588, 11, theme.soft);
  return canvas;
}

export function describeMoment(moment) {
  const describe = FAREWELL_COPY.moments[moment.id];
  return describe ? describe(moment) : FAREWELL_COPY.moments.corners({ count: 1 });
}
