import { drawDestination } from "./feedback.js";
import { ctx } from "../core/canvas.js";
import { REDUCED_MOTION, ROOM_ACTORS, ROOM_W, ROOM_H } from "../data/world.js";
import { INK_OUTLINE } from "./terrain.js";
import { player, namNpc, particles, roomState } from "../game/entities.js";
import { drawCharacterSprite } from "./character.js";
import { NAM_APPEARANCE, TV_CHANNELS } from "../data/content.js";
import { progress } from "../core/profile.js";
import { isMobileView, camera } from "../core/layout.js";
import { roomHomeCache, ROOM_LIGHTS } from "./room-art.js";
import { drawOldBox } from "./old-box.js";
import { oldBox } from "../game/old-box.js";
import { WINTER, lightColor } from "../data/season.js";
import { drawPlayer } from "./avatars.js";

function drawRoomWindow(ts, timeSec) {
  const wx = 57;
  const wy = 45;
  const ww = 42;
  const wh = 30;
  const night = WINTER ? ts.nightFactor > 0.55 : undefined;
  if (WINTER) {
    // Cold winter sky outside (contrasts with the warm room)
    ctx.fillStyle = night ? "#10193a" : (ts.period === "sunset" ? "#b8a3c4" : "#a9c6e4");
    ctx.fillRect(wx, wy, ww, wh);
    ctx.fillStyle = night ? "#1e2c58" : (ts.period === "sunset" ? "#f0c4b0" : "#d6e8f6");
    ctx.fillRect(wx, wy + 15, ww, wh - 15);
    if (night) {
      const tw = 0.55 + 0.45 * Math.sin(timeSec * 3);
      ctx.fillStyle = "#fff5c2";
      ctx.fillRect(wx + 8, wy + 5, 4, 4);
      ctx.fillStyle = "#10193a";
      ctx.fillRect(wx + 10, wy + 5, 2, 3);
      ctx.fillStyle = `rgba(255, 250, 210, ${tw.toFixed(2)})`;
      ctx.fillRect(wx + 23, wy + 5, 2, 2);
      ctx.fillRect(wx + 33, wy + 9, 1, 1);
    }
    // Snowy hills and frosted pine trees outside
    ctx.fillStyle = night ? "#8fa9cc" : "#f4f9ff";
    ctx.fillRect(wx, wy + 24, ww, 6);
    ctx.fillRect(wx + 4, wy + 22, 14, 2);
    ctx.fillRect(wx + 24, wy + 21, 16, 3);
    const pineA = night ? "#0f2a24" : "#1f5438";
    const pineB = night ? "#1d4538" : "#2a6b47";
    for (const px of [wx + 12, wx + 30]) {
      ctx.fillStyle = pineA;
      ctx.fillRect(px - 1, wy + 12, 3, 12);
      ctx.fillRect(px - 3, wy + 17, 7, 5);
      ctx.fillRect(px - 5, wy + 20, 11, 4);
      ctx.fillStyle = pineB;
      ctx.fillRect(px - 2, wy + 18, 2, 3);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(px - 1, wy + 12, 2, 1);
      ctx.fillRect(px - 3, wy + 17, 2, 1);
      ctx.fillRect(px - 5, wy + 20, 2, 1);
      ctx.fillRect(px + 2, wy + 22, 2, 1);
    }
    // Falling snowflakes (few, cheap)
    ctx.fillStyle = "#ffffff";
    for (let i = 0; i < 9; i++) {
      const drift = REDUCED_MOTION ? 0 : Math.sin(timeSec * 1.3 + i) * 2;
      const fx = Math.round(wx + ((i * 13 + 3) % (ww - 4)) + drift);
      const fy = REDUCED_MOTION ? wy + ((i * 7) % (wh - 6)) : wy + ((timeSec * (7 + (i % 3) * 3) + i * 11) % (wh - 2));
      ctx.fillRect(Math.max(wx, Math.min(wx + ww - 1, fx)), Math.round(fy), i % 3 === 0 ? 2 : 1, i % 3 === 0 ? 2 : 1);
    }
  }
  if (!WINTER) {
    // Dynamic real-time sky inside the living room window
    if (ts.nightFactor > 0.55) {
      ctx.fillStyle = "#172042";
      ctx.fillRect(wx, wy, ww, wh);
      ctx.fillStyle = "#22305c";
      ctx.fillRect(wx, wy + 15, ww, wh - 15);
      ctx.fillStyle = "#fff5c2";
      ctx.fillRect(wx + 8, wy + 5, 4, 4);
      ctx.fillStyle = "#172042";
      ctx.fillRect(wx + 10, wy + 5, 2, 3);
      const tw = 0.55 + 0.45 * Math.sin(timeSec * 3);
      ctx.fillStyle = `rgba(255, 250, 210, ${tw.toFixed(2)})`;
      ctx.fillRect(wx + 23, wy + 5, 2, 2);
      ctx.fillRect(wx + 33, wy + 9, 1, 1);
      ctx.fillRect(wx + 17, wy + 12, 1, 1);
    } else {
      const skyTop = ts.period === "sunset" ? "#f29d57" : ts.period === "morning" ? "#8cd0f2" : "#7cc8f0";
      const skyBot = ts.period === "sunset" ? "#ffd178" : "#d4f2ff";
      ctx.fillStyle = skyTop;
      ctx.fillRect(wx, wy, ww, 15);
      ctx.fillStyle = skyBot;
      ctx.fillRect(wx, wy + 15, ww, wh - 15);
      const cx = wx + 10 + (REDUCED_MOTION ? 0 : Math.floor((timeSec * 2.2) % 20));
      ctx.fillStyle = "rgba(255, 252, 240, 0.78)";
      ctx.fillRect(cx, wy + 6, 9, 3);
      ctx.fillRect(cx + 2, wy + 5, 5, 2);
    }
    // Swaying green garden leaves outside the window
    const sway = REDUCED_MOTION ? 0 : Math.round(Math.sin(timeSec * 1.8) * 1);
    const leafDark = ts.nightFactor > 0.55 ? "#1b4d36" : "#3a8f3e";
    const leafMid  = ts.nightFactor > 0.55 ? "#296b49" : "#62bf49";
    const leafHi   = ts.nightFactor > 0.55 ? "#438c5f" : "#a3e864";
    ctx.fillStyle = leafDark;
    ctx.fillRect(wx + 8 + sway, wy + 16, 8, 14);
    ctx.fillRect(wx + 19 - sway, wy + 13, 9, 17);
    ctx.fillRect(wx + 31, wy + 17, 8, 13);
    ctx.fillStyle = leafMid;
    ctx.fillRect(wx + 10 + sway, wy + 14, 5, 14);
    ctx.fillRect(wx + 21 - sway, wy + 11, 6, 16);
    ctx.fillRect(wx + 32, wy + 15, 6, 13);
    ctx.fillStyle = leafHi;
    ctx.fillRect(wx + 12 + sway, wy + 15, 2, 7);
    ctx.fillRect(wx + 23 - sway, wy + 13, 2, 8);
  }

  // Wooden window crossbars
  ctx.fillStyle = "rgba(150, 96, 46, 0.78)";
  ctx.fillRect(wx + 20, wy, 2, wh);
  ctx.fillRect(wx, wy + 14, ww, 1);

  // Neat cream sheer curtains tucked along both sides
  ctx.fillStyle = "#f5edd8";
  ctx.fillRect(wx, wy, 4, wh);
  ctx.fillRect(wx + ww - 4, wy, 4, wh);
  ctx.fillStyle = "#ded2b6";
  ctx.fillRect(wx + 3, wy, 1, wh);
  ctx.fillRect(wx + ww - 4, wy, 1, wh);
  ctx.fillStyle = WINTER ? "#c62f3a" : "#d99d4e";
  ctx.fillRect(wx, wy + 19, 4, 2);
  ctx.fillRect(wx + ww - 4, wy + 19, 4, 2);
  if (WINTER) {
    // Frosted glass corners
    ctx.fillStyle = "rgba(240, 250, 255, 0.7)";
    ctx.fillRect(wx + 4, wy, 6, 1);
    ctx.fillRect(wx + 4, wy + 1, 3, 1);
    ctx.fillRect(wx + 4, wy + 2, 1, 2);
    ctx.fillRect(wx + ww - 10, wy, 6, 1);
    ctx.fillRect(wx + ww - 7, wy + 1, 3, 1);
    ctx.fillRect(wx + ww - 5, wy + 2, 1, 2);
    ctx.fillRect(wx + 4, wy + wh - 1, 8, 1);
    ctx.fillRect(wx + 4, wy + wh - 2, 4, 1);
    ctx.fillRect(wx + ww - 12, wy + wh - 1, 8, 1);
    ctx.fillRect(wx + ww - 8, wy + wh - 2, 4, 1);
  
    // Holly wreath hanging on the window crossbar
    const wcx = wx + 21;
    const wcy = wy + 14;
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(wcx - 7, wcy - 6, 14, 12);
    ctx.fillStyle = "#1f7a4d";
    ctx.fillRect(wcx - 6, wcy - 5, 12, 10);
    ctx.fillStyle = "#3a835a";
    ctx.fillRect(wcx - 5, wcy - 5, 4, 2);
    ctx.fillRect(wcx + 2, wcy + 2, 4, 2);
    ctx.fillStyle = night ? "#8fa9cc" : "#cfdceb";
    ctx.fillRect(wcx - 3, wcy - 2, 6, 4);
    ctx.fillStyle = "#c62f3a";
    ctx.fillRect(wcx - 4, wcy - 4, 2, 2);
    ctx.fillRect(wcx + 3, wcy + 1, 2, 2);
    ctx.fillRect(wcx - 1, wcy + 3, 2, 2);
    ctx.fillRect(wcx - 3, wcy + 5, 6, 2);
  
    // Candle on the window sill (flame live)
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(wx + 33, wy + 21, 5, 10);
    ctx.fillStyle = "#fff3d6";
    ctx.fillRect(wx + 34, wy + 23, 3, 7);
    ctx.fillStyle = "#c62f3a";
    ctx.fillRect(wx + 34, wy + 22, 3, 1);
  }

  // Animated code glow on left side-desk monitor (x: 34..39, y: 150..170)
  const blink = Math.floor(timeSec * 2.4) % 2 === 0;
  ctx.fillStyle = "#1b333b";
  ctx.fillRect(34, 150, 5, 20);
  ctx.fillStyle = "#62e6bd";
  ctx.fillRect(35, 152, 2, 4);
  ctx.fillRect(35, 158, 3, 4);
  ctx.fillStyle = "#ffe278";
  ctx.fillRect(35, 164, blink ? 3 : 2, 3);
}

