import { drawDestination } from "./feedback.js";
import { findNearestInteractive, getNextQuestId } from "../game/collision.js";
import { btnAction, btnActionSub, hintLine } from "../ui/hud.js";
import { isUiBlocking } from "../ui/overlays.js";
import { isMobileView, camera } from "../core/layout.js";
import { currentScene, sceneFade } from "../game/scene-state.js";
import { renderRoomHome } from "./interior.js";
import { ctx } from "../core/canvas.js";
import { mapCache, INK_OUTLINE } from "./terrain.js";
import { player, ripples, pets, pebbles, particles } from "../game/entities.js";
import { BUILDINGS, TILE, TREES, WORLD_W, WORLD_H, REDUCED_MOTION } from "../data/world.js";
import { drawBuilding, drawTree } from "./buildings.js";
import { SECRETS } from "../data/content.js";
import { drawSecretItem, drawPet } from "./animals.js";
import { drawPlayer } from "./avatars.js";
import { lerp } from "./sky.js";

// Include overhanging roofs, tree crowns and quest markers at viewport edges.
function visible(b) {
  const x = b.tx * TILE;
  return x - 16 < camera.x + camera.w && x + b.tw * TILE + 16 > camera.x;
}

export function renderGame(ts, timeSec) {
  const nearest = findNearestInteractive();
  const nextQuestId = getNextQuestId();

  // Avoid rewriting the live region (and retriggering screen readers) every frame.
  const ready = Boolean(nearest && !isUiBlocking());
  const action = nearest?.btnSub ?? "Khám phá";
  if (btnActionSub.textContent !== action) btnActionSub.textContent = action;
  btnAction.classList.toggle("ready", ready);
  hintLine.classList.toggle("visible", ready);
  if (ready) {
    const hint = (isMobileView ? "Bấm A · " : "Bấm E / Space · ") + nearest.label;
    if (hintLine.textContent !== hint) hintLine.textContent = hint;
  }

  if (currentScene === "room_home") {
    renderRoomHome(ts, timeSec, nearest);
    if (sceneFade.alpha > 0.005) {
      ctx.fillStyle = `rgba(11, 9, 18, ${sceneFade.alpha.toFixed(3)})`;
      ctx.fillRect(0, 0, camera.w, camera.h);
    }
    return;
  }

  ctx.save();
  ctx.clearRect(0, 0, camera.w, camera.h);
  ctx.translate(-Math.round(camera.x), -Math.round(camera.y));

  // 1. Static ground layer
  ctx.drawImage(mapCache, 0, 0);

  // 2. Draw walkable Crops & Pond beneath Y-sorted actors
  for (const b of BUILDINGS) {
    if ((b.id === "crops" || b.isPond) && visible(b)) {
      const isNear = Boolean(nearest && nearest.building && nearest.building.id === b.id);
      drawBuilding(b, ts, timeSec, isNear, b.id === nextQuestId);
    }
  }

  // Water ripples on pond
  for (const rp of ripples) {
    if (rp.r <= 0) continue;
    ctx.strokeStyle = `rgba(235, 250, 255, ${Math.max(0, rp.life * 0.75).toFixed(2)})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
    ctx.stroke();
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
  for (const s of SECRETS) {
    drawables.push({ y: s.y, draw: () => drawSecretItem(s, timeSec) });
  }
  for (const cat of pets) {
    const isNearCat = Boolean(nearest && nearest.kind === "pet" && nearest.pet === cat);
    drawables.push({
      y: cat.y + 4,
      draw: () => drawPet(cat, timeSec, isNearCat)
    });
  }
  drawables.push({
    y: player.y + 5,
    draw: () => drawPlayer(timeSec)
  });

  drawables.sort((a, b) => a.y - b.y);
  for (const item of drawables) item.draw();

  // 5. Flying pebbles & particles
  for (const pb of pebbles) {
    const px = lerp(pb.sx, pb.tx, pb.t);
    const py = lerp(pb.sy, pb.ty, pb.t) - Math.sin(pb.t * Math.PI) * 28;
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(Math.round(px - 3), Math.round(py - 3), 6, 6);
    ctx.fillStyle = "#e3dfd2";
    ctx.fillRect(Math.round(px - 2), Math.round(py - 2), 4, 4);
  }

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

  // 6. Synchronized real-time ambient daylight / twilight / night tint
  if (ts.ambient[3] > 0.01) {
    ctx.fillStyle = `rgba(${ts.ambient[0]},${ts.ambient[1]},${ts.ambient[2]},${ts.ambient[3].toFixed(3)})`;
    ctx.fillRect(0, 0, WORLD_W, WORLD_H);
  }

  // 6b. Diagonal warm sunbeams & sunlit drifting pollen (morning / day / golden sunset)
  if (ts.nightFactor < 0.72) {
    const beamStrength = (1 - ts.nightFactor) * (ts.period === "sunset" || ts.period === "morning" ? 0.14 : 0.085);
    const beamRGB = ts.period === "sunset" ? "255, 198, 112" : ts.period === "morning" ? "255, 224, 152" : "255, 248, 200";
    const drift = REDUCED_MOTION ? 0 : Math.sin(timeSec * 0.25) * 6;
    ctx.save();
    const beams = [
      { x: 96 + drift,  w: 62 },
      { x: 288 + drift * 0.7, w: 78 },
      { x: 474 + drift * 1.1, w: 58 }
    ];
    for (const bm of beams) {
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
    // Subtle sunlit pollen motes floating slowly
    if (!REDUCED_MOTION) {
      for (let i = 0; i < 14; i++) {
        const mx = ((i * 97 + timeSec * (5 + (i % 3) * 2)) % (WORLD_W - 24)) + 12;
        const my = 32 + ((i * 53 + Math.sin(timeSec * 0.9 + i) * 14 + WORLD_H) % (WORLD_H - 56));
        const ma = (0.28 + 0.35 * Math.sin(timeSec * 2 + i * 1.3)) * (1 - ts.nightFactor);
        ctx.fillStyle = `rgba(255, 250, 206, ${Math.max(0, ma).toFixed(2)})`;
        ctx.fillRect(Math.round(mx), Math.round(my), 2, 2);
      }
    }
    ctx.restore();
  }

  // 6c. Warm golden radial light pools from windows & lanterns (Eastward mood at dusk/night)
  if (ts.nightFactor > 0.22) {
    const glowPower = Math.min(1, (ts.nightFactor - 0.18) / 0.65);
    const lamps = [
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
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const lp of lamps) {
      const flicker = REDUCED_MOTION ? 1 : 0.93 + 0.07 * Math.sin(timeSec * 4.5 + lp.x);
      const alpha = lp.a * glowPower * flicker;
      const g = ctx.createRadialGradient(lp.x, lp.y, 2, lp.x, lp.y, lp.r);
      g.addColorStop(0, `rgba(255, 224, 128, ${alpha.toFixed(3)})`);
      g.addColorStop(0.45, `rgba(255, 174, 72, ${(alpha * 0.42).toFixed(3)})`);
      g.addColorStop(1, "rgba(255, 140, 40, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(lp.x, lp.y, lp.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 7. Farm fireflies with soft halos around pond & garden at night
  if (ts.nightFactor > 0.35) {
    for (let i = 0; i < 14; i++) {
      const baseX = i < 7 ? 402 + (i * 22) % 108 : 96 + (i * 29) % 162;
      const baseY = i < 7 ? 222 + (i * 19) % 94 : 226 + (i * 17) % 92;
      const fx = Math.round(baseX + (REDUCED_MOTION ? 0 : Math.sin(timeSec * 1.4 + i) * 10));
      const fy = Math.round(baseY + (REDUCED_MOTION ? 0 : Math.cos(timeSec * 1.8 + i) * 7));
      const glow = REDUCED_MOTION ? 0.7 : 0.35 + 0.65 * Math.abs(Math.sin(timeSec * 2.5 + i));
      ctx.fillStyle = `rgba(255, 224, 96, ${(ts.nightFactor * glow * 0.28).toFixed(2)})`;
      ctx.fillRect(fx - 3, fy - 3, 8, 8);
      ctx.fillStyle = `rgba(255, 248, 160, ${(ts.nightFactor * glow).toFixed(2)})`;
      ctx.fillRect(fx, fy, 2, 2);
    }
  }

  ctx.restore();

  // 7b. Subtle cinematic edge vignette inside the game viewport
  const vig = ctx.createRadialGradient(
    camera.w / 2, camera.h / 2, Math.min(camera.w, camera.h) * 0.38,
    camera.w / 2, camera.h / 2, Math.max(camera.w, camera.h) * 0.72
  );
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, "rgba(18, 12, 8, 0.22)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, camera.w, camera.h);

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
  if (sceneFade.alpha > 0.005) {
    ctx.fillStyle = `rgba(11, 9, 18, ${sceneFade.alpha.toFixed(3)})`;
    ctx.fillRect(0, 0, camera.w, camera.h);
  }
}
