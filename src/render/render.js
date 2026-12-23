import { isNearPond, seatNear } from "../game/pond.js";
import { syncPondActions } from "../ui/pond.js";
import { drawPondTosses } from "./pond.js";
import { drawFireflies } from "./sky.js";
import { drawDestination } from "./feedback.js";
import { findNearestInteractive, getNextQuestId } from "../game/collision.js";
import { btnAction, btnActionSub } from "../ui/hud.js";
import { isUiBlocking } from "../ui/overlays.js";
import { isMobileView, camera } from "../core/layout.js";
import { currentScene, sceneFade } from "../game/scene-state.js";
import { renderRoomHome } from "./interior.js";
import { ctx } from "../core/canvas.js";
import { mapCache, makeOffscreen } from "./terrain.js";
import { player, pets, particles } from "../game/entities.js";
import { BUILDINGS, TILE, TREES, WORLD_W, WORLD_H, REDUCED_MOTION, GATE } from "../data/world.js";
import { drawBuilding, drawTree, STRING_LIGHTS } from "./buildings.js";
import { drawSnowfall } from "./snow.js";
import { drawFallingGift, drawSanta, drawSantaMagic, drawSpotlight, SANTA_W } from "./santa.js";
import { SANTA_MUSIC } from "../core/santa-music.js";
import { santa, SANTA_TUNE, GIFT_LANDS, FLIGHT, DROP, darkness, passAt } from "../game/santa.js";
import { WINTER, WINTER_PALETTE, lightColor } from "../data/season.js";
import { SECRETS, POND_COPY } from "../data/content.js";
import { drawSecretItem, drawPet } from "./animals.js";
import { drawPlayer } from "./avatars.js";
import { drawGate } from "./farewell.js";
import { visitPose } from "../game/cat-visit.js";
import { drawOldBox } from "./old-box.js";
import { oldBox } from "../game/old-box.js";
import { renderSnowYard, snowDrawables, drawSnowSpotTop, drawSnowCurtain } from "./snow-yard.js";

// Pre-rendered soft golden glow sprite reused by outdoor lamps (avoids 10 radial gradients/frame)
const LAMP_GLOW_SPRITE = (() => {
  const c = makeOffscreen(64, 64);
  const g = c.getContext("2d");
  const grad = g.createRadialGradient(32, 32, 2, 32, 32, 32);
  grad.addColorStop(0, "rgba(255, 224, 128, 1)");
  grad.addColorStop(0.45, "rgba(255, 174, 72, 0.42)");
  grad.addColorStop(1, "rgba(255, 140, 40, 0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  return c;
})();

// Tinted soft glows for Christmas string lights (one cached sprite per bulb colour).
const BULB_GLOWS = WINTER_PALETTE.lights.map((hex) => {
  const c = makeOffscreen(16, 16);
  const g = c.getContext("2d");
  const grad = g.createRadialGradient(8, 8, 0, 8, 8, 8);
  grad.addColorStop(0, hex);
  grad.addColorStop(0.35, hex + "99");
  grad.addColorStop(1, hex + "00");
  g.fillStyle = grad;
  g.fillRect(0, 0, 16, 16);
  return c;
});

// Fixed sparkle spots on the snow (cold glints replace the old sunlit pollen).
const GLINTS = (() => {
  const out = [];
  let s = 7331;
  for (let i = 0; i < 22; i++) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const x = 12 + (s % (WORLD_W - 24));
    s = (s * 1664525 + 1013904223) >>> 0;
    const y = 28 + (s % (WORLD_H - 44));
    out.push({ x, y, ph: i * 1.37 });
  }
  return out;
})();

let lastSnowT = -1;

let vignetteCache = null;
let vignetteKey = "";
function getVignetteCache(w, h) {
  const key = `${w}x${h}`;
  if (vignetteCache && vignetteKey === key) return vignetteCache;
  const c = makeOffscreen(w, h);
  const g = c.getContext("2d");
  const vig = g.createRadialGradient(
    w / 2, h / 2, Math.min(w, h) * 0.38,
    w / 2, h / 2, Math.max(w, h) * 0.72
  );
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, "rgba(18, 12, 8, 0.22)");
  g.fillStyle = vig;
  g.fillRect(0, 0, w, h);
  vignetteCache = c;
  vignetteKey = key;
  return c;
}

