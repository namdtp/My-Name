export const WORLD_W = 640;
export const WORLD_H = 384;
export const ROOM_W = 320;
export const ROOM_H = 320;
export const TILE = 32;
export const STORAGE_KEY = "nam_garden_v2_state";
export const LEGACY_STORAGE_KEY = "minh_farm_v1_1_state";
export const REDUCED_MOTION = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const BUILDINGS = [
  { id: "home",  tx: 2,  ty: 1, tw: 4, th: 3, solid: true,  doorX: 128, doorY: 144 },
  { id: "shop",  tx: 9,  ty: 1, tw: 4, th: 3, solid: true,  doorX: 352, doorY: 144 },
  { id: "board", tx: 15, ty: 2, tw: 2, th: 2, solid: true,  doorX: 512, doorY: 144 },
  { id: "crops", tx: 3,  ty: 7, tw: 5, th: 3, solid: false, doorX: 176, doorY: 206 },
  { id: "mail",  tx: 16, ty: 8, tw: 1, th: 1, solid: true,  doorX: 528, doorY: 306 },
  { id: "pond",  tx: 12, ty: 7, tw: 4, th: 3, solid: true,  doorX: 448, doorY: 214, isPond: true }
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
  nam:       { x: 86,  y: 138, talkX: 88,  talkY: 158 },
  todolist:  { x: 57,  y: 118, standX: 58, standY: 156 },
  telescope: { x: 142, y: 128, standX: 142, standY: 152 },
  bookshelf: { x: 197, y: 128, standX: 197, standY: 152 },
  aquarium:  { x: 251, y: 128, standX: 250, standY: 154 },
  piano:     { x: 68,  y: 210, standX: 68, standY: 234 },
  sofa:      { x: 171, y: 196, standX: 171, standY: 230, seatPlayerX: 158, seatNamX: 184, seatY: 191 },
  tv:        { x: 250, y: 204, standX: 250, standY: 228 },
  exit:      { x: 160, y: 274, standX: 160, standY: 268 }
};

export const ROOM_SOLIDS = [
  { x0: 42,  y0: 100, x1: 108, y1: 144 }, // Nam's tidy desk & stool
  { x0: 132, y0: 116, x1: 154, y1: 136 }, // Telescope right at the window
  { x0: 174, y0: 100, x1: 220, y1: 138 }, // Tidy walnut bookshelf
  { x0: 224, y0: 100, x1: 278, y1: 140 }, // Illuminated aquarium cabinet
  { x0: 42,  y0: 184, x1: 94,  y1: 224 }, // Upright piano
  { x0: 142, y0: 174, x1: 200, y1: 218 }, // Cozy sofa & chess coffee table
  { x0: 224, y0: 176, x1: 276, y1: 214 }  // Sleek TV media stand
];
