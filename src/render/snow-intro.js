// "Ơ, nó chọn sốp rồi" — vẽ theo đồng hồ của màn tuyết. Không di chuyển
// nhân vật thật hay cộng quãng lăn vào bản nháp trong lúc kể chuyện.
import { smoothStep } from "../core/frame-rate.js";
import { NAM_APPEARANCE } from "../data/content.js";
import { SNOW_YARD } from "../data/world.js";
import { SNOW_TUNE } from "../game/snowman.js";
import { drawCharacterSprite } from "./character.js";
import { makeOffscreen } from "./terrain.js";
import { snowBall, snowShadow } from "./snowman.js";

const { ballStart: ball, guestStart: guest } = SNOW_YARD;
const { impact, chosen, seconds } = SNOW_TUNE.intro;
const landingX = ball.x + 56;
const phase = (t, from, to) => Math.min(1, Math.max(0, (t - from) / (to - from)));
const mix = (a, b, t) => a + (b - a) * t;
const pixel = (g, x, y, w, h, color) => {
  g.fillStyle = color;
  g.fillRect(Math.round(x), Math.round(y), w, h);
};

// Cùng một vầng sáng cho sao đang bay và ánh phản chiếu trên nền tuyết.
let halo;
function star(g, x, y, r) {
  if (!halo) {
    halo = makeOffscreen(64, 64);
    const layer = halo.getContext("2d");
    const gold = layer.createRadialGradient(32, 32, 1, 32, 32, 32);
    gold.addColorStop(0, "#fff3b6");
    gold.addColorStop(0.36, "#ffb73e77");
    gold.addColorStop(1, "#ff995000");
    layer.fillStyle = gold;
    layer.fillRect(0, 0, 64, 64);
  }
  x = Math.round(x);
  y = Math.round(y);
  r = Math.round(r);
  if (!r) return;
  g.drawImage(halo, x - r * 3, y - r * 3, r * 6, r * 6);
  for (let i = -r; i <= r; i++) {
    const half = Math.round(r * 0.8 * (1 - Math.sqrt(Math.abs(i) / r)) ** 2);
    pixel(g, x - half - 1, y + i, 2 * half + 3, 1, "#e48a36");
    pixel(g, x - half, y + i, 2 * half + 1, 1, "#ffda64");
  }
  pixel(g, x - 1, y - r / 2, 3, r + 1, "#fffde4");
  pixel(g, x - r / 2, y - 1, r + 1, 3, "#fffde4");
}

// Một vòng lượn trên rặng thông rồi lao xuống cạnh Nam.
function flight(t) {
  const x = 196, y = 60;
  if (t < 1) {
    const k = phase(t, 0.18, 1);
    return [mix(38, x, k * k * (2 - k)), mix(34, y, smoothStep(k)) - 12 * Math.sin(k * Math.PI) ** 2];
  }
  if (t < 1.75) {
    const a = (t - 1) / 0.75 * 2 * Math.PI;
    return [x + 27 * Math.sin(a), y + 27 * (1 - Math.cos(a))];
  }
  const u = phase(t, 1.75, impact);
  return [mix(x, landingX, u) + 105 * u * (1 - u), mix(y, ball.y, u * u)];
}

function shootingStar(g, t) {
  for (let i = 50; i >= 1; i--) {
    const past = t - i * 0.017;
    if (past < 0.2 || past > impact) continue;
    const [x, y] = flight(past);
    const size = i < 10 ? 4 : i < 26 ? 3 : 2;
    g.globalAlpha = (51 - i) / 52;
    pixel(g, x - 1, y - 1, size, size, i < 14 ? "#fff3b0" : "#ffb255");
    const dx = Math.cos(i * 4) * i * 0.42, dy = Math.sin(i * 7) * i * 0.56;
    pixel(g, x + dx, y + dy, 2, 2, "#fff9ee");
    if (i % 9 === 0) {
      pixel(g, x + dx - 2, y + dy, 6, 1, "#fff9ee");
      pixel(g, x + dx, y + dy - 2, 1, 6, "#fff9ee");
    }
  }
  g.globalAlpha = 1;
  if (t < impact) {
    const [x, y] = flight(t);
    star(g, x, y, 8 + 5 * Math.sin(Math.PI * phase(t, 0, 0.65)) + 2 * phase(t, 1.75, impact));
  }
}

