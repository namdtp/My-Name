import { SNOWMAN_COPY as COPY } from "../data/content.js";
import { SNOW_SPOT, SNOW_YARD, REDUCED_MOTION } from "../data/world.js";
import { WINTER } from "../data/season.js";
import { SFX } from "../core/audio.js";
import { camera } from "../core/layout.js";
import { currentScene, sceneFade } from "./scene-state.js";
import { transitionToScene } from "./scene.js";
import { player, pets, particles, spawnBurst } from "./entities.js";
import { readMove } from "./controls.js";
import { isBlocked } from "./collision.js";
import { isUiBlocking } from "../ui/overlays.js";
import { followFactor, smoothStep } from "../core/frame-rate.js";
import { showToast, vibrate } from "../ui/hud.js";
import { setYardLine, setYardHelp, setYardAct, setYardMeter } from "../ui/yard-hud.js";
import { openSnowStudio } from "../ui/snowman.js";
import { SNOW_TUNE, snowman, startDraft, ballRatio, ballRadius, pushSpeed, rollBall, finishBall, judgeDrop, placeBall } from "./snowman.js";

// Phần chạy theo từng khung hình: sân tuyết (lăn, dựng) và những gì diễn ra quanh cây thông.
const walker = (x, y, dir = "left") => ({ x, y, dir, moving: false, walkPhase: 0 });
export const yard = {
  nam: walker(SNOW_YARD.namRest.x, SNOW_YARD.namRest.y),
  spin: 0,
  tracks: [],     // vệt lăn và dấu chân chờ vẽ
  fresh: true,    // cần xóa vệt cũ
  carry: null,    // Nam đang đẩy quả đã đủ cỡ về chỗ chờ
  aim: { x: 0, t: 0 },
  fall: null,     // quả đang rơi: { t, offset, lean, result }
  tilt: null,     // đang hỏi khách có giữ dáng nghiêng không
  wait: 0         // nghỉ một nhịp trước bước kế
};
export const spot = { peek: 0, show: 0, nam: null, bubble: null, nod: 0 };

function walkTo(actor, x, y, speed, dt) {
  const dx = x - actor.x, dy = y - actor.y, d = Math.hypot(dx, dy);
  if (d < 1.5) { actor.moving = false; return true; }
  const step = Math.min(d, speed * dt);
  actor.x += dx / d * step;
  actor.y += dy / d * step;
  actor.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? "left" : "right") : dy < 0 ? "up" : "down";
  actor.moving = true;
  actor.walkPhase += dt;
  return false;
}

// ---- Vào và rời sân ----
export function enterYard(quick = false) {
  const draft = startDraft();
  const { ballStart, guestStart, namRest } = SNOW_YARD;
  const first = draft.step === "roll" && !draft.ball && !draft.part;
  if (draft.step === "roll") draft.ball ??= { ...ballStart };
  Object.assign(yard, { nam: walker(namRest.x, namRest.y), spin: 0, tracks: [], fresh: true, carry: null, fall: null, tilt: null, wait: 0 });
  if (first && !REDUCED_MOTION) Object.assign(yard.nam, { x: ballStart.x + 22, y: ballStart.y - 2 });
  spot.nam = spot.bubble = null;
  const at = draft.ball ? { x: Math.max(SNOW_YARD.walk.x0, draft.ball.x - 32), y: draft.ball.y + 2 } : guestStart;
  setYardLine("");
  transitionToScene("snow_yard", at.x, at.y, "right", () => {
    if (draft.step === "roll") {
      setYardLine(first ? COPY.yardIntro : COPY.resume);
      SFX.snowCrunch();
    } else if (draft.step === "stack") startAim();
    else openSnowStudio();
  }, quick ? { out: 1.6, in: 1.6 } : { out: 0.5, in: 0.95, intro: first ? 0 : null });
}

// Dùng đồng hồ của game để dừng cùng tab và bỏ qua được cả cảnh lẫn tiếng động.
export function updateSnowIntro(dt) {
  const snow = sceneFade.snow;
  const before = snow.intro;
  const now = before + dt;
  snow.intro = now;
  const { impact, chosen, seconds } = SNOW_TUNE.intro;
  if (before < impact && now >= impact) SFX.snowThud();
  if (before < chosen && now >= chosen) {
    SFX.wish();
    setYardLine(COPY.chosen);
  }
  return now >= seconds;
}

