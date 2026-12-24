import { WINTER } from "./season.js";
export const WORLD_W = 640;
export const WORLD_H = 384;
export const ROOM_W = 320;
export const ROOM_H = 320;
export const TILE = 32;
export const STORAGE_KEY = "nam_garden_v2_state";
export const LEGACY_STORAGE_KEY = "minh_farm_v1_1_state";
export const REDUCED_MOTION = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// All pond coordinates use the outdoor map's logical pixels.
export const POND = {
  id: "pond", tx: 11, ty: 6, tw: 5, th: 3.5, solid: true, isPond: true,
  doorX: 448, doorY: 190, cx: 432, cy: 248, rx: 71, ry: 45,
  seats: [329, 361], seatY: 200
};

export function atParasol(x, y) {
  const mid = (POND.seats[0] + POND.seats[1]) / 2;
  return Math.abs(x - mid) <= 40 && y >= POND.seatY - 63 && y <= POND.seatY + 8;
}

export function pondDistance(x, y) {
  const dx = x - POND.cx, dy = y - POND.cy;
  const radius = Math.hypot(dx / POND.rx, dy / POND.ry);
  return radius <= 1 ? 0 : Math.hypot(dx, dy) * (1 - 1 / radius);
}

export const BUILDINGS = [
  { id: "home",  tx: 2,  ty: 1, tw: 4, th: 3, solid: true,  doorX: 128, doorY: 144 },
  { id: "shop",  tx: 9,  ty: 1, tw: 4, th: 3, solid: true,  doorX: 352, doorY: 144 },
  { id: "board", tx: 15, ty: 2, tw: 2, th: 2, solid: true,  doorX: 512, doorY: 144 },
  { id: "crops", tx: 3,  ty: 7, tw: 5, th: 3, solid: false, doorX: 176, doorY: 206 },
  { id: "mail",  tx: 16, ty: 8, tw: 1, th: 1, solid: true,  doorX: 528, doorY: 306 },
  POND
];

export const TREES = [
  // Hero 16-bit apple oak centerpiece between home & shop
  { x: 240, y: 102, kind: "oak" },
  // Left & right woodland pine framing (inspired by 16-bit SNES borders)
  { x: 24,  y: 62,  kind: "pine" },
  { x: 22,  y: 138, kind: "pine" },
  { x: 24,  y: 218, kind: "pine" },
  { x: 24,  y: 304, kind: "pine" },
  { x: 26,  y: 366, kind: "pine" },
  { x: 612, y: 60,  kind: "pine" },
  { x: 614, y: 124, kind: "pine" },
  { x: 610, y: 228, kind: "pine" },
  { x: 612, y: 306, kind: "pine" },
  { x: 606, y: 366, kind: "pine" },
  // Upper woodland accents between buildings
  { x: 448, y: 84,  kind: "pine" },
  { x: 576, y: 80,  kind: "pine" },
  // Cozy pixel shrubs along margins (never blocking secrets or doors)
  { x: 64,  y: 184, kind: "bush" },
  { x: 146, y: 362, kind: "bush" },
  { x: 344, y: 358, kind: "bush" },
  { x: 564, y: 356, kind: "bush" }
];

// ---- Phòng lục giác trong nhà Nam (khung 320 × 320) ----
// Sàn: cạnh trên y = top, hai góc nhọn y = mid, cạnh dưới y = bottom. Tường sau cao `wall`.
export const ROOM_HEX = { cx: 160, half: 76, slant: 74, top: 98, mid: 194, bottom: 290, wall: 68 };

// Nửa bề ngang sàn tại hàng y.
export function roomHalfWidth(y) {
  const h = ROOM_HEX;
  return h.half + h.slant * (1 - Math.abs(y - h.mid) / (h.mid - h.top));
}

// Chân tường phía sau tại cột x.
export function roomBackY(x) {
  const h = ROOM_HEX;
  return h.top + Math.max(0, Math.abs(x - h.cx) - h.half) * (h.mid - h.top) / h.slant;
}

