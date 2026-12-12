import { ctx } from "../core/canvas.js";
import { REDUCED_MOTION, ROOM_ACTORS, ROOM_W, ROOM_H } from "../data/world.js";
import { INK_OUTLINE } from "./terrain.js";
import { player, particles, roomState } from "../game/entities.js";
import { drawCharacterSprite } from "./character.js";
import { NAM_APPEARANCE } from "../data/content.js";
import { progress } from "../core/profile.js";
import { isMobileView, camera } from "../core/layout.js";
import { roomHomeCache } from "./room-art.js";
import { drawPlayer } from "./avatars.js";

function drawRoomWindow(ts, timeSec) {
  const wx = 117;
  const wy = 69;
  const ww = 48;
  const wh = 30;
  // Dynamic sky color matching real-time outdoor clock
  if (ts.nightFactor > 0.55) {
    ctx.fillStyle = "#172042";
    ctx.fillRect(wx, wy, ww, wh);
    ctx.fillStyle = "#22305c";
    ctx.fillRect(wx, wy + 15, ww, wh - 15);
    // Crescent moon & twinkling stars
    ctx.fillStyle = "#fff5c2";
    ctx.fillRect(wx + 9, wy + 5, 4, 4);
    ctx.fillStyle = "#172042";
    ctx.fillRect(wx + 11, wy + 5, 2, 3);
    const tw = 0.55 + 0.45 * Math.sin(timeSec * 3);
    ctx.fillStyle = `rgba(255, 250, 210, ${tw.toFixed(2)})`;
    ctx.fillRect(wx + 25, wy + 5, 2, 2);
    ctx.fillRect(wx + 37, wy + 8, 1, 1);
    ctx.fillRect(wx + 19, wy + 12, 1, 1);
    ctx.fillRect(wx + 32, wy + 14, 1, 1);
  } else {
    const skyTop = ts.period === "sunset" ? "#f29d57" : ts.period === "morning" ? "#8cd0f2" : "#7cc8f0";
    const skyBot = ts.period === "sunset" ? "#ffd178" : "#d4f2ff";
    ctx.fillStyle = skyTop;
    ctx.fillRect(wx, wy, ww, 15);
    ctx.fillStyle = skyBot;
    ctx.fillRect(wx, wy + 15, ww, wh - 15);
    // Soft drifting cloud puff inside window
    const cx = wx + 12 + (REDUCED_MOTION ? 0 : Math.floor((timeSec * 2.5) % 24));
    ctx.fillStyle = "rgba(255, 252, 240, 0.78)";
    ctx.fillRect(cx, wy + 6, 10, 3);
    ctx.fillRect(cx + 2, wy + 5, 6, 2);
  }
  // Swaying bright green garden leaves outside the window
  const sway = REDUCED_MOTION ? 0 : Math.round(Math.sin(timeSec * 1.8) * 1);
  const leafDark = ts.nightFactor > 0.55 ? "#1b4d36" : "#3a8f3e";
  const leafMid  = ts.nightFactor > 0.55 ? "#296b49" : "#62bf49";
  const leafHi   = ts.nightFactor > 0.55 ? "#438c5f" : "#a3e864";
  ctx.fillStyle = leafDark;
  ctx.fillRect(wx + 9 + sway, wy + 16, 9, 14);
  ctx.fillRect(wx + 22 - sway, wy + 13, 10, 17);
  ctx.fillRect(wx + 35, wy + 17, 10, 13);
  ctx.fillStyle = leafMid;
  ctx.fillRect(wx + 11 + sway, wy + 14, 6, 14);
  ctx.fillRect(wx + 24 - sway, wy + 11, 7, 16);
  ctx.fillRect(wx + 36, wy + 15, 7, 13);
  ctx.fillStyle = leafHi;
  ctx.fillRect(wx + 13 + sway, wy + 15, 2, 7);
  ctx.fillRect(wx + 26 - sway, wy + 13, 3, 8);

  // Subtle wooden window mullion crossbar
  ctx.fillStyle = "rgba(150, 96, 46, 0.78)";
  ctx.fillRect(wx + 23, wy, 2, wh);
  ctx.fillRect(wx, wy + 14, ww, 1);

  // Neat cream sheer curtains tucked along left & right edges of window
  ctx.fillStyle = "#f5edd8";
  ctx.fillRect(wx, wy, 5, wh);
  ctx.fillRect(wx + ww - 5, wy, 5, wh);
  ctx.fillStyle = "#ded2b6";
  ctx.fillRect(wx + 4, wy, 1, wh);
  ctx.fillRect(wx + ww - 5, wy, 1, wh);
  ctx.fillStyle = "#d99d4e";
  ctx.fillRect(wx, wy + 19, 5, 2);
  ctx.fillRect(wx + ww - 5, wy + 19, 5, 2);

  // Animated code lines on Nam's tidy desk monitor (x: 71..93, y: 96..109)
  const blink = Math.floor(timeSec * 2.4) % 2 === 0;
  ctx.fillStyle = "#1b333b";
  ctx.fillRect(71, 96, 22, 13);
  ctx.fillStyle = "#62e6bd";
  ctx.fillRect(73, 98, 9, 1);
  ctx.fillRect(73, 101, 15, 1);
  ctx.fillStyle = "#99d2ff";
  ctx.fillRect(75, 104, 11, 1);
  ctx.fillStyle = "#ffe278";
  ctx.fillRect(73, 107, blink ? 12 : 7, 1);
}