export function leaveYard() {
  if (currentScene !== "snow_yard" || sceneFade.active) return;
  const { back } = SNOW_SPOT;
  yard.carry = yard.fall = yard.tilt = null;
  setYardLine(""); setYardHelp(""); setYardAct(""); setYardMeter("");
  transitionToScene("outdoor_farm", back.x, back.y, "right", () => {
    if (snowman.draft) return showToast(snowman.done ? COPY.keepRebuild(snowman.done.name) : COPY.keepDraft, 5200);
    spot.bubble = { text: COPY.farewell, t: 6 };
  }, { out: 1.1, in: 1.1 });
  // Nam đưa khách ra tận cây, vẫy tay rồi vào nhà.
  spot.nam = { ...walker(SNOW_SPOT.namHome[0].x, SNOW_SPOT.namHome[0].y, "right"), wave: 1.8, leg: 1 };
  // Không để bé mèo nào kẹt trong chỗ bạn tuyết vừa đứng vào.
  if (snowman.done) for (const cat of pets) if (isBlocked(cat.x, cat.y) || Math.abs(cat.x - SNOW_SPOT.friend.x) < 16 && Math.abs(cat.y - SNOW_SPOT.friend.y) < 10) cat.y = SNOW_SPOT.friend.y + 26;
}

// ---- Nút A trong sân ----
export function yardAction() {
  const { draft } = snowman;
  if (!draft || yard.carry || yard.fall || yard.wait) return null;
  const make = (label, btnSub) => ({ kind: "yard", label, btnSub });
  if (draft.step === "roll") return ballRatio(draft) < 1 ? make(COPY.rollHint, COPY.rollAction) : make(COPY.bring, COPY.bringAction);
  if (draft.step === "stack") return yard.tilt === null ? make(COPY.drop, COPY.drop) : make(COPY.keep, COPY.keep);
  return null;
}

export function pressYard() {
  const { draft } = snowman;
  if (!yardAction()) return;
  if (draft.step === "roll") {
    if (ballRatio(draft) < 1) return setYardLine(COPY.rollHint);
    yard.carry = { from: { ...draft.ball }, t: 0 };
    setYardHelp("");
    SFX.pick();
    return;
  }
  if (yard.tilt !== null) return settle(yard.tilt);
  drop(yard.aim.x + sway());
}

export function pressYardHelp() {
  const { draft } = snowman;
  if (!draft || isUiBlocking() || yard.carry || yard.fall || yard.wait) return;
  SFX.pick();
  if (draft.step === "roll") {
    draft.ball = { ...SNOW_YARD.ballStart };
    Object.assign(player, { x: SNOW_YARD.guestStart.x, y: SNOW_YARD.guestStart.y, target: null, dir: "right" });
  } else if (yard.tilt !== null) startAim();
  else {
    setYardLine(COPY.helped);
    drop(0);
  }
}

// Chạm lên sân: khi lăn thì đi tới đó, khi dựng thì nhích quả cầu sang phía vừa chạm.
export function tapYard(sx, sy) {
  const { draft } = snowman;
  if (!draft) return;
  if (draft.step === "stack") {
    if (yard.tilt === null) yard.aim.x += Math.sign(sx - camera.w / 2 - yard.aim.x) * 6;
    return;
  }
  const { walk } = SNOW_YARD;
  const x = Math.max(walk.x0, Math.min(walk.x1, sx - (camera.w - SNOW_YARD.w) / 2));
  const y = Math.max(walk.y0, Math.min(walk.y1, sy - (camera.h - SNOW_YARD.h) / 2));
  player.target = { x, y, onArrive: null };
  player.tapPulse = { x, y, life: 0.45 };
}