function drawRoomFestive(ts, timeSec) {
  const night = ts.nightFactor;
  // Twinkling string lights: garland, window and tree
  const groups = [ROOM_LIGHTS.wall, ROOM_LIGHTS.window, ROOM_LIGHTS.tree];
  let n = 0;
  for (const list of groups) {
    for (const b of list) {
      const col = lightColor(n, timeSec, REDUCED_MOTION);
      ctx.fillStyle = col;
      ctx.fillRect(b.x, b.y, 2, 2);
      ctx.save();
      ctx.globalAlpha = 0.18 + night * 0.18;
      ctx.fillRect(b.x - 1, b.y - 1, 4, 4);
      ctx.restore();
      n++;
    }
  }
  // Tree star twinkle
  const st = ROOM_LIGHTS.star;
  const tw = REDUCED_MOTION ? 0.6 : 0.5 + 0.5 * Math.sin(timeSec * 3.4);
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.fillStyle = `rgba(255, 224, 120, ${(0.12 + tw * 0.18).toFixed(3)})`;
  ctx.fillRect(st.x - 7, st.y - 5, 14, 12);
  ctx.restore();
  ctx.fillStyle = "#fffbd0";
  ctx.fillRect(st.x - 1, st.y - 1, 2, 2);

  // Hearth flames (3 tongues, wiggle live)
  const w1 = REDUCED_MOTION ? 0 : Math.sin(timeSec * 9);
  const w2 = REDUCED_MOTION ? 0 : Math.sin(timeSec * 11 + 1.7);
  const w3 = REDUCED_MOTION ? 0 : Math.sin(timeSec * 7.3 + 3.1);
  const tongues = [[265, 8 + Math.round(w1 * 2)], [269, 11 + Math.round(w2 * 2)], [273, 7 + Math.round(w3 * 2)]];
  for (const [fx, fh] of tongues) {
    ctx.fillStyle = "#e0451f";
    ctx.fillRect(fx, 161 - fh, 4, fh);
    ctx.fillStyle = "#ff9a2e";
    ctx.fillRect(fx + 1, 161 - fh + 2, 2, fh - 2);
    ctx.fillStyle = "#ffe27a";
    ctx.fillRect(fx + 1, 161 - Math.floor(fh / 2), 2, Math.floor(fh / 2));
  }
  // Candle flames (mantle x2, window sill)
  const cf = REDUCED_MOTION ? 1 : (Math.floor(timeSec * 6) % 2);
  for (const [cx, cy] of [[258, 116], [281, 116], [57 + 35, 45 + 20]]) {
    ctx.fillStyle = "#ff9a2e";
    ctx.fillRect(cx, cy - cf, 1, 3 + cf);
    ctx.fillStyle = "#ffe27a";
    ctx.fillRect(cx, cy + 1 - cf, 1, 1 + cf);
  }
}

