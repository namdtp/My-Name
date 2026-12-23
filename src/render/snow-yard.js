import { ctx } from "../core/canvas.js";
import { camera, isMobileView } from "../core/layout.js";
import { progress } from "../core/profile.js";
import { NAM_APPEARANCE, SNOWMAN_COPY as COPY } from "../data/content.js";
import { SNOW_SPOT, SNOW_YARD, REDUCED_MOTION } from "../data/world.js";
import { currentScene, sceneFade } from "../game/scene-state.js";
import { player, particles } from "../game/entities.js";
import { snowman, SNOW_TUNE, ballRadius, ballRatio } from "../game/snowman.js";
import { yard, spot, aimOffset, peekLine } from "../game/snow-yard.js";
import { visit, visitPose } from "../game/cat-visit.js";
import { INK_OUTLINE as INK, mapCache, makeOffscreen } from "./terrain.js";
import { drawCharacterSprite } from "./character.js";
import { drawSnowIntro } from "./snow-intro.js";
import { drawPlayer } from "./avatars.js";
import { drawDestination } from "./feedback.js";
import { treeLights, drawXmasTree } from "./buildings.js";
import { drawYardBackdrop, YARD_ORIGIN } from "./snow-sky.js";
import { drawSnowScene, drawFriend, drawFriendSmall, rollingBall, snowBall, pixelHeart } from "./snowman.js";
import { smoothStep } from "../core/frame-rate.js";
import { getTimeState } from "./sky.js";

const px = (g, color, x, y, w = 1, h = 1) => { g.fillStyle = color; g.fillRect(x, y, w, h); };

function drawNam(actor, wave = 0, timeSec = 0) {
  const x = Math.round(actor.x), y = Math.round(actor.y);
  const swing = actor.moving && !REDUCED_MOTION ? Math.sin(actor.walkPhase * 10) : 0;
  drawCharacterSprite(ctx, x, y, { dir: actor.dir, bob: Math.round(Math.abs(swing) * 2), legSwing: Math.round(swing * 2), armSwing: Math.round(swing * 1.5), appearance: NAM_APPEARANCE, shadowColor: "rgba(40, 56, 104, 0.3)" });
  if (wave > 0) { // tay phải giơ lên vẫy
    const s = REDUCED_MOTION ? 0 : Math.round(Math.sin(timeSec * 12) * 2);
    px(ctx, INK, x + 6 + s, y - 22, 5, 13); px(ctx, "#fff3d6", x + 7 + s, y - 17, 3, 7); px(ctx, "#ffd2a6", x + 7 + s, y - 21, 3, 4);
  }
}

function bubble(text, x, y) {
  const lines = text.split("\n");
  ctx.save();
  ctx.font = "600 8.5px 'IBM Plex Mono', monospace";
  const w = Math.ceil(Math.max(...lines.map((l) => ctx.measureText(l).width))) + 12, h = lines.length * 11 + 5;
  const left = Math.round(Math.max(camera.x + 6, Math.min(camera.x + camera.w - w - 6, x - w / 2)));
  const top = Math.round(Math.max(camera.y + 6, y - h));
  px(ctx, INK, left - 1, top, w + 2, h); px(ctx, INK, left, top - 1, w, h + 2);
  px(ctx, INK, Math.round(x) - 3, top + h, 7, 3); px(ctx, "#fff9e4", left, top, w, h); px(ctx, "#fff9e4", Math.round(x) - 2, top + h - 1, 5, 3);
  ctx.fillStyle = "#3c2312";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  lines.forEach((l, i) => ctx.fillText(l, left + w / 2, top + 8.5 + i * 11));
  ctx.restore();
}