// Đồ tựa lưng vào tường chéo: mặt trước song song với tường, cách tường một khoảng sâu [ngang, dọc].
const leaning = (side, x0, x1, h, rest) => {
  const inner = side === "left" ? x0 : x1 - 1, outer = side === "left" ? x1 - 1 : x0, p = { side, x0, x1, h, depth: [8, 6], ...rest };
  const low = propFloor(p, inner), high = propFloor(p, outer), [d] = p.depth;
  return { ...p, x: (x0 + x1) / 2, y: low - 12, box: [side === "left" ? x0 - d : x0, high - h, side === "left" ? x1 : x1 + d, low] };
};
export function propFloor(p, x) {
  return p.side ? Math.round(roomBackY(x + (p.side === "left" ? -1 : 1) * p.depth[0]) + p.depth[1]) : p.box[3];
}
// Khoảng [trên, dưới] mà hình của một món chiếm tại cột x, hoặc null.
export function propColumn(p, x) {
  if (!p.side) return x >= p.box[0] && x < p.box[2] ? [p.box[1], p.box[3]] : null;
  return x >= p.x0 && x < p.x1 ? [propFloor(p, x) - p.h, propFloor(p, x)] : null;
}

// Mọi thứ về vị trí đồ vật nằm ở đây; vẽ, va chạm, chỗ chạm và cuộn phim đều đọc từ bảng này.
//   x, y   giữa chân đồ vật        box    khung hình vẽ [trái, trên, phải, dưới]
//   solid  phần chắn đường         pt, r  tâm và bán kính bấm A
//   stand  chỗ khách đứng khi chạm vào món đó        tap  vùng chạm, nếu khác `box`
// leaning(tường, cột trái, cột phải, chiều cao, ...) dành cho món tựa tường chéo; phần chắn đường tự tính.
export const ROOM_LAYOUT = {
  tv:        { x: 156, y: 114, box: [126, 62, 186, 114],  solid: [126, 98, 186, 114],  pt: [156, 114], stand: [156, 126], r: 34 },
  arcade:    { x: 208, y: 116, box: [194, 58, 222, 116],  solid: [194, 98, 222, 116],  pt: [208, 118], stand: [208, 128], r: 34 },
  desk:      leaning("left", 54, 94, 46,   { pt: [88, 151],  stand: [101, 156], r: 32, tap: [50, 78, 96, 152], depth: [14, 10] }),
  bookshelf: leaning("left", 18, 45, 62,   { pt: [42, 192],  stand: [50, 196],  r: 34, tap: [10, 118, 46, 198] }),
  aquarium:  leaning("right", 264, 302, 54, { pt: [278, 200], stand: [270, 202], r: 34, tap: [264, 112, 310, 200] }),
  telescope: { x: 246, y: 154, box: [230, 110, 262, 154], solid: [230, 98, 264, 154],  pt: [246, 156], stand: [244, 168], r: 32, tap: [226, 60, 264, 156] },
  todolist:  { x: 242, y: 256, box: [228, 214, 256, 256], solid: [230, 248, 254, 256], pt: [242, 258], stand: [236, 268], r: 32 },
  sofa:      { x: 160, y: 216, box: [128, 184, 192, 216], solid: [128, 174, 192, 216], pt: [160, 206], stand: [204, 206], r: 46, tap: [128, 144, 192, 218] },
  exit:      { x: 160, y: 288, box: [142, 270, 178, 294], pt: [160, 284], stand: [160, 278], r: 22 }
};

// Đồ trang trí: chỉ chắn đường, không bấm được.
export const ROOM_DECOR = {
  chair: { x: 86, y: 152, box: [78, 131, 94, 152], solid: [80, 144, 92, 152] },
  table: { x: 160, y: 172, box: [140, 146, 180, 172], solid: [140, 156, 180, 172] },
  coat:  { x: 103, y: 288, box: [92, 242, 114, 290],  solid: [98, 281, 110, 290] },
  ...(WINTER ? {
    hearth: { x: 112, y: 108, box: [99, 58, 125, 108],   solid: [99, 98, 125, 108] },
    tree:   { x: 74,  y: 256, box: [57, 200, 91, 258],   solid: [62, 246, 88, 256] }
  } : {
    fern:   { x: 111, y: 110, box: [97, 68, 125, 111],   solid: [104, 98, 118, 110] },
    ficus:  { x: 74,  y: 257, box: [60, 211, 88, 258],   solid: [67, 248, 81, 257] }
  })
};

