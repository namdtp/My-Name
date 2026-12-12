import { ctx } from "../core/canvas.js";
import { REDUCED_MOTION, ROOM_ACTORS, ROOM_W, ROOM_H } from "../data/world.js";
import { INK_OUTLINE } from "./terrain.js";
import { player, particles } from "../game/entities.js";
import { drawCharacterSprite } from "./character.js";
import { NAM_APPEARANCE } from "../data/content.js";
import { progress } from "../core/profile.js";
import { isMobileView, camera } from "../core/layout.js";
import { roomHomeCache } from "./room-art.js";
import { drawPlayer } from "./avatars.js";

function drawRoomWindow(ts, timeSec) {
  const wx = 88;
  const wy = 69;
  const ww = 44;
  const wh = 29;
  // Dynamic sky color matching real-time outdoor clock
  if (ts.nightFactor > 0.55) {
    ctx.fillStyle = "#192347";
    ctx.fillRect(wx, wy, ww, wh);
    ctx.fillStyle = "#253463";
    ctx.fillRect(wx, wy + 14, ww, wh - 14);
    // Tiny twinkling stars & crescent moon
    ctx.fillStyle = "#fff5c2";
    ctx.fillRect(wx + 8, wy + 6, 4, 4);
    ctx.fillStyle = "#192347";
    ctx.fillRect(wx + 10, wy + 6, 2, 3);
    const tw = 0.55 + 0.45 * Math.sin(timeSec * 3);
    ctx.fillStyle = `rgba(255, 250, 210, ${tw.toFixed(2)})`;
    ctx.fillRect(wx + 24, wy + 5, 2, 2);
    ctx.fillRect(wx + 35, wy + 9, 1, 1);
    ctx.fillRect(wx + 17, wy + 13, 1, 1);
  } else {
    const skyTop = ts.period === "sunset" ? "#f5a55b" : ts.period === "morning" ? "#f7c774" : "#f7dc74";
    const skyBot = ts.period === "sunset" ? "#ffce73" : "#fff2a8";
    ctx.fillStyle = skyTop;
    ctx.fillRect(wx, wy, ww, 14);
    ctx.fillStyle = skyBot;
    ctx.fillRect(wx, wy + 14, ww, wh - 14);
  }
  // Swaying bright green garden leaves outside the window (image_2.png)
  const sway = REDUCED_MOTION ? 0 : Math.round(Math.sin(timeSec * 1.8) * 1);
  const leafDark = ts.nightFactor > 0.55 ? "#1b4d36" : "#3a8f3e";
  const leafMid  = ts.nightFactor > 0.55 ? "#296b49" : "#62bf49";
  const leafHi   = ts.nightFactor > 0.55 ? "#438c5f" : "#a3e864";
  ctx.fillStyle = leafDark;
  ctx.fillRect(wx + 12 + sway, wy + 12, 8, 17);
  ctx.fillRect(wx + 24 - sway, wy + 8, 10, 21);
  ctx.fillRect(wx + 35, wy + 15, 9, 14);
  ctx.fillStyle = leafMid;
  ctx.fillRect(wx + 14 + sway, wy + 10, 6, 15);
  ctx.fillRect(wx + 26 - sway, wy + 6, 7, 19);
  ctx.fillRect(wx + 36, wy + 13, 7, 14);
  ctx.fillStyle = leafHi;
  ctx.fillRect(wx + 16 + sway, wy + 11, 2, 9);
  ctx.fillRect(wx + 28 - sway, wy + 8, 3, 11);

  // Animated CRT code screen flicker on Nam's workstation
  const blink = Math.floor(timeSec * 2.5) % 2 === 0;
  ctx.fillStyle = "#1c3638";
  ctx.fillRect(77, 102, 24, 11);
  ctx.fillStyle = "#5ee0b8";
  ctx.fillRect(79, 104, 10, 1);
  ctx.fillRect(79, 107, 16, 1);
  ctx.fillStyle = "#ffe278";
  ctx.fillRect(79, 110, blink ? 12 : 8, 1);
}