const OUTDOOR_LAMPS = [
  { x: 89,  y: 88,  r: 38, a: 0.40 }, // Home left window
  { x: 163, y: 88,  r: 38, a: 0.40 }, // Home right window
  { x: 146, y: 105, r: 34, a: 0.46 }, // Home porch lantern
  { x: 128, y: 132, r: 36, a: 0.24 }, // Home doorstep warm spill
  { x: 368, y: 96,  r: 54, a: 0.46 }, // Café showcase window
  { x: 368, y: 132, r: 44, a: 0.26 }, // Café window ground spill
  { x: 318, y: 106, r: 30, a: 0.34 }, // Café glass door
  { x: 538, y: 86,  r: 26, a: 0.36 }, // Notice board lantern
  { x: 516, y: 270, r: 30, a: 0.42 }  // Mailbox lantern
];

// Include overhanging roofs, tree crowns and quest markers at viewport edges.
function visible(b) {
  const x = b.tx * TILE;
  const left = b.isPond ? x - 48 : x - 16;
  return left < camera.x + camera.w && x + b.tw * TILE + 16 > camera.x;
}

// Vẽ theo khung nhìn chứ không theo bản đồ, để trên điện thoại lúc nào cũng thấy.
const PASS_HEIGHT = [0.3, 0.42, 0.27]; // mỗi lượt bay một tầm cao
function drawFlyby() {
  const { t, gift } = santa, half = camera.w / 2, dark = darkness(t);
  const at = (time) => {
    if (REDUCED_MOTION) return { x: half, y: camera.h * 0.26, dir: santa.dir };
    const { turn, p, dir } = passAt(time);
    return { x: half + dir * (p * 2 - 1) * (half + SANTA_W), y: camera.h * PASS_HEIGHT[turn % 3] - Math.sin(p * Math.PI) * 18 + Math.sin(time * 2.2) * 4, dir };
  };
  const flying = t >= 0, sleigh = at(Math.max(0, t));
  const lights = flying ? [{ ...sleigh, r: 112 }] : [];
  let box = null;
  if (gift !== null) {
    const from = at(DROP), p = gift / SANTA_TUNE.fall;
    box = { x: from.x + (half - from.x) * p, y: from.y + 14 + (camera.h * GIFT_LANDS - from.y - 14) * p };
  }
  // Quà vừa mở thì chỗ đó vẫn sáng cho tới khi vườn sáng lại
  if (box) lights.push({ ...box, r: 46 });
  else if (santa.wish && !REDUCED_MOTION && t > DROP + SANTA_TUNE.fall) lights.push({ x: half, y: camera.h * GIFT_LANDS, r: 70 });
  drawSpotlight(ctx, camera.w, camera.h, dark, lights, flying ? sleigh : null);
  if (!flying) return;
  if (!REDUCED_MOTION) drawSantaMagic(ctx, at, t, FLIGHT, SANTA_MUSIC.playing);
  if (box) drawFallingGift(ctx, box.x, box.y, gift);
  drawSanta(ctx, sleigh.x, sleigh.y, sleigh.dir, REDUCED_MOTION ? 0 : t, Math.round(camera.h * 0.62));
}