function drawRoomAquarium(timeSec, isNearby) {
  const ax = 228;
  const ay = 89;
  const aw = 46;
  const ah = 24;

  // Layered turquoise illuminated water
  ctx.fillStyle = "#2ea8bd";
  ctx.fillRect(ax, ay, aw, 9);
  ctx.fillStyle = "#20849e";
  ctx.fillRect(ax, ay + 9, aw, 11);
  ctx.fillStyle = "#c9a66b";
  ctx.fillRect(ax, ay + 20, aw, 4); // Warm sand gravel bed
  ctx.fillStyle = "#e0c289";
  ctx.fillRect(ax + 4, ay + 21, 5, 1);
  ctx.fillRect(ax + 24, ay + 22, 6, 1);
  ctx.fillRect(ax + 37, ay + 21, 4, 1);

  // Gently swaying aquatic plants
  const sw = REDUCED_MOTION ? 0 : Math.round(Math.sin(timeSec * 2.2) * 1);
  ctx.fillStyle = "#2c8c58";
  ctx.fillRect(ax + 4 + sw, ay + 10, 2, 10);
  ctx.fillRect(ax + 7, ay + 13, 2, 7);
  ctx.fillRect(ax + 37 - sw, ay + 9, 2, 11);
  ctx.fillRect(ax + 40, ay + 12, 2, 8);
  ctx.fillStyle = "#5ed17f";
  ctx.fillRect(ax + 5 + sw, ay + 11, 1, 6);
  ctx.fillRect(ax + 38 - sw, ay + 10, 1, 7);

  // Small decorative pebble rock
  ctx.fillStyle = "#7a7d87";
  ctx.fillRect(ax + 18, ay + 18, 6, 3);
  ctx.fillStyle = "#a3a7b3";
  ctx.fillRect(ax + 19, ay + 18, 3, 1);

  // 3 live animated colorful pixel fish swimming back & forth!
  const excited = (performance.now() - roomState.aquariumFeedAt) < 4200;
  const spdMul = excited ? 1.8 : 1.0;
  const fishes = [
    { speed: 0.72 * spdMul, phase: 0.4, baseY: ay + 7,  body: "#ff8c42", fin: "#ffd966", len: 5 }, // Clownfish
    { speed: 0.56 * spdMul, phase: 2.8, baseY: ay + 14, body: "#ffe159", fin: "#ff9e5e", len: 4 }, // Golden guppy
    { speed: 0.92 * spdMul, phase: 5.1, baseY: ay + 11, body: "#7ce8ff", fin: "#ff5c7a", len: 4 }  // Neon tetra
  ];
  for (const f of fishes) {
    const wave = REDUCED_MOTION ? Math.sin(f.phase) : Math.sin(timeSec * f.speed + f.phase);
    const dir = REDUCED_MOTION ? 1 : (Math.cos(timeSec * f.speed + f.phase) >= 0 ? 1 : -1);
    const fx = Math.round(ax + 6 + (wave * 0.5 + 0.5) * (aw - 15));
    const fy = Math.round(f.baseY + (excited ? -2 : 0) + (REDUCED_MOTION ? 0 : Math.sin(timeSec * 3.2 + f.phase) * 1.4));
    ctx.fillStyle = f.body;
    ctx.fillRect(fx, fy, f.len, 2);
    ctx.fillStyle = f.fin;
    ctx.fillRect(dir > 0 ? fx - 2 : fx + f.len, fy, 2, 2);
    ctx.fillStyle = "#16202a";
    ctx.fillRect(dir > 0 ? fx + f.len - 1 : fx, fy, 1, 1);
  }

  // Rising tiny translucent air bubbles
  for (let i = 0; i < 4; i++) {
    const bx = ax + 11 + i * 9;
    const progress = REDUCED_MOTION ? (i * 0.25) : ((timeSec * 0.55 + i * 0.31) % 1);
    const by = Math.round(ay + 19 - progress * 17);
    ctx.fillStyle = "rgba(225, 252, 255, 0.78)";
    ctx.fillRect(bx, by, 1, 1);
  }

  // Crisp diagonal glass sheen glint
  ctx.fillStyle = "rgba(255, 255, 255, 0.22)";
  ctx.fillRect(ax + 2, ay + 1, 2, 7);
  ctx.fillRect(ax + 5, ay + 1, 1, 4);

  if (isNearby) {
    const bob = REDUCED_MOTION ? 0 : Math.round(Math.sin(timeSec * 5) * 2);
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(245, 70 + bob, 12, 10);
    ctx.fillStyle = "#fff7d6";
    ctx.fillRect(246, 71 + bob, 10, 8);
    ctx.fillStyle = "#ff8c42";
    ctx.fillRect(248, 74 + bob, 5, 2);
    ctx.fillStyle = "#2ea8bd";
    ctx.fillRect(253, 73 + bob, 2, 4);
  }
}