// ---- Lăn tuyết ----
let readySaid = -1;
function updateRoll(dt) {
  const { draft } = snowman;
  const { field, walk, wait } = SNOW_YARD;
  if (yard.carry) {
    const c = yard.carry, to = wait[draft.part];
    c.t = Math.min(1, c.t + dt / 1.1);
    const t = smoothStep(c.t);
    const x = c.from.x + (to.x - c.from.x) * t, y = c.from.y + (to.y - c.from.y) * t;
    yard.spin += Math.hypot(x - draft.ball.x, y - draft.ball.y) / ballRadius(draft);
    draft.ball = { x, y };
    walkTo(yard.nam, draft.ball.x + 26, draft.ball.y + 6, 170, dt);
    yard.nam.dir = "left";
    player.moving = false;
    SFX.snowCrunch();
    if (c.t < 1) return;
    yard.carry = null;
    readySaid = -1;
    finishBall(draft);
    spawnBurst(to.x, to.y - 12, ["#ffffff", "#e1eefa", "#ffe6a0"], 12);
    SFX.snowThud();
    if (draft.step === "stack") return startAim();
    draft.ball = { ...SNOW_YARD.ballStart };
    setYardLine(COPY.rollHint);
    return;
  }
  walkTo(yard.nam, SNOW_YARD.namRest.x, SNOW_YARD.namRest.y, 52, dt);
  let { vx, vy } = readMove();
  if (!vx && !vy && player.target) {
    vx = player.target.x - player.x;
    vy = player.target.y - player.y;
    if (Math.hypot(vx, vy) < 5) { player.target = null; vx = vy = 0; }
  }
  const mag = Math.hypot(vx, vy);
  player.moving = mag > 0.05;
  if (player.moving) {
    const ux = vx / mag, uy = vy / mag, pace = Math.min(1, mag);
    const radius = ballRadius(draft), gap = radius * 0.8 + 9;
    const bx = draft.ball.x - player.x, by = draft.ball.y - player.y, d = Math.hypot(bx, by) || 1;
    const fromX = player.x, fromY = player.y;
    if (d < gap + 2 && (ux * bx + uy * by) / d > 0.25) {
      // Đẩy: quả cầu đi theo hướng cần gạt, khách tự lùi về đúng phía sau nó.
      const step = pushSpeed(draft) * pace * dt;
      const moved = rollBall(draft, ux * step, uy * step, field);
      yard.spin += moved / radius;
      const follow = followFactor(11, dt);
      player.x += (draft.ball.x - ux * gap - player.x) * follow;
      player.y += (draft.ball.y - uy * gap - player.y) * follow;
      if (moved > 0.05) {
        SFX.snowCrunch();
        yard.tracks.push([draft.ball.x, draft.ball.y, radius]);
      } else if (player.target) player.target = null;
    } else {
      player.x += ux * SNOW_TUNE.walk * pace * dt;
      player.y += uy * SNOW_TUNE.walk * pace * dt;
    }
    const nx = player.x - draft.ball.x, ny = player.y - draft.ball.y, near = Math.hypot(nx, ny) || 1;
    if (near < gap) { player.x = draft.ball.x + nx / near * gap; player.y = draft.ball.y + ny / near * gap; }
    player.x = Math.max(walk.x0, Math.min(walk.x1, player.x));
    player.y = Math.max(walk.y0, Math.min(walk.y1, player.y));
    player.dir = Math.abs(ux) > Math.abs(uy) ? (ux < 0 ? "left" : "right") : uy < 0 ? "up" : "down";
    const distance = Math.hypot(player.x - fromX, player.y - fromY);
    player.moving = distance > 0.01;
    if (player.moving) {
      const previous = player.walkPhase;
      player.walkPhase += distance / SNOW_TUNE.walk;
      SFX.step("snow");
      if (Math.floor(player.walkPhase * 5) !== Math.floor(previous * 5)) yard.tracks.push([player.x, player.y, 0]);
    }
  }
  const ratio = ballRatio(draft);
  setYardMeter(COPY.progress(COPY.parts[draft.part], Math.floor(ratio * 100)), ratio);
  setYardHelp(draft.rolled[draft.part] > 0 && ratio < 1 ? COPY.resetBall : "");
  if (ratio >= 1 && readySaid !== draft.part) {
    readySaid = draft.part;
    setYardLine(COPY.ready[draft.part]);
    SFX.wish();
    vibrate(20);
  }
}