function drawRoomAquarium(timeSec, isNearby) {
  const ax = 216;
  const ay = 68;
  const aw = 34;
  const ah = 23;

  // Layered turquoise illuminated water
  ctx.fillStyle = "#2ea8bd";
  ctx.fillRect(ax, ay, aw, 8);
  ctx.fillStyle = "#20849e";
  ctx.fillRect(ax, ay + 8, aw, 11);
  ctx.fillStyle = "#c9a66b";
  ctx.fillRect(ax, ay + 19, aw, 4);
  ctx.fillStyle = "#e0c289";
  ctx.fillRect(ax + 4, ay + 20, 5, 1);
  ctx.fillRect(ax + 19, ay + 21, 6, 1);

  // Swaying aquatic plants
  const sw = REDUCED_MOTION ? 0 : Math.round(Math.sin(timeSec * 2.2) * 1);
  ctx.fillStyle = "#2c8c58";
  ctx.fillRect(ax + 3 + sw, ay + 9, 2, 10);
  ctx.fillRect(ax + 6, ay + 12, 2, 7);
  ctx.fillRect(ax + 27 - sw, ay + 9, 2, 10);
  ctx.fillRect(ax + 30, ay + 12, 2, 7);
  ctx.fillStyle = "#5ed17f";
  ctx.fillRect(ax + 4 + sw, ay + 10, 1, 6);
  ctx.fillRect(ax + 28 - sw, ay + 10, 1, 6);

  // Falling golden fish food pellets when player feeds the fish!
  for (const pel of roomState.aquariumPellets) {
    ctx.fillStyle = "#ffe478";
    ctx.fillRect(Math.round(pel.x), Math.round(pel.y), 2, 2);
  }

  // 3 colorful pixel fish swimming smoothly (rush upward toward surface when fed!)
  const excited = (performance.now() - roomState.aquariumFeedAt) < 4200;
  const spdMul = excited ? 1.85 : 1.0;
  const fishes = [
    { speed: 0.72 * spdMul, phase: 0.4, baseY: ay + 6,  body: "#ff8c42", fin: "#ffd966", len: 5 },
    { speed: 0.58 * spdMul, phase: 2.8, baseY: ay + 13, body: "#ffe159", fin: "#ff9e5e", len: 4 },
    { speed: 0.90 * spdMul, phase: 5.1, baseY: ay + 10, body: "#7ce8ff", fin: "#ff5c7a", len: 4 }
  ];
  for (const f of fishes) {
    const wave = REDUCED_MOTION ? Math.sin(f.phase) : Math.sin(timeSec * f.speed + f.phase);
    const dir = REDUCED_MOTION ? 1 : (Math.cos(timeSec * f.speed + f.phase) >= 0 ? 1 : -1);
    const fx = Math.round(ax + 4 + (wave * 0.5 + 0.5) * (aw - 12));
    const fy = Math.round(
      Math.max(ay + 3, f.baseY + (excited ? -3 : 0) + (REDUCED_MOTION ? 0 : Math.sin(timeSec * 3.2 + f.phase) * 1.3))
    );
    ctx.fillStyle = f.body;
    ctx.fillRect(fx, fy, f.len, 2);
    ctx.fillStyle = f.fin;
    ctx.fillRect(dir > 0 ? fx - 2 : fx + f.len, fy, 2, 2);
    ctx.fillStyle = "#16202a";
    ctx.fillRect(dir > 0 ? fx + f.len - 1 : fx, fy, 1, 1);
  }

  // Rising tiny translucent air bubbles
  for (let i = 0; i < 3; i++) {
    const bx = ax + 9 + i * 8;
    const p = REDUCED_MOTION ? (i * 0.3) : ((timeSec * 0.55 + i * 0.33) % 1);
    const by = Math.round(ay + 18 - p * 16);
    ctx.fillStyle = "rgba(225, 252, 255, 0.8)";
    ctx.fillRect(bx, by, 1, 1);
  }

  // Glass sheen
  ctx.fillStyle = "rgba(255, 255, 255, 0.22)";
  ctx.fillRect(ax + 2, ay + 1, 2, 6);

  if (isNearby) {
    const bob = REDUCED_MOTION ? 0 : Math.round(Math.sin(timeSec * 5) * 2);
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(227, 49 + bob, 12, 10);
    ctx.fillStyle = "#fff7d6";
    ctx.fillRect(228, 50 + bob, 10, 8);
    ctx.fillStyle = "#ff8c42";
    ctx.fillRect(230, 53 + bob, 5, 2);
    ctx.fillStyle = "#2ea8bd";
    ctx.fillRect(235, 52 + bob, 2, 4);
  }
}