// Món nhỏ để nghịch: chạm vào là có một cử động ngắn và một câu của Nam. Nút A chỉ nhận chúng khi khách
// không đứng gần món nào trong ROOM_LAYOUT; ba bức tranh treo sau đồ khác nên chỉ chạm hoặc bấm chuột (không có pt).
//   pic    góc trên trái của hình trên tường        box  vùng chạm
export const ROOM_TOYS = {
  picCats:     { sprite: "cats",     pic: [92, 38],  box: [88, 22, 132, 60],  stand: [112, 122] },
  picGarden:   { sprite: "garden",   pic: [139, 38], box: [134, 22, 178, 60], stand: [156, 126] },
  picMountain: { sprite: "mountain", pic: [191, 38], box: [186, 22, 230, 58], stand: [208, 128] },
  catBed:      { at: [259, 207], box: [260, 198, 298, 238], pt: [254, 223], stand: [252, 226], r: 18 },
  ...(WINTER ? {
    hearth: { box: ROOM_DECOR.hearth.box, pt: [112, 116], stand: [112, 121], r: 22 },
    tree:   { box: ROOM_DECOR.tree.box,   pt: [94, 250],  stand: [100, 237], r: 22 }
  } : {})
};

// Mặt trước nằm chéo được chia thành các lát dọc hẹp để va chạm bám đúng theo tường.
function solidsOf(p) {
  if (!p.side) return p.solid ? [p.solid] : [];
  const [l, , r] = p.box, slices = [];
  for (let x = l; x < r; x += 4) {
    const end = Math.min(r, x + 4), at = Math.min(p.x1 - 1, Math.max(p.x0, p.side === "left" ? x : end - 1));
    slices.push([x, ROOM_HEX.top, end, propFloor(p, at)]);
  }
  return slices;
}
export const ROOM_SOLIDS = Object.values({ ...ROOM_LAYOUT, ...ROOM_DECOR })
  .flatMap(solidsOf)
  .map(([x0, y0, x1, y1]) => ({ x0, y0, x1, y1 }));

// Lòng kính bể cá, tính từ góc trên trái của hình bể khi chưa xoay theo tường.
export const ROOM_TANK = { x: 2, y: 6, w: 34, h: 23 };

export const ROOM_ACTORS = {
  ...Object.fromEntries(Object.entries(ROOM_LAYOUT).map(([kind, p]) => [kind, { x: p.pt[0], y: p.pt[1], standX: p.stand[0], standY: p.stand[1] }])),
  nam:   { x: 196, y: 240 },
  enter: { x: 160, y: 256 }
};
// Hai người ngồi quay lưng về phía người xem, mặt hướng tivi.
Object.assign(ROOM_ACTORS.sofa, { seatPlayerX: 148, seatNamX: 172, seatY: 194 });

// Cổng "Ra về" ở mép nam. (x, y) là giữa chân cổng, doorY là chỗ khách đứng.
export const GATE = { x: 308, y: 378, doorX: 308, doorY: 334 };

// Những chỗ chiếc hộp đồ cũ có thể hiện ra (src/game/old-box.js).
export const OLD_BOX_SPOTS = {
  outdoor_farm: [
    { id: "crops", x: 62,  y: 262 },
    { id: "board", x: 560, y: 190 },
    { id: "pond",  x: 340, y: 304 }
  ],
  room_home: [
    { id: "sofa",   x: 110, y: 198 },
    { id: "scope",  x: 218, y: 172 },
    { id: "coat",   x: 128, y: 250 }
  ]
};

// ---- Một người bạn mùa đông: chỗ đứng cạnh cây thông lớn và sân tuyết ----
export const SNOW_SPOT = {
  tree: { x: 240, y: 122, near: 62 },   // chỗ đứng trước gốc cây để nhận lời mời
  peek: { x: 203, y: 98 },              // Nam ló ra từ sau cây
  friend: { x: 274, y: 128, standX: 274, standY: 145 },
  visit: { left: { x: 253, y: 135 }, right: { x: 294, y: 134 } }, // chỗ mèo ghé chơi
  reach: 22,                            // trong vùng này nút A chọn cây hoặc bạn tuyết trước mèo
  solid: { x0: 265, y0: 123, x1: 283, y1: 131 },
  back: { x: 246, y: 149 },             // khách đứng đây khi từ sân về
  namHome: [{ x: 214, y: 140 }, { x: 196, y: 158 }, { x: 128, y: 158 }, { x: 128, y: 146 }]
};
// Sân tuyết dùng khung 320 × 320 ở giữa mọi cỡ màn hình. `field` là chỗ tâm quả cầu lăn được.
export const SNOW_YARD = {
  w: 320, h: 320, horizon: 112,
  field: { x0: 52, y0: 172, x1: 268, y1: 278 },
  walk: { x0: 14, y0: 142, x1: 306, y1: 306 },
  site: { x: 160, y: 142 }, wait: [{ x: 160, y: 142 }, { x: 206, y: 138 }, { x: 236, y: 136 }],
  ballStart: { x: 150, y: 226 }, guestStart: { x: 118, y: 228 }, namRest: { x: 262, y: 156 }
};