function drawRoomTelescope(timeSec, isNearby) {
  const x = ROOM_ACTORS.telescope.x;
  const y = ROOM_ACTORS.telescope.y;
  // Floor shadow
  ctx.fillStyle = "rgba(38, 16, 30, 0.36)";
  ctx.fillRect(x - 10, y + 3, 20, 4);
  // Tripod legs with outline
  ctx.fillStyle = INK_OUTLINE;
  ctx.fillRect(x - 10, y - 6, 4, 12);
  ctx.fillRect(x + 6, y - 6, 4, 12);
  ctx.fillRect(x - 2, y - 8, 4, 12);
  ctx.fillStyle = "#adb6c9";
  ctx.fillRect(x - 9, y - 5, 2, 10);
  ctx.fillRect(x + 7, y - 5, 2, 10);
  ctx.fillRect(x - 1, y - 7, 2, 10);
  // Angled optical tube pointing up-left
  ctx.fillStyle = INK_OUTLINE;
  ctx.fillRect(x - 11, y - 24, 9, 10);
  ctx.fillRect(x - 6, y - 19, 10, 10);
  ctx.fillRect(x - 1, y - 13, 8, 7);
  ctx.fillStyle = "#d9e0f0";
  ctx.fillRect(x - 10, y - 23, 7, 7);
  ctx.fillRect(x - 5, y - 18, 8, 7);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(x - 9, y - 22, 4, 3);
  ctx.fillRect(x - 4, y - 17, 4, 2);
  // Signature red ring accent on tube (image_2.png)
  ctx.fillStyle = "#cf423c";
  ctx.fillRect(x - 7, y - 19, 4, 5);
  // Brass eyepiece & tripod mount joint
  ctx.fillStyle = "#5c6475";
  ctx.fillRect(x - 2, y - 11, 5, 4);
  ctx.fillStyle = "#ffd966";
  ctx.fillRect(x + 3, y - 10, 3, 3);

  if (isNearby) {
    const bob = REDUCED_MOTION ? 0 : Math.round(Math.sin(timeSec * 5) * 2);
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(x - 6, y - 34 + bob, 12, 9);
    ctx.fillStyle = "#fff6cf";
    ctx.fillRect(x - 5, y - 33 + bob, 10, 7);
    ctx.fillStyle = "#4d7ec4";
    ctx.fillRect(x - 2, y - 31 + bob, 4, 3);
  }
}

function drawNamNpc(timeSec, isNearby) {
  const x = ROOM_ACTORS.nam.x;
  const y = ROOM_ACTORS.nam.y;
  const dist = Math.hypot(player.x - x, player.y - y);
  const lookingAtPlayer = dist <= 60;
  let dir = "up";
  if (lookingAtPlayer) {
    if (player.x > x + 28 && Math.abs(player.y - y) < 16) dir = "right";
    else dir = "down";
  }
  const typingSwing = !lookingAtPlayer && !REDUCED_MOTION ? Math.round(Math.sin(timeSec * 9) * 1.2) : 0;
  const idleBob = REDUCED_MOTION ? 0 : (lookingAtPlayer ? Math.round(Math.abs(Math.sin(timeSec * 3.5)) * 1) : 0);

  drawCharacterSprite(ctx, x, y, {
    dir,
    bob: idleBob,
    legSwing: 0,
    armSwing: typingSwing,
    appearance: NAM_APPEARANCE,
    shadowColor: null,
    seated: true
  });

  // Crisp pixel nameplate pill "Nam"
  ctx.font = "bold 9px 'IBM Plex Mono', monospace";
  const label = "Nam";
  const tw = Math.ceil(ctx.measureText(label).width);
  const pw = tw + 10;
  const px = Math.round(x - pw / 2);
  const py = y - 41 - idleBob;
  ctx.fillStyle = "rgba(22, 14, 24, 0.85)";
  ctx.fillRect(px - 1, py - 1, pw + 2, 13);
  ctx.fillStyle = "#fff2cc";
  ctx.fillRect(px, py, pw, 11);
  ctx.fillStyle = "#2b180c";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, x, py + 6);
  ctx.textAlign = "start";
  ctx.textBaseline = "alphabetic";

  // Golden quest marker '!' if home is not visited yet, or chat bubble when nearby
  const needHome = !progress.visited.includes("home");
  if (needHome || isNearby) {
    const bob = REDUCED_MOTION ? 0 : Math.round(Math.sin(timeSec * 5.2) * 2);
    const bx = x;
    const by = py - 9 + bob;
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(bx - 7, by - 7, 14, 13);
    ctx.fillRect(bx - 2, by + 6, 4, 2);
    ctx.fillStyle = needHome ? "#ffd247" : "#fff7d6";
    ctx.fillRect(bx - 6, by - 6, 12, 11);
    if (needHome) {
      ctx.fillStyle = "#2b180c";
      ctx.fillRect(bx - 1, by - 4, 2, 5);
      ctx.fillRect(bx - 1, by + 2, 2, 2);
    } else {
      ctx.fillStyle = "#5c3317";
      ctx.fillRect(bx - 4, by - 1, 2, 2);
      ctx.fillRect(bx - 1, by - 1, 2, 2);
      ctx.fillRect(bx + 2, by - 1, 2, 2);
    }
  }
}