// ---- Trong vườn: Nam ló ra, bạn tuyết đứng đó, Nam đi về ----
export function snowDrawables(nearest, timeSec) {
  const list = [], time = REDUCED_MOTION ? 0 : timeSec, { friend, peek } = SNOW_SPOT, done = snowman.done;
  if (done) {
    const nod = spot.bubble && done.look.arms !== "wave" ? 1 : 0;
    list.push({ y: friend.y, draw: () => drawFriendSmall(ctx, friend.x, friend.y, done.look, { lean: done.lean, time, nod, tug: visit.cat ? visitPose(visit.cat, timeSec).tug : 0, near: nearest?.kind === "snowman" }) });
  } else if (spot.peek > 0 && !spot.nam) {
    list.push({ y: peek.y, draw: () => drawNam({ ...peek, x: peek.x + (1 - smoothStep(spot.peek)) * 22, dir: "right" }) });
  }
  if (spot.nam) list.push({ y: spot.nam.y + 4, draw: () => drawNam(spot.nam, spot.nam.wave, timeSec) });
  return list;
}
export function drawSnowSpotTop(nearest, timeSec) {
  const { tree, peek, friend } = SNOW_SPOT;
  if (spot.peek > 0 && !snowman.done) { // đèn sáng dần từ gốc lên ngọn
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const p of treeLights()) {
      const rank = (104 - p.y) / 74;
      if (rank > spot.peek * 1.1) continue;
      ctx.globalAlpha = 0.28;
      px(ctx, "#ffce7a", p.x - 2, p.y - 1, 4, 4);
      ctx.globalAlpha = 0.07;
      px(ctx, "#ffce7a", p.x - 4, p.y - 3, 8, 8);
    }
    ctx.restore();
  }
  const line = peekLine();
  if (line) bubble(line, peek.x, peek.y - 38);
  else if (!isMobileView && nearest?.kind === "snowtree") bubble(`E · ${nearest.btnSub}`, tree.x, tree.y - 96);
  const inView = friend.x > camera.x && friend.x < camera.x + camera.w && friend.y > camera.y && friend.y < camera.y + camera.h;
  if (spot.bubble && inView) bubble(spot.bubble.text, friend.x, friend.y - 46);
  else if (!isMobileView && nearest?.kind === "snowman") bubble(`E · ${nearest.btnSub}`, friend.x, friend.y - 46);
}

// ---- Sân tuyết ----
const trail = COPY ? makeOffscreen(SNOW_YARD.w, SNOW_YARD.h) : null;
function layTracks() {
  const g = trail.getContext("2d");
  if (yard.fresh) { g.clearRect(0, 0, SNOW_YARD.w, SNOW_YARD.h); yard.fresh = false; }
  for (const [x, y, r] of yard.tracks) {
    if (r) { px(g, "#b4c5e5", Math.round(x - r * 0.6), Math.round(y) - 1, Math.round(r * 1.2), 3); if (Math.round(x + y) % 3 === 0) px(g, "#f2f7ff", Math.round(x - r * 0.6), Math.round(y) + 2, Math.round(r * 1.2)); }
    else { px(g, "#a7b9dc", Math.round(x) - 5, Math.round(y) + 4, 3, 2); px(g, "#a7b9dc", Math.round(x) + 2, Math.round(y) + 3, 3, 2); }
  }
  yard.tracks.length = 0;
}

function drawParticles() {
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life / p.maxLife));
    px(ctx, p.color, Math.round(p.x), Math.round(p.y), p.size || 3, p.size || 3);
  }
  ctx.globalAlpha = 1;
}