function drawRoomTvScreen(timeSec, isNearby) {
  const tx = 233;
  const ty = 177;
  const tw = 34;
  const th = 16;
  const ch = roomState.tvChannel % 3;

  if (ch === 0) {
    // Channel 1: Cozy Lofi Pixel Sunset City
    ctx.fillStyle = "#5c3b6e";
    ctx.fillRect(tx, ty, tw, 6);
    ctx.fillStyle = "#d96b62";
    ctx.fillRect(tx, ty + 6, tw, 5);
    ctx.fillStyle = "#ffb86c";
    ctx.fillRect(tx, ty + 11, tw, 5);
    // Warm setting sun
    ctx.fillStyle = "#fff1a8";
    ctx.fillRect(tx + 14, ty + 6, 6, 5);
    // Silhouetted skyline
    ctx.fillStyle = "#241933";
    ctx.fillRect(tx, ty + 11, 7, 5);
    ctx.fillRect(tx + 9, ty + 12, 6, 4);
    ctx.fillRect(tx + 22, ty + 10, 5, 6);
    ctx.fillRect(tx + 28, ty + 12, 6, 4);
    // Tiny warm window lights blinking gently
    ctx.fillStyle = "#ffe885";
    ctx.fillRect(tx + 2, ty + 13, 1, 1);
    ctx.fillRect(tx + 24, ty + 12, 1, 1);
    if (Math.floor(timeSec * 1.5) % 2 === 0) ctx.fillRect(tx + 11, ty + 14, 1, 1);
  } else if (ch === 1) {
    // Channel 2: Sunny Garden Weather Forecast
    ctx.fillStyle = "#6bc2f0";
    ctx.fillRect(tx, ty, tw, 11);
    ctx.fillStyle = "#5eb84c";
    ctx.fillRect(tx, ty + 11, tw, 5);
    ctx.fillStyle = "#ffe66d";
    ctx.fillRect(tx + 4, ty + 2, 4, 4);
    const cloudX = tx + 13 + (REDUCED_MOTION ? 0 : Math.floor((timeSec * 4) % 14));
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(cloudX, ty + 4, 7, 2);
    ctx.fillRect(cloudX + 2, ty + 3, 3, 1);
  } else {
    // Channel 3: Mướp Cat Cartoon!
    ctx.fillStyle = "#91d9b8";
    ctx.fillRect(tx, ty, tw, 11);
    ctx.fillStyle = "#59a854";
    ctx.fillRect(tx, ty + 11, tw, 5);
    const hop = REDUCED_MOTION ? 0 : Math.round(Math.abs(Math.sin(timeSec * 4.5)) * 2);
    const catX = tx + 13 + (REDUCED_MOTION ? 0 : Math.round(Math.sin(timeSec * 1.4) * 5));
    const catY = ty + 8 - hop;
    ctx.fillStyle = "#e8923f";
    ctx.fillRect(catX, catY, 6, 4);
    ctx.fillRect(catX, catY - 1, 2, 1);
    ctx.fillRect(catX + 4, catY - 1, 2, 1);
    ctx.fillStyle = "#2b180c";
    ctx.fillRect(catX + 1, catY + 1, 1, 1);
    ctx.fillRect(catX + 4, catY + 1, 1, 1);
  }

  // Subtle scanline glint on screen
  ctx.fillStyle = "rgba(255, 255, 255, 0.14)";
  ctx.fillRect(tx + 1, ty + 1, tw - 2, 1);

  if (isNearby) {
    const bob = REDUCED_MOTION ? 0 : Math.round(Math.sin(timeSec * 5) * 2);
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(244, 160 + bob, 12, 10);
    ctx.fillStyle = "#fff7d6";
    ctx.fillRect(245, 161 + bob, 10, 8);
    ctx.fillStyle = "#4e83b5";
    ctx.fillRect(247, 163 + bob, 6, 4);
  }
}