function drawRoomTvGlow(timeSec, isNearby) {
  // Back-facing TV sits at bottom center (x: 123..183, y: 221..255) facing UP toward the sofa.
  // Cast a live animated screen glow cone upward onto the cream rug matching the active channel!
  const ch = TV_CHANNELS[roomState.tvChannel % TV_CHANNELS.length];
  const rgb = ch.glowRgb || "126, 212, 245";
  const fl = REDUCED_MOTION ? 1 : (0.86 + 0.14 * Math.sin(timeSec * 6.5));

  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  const grad = ctx.createLinearGradient(153, 222, 153, 192);
  grad.addColorStop(0, `rgba(${rgb}, ${(0.32 * fl).toFixed(3)})`);
  grad.addColorStop(0.55, `rgba(${rgb}, ${(0.14 * fl).toFixed(3)})`);
  grad.addColorStop(1, `rgba(${rgb}, 0)`);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(126, 222);
  ctx.lineTo(180, 222);
  ctx.lineTo(192, 194);
  ctx.lineTo(114, 194);
  ctx.closePath();
  ctx.fill();

  // Thin bright screen edge glow peeking cleanly above the TV top rim
  ctx.fillStyle = `rgba(${rgb}, ${(0.82 * fl).toFixed(2)})`;
  ctx.fillRect(126, 220, 54, 1);
  ctx.restore();

  if (isNearby) {
    const bob = REDUCED_MOTION ? 0 : Math.round(Math.sin(timeSec * 5) * 2);
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(146, 206 + bob, 14, 10);
    ctx.fillStyle = "#fff7d6";
    ctx.fillRect(147, 207 + bob, 12, 8);
    ctx.fillStyle = `rgb(${rgb})`;
    ctx.fillRect(149, 209 + bob, 8, 4);
  }
}

