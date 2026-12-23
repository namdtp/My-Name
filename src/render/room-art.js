// Khung phòng lục giác của Nam: sàn, ba mảng tường, cửa ra và nền tĩnh. Đồ vật vẽ ở room-props.js.
import { makeOffscreen, hash2, INK_OUTLINE as INK } from "./terrain.js";
import { ROOM_W, ROOM_H, ROOM_HEX, ROOM_LAYOUT, ROOM_DECOR, ROOM_TOYS, roomBackY } from "../data/world.js";
import { WINTER, WINTER_PALETTE as WP } from "../data/season.js";
import { drawFlat, drawProp, drawPropShadow, drawRoomWindows, drawTvLive } from "./room-props.js";

const { cx, half, slant, top, mid, bottom, wall } = ROOM_HEX;
const LEFT = cx - half - slant, RIGHT = cx + half + slant;

// Mép sàn phía sau và phía trước tại cột x.
const roomBack = (x) => Math.round(roomBackY(x + 0.5));
const roomFront = (x) => top + bottom - roomBack(x);

// Đường bao phòng (tường và sàn), dùng cho lớp tối ban đêm.
export function roomPath(g) {
  g.beginPath();
  g.moveTo(cx - half, top - wall); g.lineTo(cx + half, top - wall); g.lineTo(RIGHT, mid - wall); g.lineTo(RIGHT, mid);
  g.lineTo(cx + half, bottom); g.lineTo(cx - half, bottom); g.lineTo(LEFT, mid); g.lineTo(LEFT, mid - wall);
  g.closePath();
}

// Bóng đèn nhấp nháy, sáng ở interior.js.
export const ROOM_LIGHTS = [];
export const BARE_WALL = {};

const OAK_POST = "#d29a5a";
const PLANKS = ["#c78b52", "#be8148", "#d1955c", "#c2854c", "#b87b44"];

