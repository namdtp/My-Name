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

export const ROOM_ACTORS = {
  nam:       { x: 218, y: 186, talkX: 218, talkY: 186 },
  bookshelf: { x: 36,  y: 112, standX: 56,  standY: 126 },
  telescope: { x: 78,  y: 112, standX: 78,  standY: 130 },
  todolist:  { x: 157, y: 110, standX: 156, standY: 132 },
  sofa:      { x: 152, y: 114, standX: 152, standY: 136, seatPlayerX: 138, seatNamX: 166, seatY: 114 },
  aquarium:  { x: 233, y: 112, standX: 232, standY: 134 },
  arcade:    { x: 58,  y: 236, standX: 80,  standY: 232 },
  tv:        { x: 153, y: 244, standX: 153, standY: 214 },
  exit:      { x: 288, y: 192, standX: 286, standY: 192 },
  desk:      { x: 64,  y: 162, standX: 84,  standY: 164 }
};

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
    { id: "shelf",  x: 88,  y: 200 },
    { id: "arcade", x: 80,  y: 276 },
    { id: "tv",     x: 228, y: 216 }
  ]
};

export const ROOM_SOLIDS = [
  { x0: 24,  y0: 94,  x1: 48,  y1: 118 }, // Tall left bookshelf
  { x0: 68,  y0: 98,  x1: 88,  y1: 118 }, // Telescope right in front of window
  { x0: 110, y0: 92,  x1: 210, y1: 122 }, // Back-wall plush sofa & standing floor lamp
  { x0: 213, y0: 92,  x1: 253, y1: 120 }, // Top-right illuminated aquarium cabinet
  { x0: 24,  y0: 138, x1: 72,  y1: 184 }, // Left tidy work desk & stool
  { x0: 24,  y0: 210, x1: 68,  y1: 266 }, // Lower-left retro arcade cabinet & stool
  { x0: 124, y0: 158, x1: 182, y1: 188 }, // Center oak coffee table with mini chessboard
  { x0: 92,  y0: 236, x1: 214, y1: 278 }, // Bottom back-facing TV stand & two potted plants
  ...(WINTER ? [{ x0: 222, y0: 236, x1: 254, y1: 290 }] : []) // Christmas tree in the bottom-right corner
];