export function renderGame(ts, timeSec) {
  const nearest = findNearestInteractive();
  const nextQuestId = getNextQuestId();

  // Keep mobile action button label and pond controls synced without rewriting DOM every frame.
  const blocked = isUiBlocking();
  const atPond = nearest?.kind === "pond";
  const pondControls = !blocked && isNearPond();
  const pondAct = seatNear() < 0 ? POND_COPY.stone : POND_COPY.sit;
  syncPondActions(pondControls, atPond ? null : nearest, pondAct);
  const ready = Boolean(nearest && !blocked);
  const action = pondControls ? pondAct : nearest?.btnSub ?? "Khám phá";
  if (btnActionSub.textContent !== action) btnActionSub.textContent = action;
  btnAction.classList.toggle("ready", ready);

  if (currentScene !== "outdoor_farm") {
    if (currentScene === "snow_yard") renderSnowYard(timeSec);
    else renderRoomHome(ts, timeSec, nearest);
    if (sceneFade.snow) drawSnowCurtain(timeSec);
    else if (sceneFade.alpha > 0.005) {
      ctx.fillStyle = `rgba(11, 9, 18, ${sceneFade.alpha.toFixed(3)})`;
      ctx.fillRect(0, 0, camera.w, camera.h);
    }
    return;
  }

  const camX = Math.round(camera.x);
  const camY = Math.round(camera.y);
  ctx.save();
  ctx.clearRect(0, 0, camera.w, camera.h);
  ctx.translate(-camX, -camY);

  // 1. Static ground layer (draw only visible slice on mobile)
  ctx.drawImage(mapCache, camX, camY, camera.w, camera.h, camX, camY, camera.w, camera.h);

  // 2. Draw the crops and pond beneath Y-sorted actors
  for (const b of BUILDINGS) {
    if ((b.id === "crops" || b.isPond) && visible(b)) {
      const isNear = Boolean(nearest && nearest.building && nearest.building.id === b.id);
      drawBuilding(b, ts, timeSec, isNear, b.id === nextQuestId);
    }
  }

  // 3. Keep the route visible over water and crops.
  drawDestination(ctx, player, timeSec);

  // 4. Y-sorted drawables (buildings, trees, secrets, pet, player)
  const drawables = [];
  for (const b of BUILDINGS) {
    if (b.id === "crops" || b.isPond || !visible(b)) continue;
    const isNear = Boolean(nearest && nearest.building && nearest.building.id === b.id);
    drawables.push({
      y: (b.ty + b.th) * TILE,
      draw: () => drawBuilding(b, ts, timeSec, isNear, b.id === nextQuestId)
    });
  }
  for (const t of TREES) {
    if (t.x + 40 < camera.x || t.x - 40 > camera.x + camera.w) continue;
    const yOff = t.kind === "oak" ? 4 : t.kind === "bush" ? 2 : 3;
    drawables.push({ y: t.y + yOff, draw: () => drawTree(t, timeSec) });
  }
  const still = REDUCED_MOTION ? 0 : timeSec;
  if (GATE.x + 30 >= camX && GATE.x - 30 <= camX + camera.w && GATE.y - 44 <= camY + camera.h) {
    drawables.push({ y: GATE.y, draw: () => drawGate(ctx, GATE, nearest?.kind === "gate") });
  }
  const box = oldBox.spot;
  if (box?.scene === "outdoor_farm") {
    drawables.push({ y: box.y, draw: () => drawOldBox(ctx, box.x, box.y, still, nearest?.kind === "oldbox") });
  }
  for (const s of SECRETS) {
    if (s.x + 10 < camX || s.x - 10 > camX + camera.w || s.y + 12 < camY || s.y - 12 > camY + camera.h) continue;
    drawables.push({ y: s.y, draw: () => drawSecretItem(s, timeSec) });
  }
  for (const cat of pets) {
    // Chừa chỗ cho bảng tên, tim và dấu tương tác.
    if (cat.x + 32 < camX || cat.x - 32 > camX + camera.w ||
        cat.y + 10 < camY || cat.y - 56 > camY + camera.h) continue;
    const isNearCat = Boolean(nearest && nearest.kind === "pet" && nearest.pet === cat);
    drawables.push({
      y: cat.y + 4,
      draw: () => {
        const { dx, dy } = visitPose(cat, timeSec);
        drawPet(dx || dy ? { ...cat, x: cat.x + dx, y: cat.y + dy } : cat, timeSec, isNearCat, ts.nightFactor);
      }
    });
  }
  drawables.push({
    y: player.y + 5,
    draw: () => drawPlayer(timeSec)
  });

  if (WINTER) drawables.push(...snowDrawables(nearest, timeSec));

  drawables.sort((a, b) => a.y - b.y);
  for (const item of drawables) item.draw();

  // 5. Thrown objects pass in front of the player and the parasol.
  drawPondTosses(ctx);
  for (const p of particles) {
    const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    if (p.kind === "heart") {
      const hx = Math.round(p.x);
      const hy = Math.round(p.y);
      ctx.fillRect(hx - 2, hy - 2, 2, 2);
      ctx.fillRect(hx + 1, hy - 2, 2, 2);
      ctx.fillRect(hx - 3, hy, 7, 2);
      ctx.fillRect(hx - 1, hy + 2, 3, 2);
    } else {
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size || 3, p.size || 3);
    }
  }
  ctx.globalAlpha = 1;

  // 6. Synchronized real-time ambient daylight / twilight / night tint (camera slice only)
  if (ts.ambient[3] > 0.01) {
    ctx.fillStyle = `rgba(${ts.ambient[0]},${ts.ambient[1]},${ts.ambient[2]},${ts.ambient[3].toFixed(3)})`;
    ctx.fillRect(camX, camY, camera.w, camera.h);
  }

  // 6b. Diagonal warm sunbeams & sunlit drifting pollen (morning / day / golden sunset)
  if (ts.nightFactor < 0.72) {
    const beamStrength = (1 - ts.nightFactor) * (ts.period === "sunset" || ts.period === "morning" ? (WINTER ? 0.09 : 0.14) : (WINTER ? 0.055 : 0.085));
    const beamRGB = WINTER
      ? (ts.period === "sunset" ? "255, 214, 200" : ts.period === "morning" ? "226, 238, 255" : "232, 244, 255")
      : (ts.period === "sunset" ? "255, 198, 112" : ts.period === "morning" ? "255, 224, 152" : "255, 248, 200");
    const drift = REDUCED_MOTION ? 0 : Math.sin(timeSec * 0.25) * 6;
    ctx.save();
    const beams = [
      { x: 96 + drift,  w: 62 },
      { x: 288 + drift * 0.7, w: 78 },
      { x: 474 + drift * 1.1, w: 58 }
    ];
    for (const bm of beams) {
      if (bm.x + bm.w + 118 < camX || bm.x > camX + camera.w) continue;
      const grad = ctx.createLinearGradient(bm.x, 0, bm.x + 110, WORLD_H);
      grad.addColorStop(0, `rgba(${beamRGB}, ${beamStrength.toFixed(3)})`);
      grad.addColorStop(0.7, `rgba(${beamRGB}, ${(beamStrength * 0.38).toFixed(3)})`);
      grad.addColorStop(1, `rgba(${beamRGB}, 0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(bm.x, 0);
      ctx.lineTo(bm.x + bm.w, 0);
      ctx.lineTo(bm.x + bm.w + 118, WORLD_H);
      ctx.lineTo(bm.x + 118, WORLD_H);
      ctx.closePath();
      ctx.fill();
    }
    if (WINTER) {
      // Cold snow glints twinkling on the ground
      ctx.fillStyle = "#fff";
      for (let i = 0; i < GLINTS.length; i++) {
        const gl = GLINTS[i];
        if (gl.x < camX - 4 || gl.x > camX + camera.w + 4 || gl.y < camY - 4 || gl.y > camY + camera.h + 4) continue;
        const tw = REDUCED_MOTION ? 0.5 : Math.sin(timeSec * 1.6 + gl.ph);
        if (tw < 0.25) continue;
        ctx.globalAlpha = (tw - 0.25) * 1.2 * (1 - ts.nightFactor);
        ctx.fillRect(gl.x, gl.y, 2, 2);
        if (tw > 0.8) {
          ctx.fillRect(gl.x - 1, gl.y, 4, 1);
          ctx.fillRect(gl.x, gl.y - 1, 2, 4);
        }
      }
    } else {
      // Subtle sunlit pollen motes floating slowly
      if (!REDUCED_MOTION) {
        ctx.fillStyle = "#ffface";
        for (let i = 0; i < 14; i++) {
          const mx = ((i * 97 + timeSec * (5 + (i % 3) * 2)) % (WORLD_W - 24)) + 12;
          if (mx < camX - 4 || mx > camX + camera.w + 4) continue;
          const my = 32 + ((i * 53 + Math.sin(timeSec * 0.9 + i) * 14 + WORLD_H) % (WORLD_H - 56));
          const ma = (0.28 + 0.35 * Math.sin(timeSec * 2 + i * 1.3)) * (1 - ts.nightFactor);
          ctx.globalAlpha = Math.max(0, ma);
          ctx.fillRect(Math.round(mx), Math.round(my), 2, 2);
        }
      }
    }
    ctx.restore();
  }

  // 6c. Warm golden light pools (faint by day, full at night) + coloured string-light glows
  if (WINTER || ts.nightFactor > 0.22) {
    const glowPower = Math.max(WINTER ? 0.16 : 0, Math.min(1, (ts.nightFactor - 0.18) / 0.65));
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const lp of OUTDOOR_LAMPS) {
      if (lp.x + lp.r < camX || lp.x - lp.r > camX + camera.w ||
          lp.y + lp.r < camY || lp.y - lp.r > camY + camera.h) continue;
      const flicker = REDUCED_MOTION ? 1 : 0.93 + 0.07 * Math.sin(timeSec * 4.5 + lp.x);
      ctx.globalAlpha = Math.min(1, lp.a * glowPower * flicker);
      ctx.drawImage(LAMP_GLOW_SPRITE, lp.x - lp.r, lp.y - lp.r, lp.r * 2, lp.r * 2);
    }
    const lightPower = 0.22 + 0.78 * Math.min(1, ts.nightFactor / 0.6);
    const nColors = WINTER_PALETTE.lights.length;
    for (let i = 0; i < STRING_LIGHTS.length; i++) {
      const sl = STRING_LIGHTS[i];
      if (sl.x + 8 < camX || sl.x - 8 > camX + camera.w || sl.y + 8 < camY || sl.y - 8 > camY + camera.h) continue;
      const tw = REDUCED_MOTION ? 1 : 0.55 + 0.45 * Math.sin(timeSec * 3.2 + sl.i * 2.1);
      ctx.globalAlpha = Math.min(1, 0.5 * lightPower * tw);
      const idx = WINTER_PALETTE.lights.indexOf(lightColor(sl.i, timeSec, REDUCED_MOTION));
      ctx.drawImage(BULB_GLOWS[idx < 0 ? 0 : idx % nColors], sl.x - 8, sl.y - 8);
    }
    ctx.restore();
  }

  // 6d. Falling snow (world space inside the camera transform, after the tint, before the vignette)
  if (WINTER) {
    const snowDt = lastSnowT < 0 ? 0 : timeSec - lastSnowT;
    lastSnowT = timeSec;
    drawSnowfall(ctx, camera, snowDt, timeSec);
  }

  // 7. Farm fireflies with soft halos around pond & garden at night
  drawFireflies(ctx, ts, timeSec);
  if (WINTER) drawSnowSpotTop(nearest, timeSec);

  ctx.restore();

  if (santa.t !== null) drawFlyby();

  // 7b. Cached subtle edge vignette inside the game viewport
  ctx.drawImage(getVignetteCache(camera.w, camera.h), 0, 0);

  // 8. Off-screen compass indicator on mobile 320x320 viewport when next quest is outside view
  if (isMobileView && nextQuestId) {
    const targetB = BUILDINGS.find((b) => b.id === nextQuestId);
    if (targetB) {
      const sx = targetB.doorX - camera.x;
      const sy = targetB.doorY - camera.y;
      if (sx < 18 || sx > camera.w - 18 || sy < 18 || sy > camera.h - 18) {
        const ang = Math.atan2(sy - camera.h / 2, sx - camera.w / 2);
        const ex = Math.max(20, Math.min(camera.w - 20, camera.w / 2 + Math.cos(ang) * 138));
        const ey = Math.max(28, Math.min(camera.h - 28, camera.h / 2 + Math.sin(ang) * 138));
        ctx.save();
        ctx.translate(ex, ey);
        ctx.rotate(ang);
        ctx.fillStyle = "#5c3317";
        ctx.beginPath();
        ctx.moveTo(10, 0);
        ctx.lineTo(-7, -8);
        ctx.lineTo(-4, 0);
        ctx.lineTo(-7, 8);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#ffd247";
        ctx.beginPath();
        ctx.moveTo(7, 0);
        ctx.lineTo(-5, -5);
        ctx.lineTo(-2, 0);
        ctx.lineTo(-5, 5);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }
  }

  // 9. Smooth scene transition fade curtain
  if (sceneFade.snow) drawSnowCurtain(timeSec);
  else if (sceneFade.alpha > 0.005) {
    ctx.fillStyle = `rgba(11, 9, 18, ${sceneFade.alpha.toFixed(3)})`;
    ctx.fillRect(0, 0, camera.w, camera.h);
  }
}