function walk(g, appearance, dir, x, y, end, u, fade) {
  const k = smoothStep(u);
  const stride = Math.sin(k * 6 * Math.PI);
  for (let i = 0; i < 6 * k; i++) {
    const step = i / 6, side = i % 2 ? 2 : -2;
    const sx = mix(x, end.x, step), sy = mix(y, end.y, step) + 5 + side;
    g.globalAlpha = fade * 0.75;
    pixel(g, sx, sy, 5, 2, "#899fcc");
    pixel(g, sx, sy + 2, 5, 1, "#f4faff");
  }
  g.globalAlpha = 1;
  drawCharacterSprite(g, Math.round(mix(x, end.x, k)), Math.round(mix(y, end.y, k)), {
    appearance, dir, legSwing: Math.round(stride * 2), armSwing: Math.round(stride * 2),
    bob: Math.round(Math.abs(stride) * 2), shadowColor: "rgba(40,56,104,0.3)"
  });
}

function firstBall(g, t) {
  const age = t - impact;
  const roll = smoothStep(phase(t, impact + 0.1, chosen - 0.15));
  const x = Math.round(mix(landingX, ball.x, roll));
  const r = Math.round(mix(4, SNOW_TUNE.balls[0].r0, roll));
  const hop = age < 0.55 ? 4 * 19 * (age / 0.55) * (1 - age / 0.55) : 0;
  const y = Math.round(ball.y - r + 2 - hop);
  g.globalAlpha = 1 - smoothStep(phase(t, chosen, seconds));
  pixel(g, x, ball.y, landingX - x, 2, "#b4c5e5");
  g.globalAlpha = 1;
  snowShadow(g, x, ball.y, 2 * r + 2);
  snowBall(g, x, y, r);
  const angle = (landingX - x) / 5.5;
  pixel(g, x + Math.cos(angle) * r * 0.55, y - Math.sin(angle) * r * 0.55, 2, 2, "#adc1e7");
  if (age < 0.8) {
    const u = age / 0.8;
    for (let i = 0; i < 24; i++) {
      const dx = ((i * 17) % 47 - 23) * 1.6;
      const height = 8 + (i * 13) % 32;
      const size = Math.ceil((1 - u) * (2 + i % 4));
      pixel(g, landingX + dx * u, ball.y - 4 * height * u * (1 - u), size, size, i % 3 ? "#ffffff" : "#8ca7da");
    }
  }
  // Đốm sáng rời quả cầu, đậu trên mũ khách rồi tan ra.
  if (t > chosen - 0.5) {
    const u = smoothStep(phase(t, chosen - 0.5, chosen + 0.42));
    const sx = mix(x, guest.x, u), sy = mix(y, guest.y - 40, u) - Math.sin(Math.PI * u) * 23;
    const fade = 1 - smoothStep(phase(t, chosen + 0.85, seconds - 0.15));
    g.globalAlpha = fade;
    star(g, sx, sy, 2 + 5 * u);
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 + t * 0.7, radius = u * (11 + (1 - fade) * 14);
      pixel(g, sx + Math.cos(a) * radius, sy + Math.sin(a) * radius, 2, 2, i % 2 ? "#ffad35" : "#ffffff");
    }
    g.globalAlpha = 1;
  }
}

export function drawSnowIntro(g, t, me, nam, w, h, night) {
  const shade = 1 - smoothStep(phase(t, chosen, seconds));
  const left = (SNOW_YARD.w - w) / 2, top = (SNOW_YARD.h - h) / 2;
  g.globalAlpha = shade * (0.035 + 0.14 * night);
  pixel(g, left, top, w, h, "#1e2458");
  g.globalAlpha = shade * 0.85;
  for (let i = 0; i < 72; i++) {
    const size = i % 3 ? 1 : 2;
    const x = (i * 97 + Math.sin(t + i) * 6 + 640) % 640 - 160;
    const y = (i * 53 + t * (12 + size * 10)) % 384 - 32;
    pixel(g, x, y, size, size, "#fff");
  }
  g.globalAlpha = 1;
  walk(g, me, "right", 65, 201, guest, phase(t, 0.25, 1.75), shade);
  walk(g, NAM_APPEARANCE, "left", 252, 183, nam, phase(t, 1.95, chosen), shade);
  if (t < impact + 0.86) shootingStar(g, t);
  if (t >= impact) firstBall(g, t);
  // Nam khựng lại khi quả cầu tự lăn đi.
  if (t > impact && t < impact + 0.65) {
    const u = (t - impact) / 0.65;
    const k = smoothStep(phase(t, 1.95, chosen));
    const x = mix(252, nam.x, k), y = mix(183, nam.y, k) - 43 - Math.sin(u * Math.PI) * 5;
    pixel(g, x - 2, y - 7, 5, 10, "#482745");
    pixel(g, x - 1, y - 6, 3, 8, "#ffdc68");
    pixel(g, x - 2, y + 4, 5, 5, "#482745");
    pixel(g, x - 1, y + 5, 3, 3, "#ffdc68");
  }
}