function drawRoomTelescope(timeSec, isNearby) {
  // Positioned right in front of the center window (x: 142, y: 128) pointing up toward the sky!
  const x = ROOM_ACTORS.telescope.x;
  const y = ROOM_ACTORS.telescope.y;
  // Floor shadow
  ctx.fillStyle = "rgba(38, 16, 30, 0.28)";
  ctx.fillRect(x - 9, y + 3, 18, 4);
  // Sleek aluminum tripod legs
  ctx.fillStyle = INK_OUTLINE;
  ctx.fillRect(x - 8, y - 6, 3, 11);
  ctx.fillRect(x + 5, y - 6, 3, 11);
  ctx.fillRect(x - 1, y - 8, 3, 11);
  ctx.fillStyle = "#b8c2d4";
  ctx.fillRect(x - 7, y - 5, 1, 9);
  ctx.fillRect(x + 6, y - 5, 1, 9);
  ctx.fillRect(x, y - 7, 1, 9);
  // Optical tube angled upward toward the window glass
  ctx.fillStyle = INK_OUTLINE;
  ctx.fillRect(x - 9, y - 24, 8, 9);
  ctx.fillRect(x - 5, y - 19, 9, 9);
  ctx.fillRect(x, y - 13, 7, 6);
  ctx.fillStyle = "#eef2fa";
  ctx.fillRect(x - 8, y - 23, 6, 6);
  ctx.fillRect(x - 4, y - 18, 7, 6);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(x - 7, y - 22, 4, 2);
  ctx.fillRect(x - 3, y - 17, 4, 2);
  // Crisp crimson accent band & brass eyepiece
  ctx.fillStyle = "#cf423c";
  ctx.fillRect(x - 6, y - 19, 3, 5);
  ctx.fillStyle = "#5c6475";
  ctx.fillRect(x - 2, y - 11, 5, 4);
  ctx.fillStyle = "#ffd966";
  ctx.fillRect(x + 3, y - 10, 3, 3);

  if (isNearby) {
    const bob = REDUCED_MOTION ? 0 : Math.round(Math.sin(timeSec * 5) * 2);
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(x - 6, y - 35 + bob, 12, 9);
    ctx.fillStyle = "#fff6cf";
    ctx.fillRect(x - 5, y - 34 + bob, 10, 7);
    ctx.fillStyle = "#4d7ec4";
    ctx.fillRect(x - 2, y - 32 + bob, 4, 3);
  }
}

