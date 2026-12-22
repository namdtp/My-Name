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

// Mọi thứ về vị trí đồ vật nằm ở đây; vẽ, va chạm, chỗ chạm và cuộn phim đều đọc từ bảng này.
//   x, y   giữa chân đồ vật        box    khung hình vẽ [trái, trên, phải, dưới]
//   solid  phần chắn đường         pt, r  tâm và bán kính bấm A
//   stand  chỗ khách đứng khi chạm vào món đó        tap  vùng chạm, nếu khác `box`
export const ROOM_LAYOUT = {
  tv:        { x: 160, y: 114, box: [130, 62, 190, 114],  solid: [130, 98, 190, 114],  pt: [160, 114], stand: [160, 126], r: 34 },
  desk:      { x: 74,  y: 148, box: [50, 102, 98, 148],   solid: [30, 98, 98, 148],    pt: [74, 148],  stand: [76, 160],  r: 32, tap: [40, 56, 98, 150] },
  telescope: { x: 242, y: 148, box: [226, 104, 258, 148], solid: [230, 98, 290, 148],  pt: [242, 150], stand: [240, 162], r: 32, tap: [226, 56, 282, 150] },
  bookshelf: { x: 36,  y: 198, box: [22, 136, 50, 198],   solid: [8, 140, 50, 198],    pt: [40, 200],  stand: [44, 212],  r: 34 },
  aquarium:  { x: 280, y: 198, box: [261, 144, 299, 198], solid: [261, 140, 312, 198], pt: [278, 200], stand: [274, 212], r: 34 },
  arcade:    { x: 78,  y: 258, box: [64, 200, 92, 258],   solid: [64, 238, 92, 258],   pt: [78, 260],  stand: [84, 270],  r: 34 },
  todolist:  { x: 242, y: 256, box: [228, 214, 256, 256], solid: [230, 248, 254, 256], pt: [242, 258], stand: [236, 268], r: 32 },
  sofa:      { x: 160, y: 216, box: [128, 184, 192, 216], solid: [128, 174, 192, 216], pt: [160, 206], stand: [204, 206], r: 46, tap: [128, 144, 192, 218] },
  exit:      { x: 160, y: 288, box: [142, 270, 178, 294], pt: [160, 284], stand: [160, 278], r: 22 }
};

// Đồ trang trí: chỉ chắn đường, không bấm được.
export const ROOM_DECOR = {
  table: { x: 160, y: 172, box: [140, 146, 180, 172], solid: [140, 156, 180, 172] },
  coat:  { x: 103, y: 288, box: [92, 242, 114, 290],  solid: [98, 281, 110, 290] },
  ...(WINTER ? {
    hearth: { x: 116, y: 108, box: [103, 58, 129, 108],  solid: [103, 98, 129, 108] },
    tree:   { x: 208, y: 112, box: [191, 56, 225, 114],  solid: [195, 98, 221, 112] }
  } : {
    fern:   { x: 115, y: 110, box: [101, 68, 129, 111],  solid: [108, 98, 122, 110] },
    ficus:  { x: 206, y: 110, box: [192, 64, 220, 111],  solid: [199, 98, 213, 110] }
  })
};

export const ROOM_SOLIDS = Object.values({ ...ROOM_LAYOUT, ...ROOM_DECOR })
  .filter((p) => p.solid)
  .map(({ solid: [x0, y0, x1, y1] }) => ({ x0, y0, x1, y1 }));

// Lòng kính bể cá, nơi cá bơi và thức ăn rơi.
export const ROOM_TANK = { x: 263, y: 150, w: 34, h: 23 };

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
    { id: "scope",  x: 206, y: 138 },
    { id: "arcade", x: 126, y: 248 }
  ]
};
