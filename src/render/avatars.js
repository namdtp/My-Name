import { player } from "../game/entities.js";
import { REDUCED_MOTION } from "../data/world.js";
import { drawCharacterSprite, getAppearancePalette } from "./character.js";
import { ctx } from "../core/canvas.js";
import { progress, getVisitorName } from "../core/profile.js";
import { currentScene } from "../game/scene-state.js";
import { INK_OUTLINE } from "./terrain.js";
import { WINTER, WINTER_PALETTE as WP } from "../data/season.js";

let cachedPlayerLabel = "";
let cachedPlayerLabelW = 0;
if (typeof document !== "undefined" && document.fonts?.ready) {
  document.fonts.ready.then(() => { cachedPlayerLabel = ""; }).catch(() => {});
}

export function drawPlayer(timeSec, hug = false) {
  const x = Math.round(player.x);
  const y = Math.round(player.y);
  const seated = player.seatedOnSofa || player.seatedByPond;
  const bob = !seated && player.moving && !REDUCED_MOTION ? Math.round(Math.abs(Math.sin(player.walkPhase * 10)) * 2) : 0;
  const legSwing = !seated && player.moving && !REDUCED_MOTION ? Math.round(Math.sin(player.walkPhase * 10) * 2) : 0;
  const armSwing = !seated && player.moving && !REDUCED_MOTION ? Math.round(Math.sin(player.walkPhase * 10) * 1.5) : 0;
  drawCharacterSprite(ctx, x, y, {
    dir: player.seatedOnSofa ? "up" : seated ? "down" : player.dir,
    bob,
    legSwing,
    armSwing,
    appearance: progress.appearance,
    seated,
    hug,
    shadowColor: seated ? null : (currentScene === "room_home" ? "rgba(18, 10, 22, 0.36)" : "rgba(18, 36, 18, 0.36)")
  });

  if (player.seatedByPond || hug) return;
  // Crisp pixel nameplate pill showing the player's configured name
  const rawName = getVisitorName();
  const label = rawName.length > 12 ? rawName.slice(0, 11) + "…" : rawName;
  ctx.font = "bold 8px 'IBM Plex Mono', monospace";
  if (label !== cachedPlayerLabel) {
    cachedPlayerLabel = label;
    cachedPlayerLabelW = Math.ceil(ctx.measureText(label).width);
  }
  const pw = cachedPlayerLabelW + 8;
  const px = Math.round(x - pw / 2);
  const py = y - 42 - bob;
  ctx.fillStyle = "rgba(22, 14, 24, 0.85)";
  ctx.fillRect(px - 1, py - 1, pw + 2, 12);
  ctx.fillStyle = "#e6f6ff";
  ctx.fillRect(px, py, pw, 10);
  ctx.fillStyle = "#1d354d";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, x, py + 5.5);
  ctx.textAlign = "start";
  ctx.textBaseline = "alphabetic";
}

const hudAvatarCanvas = document.getElementById("hud-avatar-canvas");
const hudAvatarCtx = hudAvatarCanvas ? hudAvatarCanvas.getContext("2d") : null;