function drawSofaCoffeeTable(timeSec, isNearby) {
  // Low oak coffee table right in front of the sofa (x: 152..190, y: 204..218)
  ctx.fillStyle = "rgba(24, 14, 12, 0.28)";
  ctx.fillRect(153, 215, 36, 5);
  // Table legs
  ctx.fillStyle = INK_OUTLINE;
  ctx.fillRect(154, 212, 4, 6);
  ctx.fillRect(184, 212, 4, 6);
  ctx.fillStyle = "#7a4927";
  ctx.fillRect(155, 213, 2, 4);
  ctx.fillRect(185, 213, 2, 4);
  // Oak tabletop
  ctx.fillStyle = INK_OUTLINE;
  ctx.fillRect(152, 203, 38, 12);
  ctx.fillStyle = "#c98b4d";
  ctx.fillRect(153, 204, 36, 9);
  ctx.fillStyle = "#e3ac6b";
  ctx.fillRect(153, 204, 36, 2);
  ctx.fillStyle = "#915d2c";
  ctx.fillRect(153, 212, 36, 2);

  // Miniature pixel Chess / Caro board centered on the coffee table!
  ctx.fillStyle = "#4a2a14";
  ctx.fillRect(162, 204, 18, 9);
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 8; c++) {
      ctx.fillStyle = (r + c) % 2 === 0 ? "#f7e5b8" : "#8c542b";
      ctx.fillRect(163 + c * 2, 205 + r * 2, 2, 2);
    }
  }
  // Tiny chess piece dots on board
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(165, 205, 1, 2);
  ctx.fillRect(171, 207, 1, 2);
  ctx.fillStyle = "#1d1821";
  ctx.fillRect(169, 209, 1, 2);
  ctx.fillRect(175, 207, 1, 2);

  // Two cozy cream teacups flanking the board
  ctx.fillStyle = "#fff7e0";
  ctx.fillRect(155, 206, 4, 4);
  ctx.fillRect(183, 206, 4, 4);
  ctx.fillStyle = "#784624";
  ctx.fillRect(156, 207, 2, 1);
  ctx.fillRect(184, 207, 2, 1);

  if (isNearby && !player.seatedOnSofa) {
    const bob = REDUCED_MOTION ? 0 : Math.round(Math.sin(timeSec * 5) * 2);
    const bx = 171;
    const by = 160 + bob;
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(bx - 8, by, 16, 11);
    ctx.fillStyle = "#fff7d6";
    ctx.fillRect(bx - 7, by + 1, 14, 9);
    // Mini 2x2 checkered chess icon inside bubble
    ctx.fillStyle = "#8c542b";
    ctx.fillRect(bx - 4, by + 3, 3, 3);
    ctx.fillRect(bx + 1, by + 6, 3, 3);
    ctx.fillStyle = "#3a2518";
    ctx.fillRect(bx + 1, by + 3, 3, 3);
    ctx.fillRect(bx - 4, by + 6, 3, 3);
  }
}