function drawShell(g) {
  const r = (c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  r("#08070d", 0, 0, ROOM_W, ROOM_H);
  // Mặt cắt tường gỗ ôm quanh phòng; cạnh chéo dày hơn theo chiều dọc để nhìn đều tay.
  for (let x = LEFT - 6; x < RIGHT + 6; x++) {
    const side = x < cx - half || x >= cx + half, rim = side ? 8 : 5;
    const up = roomBack(x) - wall, down = roomFront(x);
    r("#140e12", x, up - rim - 1, 1, down - up + rim * 2 + 2);
    r("#8c5734", x, up - rim, 1, down - up + rim * 2);
    r("#c58a58", x, up - rim, 1, 2);
    r("#b57a4c", x, down + rim - 5, 1, 2);
    if (x === LEFT - 1 || x === RIGHT) r("#26160e", x, up, 1, down - up);
    else if (x >= LEFT && x < RIGHT) r("#26160e", x, up - 1, 1, down - up + 2);
  }
  for (let x = LEFT; x < RIGHT; x++) {
    const back = roomBack(x), front = roomFront(x), up = back - wall;
    // Tường: mảng trái hứng ít nắng hơn mảng phải, sọc gỗ thưa, nẹp trên và chân tường.
    const zone = x < cx - half ? 0 : x < cx + half ? 1 : 2;
    r(["#456f56", "#4f8063", "#578a6b"][zone], x, up, 1, wall);
    if ((x - LEFT) % 12 === 0) r(["#3d644d", "#477458", "#4e7e60"][zone], x, up, 1, wall);
    r("#35573f", x, up, 1, 4);
    if (hash2(x, 33) > 0.6) r("#3f674e", x, up + 4, 1, 2);
    r("#2b190f", x, back - 5, 1, 5);
    r(["#d2c4a4", "#e9dcbf", "#f0e5cb"][zone], x, back - 4, 1, 3);
    // Ván sàn dọc
    const col = Math.floor((x - LEFT) / 8), seam = (x - LEFT) % 8 === 0;
    let y = top - (col % 2) * 18 - (col % 3) * 9;
    for (let i = 0; y < front; i++) {
      const tall = 28 + Math.floor(hash2(col, i) * 16), from = Math.max(back, y), to = Math.min(front, y + tall);
      if (to > from) {
        r(seam ? "#7a4a26" : PLANKS[Math.floor(hash2(col * 3 + 7, i + 11) * 5)], x, from, 1, to - from);
        if ((x - LEFT) % 8 === 1) r("rgba(255, 235, 198, 0.16)", x, from, 1, to - from);
        if (y > back) r("#7a4a26", x, y);
      }
      y += tall;
    }
    r("rgba(32, 18, 10, 0.26)", x, back, 1, 4);
    r("rgba(32, 18, 10, 0.12)", x, back + 4, 1, 4);
  }
  for (const x of [cx - half, cx + half - 1]) r("#35573f", x, top - wall, 1, wall - 5); // góc hai mảng tường
}

function drawDoorway(g) {
  const r = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const [l, t, right] = ROOM_LAYOUT.exit.box, w = right - l;
  // Khoảng mở ra vườn ở cạnh dưới, thấy cỏ hoặc tuyết bên ngoài
  r("#140e12", l - 2, bottom - 1, w + 4, 8);
  r(OAK_POST, l - 1, bottom, 2, 6); r(OAK_POST, right - 1, bottom, 2, 6);
  r(WINTER ? WP.snow[2] : "#8ac95c", l + 1, bottom, w - 2, 6);
  r(WINTER ? WP.snow[0] : "#c8eb88", l + 1, bottom, w - 2, 2);
  // Thảm chùi chân
  r("rgba(38, 20, 10, 0.26)", l + 3, t + 2, w - 4, 17);
  r(WINTER ? WP.redDark : "#7c3f2c", l + 2, t, w - 4, 17);
  r(WINTER ? WP.red : "#b8654a", l + 3, t + 1, w - 6, 15);
  r(WINTER ? WP.cream : "#efe4c4", l + 5, t + 3, w - 10, 1); r(WINTER ? WP.cream : "#efe4c4", l + 5, t + 13, w - 10, 1);
}
function drawRug(g) {
  const r = (c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const x = 112, y = 136, w = 96, h = 92, [edge, line] = WINTER ? [WP.red, WP.green] : ["#c9774f", "#e0b06a"];
  for (let i = y + 2; i < y + h - 2; i += 3) { r("#efe6ce", x - 3, i, 3, 2); r("#efe6ce", x + w, i, 3, 2); }
  r("#bda986", x, y, w, h); r("#f5efe0", x + 1, y + 1, w - 2, h - 2);
  r(edge, x + 3, y + 3, w - 6, h - 6); r("#f5efe0", x + 5, y + 5, w - 10, h - 10); r(line, x + 7, y + 7, w - 14, h - 14); r("#f5efe0", x + 8, y + 8, w - 16, h - 16);
  for (let j = y + 12; j < y + h - 10; j += 6) for (let i = x + 12 + ((j / 6) % 2 | 0) * 4; i < x + w - 12; i += 8) r("#e2d3b2", i, j, 2, 2);
}

// Treo tranh sau cùng, khi tường đã có dây thông, để mảng tường trống chép lại được trọn vẹn.
function hangPictures(g) {
  for (const [kind, { sprite, pic }] of Object.entries(ROOM_TOYS)) {
    if (!pic) continue;
    const [x, y] = pic, wall = makeOffscreen(41, 25); // mảng tường trống, để che tranh cũ khi khung lắc
    wall.getContext("2d").drawImage(g.canvas, x - 3, y - 3, 41, 25, 0, 0, 41, 25);
    BARE_WALL[kind] = wall;
    drawFlat(g, sprite, x, y);
  }
}

function drawWallDecor(g) {
  const r = (c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  if (!WINTER) return;
  // Dây thông dọc ba mảng tường, nơ ở mỗi điểm treo
  for (let x = LEFT + 2; x < RIGHT - 2; x++) {
    const sag = Math.round(4 * Math.sin(Math.PI * ((x - LEFT) % 30) / 30)), y = roomBack(x) - wall + 1 + sag;
    r(WP.pine[0], x, y, 1, 4); r(x % 3 ? WP.pine[2] : WP.pine[3], x, y, 1, 3);
    if ((x - LEFT) % 10 === 5) ROOM_LIGHTS.push({ x, y: y + 4 });
  }
  for (let x = LEFT + 30; x < RIGHT - 4; x += 30) {
    const y = roomBack(x) - wall;
    r(INK, x - 4, y - 1, 9, 6); r(WP.red, x - 3, y, 3, 4); r(WP.red, x + 1, y, 3, 4); r(WP.gold, x - 1, y + 1, 2, 2);
  }
  // Thiệp treo dây trên tường phải, phía trên bể cá
  [["#c62f3a", WP.cream], [WP.cream, "#c62f3a"], ["#1f7a4d", WP.gold]].forEach(([card, mark], i) => {
    const x = 281 + i * 9, y = roomBack(x) - 47;
    for (let k = 0; k < 9; k++) r("#8a6a3a", x + k - 1, roomBack(x + k - 1) - 49);
    r(INK, x - 1, y - 1, 8, 11); r(card, x, y, 6, 9); r(mark, x + 2, y + 2, 2, 3); r(mark, x + 1, y + 6, 4, 1);
  });
  const [l, t] = ROOM_DECOR.tree.box;
  for (const [dx, dy] of [[6, 47], [14, 43], [22, 44], [28, 41], [10, 38], [18, 32], [25, 31], [11, 29], [16, 21], [21, 18], [13, 15], [18, 9]]) ROOM_LIGHTS.push({ x: l + dx, y: t + dy });
}

function buildRoomHomeCache() {
  const c = makeOffscreen(ROOM_W, ROOM_H), g = c.getContext("2d");
  drawShell(g);
  drawDoorway(g);
  drawWallDecor(g);
  hangPictures(g);
  drawRug(g);
  drawFlat(g, "catBed", ...ROOM_TOYS.catBed.at);
  drawFlat(g, "shoes", 186, 279);
  const props = Object.entries({ ...ROOM_LAYOUT, ...ROOM_DECOR }).filter(([kind]) => kind !== "exit").sort((a, b) => a[1].y - b[1].y);
  for (const [kind] of props) drawPropShadow(g, kind);
  // Có sẵn đồ trong nền để cuộn phim cắt cảnh được; lúc chơi interior.js vẽ lại đồ theo thứ tự trước sau.
  drawRoomWindows(g, { nightFactor: 0, period: "day" }, 0);
  for (const [kind] of props) drawProp(g, kind);
  drawTvLive(g, 0, 0);
  return c;
}

export const roomHomeCache = buildRoomHomeCache();