export function getRoomDrawOffset() {
  if (isMobileView) return { ox: 0, oy: 0 };
  return {
    ox: Math.floor((camera.w - ROOM_W) / 2),
    oy: Math.floor((camera.h - ROOM_H) / 2)
  };
}

export function renderRoomHome(ts, timeSec, nearest) {
  ctx.save();
  ctx.fillStyle = "#0b0912";
  ctx.fillRect(0, 0, camera.w, camera.h);

  const { ox, oy } = getRoomDrawOffset();
  ctx.translate(ox, oy);

  // 1. Static cutaway room interior
  ctx.drawImage(roomHomeCache, 0, 0);

  // 2. Dynamic real-time window & CRT screen
  drawRoomWindow(ts, timeSec);

  // 3. Tap destination pulse ring
  if (player.tapPulse) {
    const p = player.tapPulse;
    const r = 4 + (0.45 - p.life) * 24;
    ctx.strokeStyle = `rgba(255, 240, 150, ${(p.life * 2).toFixed(2)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Subtle sparkle / nearby badges on interactive props (Mirror, Todolist Board, Bookshelf)
  const nearMirror = Boolean(nearest && nearest.kind === "mirror");
  if (nearMirror || Math.sin(timeSec * 3.5) > 0.72) {
    const mx = ROOM_ACTORS.mirror.x;
    const my = ROOM_ACTORS.mirror.y - 26;
    ctx.fillStyle = "#fff9cc";
    ctx.fillRect(mx - 1, my - 3, 2, 6);
    ctx.fillRect(mx - 3, my - 1, 6, 2);
  }
  if (nearest && nearest.kind === "todolist") {
    const bob = REDUCED_MOTION ? 0 : Math.round(Math.sin(timeSec * 5) * 2);
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(145, 56 + bob, 12, 10);
    ctx.fillStyle = "#fff7d6";
    ctx.fillRect(146, 57 + bob, 10, 8);
    ctx.fillStyle = "#3ea847";
    ctx.fillRect(148, 59 + bob, 2, 2);
    ctx.fillRect(148, 62 + bob, 2, 2);
    ctx.fillStyle = "#6e472d";
    ctx.fillRect(151, 59 + bob, 4, 1);
    ctx.fillRect(151, 62 + bob, 4, 1);
  }
  if (nearest && nearest.kind === "bookshelf") {
    const bob = REDUCED_MOTION ? 0 : Math.round(Math.sin(timeSec * 5) * 2);
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(184, 58 + bob, 14, 10);
    ctx.fillStyle = "#fff7d6";
    ctx.fillRect(185, 59 + bob, 12, 8);
    ctx.fillStyle = "#c94b4b";
    ctx.fillRect(186, 60 + bob, 4, 6);
    ctx.fillStyle = "#4c84b8";
    ctx.fillRect(191, 60 + bob, 5, 6);
  }

  // 4. Y-sorted dynamic actors inside room (Nam, Telescope, Player)
  const actors = [
    { y: ROOM_ACTORS.nam.y + 4, draw: () => drawNamNpc(timeSec, Boolean(nearest && nearest.kind === "nam")) },
    { y: ROOM_ACTORS.telescope.y + 3, draw: () => drawRoomTelescope(timeSec, Boolean(nearest && nearest.kind === "telescope")) },
    { y: player.y + 5, draw: () => drawPlayer(timeSec) }
  ];
  actors.sort((a, b) => a.y - b.y);
  for (const a of actors) a.draw();

  // 5. Particles inside room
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

  // 6. Signature Eastward sunlit shafts (day/morning/sunset) OR warm Edison glow pools (always cozy, richer at night)
  if (ts.nightFactor < 0.72) {
    const beamAlpha = (1 - ts.nightFactor) * (ts.period === "sunset" ? 0.22 : 0.17);
    const beamCol = ts.period === "sunset" ? "255, 198, 126" : "255, 242, 186";
    ctx.save();
    // Vertical skylight shaft across bookshelf & right floor (like image_2.png)
    const shaftGrad = ctx.createLinearGradient(210, 48, 210, 248);
    shaftGrad.addColorStop(0, `rgba(${beamCol}, ${(beamAlpha * 0.9).toFixed(3)})`);
    shaftGrad.addColorStop(0.65, `rgba(${beamCol}, ${(beamAlpha * 1.1).toFixed(3)})`);
    shaftGrad.addColorStop(1, `rgba(${beamCol}, 0)`);
    ctx.fillStyle = shaftGrad;
    ctx.fillRect(184, 52, 48, 196);
    // Warm sunlit floor patches from window onto sage & pink rugs
    ctx.fillStyle = `rgba(${beamCol}, ${(beamAlpha * 1.05).toFixed(3)})`;
    ctx.fillRect(108, 148, 34, 16);
    ctx.fillRect(160, 162, 54, 24);
    ctx.fillRect(184, 196, 46, 22);
    ctx.restore();
  } else {
    // Cozy dim indigo interior tint at night + dimmed exit doorway
    ctx.fillStyle = "rgba(14, 11, 30, 0.34)";
    ctx.fillRect(34, 14, 252, 240);
    ctx.fillStyle = "rgba(18, 22, 48, 0.48)";
    ctx.fillRect(134, 256, 52, 54);
  }

  // Warm Edison wall bulbs, Nam's desk lamp & doorway light pools
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  const lampStrength = 0.22 + ts.nightFactor * 0.34;
  const roomLamps = [
    { x: 46,  y: 82,  r: 36, a: lampStrength * 0.85 }, // Left wall bulbs
    { x: 274, y: 82,  r: 36, a: lampStrength * 0.85 }, // Right wall bulbs
    { x: 124, y: 112, r: 44, a: lampStrength * 1.05 }, // Nam's desk lamp
    { x: 88,  y: 108, r: 24, a: 0.14 + ts.nightFactor * 0.14, rgb: "110, 232, 196" }, // CRT glow
    { x: 160, y: 286, r: 42, a: ts.nightFactor < 0.6 ? 0.24 : 0.16 } // Exit doorway sunlight/porch glow
  ];
  for (const lp of roomLamps) {
    const fl = REDUCED_MOTION ? 1 : 0.94 + 0.06 * Math.sin(timeSec * 4.2 + lp.x);
    const col = lp.rgb || "255, 206, 118";
    const g = ctx.createRadialGradient(lp.x, lp.y, 2, lp.x, lp.y, lp.r);
    g.addColorStop(0, `rgba(${col}, ${(lp.a * fl).toFixed(3)})`);
    g.addColorStop(0.55, `rgba(${col}, ${(lp.a * 0.35 * fl).toFixed(3)})`);
    g.addColorStop(1, `rgba(${col}, 0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(lp.x, lp.y, lp.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Subtle pulsing downward arrow in sunlit doorway so exit is unmistakable
  const exitBob = REDUCED_MOTION ? 0 : Math.round(Math.sin(timeSec * 4) * 1.5);
  ctx.fillStyle = "rgba(43, 24, 12, 0.72)";
  ctx.fillRect(156, 266 + exitBob, 8, 3);
  ctx.fillRect(158, 269 + exitBob, 4, 2);
  ctx.fillStyle = "#fff8cf";
  ctx.fillRect(157, 266 + exitBob, 6, 2);
  ctx.fillRect(159, 268 + exitBob, 2, 2);

  ctx.restore();
}