function drawRoomArcade(timeSec, isNearby) {
  // Animated retro arcade CRT screen at (x: 42..57, y: 223..245)
  ctx.fillStyle = "#101a33";
  ctx.fillRect(42, 223, 15, 22);

  // Stacked mini pixel blocks at bottom of CRT
  ctx.fillStyle = "#5ee0b0";
  ctx.fillRect(43, 241, 4, 3);
  ctx.fillStyle = "#ffd859";
  ctx.fillRect(47, 241, 4, 3);
  ctx.fillStyle = "#ff5c77";
  ctx.fillRect(51, 241, 5, 3);
  ctx.fillStyle = "#b87aff";
  ctx.fillRect(45, 238, 6, 3);

  // Falling glowing Tetromino pixel piece inside CRT
  const step = REDUCED_MOTION ? 2 : Math.floor((timeSec * 3.2) % 7);
  const fy = 225 + step * 2;
  const cols = ["#6bc7ff", "#ff8a4c", "#ffd859", "#6ef2a8"];
  const col = cols[REDUCED_MOTION ? 0 : Math.floor(timeSec * 0.7) % cols.length];
  ctx.fillStyle = col;
  ctx.fillRect(47, fy, 6, 2);
  ctx.fillRect(49, fy - 2, 2, 2);

  // Subtle glass reflection diagonal
  ctx.fillStyle = "rgba(255, 255, 255, 0.16)";
  ctx.fillRect(43, 224, 2, 6);

  // Blinking marquee LED dot
  if (!REDUCED_MOTION && Math.floor(timeSec * 3) % 2 === 0) {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(44, 214, 1, 1);
    ctx.fillRect(52, 216, 1, 1);
  }

  // Bobbing pixel gamepad badge above cabinet when player stands nearby
  if (isNearby) {
    const bob = REDUCED_MOTION ? 0 : Math.round(Math.sin(timeSec * 5) * 2);
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(41, 196 + bob, 16, 11);
    ctx.fillStyle = "#fff7d6";
    ctx.fillRect(42, 197 + bob, 14, 9);
    // Tiny D-pad & red/mint buttons icon
    ctx.fillStyle = "#35284a";
    ctx.fillRect(44, 200 + bob, 5, 2);
    ctx.fillRect(46, 198 + bob, 1, 6);
    ctx.fillStyle = "#e84a5f";
    ctx.fillRect(51, 200 + bob, 2, 2);
    ctx.fillStyle = "#4fa844";
    ctx.fillRect(53, 199 + bob, 2, 2);
  }
}

function drawRoomTelescope(ts, timeSec, isNearby) {
  // Positioned right in front of the living room window (x: 78, y: 112)
  const x = ROOM_ACTORS.telescope.x;
  const y = ROOM_ACTORS.telescope.y;
  ctx.fillStyle = "rgba(32, 18, 10, 0.26)";
  ctx.fillRect(x - 8, y + 3, 16, 4);
  // Tripod legs
  ctx.fillStyle = INK_OUTLINE;
  ctx.fillRect(x - 8, y - 6, 3, 11);
  ctx.fillRect(x + 5, y - 6, 3, 11);
  ctx.fillRect(x - 1, y - 8, 3, 11);
  ctx.fillStyle = "#b8c2d4";
  ctx.fillRect(x - 7, y - 5, 1, 9);
  ctx.fillRect(x + 6, y - 5, 1, 9);
  ctx.fillRect(x, y - 7, 1, 9);
  // Optical tube angled up toward the window glass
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
    ctx.fillStyle = ts.nightFactor > 0.55 ? "#4d7ec4" : "#eb8542";
    ctx.fillRect(x - 2, y - 32 + bob, 4, 3);
  }
}