function drawRoll(draft, timeSec, time) {
  const ox = (camera.w - SNOW_YARD.w) / 2, oy = (camera.h - SNOW_YARD.h) / 2;
  ctx.save();
  ctx.translate(ox - YARD_ORIGIN.x, oy - YARD_ORIGIN.y);
  const ts = getTimeState();
  drawYardBackdrop(ctx, time, ts);
  ctx.restore();
  ctx.save();
  ctx.translate(ox, oy);
  if (sceneFade.snow?.intro != null) {
    drawSnowIntro(ctx, sceneFade.snow.intro, progress.appearance, yard.nam, camera.w, camera.h, ts.nightFactor);
    ctx.restore();
    return;
  }
  layTracks();
  ctx.drawImage(trail, 0, 0);
  const { wait } = SNOW_YARD, ratio = draft.step === "roll" ? ballRatio(draft) : 0;
  if (draft.step === "roll") { // vòng tròn chờ quả đang lăn
    const at = wait[draft.part], r = SNOW_TUNE.balls[draft.part].r1;
    ctx.globalAlpha = ratio >= 1 ? (REDUCED_MOTION ? 0.9 : 0.65 + 0.3 * Math.sin(timeSec * 5)) : 0.4;
    ctx.strokeStyle = ratio >= 1 ? "#ffd247" : "#7f97c6";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(at.x, at.y - 1, r + 4, (r + 4) * 0.4, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = 1;
  }
  drawDestination(ctx, player, timeSec);
  const actors = [
    { y: player.y + 5, draw: () => drawPlayer(timeSec) },
    { y: yard.nam.y + 4, draw: () => drawNam(yard.nam) }
  ];
  for (let i = 0; i < (draft.step === "roll" ? draft.part : 3); i++) actors.push({ y: wait[i].y, draw: () => rollingBall(ctx, wait[i].x, wait[i].y, SNOW_TUNE.balls[i].r1, 0) });
  if (draft.ball) actors.push({ y: draft.ball.y, draw: () => rollingBall(ctx, draft.ball.x, draft.ball.y, ballRadius(draft), yard.spin) });
  actors.sort((a, b) => a.y - b.y);
  for (const a of actors) a.draw();
  if (draft.ball && !draft.rolled[draft.part]) { // mũi tên chỉ quả cầu khi khách chưa đẩy
    const y = Math.round(draft.ball.y - 26 + (REDUCED_MOTION ? 0 : Math.sin(timeSec * 5) * 2)), x = Math.round(draft.ball.x);
    for (const [c, d] of [[INK, 1], ["#ffd247", 0]]) for (const [w, h, dy] of [[4, 5, 0], [10, 2, 5], [6, 2, 7], [2, 2, 9]]) px(ctx, c, x - w / 2 - d, y + dy - d, w + d * 2, h + d * 2);
  }
  drawParticles();
  ctx.restore();
}

function drawStack(draft, time) {
  const { part } = draft, r = SNOW_TUNE.big[part] / 2;
  const baseX = part === 2 ? Math.round(draft.lean[0] * 17) : 0, rest = part === 2 ? -56 : -38;
  drawSnowScene(ctx, camera.w, camera.h, {
    time, me: progress.appearance,
    friend: { look: null, lean: draft.lean, bare: true, parts: yard.wait ? (draft.step === "stack" ? 2 : 3) : part },
    draw(g) {
      if (yard.wait) return;
      const f = yard.fall, offset = f ? f.offset : yard.tilt !== null ? yard.tilt * SNOW_TUNE.big[part - 1] : aimOffset();
      let x = baseX + offset / 2, y = rest - 24;
      if (yard.tilt !== null) y = rest;
      else if (f) {
        const t = Math.min(1, f.t / 0.28);
        y = rest - 24 * (1 - t * t);
        if (f.result !== "slipped" && f.t > 0.28 && !REDUCED_MOTION) {
          // Chạm tuyết, nảy nhẹ rồi đứng yên trước khi chuyển sang phần tiếp.
          const bounce = Math.min(1, (f.t - 0.28) / 0.2);
          y -= 8 * bounce * (1 - bounce);
        }
        if (f.result === "slipped" && f.t > 0.28) { // lăn khỏi vai rồi rớt xuống tuyết
          const k = Math.min(1, (f.t - 0.28) / 0.8), side = Math.sign(offset) || 1;
          x += side * k * 34;
          y = rest + (-r - rest) * k * k;
        }
      } else { // vạch canh giữa và bóng đổ xuống quả dưới
        for (let i = 0; i < 4; i++) px(g, "rgba(255, 255, 255, 0.55)", baseX, rest - 6 + i * 4, 1, 2);
        px(g, "#ffd247", Math.round(x) - 3, y - r - 6, 7); px(g, "#ffd247", Math.round(x) - 2, y - r - 5, 5); px(g, "#ffd247", Math.round(x) - 1, y - r - 4, 3);
      }
      snowBall(g, x, y, r);
    }
  });
}

export function renderSnowYard(timeSec) {
  const time = REDUCED_MOTION ? 0 : timeSec, draft = snowman.draft;
  ctx.clearRect(0, 0, camera.w, camera.h);
  if (!draft) drawSnowScene(ctx, camera.w, camera.h, { time, friend: { ...snowman.done, heart: 1 }, me: progress.appearance });
  else if (draft.step === "roll") drawRoll(draft, timeSec, time);
  else if (draft.step === "stack" || yard.wait) drawStack(draft, time);
  else drawSnowScene(ctx, camera.w, camera.h, { time, friend: draft, me: progress.appearance });
}

// Tuyết khép từ mép màn hình về phía cây thông, rồi mở ra từ giữa sân.
export function drawSnowCurtain(timeSec) {
  const a = sceneFade.alpha;
  if (a <= 0.005) return;
  const w = camera.w, h = camera.h, outdoor = currentScene === "outdoor_farm";
  const cx = outdoor ? SNOW_SPOT.friend.x - 16 - camera.x : w / 2, cy = outdoor ? SNOW_SPOT.friend.y - 24 - camera.y : h / 2;
  const farthest = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy));
  const radius = (1 - smoothStep(a)) * farthest;
  ctx.save();
  for (const [grow, color] of [[46, "rgba(238, 245, 255, 0.35)"], [20, "rgba(238, 245, 255, 0.6)"], [0, "#eef5ff"]]) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.rect(0, 0, w, h);
    if (a < 1) {
      const r = radius + grow * (1 - a);
      ctx.moveTo(cx + r, cy);
      ctx.arc(cx, cy, r, 0, Math.PI * 2, true);
    }
    ctx.fill();
  }
  const count = Math.round(110 * Math.min(1, a * 1.6));
  for (let i = 0; i < count; i++) {
    const x = (i * 97 + timeSec * (260 + (i % 5) * 60)) % (w + 40) - 20, y = (i * 53 - timeSec * (90 + (i % 4) * 40)) % (h + 30);
    px(ctx, i % 3 ? "#ffffff" : "#cfdef4", Math.round(x), Math.round(y < 0 ? y + h + 30 : y), 3 + (i % 4), 2 + (i % 2));
  }
  ctx.restore();
}

