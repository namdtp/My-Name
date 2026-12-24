import { REDUCED_MOTION } from "../data/world.js";

export const player = {
  x: 298,
  y: 192,
  w: 16,
  h: 14,
  speed: 112,
  dir: "down",
  walkPhase: 0,
  moving: false,
  seatedOnSofa: false,
  seatedByPond: false,
  target: null,      // { x, y, onArrive }
  tapPulse: null     // { x, y, life }
};

export const roomState = {
  tvChannel: 0,
  aquariumFeedCount: 0,
  aquariumFeedAt: -Infinity,
  swimTime: 0,
  feeding: 0,
  aquariumPellets: [],
  toys: {}, // món nhỏ -> { at: giây bấm gần nhất, count }
  // Quà dưới cây thông (tree-gift.js). openedAt: giây mở nắp; step: "" | "wait" | "come" | "hold"
  gift: { openedAt: Infinity, hugs: 0, step: "", t: 0, side: 1, x: 0, y: 0 }
};

export const namNpc = {
  x: 222,
  y: 196,
  dir: "right",
  walkPhase: 0,
  moving: false,
  path: [],
  goal: null,
  speech: null,
  speechTimer: 0
};

export function setNamRoomSpeech(text, durationSec = 3.4) {
  if (!text) return;
  namNpc.speech = String(text);
  namNpc.speechTimer = durationSec;
}

export function resetNamFollower(x = 222, y = 196, dir = "right") {
  namNpc.x = x;
  namNpc.y = y;
  namNpc.dir = dir;
  namNpc.walkPhase = 0;
  namNpc.moving = false;
  namNpc.path.length = 0;
  namNpc.goal = null;
  namNpc.speech = null;
  namNpc.speechTimer = 0;
}

export const pets = [
  {
    id: "sua",
    name: "Sữa",
    coat: "tabby", // Mèo mướp
    pitch: 1.05,
    x: 232,
    y: 162,
    dir: 1,
    state: "walk",
    timer: 2.2,
    targetX: 268,
    targetY: 164,
    followTimer: 0,
    walkPhase: 0,
    heartTimer: 0,
    lineIdx: 0,
    waypoints: [
      [156, 160], [228, 162], [276, 170], [240, 204], [192, 174]
    ]
  },
  {
    id: "muc",
    name: "Mực",
    coat: "black", // Mèo đen mắt vàng
    pitch: 0.85,
    x: 412,
    y: 162,
    dir: -1,
    state: "idle",
    timer: 1.8,
    targetX: 432,
    targetY: 166,
    followTimer: 0,
    walkPhase: 1.3,
    heartTimer: 0,
    lineIdx: 0,
    waypoints: [
      [394, 153], [410, 166], [454, 164], [496, 172], [465, 182]
    ]
  },
  {
    id: "husky",
    name: "Husky",
    coat: "gray_husky", // Mèo xám mắt xanh Husky
    pitch: 1.16,
    x: 306,
    y: 244,
    dir: 1,
    state: "walk",
    timer: 2.0,
    targetX: 338,
    targetY: 265,
    followTimer: 0,
    walkPhase: 2.6,
    heartTimer: 0,
    lineIdx: 0,
    waypoints: [
      [274, 232], [312, 246], [341, 267], [332, 294], [282, 298]
    ]
  },
  {
    id: "xam",
    name: "Xám",
    coat: "brown_tabby", // Mèo vằn nâu xám, ngực trắng, mắt hổ phách (theo ảnh mẫu)
    pitch: 0.97,
    x: 440,
    y: 330,
    dir: -1,
    state: "idle",
    timer: 1.4,
    targetX: 470,
    targetY: 340,
    followTimer: 0,
    walkPhase: 3.9,
    heartTimer: 0,
    lineIdx: 0,
    waypoints: [
      [384, 326], [430, 334], [486, 330], [452, 350], [410, 344]
    ]
  }
];

export const pet = pets[0];

export const particles = [];

export function spawnDust(x, y) {
  if (REDUCED_MOTION) return;
  particles.push({
    x: x + (Math.random() - 0.5) * 6,
    y: y + 4,
    vx: (Math.random() - 0.5) * 14,
    vy: -6 - Math.random() * 10,
    size: 3,
    color: "#efe0b4",
    life: 0.42,
    maxLife: 0.42
  });
}

export function spawnHearts(x, y) {
  for (let i = 0; i < 4; i++) {
    particles.push({
      x: x + (Math.random() - 0.5) * 14,
      y: y - 10,
      vx: (Math.random() - 0.5) * 16,
      vy: -24 - Math.random() * 14,
      kind: "heart",
      color: "#ff5c7a",
      life: 0.95,
      maxLife: 0.95
    });
  }
}

export function spawnBurst(x, y, colors, count = 18) {
  for (let i = 0; i < count; i++) {
    const ang = (Math.PI * 2 * i) / count + Math.random() * 0.3;
    const spd = 28 + Math.random() * 68;
    particles.push({
      x, y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - 14,
      gravity: 65,
      size: 3,
      color: colors[i % colors.length],
      life: 0.85 + Math.random() * 0.45,
      maxLife: 1.2
    });
  }
}

export function launchCelebrationFireworks() {
  const spots = [
    [160, 120], [320, 100], [480, 130], [240, 210], [410, 200]
  ];
  const palette = ["#ffe066", "#ff758f", "#7bf1a8", "#70d6ff", "#ffffff"];
  spots.forEach(([fx, fy], idx) => {
    setTimeout(() => spawnBurst(fx, fy, palette, 22), idx * 180);
  });
}