// ---- Dựng ----
const sway = () => (REDUCED_MOTION ? 0 : Math.sin(yard.aim.t * 1.8) * 4);
export const aimOffset = () => yard.aim.x + sway();
function startAim() {
  const { draft } = snowman;
  yard.tilt = yard.fall = null;
  yard.aim = { x: (draft.part % 2 ? -1 : 1) * 40, t: 0 };
  setYardMeter("");
  setYardLine(COPY.aim[draft.part]);
  setYardHelp(draft.slips[draft.part - 1] >= SNOW_TUNE.helpAfter ? COPY.help : "");
}
function drop(offset) {
  yard.fall = { t: 0, offset, ...judgeDrop(offset, snowman.draft.part) };
  setYardHelp("");
}
function settle(lean) {
  yard.tilt = null;
  placeBall(snowman.draft, lean);
  yard.wait = 0.9;
  setYardHelp("");
}
function updateStack(dt) {
  const { draft } = snowman;
  player.moving = false;
  yard.aim.t += dt;
  if (yard.fall) {
    const f = yard.fall, before = f.t;
    f.t += dt;
    if (before < 0.28 && f.t >= 0.28) { SFX.snowThud(); vibrate(12); }
    if (f.result !== "slipped") {
      if (f.t < 0.5) return;
      yard.fall = null;
      if (f.result === "tilted") {
        yard.tilt = f.lean;
        setYardLine(COPY.tilted);
        return setYardHelp(COPY.redo);
      }
      setYardLine(COPY.balanced);
      return settle(f.lean);
    }
    if (f.t < 1.5) return;
    draft.slips[draft.part - 1] += 1;
    startAim();
    return setYardLine(COPY.slipped[draft.part]);
  }
  if (yard.tilt !== null) return;
  yard.aim.x = Math.max(-64, Math.min(64, yard.aim.x + readMove().vx * SNOW_TUNE.aimSpeed * dt));
}

export function updateYard(dt) {
  stepYard(dt);
  // Đang lăn dở thì chưa có gì để bấm. Đủ 100% mới hiện nút đưa quả cầu về.
  const { draft } = snowman, ready = draft && (draft.step !== "roll" || ballRatio(draft) >= 1);
  setYardAct(ready ? yardAction()?.label ?? "" : "");
}

function stepYard(dt) {
  if (isUiBlocking() || !snowman.draft) { player.moving = false; return; }
  if (yard.wait) {
    yard.wait = Math.max(0, yard.wait - dt);
    if (yard.wait) return;
    if (snowman.draft.step === "stack") startAim();
    else { setYardLine(""); openSnowStudio(); }
    return;
  }
  if (snowman.draft.step === "roll") updateRoll(dt);
  else if (snowman.draft.step === "stack") updateStack(dt);
}

// ---- Quanh cây thông ----
export function updateSnowSpot(dt) {
  if (!WINTER) return;
  if (currentScene !== "outdoor_farm") { spot.nam = spot.bubble = null; spot.peek = 0; return; }
  if (sceneFade.active) return;
  if (isUiBlocking()) { spot.nam = null; return; }
  if (spot.bubble && (spot.bubble.t -= dt) <= 0) spot.bubble = null;
  if (spot.nam) {
    const n = spot.nam, path = SNOW_SPOT.namHome;
    if (n.wave > 0) n.wave -= dt;
    else if (n.leg >= path.length) spot.nam = null;
    else if (walkTo(n, path[n.leg].x, path[n.leg].y, 58, dt)) n.leg += 1;
    return;
  }
  const { tree } = SNOW_SPOT;
  const near = !snowman.done && Math.hypot(player.x - tree.x, player.y - tree.y) < tree.near;
  spot.peek = REDUCED_MOTION ? Number(near) : Math.max(0, Math.min(1, spot.peek + (near ? dt : -dt) * 2.4));
  if (snowman.peeked) return;
  if (near && spot.peek === 1) {
    const before = spot.show;
    spot.show += dt;
    if (before < 1.5 && spot.show >= 1.5) {
      // Nhúm tuyết trên cành rơi trúng người vừa nhắc khách né.
      SFX.plop();
      for (let i = 0; i < 10 && !REDUCED_MOTION; i++) particles.push({ x: SNOW_SPOT.peek.x - 6 + i * 1.4, y: SNOW_SPOT.peek.y - 32, vx: (i - 5) * 6, vy: -14 - (i % 3) * 6, gravity: 90, size: 2 + (i % 2), color: "#ffffff", life: 0.7, maxLife: 0.7 });
    }
    if (spot.show > 5) snowman.peeked = true;
  } else if (!near && spot.show) snowman.peeked = true;
}
export function peekLine() {
  if (!spot.show || snowman.peeked || spot.peek < 1) return "";
  return COPY.peek[spot.show < 1.5 ? 0 : spot.show < 2.6 ? 1 : 2];
}