// ---- Khung mời chơi và chân dung: góc cây thông trong vườn. Phóng 1,5 lần để thấy trọn ngọn cây ----
export function drawTreeCorner(g, w, h, time, { friend = null, me = null, draw = null } = {}) {
  const zoom = 1.5, ox = 256 - w / zoom / 2, oy = 150 - h / zoom;
  g.save();
  g.scale(zoom, zoom);
  g.translate(-ox, -oy);
  g.drawImage(mapCache, 0, 0);
  drawXmasTree(g, time);
  if (getTimeState().nightFactor > 0.55) px(g, "rgba(16, 24, 64, 0.34)", ox, oy, w / zoom, h / zoom);
  if (friend) drawFriend(g, 262, 144, friend.look, { ...friend, time, heart: 1 });
  draw?.(g);
  if (me) {
    drawCharacterSprite(g, 236, 138, { dir: "right", appearance: me });
    drawCharacterSprite(g, 278, 138, { dir: "left", appearance: NAM_APPEARANCE });
    snowBall(g, 266, 133, 5);
  }
  g.restore();
  for (let i = 0; i < 18; i++) px(g, "rgba(255,255,255,0.9)", Math.round((i * 67 + Math.sin(time + i) * 5 + w) % w), Math.round((i * 41 + time * (16 + (i % 3) * 8)) % h), 2, 2);
}
export { drawSnowScene, pixelHeart };