function drawCenterCoffeeTable(timeSec, isSofaNearby) {
  // Substantial oak coffee table centered on cream striped rug (x: 124..182, y: 158..188 — matching reference table!)
  ctx.fillStyle = "rgba(32, 18, 10, 0.28)";
  ctx.fillRect(126, 185, 54, 6);
  // Table legs
  ctx.fillStyle = INK_OUTLINE;
  ctx.fillRect(126, 181, 4, 7);
  ctx.fillRect(176, 181, 4, 7);
  ctx.fillStyle = "#7a4927";
  ctx.fillRect(127, 182, 2, 5);
  ctx.fillRect(177, 182, 2, 5);
  // Rich oak tabletop & front apron
  ctx.fillStyle = INK_OUTLINE;
  ctx.fillRect(124, 158, 58, 26);
  ctx.fillStyle = "#cc9052";
  ctx.fillRect(125, 159, 56, 19);
  ctx.fillStyle = "#e3ae70";
  ctx.fillRect(125, 159, 56, 3);
  ctx.fillStyle = "#966030";
  ctx.fillRect(125, 178, 56, 5);
  ctx.fillStyle = "#754720";
  ctx.fillRect(125, 182, 56, 1);

  // TV remote resting on left side (reference detail!)
  ctx.fillStyle = INK_OUTLINE;
  ctx.fillRect(128, 161, 5, 11);
  ctx.fillStyle = "#484d5e";
  ctx.fillRect(129, 162, 3, 9);
  ctx.fillStyle = "#e85d5d";
  ctx.fillRect(130, 163, 1, 1);

  // Dark slate tea tray with 2 cozy white mugs (reference detail!)
  ctx.fillStyle = INK_OUTLINE;
  ctx.fillRect(136, 163, 18, 12);
  ctx.fillStyle = "#4d5466";
  ctx.fillRect(137, 164, 16, 10);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(139, 166, 5, 6);
  ctx.fillRect(146, 165, 5, 6);
  ctx.fillStyle = "#8a5a32";
  ctx.fillRect(140, 167, 3, 2);
  ctx.fillRect(147, 166, 3, 2);

  // Miniature Chess / Caro board right beside the tea tray (hints Sofa board games!)
  ctx.fillStyle = "#4a2a14";
  ctx.fillRect(157, 162, 21, 13);
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 8; c++) {
      ctx.fillStyle = (r + c) % 2 === 0 ? "#f7e5b8" : "#8c542b";
      ctx.fillRect(158 + c * 2, 163 + r * 2, 2, 2);
    }
  }
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(160, 163, 1, 2);
  ctx.fillRect(166, 167, 1, 2);
  ctx.fillStyle = "#1d1821";
  ctx.fillRect(164, 169, 1, 2);
  ctx.fillRect(170, 165, 1, 2);

  if (isSofaNearby && !player.seatedOnSofa) {
    const bob = REDUCED_MOTION ? 0 : Math.round(Math.sin(timeSec * 5) * 2);
    const bx = 152;
    const by = 72 + bob;
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(bx - 8, by, 16, 11);
    ctx.fillStyle = "#fff7d6";
    ctx.fillRect(bx - 7, by + 1, 14, 9);
    ctx.fillStyle = "#8c542b";
    ctx.fillRect(bx - 4, by + 3, 3, 3);
    ctx.fillRect(bx + 1, by + 6, 3, 3);
    ctx.fillStyle = "#3a2518";
    ctx.fillRect(bx + 1, by + 3, 3, 3);
    ctx.fillRect(bx - 4, by + 6, 3, 3);
  }
}