export function renderHudAvatar() {
  if (!hudAvatarCtx) return;
  const g = hudAvatarCtx;
  g.clearRect(0, 0, 20, 20);
  // Subtle sky-meadow mini badge background
  g.fillStyle = WINTER ? WP.ice[1] : "#b8e6fa";
  g.fillRect(0, 0, 20, 14);
  g.fillStyle = WINTER ? WP.snow[1] : "#76ba54";
  g.fillRect(0, 14, 20, 6);

  const pal = getAppearancePalette(progress.appearance);
  // Mini shoulders & shirt
  g.fillStyle = INK_OUTLINE;
  g.fillRect(4, 15, 12, 5);
  g.fillStyle = pal.outfit.main;
  g.fillRect(5, 16, 10, 4);
  g.fillStyle = pal.outfit.shirt;
  g.fillRect(7, 16, 6, 2);
  if (WINTER) {
    g.fillStyle = WP.red;
    g.fillRect(5, 16, 10, 1);
  }

  // Mini head outline + face
  g.fillStyle = INK_OUTLINE;
  g.fillRect(4, 6, 12, 10);
  g.fillStyle = pal.skin.main;
  g.fillRect(5, 8, 10, 7);
  g.fillStyle = pal.hair.main;
  g.fillRect(5, 7, 10, 2);
  g.fillRect(5, 9, 1, 3);
  g.fillRect(14, 9, 1, 3);
  // Mini eyes
  g.fillStyle = INK_OUTLINE;
  g.fillRect(7, 10, 2, 2);
  g.fillRect(11, 10, 2, 2);
  g.fillStyle = "#ffffff";
  g.fillRect(7, 10, 1, 1);
  g.fillRect(11, 10, 1, 1);

  // Mini hat / hair crown
  if (pal.hat === "straw") {
    g.fillStyle = INK_OUTLINE;
    g.fillRect(2, 5, 16, 3);
    g.fillRect(5, 2, 10, 4);
    g.fillStyle = "#f2c86b";
    g.fillRect(3, 6, 14, 1);
    g.fillStyle = "#f5d37d";
    g.fillRect(6, 3, 8, 3);
    g.fillStyle = "#cf4234";
    g.fillRect(6, 5, 8, 1);
  } else if (pal.hat === "beanie") {
    g.fillStyle = INK_OUTLINE;
    g.fillRect(4, 3, 12, 5);
    g.fillRect(8, 1, 4, 3);
    g.fillStyle = "#cf4d46";
    g.fillRect(5, 4, 10, 3);
    g.fillStyle = "#f5e4c3";
    g.fillRect(5, 6, 10, 1);
    g.fillStyle = "#fff5de";
    g.fillRect(9, 2, 2, 2);
  } else if (pal.hat === "headband") {
    g.fillStyle = INK_OUTLINE;
    g.fillRect(4, 4, 12, 4);
    g.fillStyle = pal.hair.main;
    g.fillRect(5, 5, 10, 3);
    g.fillStyle = "#df5146";
    g.fillRect(5, 6, 10, 2);
    g.fillStyle = "#ffe169";
    g.fillRect(9, 6, 2, 2);
  } else if (pal.hat === "santa") {
    g.fillStyle = INK_OUTLINE;
    g.fillRect(3, 3, 14, 5);
    g.fillRect(11, 0, 8, 5);
    g.fillStyle = WP.red;
    g.fillRect(5, 3, 10, 3);
    g.fillRect(12, 1, 5, 3);
    g.fillStyle = WP.snow[0];
    g.fillRect(4, 6, 12, 2);
    g.fillRect(16, 0, 3, 3);
  } else if (pal.hat === "reindeer") {
    g.fillStyle = INK_OUTLINE;
    g.fillRect(4, 4, 12, 4);
    g.fillRect(3, 0, 4, 5);
    g.fillRect(13, 0, 4, 5);
    g.fillStyle = pal.hair.main;
    g.fillRect(5, 5, 10, 3);
    g.fillStyle = "#6b4226";
    g.fillRect(5, 6, 10, 2);
    g.fillStyle = "#8a5a33";
    g.fillRect(4, 1, 2, 5);
    g.fillRect(14, 1, 2, 5);
    g.fillRect(3, 2, 1, 1);
    g.fillRect(16, 2, 1, 1);
    g.fillStyle = WP.red;
    g.fillRect(9, 12, 2, 2);
  } else {
    g.fillStyle = INK_OUTLINE;
    g.fillRect(4, 4, 12, 4);
    g.fillStyle = pal.hair.main;
    g.fillRect(5, 5, 10, 3);
    g.fillStyle = pal.hair.hi;
    g.fillRect(6, 5, 5, 1);
  }
}