function drawNamNpc(timeSec, isNearby) {
  // When player sits on the sofa, Nam joins you right next to you on the sofa!
  const onSofa = Boolean(player.seatedOnSofa);
  const x = onSofa ? ROOM_ACTORS.sofa.seatNamX : ROOM_ACTORS.nam.x;
  const y = onSofa ? ROOM_ACTORS.sofa.seatY : ROOM_ACTORS.nam.y;

  const dist = Math.hypot(player.x - x, player.y - y);
  const lookingAtPlayer = !onSofa && dist <= 56;
  let dir = onSofa ? "down" : "up";
  if (lookingAtPlayer) {
    if (player.x > x + 26 && Math.abs(player.y - y) < 16) dir = "right";
    else dir = "down";
  }
  const typingSwing = !onSofa && !lookingAtPlayer && !REDUCED_MOTION ? Math.round(Math.sin(timeSec * 9) * 1.2) : 0;
  const idleBob = REDUCED_MOTION ? 0 : (lookingAtPlayer || onSofa ? Math.round(Math.abs(Math.sin(timeSec * 3.2)) * 1) : 0);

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
  const needHome = !onSofa && !progress.visited.includes("home");
  if (needHome || (!onSofa && isNearby)) {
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

  // 1. Static tidy room interior
  ctx.drawImage(roomHomeCache, 0, 0);

  // 2. Dynamic real-time window, desk screen, animated aquarium & animated TV
  drawRoomWindow(ts, timeSec);
  drawRoomAquarium(timeSec, Boolean(nearest && nearest.kind === "aquarium"));
  drawRoomTvScreen(timeSec, Boolean(nearest && nearest.kind === "tv"));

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

  // Nearby badges on wall / floor interactive props (Todolist, Bookshelf, Piano)
  if (nearest && nearest.kind === "todolist") {
    const bob = REDUCED_MOTION ? 0 : Math.round(Math.sin(timeSec * 5) * 2);
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(51, 55 + bob, 12, 10);
    ctx.fillStyle = "#fff7d6";
    ctx.fillRect(52, 56 + bob, 10, 8);
    ctx.fillStyle = "#3ea847";
    ctx.fillRect(54, 58 + bob, 2, 2);
    ctx.fillRect(54, 61 + bob, 2, 2);
    ctx.fillStyle = "#6e472d";
    ctx.fillRect(57, 58 + bob, 4, 1);
    ctx.fillRect(57, 61 + bob, 4, 1);
  }
  if (nearest && nearest.kind === "bookshelf") {
    const bob = REDUCED_MOTION ? 0 : Math.round(Math.sin(timeSec * 5) * 2);
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(190, 56 + bob, 14, 10);
    ctx.fillStyle = "#fff7d6";
    ctx.fillRect(191, 57 + bob, 12, 8);
    ctx.fillStyle = "#c94b4b";
    ctx.fillRect(192, 58 + bob, 4, 6);
    ctx.fillStyle = "#4c84b8";
    ctx.fillRect(197, 58 + bob, 5, 6);
  }
  if (nearest && nearest.kind === "piano") {
    const bob = REDUCED_MOTION ? 0 : Math.round(Math.sin(timeSec * 5) * 2);
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(61, 170 + bob, 14, 10);
    ctx.fillStyle = "#fff7d6";
    ctx.fillRect(62, 171 + bob, 12, 8);
    // Tiny pixel musical note ♪
    ctx.fillStyle = "#592b24";
    ctx.fillRect(65, 176 + bob, 3, 2);
    ctx.fillRect(67, 172 + bob, 1, 5);
    ctx.fillRect(67, 172 + bob, 4, 1);
    ctx.fillRect(70, 172 + bob, 1, 4);
    ctx.fillRect(69, 175 + bob, 2, 2);
  }

  // 4. Y-sorted dynamic actors inside room (Telescope at window, Nam, Player, Chess Coffee Table)
  const namY = player.seatedOnSofa ? ROOM_ACTORS.sofa.seatY + 4 : ROOM_ACTORS.nam.y + 4;
  const actors = [
    { y: ROOM_ACTORS.telescope.y + 2, draw: () => drawRoomTelescope(timeSec, Boolean(nearest && nearest.kind === "telescope")) },
    { y: namY, draw: () => drawNamNpc(timeSec, Boolean(nearest && nearest.kind === "nam")) },
    { y: player.y + 5, draw: () => drawPlayer(timeSec) },
    { y: 214, draw: () => drawSofaCoffeeTable(timeSec, Boolean(nearest && nearest.kind === "sofa")) }
  ];
  actors.sort((a, b) => a.y - b.y);
  for (const a of actors) a.draw();

  // 5. Particles inside room (sparkles, hearts, musical notes)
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
    } else if (p.kind === "note") {
      const nx = Math.round(p.x);
      const ny = Math.round(p.y);
      ctx.fillRect(nx, ny + 3, 3, 2);
      ctx.fillRect(nx + 2, ny - 2, 1, 6);
      ctx.fillRect(nx + 2, ny - 2, 3, 1);
    } else {
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size || 3, p.size || 3);
    }
  }
  ctx.globalAlpha = 1;

  // 6. Soft sunlit window rays (day) OR cozy dim evening tint (night)
  if (ts.nightFactor < 0.72) {
    const beamAlpha = (1 - ts.nightFactor) * (ts.period === "sunset" ? 0.19 : 0.14);
    const beamCol = ts.period === "sunset" ? "255, 198, 126" : "255, 245, 200";
    ctx.save();
    // Soft sunbeam pouring through center window onto clean floorboards
    const shaftGrad = ctx.createLinearGradient(142, 72, 142, 215);
    shaftGrad.addColorStop(0, `rgba(${beamCol}, ${(beamAlpha * 1.15).toFixed(3)})`);
    shaftGrad.addColorStop(0.7, `rgba(${beamCol}, ${(beamAlpha * 0.7).toFixed(3)})`);
    shaftGrad.addColorStop(1, `rgba(${beamCol}, 0)`);
    ctx.fillStyle = shaftGrad;
    ctx.fillRect(117, 98, 48, 118);
    ctx.restore();
  } else {
    ctx.fillStyle = "rgba(14, 11, 30, 0.34)";
    ctx.fillRect(34, 14, 252, 240);
    ctx.fillStyle = "rgba(18, 22, 48, 0.48)";
    ctx.fillRect(134, 256, 52, 54);
  }

  // Warm sconce lights, desk lamp, glowing aquarium & TV ambient pools
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  const lampStrength = 0.20 + ts.nightFactor * 0.32;
  const roomLamps = [
    { x: 42,  y: 77,  r: 32, a: lampStrength * 0.85 }, // Left wall sconce
    { x: 278, y: 77,  r: 32, a: lampStrength * 0.85 }, // Right wall sconce
    { x: 100, y: 105, r: 36, a: lampStrength * 1.05 }, // Nam's desk lamp
    { x: 251, y: 102, r: 36, a: 0.14 + ts.nightFactor * 0.18, rgb: "102, 232, 242" }, // Aquarium glow
    { x: 250, y: 186, r: 30, a: 0.10 + ts.nightFactor * 0.14, rgb: "160, 205, 255" }, // TV screen glow
    { x: 160, y: 286, r: 42, a: ts.nightFactor < 0.6 ? 0.22 : 0.15 } // Sunlit exit doorway
  ];
  for (const lp of roomLamps) {
    const fl = REDUCED_MOTION ? 1 : 0.94 + 0.06 * Math.sin(timeSec * 4.2 + lp.x);
    const col = lp.rgb || "255, 208, 122";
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

  // Subtle pulsing downward arrow in sunlit doorway
  const exitBob = REDUCED_MOTION ? 0 : Math.round(Math.sin(timeSec * 4) * 1.5);
  ctx.fillStyle = "rgba(43, 24, 12, 0.72)";
  ctx.fillRect(156, 266 + exitBob, 8, 3);
  ctx.fillRect(158, 269 + exitBob, 4, 2);
  ctx.fillStyle = "#fff8cf";
  ctx.fillRect(157, 266 + exitBob, 6, 2);
  ctx.fillRect(159, 268 + exitBob, 2, 2);

  ctx.restore();
}