function drawNamNpc(timeSec, isNearby) {
  const onSofa = Boolean(player.seatedOnSofa);
  const x = Math.round(onSofa ? ROOM_ACTORS.sofa.seatNamX : namNpc.x);
  const y = Math.round(onSofa ? ROOM_ACTORS.sofa.seatY : namNpc.y);

  const bob = !onSofa && namNpc.moving && !REDUCED_MOTION
    ? Math.round(Math.abs(Math.sin(namNpc.walkPhase * 10)) * 2)
    : (REDUCED_MOTION ? 0 : Math.round(Math.abs(Math.sin(timeSec * 3.0)) * 0.6));
  const legSwing = !onSofa && namNpc.moving && !REDUCED_MOTION
    ? Math.round(Math.sin(namNpc.walkPhase * 10) * 2)
    : 0;
  const armSwing = !onSofa && namNpc.moving && !REDUCED_MOTION
    ? Math.round(Math.sin(namNpc.walkPhase * 10) * 1.5)
    : 0;

  drawCharacterSprite(ctx, x, y, {
    dir: onSofa ? "down" : namNpc.dir,
    bob,
    legSwing,
    armSwing,
    appearance: NAM_APPEARANCE,
    shadowColor: onSofa ? null : "rgba(22, 12, 16, 0.34)",
    seated: onSofa
  });

  // Crisp pixel nameplate pill "Nam"
  ctx.font = "bold 8px 'IBM Plex Mono', monospace";
  const label = "Nam";
  const tw = Math.ceil(ctx.measureText(label).width);
  const pw = tw + 8;
  const px = Math.round(x - pw / 2);
  const py = y - 42 - bob;
  ctx.fillStyle = "rgba(22, 14, 24, 0.85)";
  ctx.fillRect(px - 1, py - 1, pw + 2, 12);
  ctx.fillStyle = "#fff2cc";
  ctx.fillRect(px, py, pw, 10);
  ctx.fillStyle = "#2b180c";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, x, py + 5.5);
  ctx.textAlign = "start";
  ctx.textBaseline = "alphabetic";

  // Live cozy reaction bubble above Nam when player interacts with room furniture
  if (!onSofa && namNpc.speech && namNpc.speechTimer > 0) {
    ctx.font = "600 7.5px 'IBM Plex Mono', monospace";
    const stw = Math.ceil(ctx.measureText(namNpc.speech).width);
    const spw = Math.min(180, stw + 10);
    const spx = Math.max(10, Math.min(ROOM_W - spw - 10, Math.round(x - spw / 2)));
    const spy = Math.max(12, py - 18);
    const fade = Math.min(1, namNpc.speechTimer * 2.2);
    ctx.save();
    ctx.globalAlpha = fade;
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(spx - 1, spy - 1, spw + 2, 15);
    ctx.fillStyle = "#fff9e4";
    ctx.fillRect(spx, spy, spw, 13);
    ctx.fillStyle = "#3c2312";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(namNpc.speech, spx + spw / 2, spy + 7, spw - 6);
    ctx.textAlign = "start";
    ctx.textBaseline = "alphabetic";
    ctx.restore();
    return;
  }

  // Golden quest marker '!' if home is not visited yet, or chat bubble when nearby
  const needHome = !onSofa && !progress.visited.includes("home");
  if (needHome || (!onSofa && isNearby)) {
    const bBob = REDUCED_MOTION ? 0 : Math.round(Math.sin(timeSec * 5.2) * 2);
    const bx = x;
    const by = py - 9 + bBob;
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
  ctx.fillStyle = "#08070d";
  ctx.fillRect(0, 0, camera.w, camera.h);

  const { ox, oy } = getRoomDrawOffset();
  ctx.translate(ox, oy);

  // 1. Static living-room cutaway interior
  ctx.drawImage(roomHomeCache, 0, 0);

  // 2. Dynamic real-time window, side desk monitor, animated aquarium, arcade CRT & TV glow
  drawRoomWindow(ts, timeSec);
  drawRoomAquarium(timeSec, Boolean(nearest && nearest.kind === "aquarium"));
  drawRoomArcade(timeSec, Boolean(nearest && nearest.kind === "arcade"));
  drawRoomTvGlow(timeSec, Boolean(nearest && nearest.kind === "tv"));

  drawDestination(ctx, player, timeSec);

  // Nearby badges on wall interactive props (Bookshelf, Todolist)
  if (nearest && nearest.kind === "bookshelf") {
    const bob = REDUCED_MOTION ? 0 : Math.round(Math.sin(timeSec * 5) * 2);
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(29, 39 + bob, 14, 10);
    ctx.fillStyle = "#fff7d6";
    ctx.fillRect(30, 40 + bob, 12, 8);
    ctx.fillStyle = "#c94b4b";
    ctx.fillRect(31, 41 + bob, 4, 6);
    ctx.fillStyle = "#4c84b8";
    ctx.fillRect(36, 41 + bob, 5, 6);
  }
  if (nearest && nearest.kind === "todolist") {
    const bob = REDUCED_MOTION ? 0 : Math.round(Math.sin(timeSec * 5) * 2);
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(151, 25 + bob, 12, 10);
    ctx.fillStyle = "#fff7d6";
    ctx.fillRect(152, 26 + bob, 10, 8);
    ctx.fillStyle = "#3ea847";
    ctx.fillRect(154, 28 + bob, 2, 2);
    ctx.fillRect(154, 31 + bob, 2, 2);
    ctx.fillStyle = "#6e472d";
    ctx.fillRect(157, 28 + bob, 4, 1);
    ctx.fillRect(157, 31 + bob, 4, 1);
  }

  // 4. Y-sorted dynamic actors inside living room (Telescope, Following Nam, Player, Center Coffee Table)
  const namY = player.seatedOnSofa ? ROOM_ACTORS.sofa.seatY + 4 : namNpc.y + 4;
  const actors = [
    { y: ROOM_ACTORS.telescope.y + 2, draw: () => drawRoomTelescope(ts, timeSec, Boolean(nearest && nearest.kind === "telescope")) },
    { y: namY, draw: () => drawNamNpc(timeSec, Boolean(nearest && nearest.kind === "nam")) },
    { y: player.y + 5, draw: () => drawPlayer(timeSec) },
    { y: 184, draw: () => drawCenterCoffeeTable(timeSec, Boolean(nearest && nearest.kind === "sofa")) }
  ];
  const box = oldBox.spot;
  if (box?.scene === "room_home") {
    actors.push({ y: box.y, draw: () => drawOldBox(ctx, box.x, box.y, REDUCED_MOTION ? 0 : timeSec, nearest?.kind === "oldbox") });
  }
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

  // 6. Soft sunlit window rays (day) OR cozy evening tint (night)
  if (ts.nightFactor < 0.72) {
    const beamAlpha = (1 - ts.nightFactor) * (ts.period === "sunset" ? 0.18 : 0.13);
    const beamCol = WINTER ? (ts.period === "sunset" ? "255, 214, 186" : "214, 234, 255") : (ts.period === "sunset" ? "255, 198, 126" : "255, 245, 200");
    ctx.save();
    const shaftGrad = ctx.createLinearGradient(78, 52, 78, 160);
    shaftGrad.addColorStop(0, `rgba(${beamCol}, ${(beamAlpha * 1.15).toFixed(3)})`);
    shaftGrad.addColorStop(0.7, `rgba(${beamCol}, ${(beamAlpha * 0.65).toFixed(3)})`);
    shaftGrad.addColorStop(1, `rgba(${beamCol}, 0)`);
    ctx.fillStyle = shaftGrad;
    ctx.fillRect(57, 76, 42, 86);
    ctx.restore();
  } else {
    ctx.fillStyle = WINTER ? "rgba(10, 14, 36, 0.34)" : "rgba(12, 10, 26, 0.34)";
    ctx.fillRect(22, 30, 232, 260);
    ctx.fillRect(254, 116, 46, 96);
  }
  if (WINTER) {
    drawRoomFestive(ts, timeSec);
  }

  // Warm standing floor lamp, desk lamp & glowing aquarium light pools
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  const lampStrength = 0.22 + ts.nightFactor * 0.34;
  const roomLamps = WINTER ? [
    { x: 203, y: 76,  r: 44, a: lampStrength * 1.15 }, // Standing floor lamp beside sofa!
    { x: 51,  y: 145, r: 30, a: lampStrength * 0.85 }, // Side work desk lamp
    { x: 233, y: 80,  r: 34, a: 0.14 + ts.nightFactor * 0.18, rgb: "102, 232, 242" }, // Aquarium glow
    { x: 54,  y: 234, r: 32, a: 0.13 + ts.nightFactor * 0.22, rgb: "136, 178, 255" },  // Retro arcade CRT glow
    { x: 269, y: 158, r: 52, a: 0.30 + ts.nightFactor * 0.30, rgb: "255, 150, 70" },   // Hearth fire glow
    { x: 238, y: 262, r: 40, a: 0.12 + ts.nightFactor * 0.20, rgb: "255, 214, 140" }   // Christmas tree glow
  ] : [
    { x: 203, y: 76,  r: 44, a: lampStrength * 1.15 }, // Standing floor lamp beside sofa!
    { x: 51,  y: 145, r: 30, a: lampStrength * 0.85 }, // Side work desk lamp
    { x: 233, y: 80,  r: 34, a: 0.14 + ts.nightFactor * 0.18, rgb: "102, 232, 242" }, // Aquarium glow
    { x: 54,  y: 234, r: 32, a: 0.13 + ts.nightFactor * 0.22, rgb: "136, 178, 255" }  // Retro arcade CRT glow
  ];
  for (const lp of roomLamps) {
    const fl = REDUCED_MOTION ? 1 : 0.94 + 0.06 * Math.sin(timeSec * ((WINTER ? (lp.x === 269 ? 9 : 4.2) : 4.2)) + lp.x);
    const col = lp.rgb || "255, 212, 128";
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

  // Late at night a few thoughts drift up from the desk: the only hint that it opens.
  if (ts.nightFactor > 0.55) {
    for (let i = 0; i < 4; i++) {
      const rise = REDUCED_MOTION ? 6 + i * 6 : (timeSec * 5 + i * 8) % 30;
      ctx.fillStyle = `rgba(255, 233, 176, ${(0.75 * (1 - rise / 30)).toFixed(2)})`;
      ctx.fillRect(Math.round(42 + i * 5 + Math.sin(rise * 0.3 + i) * 3), Math.round(144 - rise), 2, 2);
    }
  }
  if (nearest?.kind === "desk") {
    const bob = REDUCED_MOTION ? 0 : Math.round(Math.sin(timeSec * 5) * 2);
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(38, 122 + bob, 16, 11);
    ctx.fillStyle = "#fff7d6";
    ctx.fillRect(39, 123 + bob, 14, 9);
    ctx.fillStyle = "#5c4a7a";
    for (const dx of [42, 45, 48]) ctx.fillRect(dx, 126 + bob, 2, 2);
  }

  // Subtle pulsing rightward arrow on right entryway welcome mat so exit is unmistakable
  const exitBob = REDUCED_MOTION ? 0 : Math.round(Math.sin(timeSec * 4) * 1.5);
  ctx.fillStyle = "rgba(43, 24, 12, 0.72)";
  ctx.fillRect(286 + exitBob, 191, 4, 8);
  ctx.fillRect(290 + exitBob, 193, 2, 4);
  ctx.fillStyle = "#fff8cf";
  ctx.fillRect(287 + exitBob, 192, 2, 6);
  ctx.fillRect(289 + exitBob, 194, 2, 2);

  ctx.restore();
}
