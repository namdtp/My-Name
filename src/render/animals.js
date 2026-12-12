import { pet } from "../game/entities.js";
import { REDUCED_MOTION } from "../data/world.js";
import { ctx } from "../core/canvas.js";
import { INK_OUTLINE } from "./terrain.js";
import { progress } from "../core/profile.js";

export function drawPet(timeSec, nearPet) {
  const x = Math.round(pet.x);
  const y = Math.round(pet.y);
  const step = pet.state === "walk" && !REDUCED_MOTION ? Math.round(Math.sin(pet.walkPhase * 12) * 1.5) : 0;
  const tailWag = REDUCED_MOTION ? 0 : Math.round(Math.sin(timeSec * 6) * 2);
  const hx = x + pet.dir * 5;

  // Ground shadow
  ctx.fillStyle = "rgba(18, 36, 18, 0.3)";
  ctx.fillRect(x - 7, y + 2, 14, 4);

  // Curled outlined tail
  ctx.fillStyle = INK_OUTLINE;
  ctx.fillRect(x - pet.dir * 9, y - 7 + tailWag, 6, 5);
  ctx.fillRect(x - pet.dir * 10, y - 10 + tailWag, 4, 4);
  ctx.fillStyle = "#d97a2b";
  ctx.fillRect(x - pet.dir * 8, y - 6 + tailWag, 4, 3);
  ctx.fillRect(x - pet.dir * 9, y - 9 + tailWag, 2, 3);

  // Body & head dark pixel outlines
  ctx.fillStyle = INK_OUTLINE;
  ctx.fillRect(x - 7, y - 8, 14, 9);
  ctx.fillRect(hx - 6, y - 14, 12, 9);
  ctx.fillRect(hx - 6, y - 16, 4, 3);
  ctx.fillRect(hx + 2, y - 16, 4, 3);

  // Ginger tabby body & warm stripes
  ctx.fillStyle = "#f29c3f";
  ctx.fillRect(x - 6, y - 7, 12, 7);
  ctx.fillStyle = "#ffbd69";
  ctx.fillRect(x - 5, y - 7, 10, 2);
  ctx.fillStyle = "#c4621d";
  ctx.fillRect(x - 3, y - 7, 2, 4);
  ctx.fillRect(x + 1, y - 7, 2, 4);

  // White paws
  ctx.fillStyle = INK_OUTLINE;
  ctx.fillRect(x - 6, y + step, 5, 3);
  ctx.fillRect(x + 1, y - step, 5, 3);
  ctx.fillStyle = "#fff4db";
  ctx.fillRect(x - 5, y + step, 3, 2);
  ctx.fillRect(x + 2, y - step, 3, 2);

  // Head, pointy ears with pink inner ear & expressive face
  ctx.fillStyle = "#f7ab4f";
  ctx.fillRect(hx - 5, y - 13, 10, 7);
  ctx.fillRect(hx - 5, y - 15, 3, 2);
  ctx.fillRect(hx + 2, y - 15, 3, 2);
  ctx.fillStyle = "#ffb5c2";
  ctx.fillRect(hx - 4, y - 14, 1, 1);
  ctx.fillRect(hx + 3, y - 14, 1, 1);
  ctx.fillStyle = "#fff4db";
  ctx.fillRect(hx - 2, y - 8, 4, 2);
  ctx.fillStyle = INK_OUTLINE;
  ctx.fillRect(hx - 3, y - 11, 2, 2);
  ctx.fillRect(hx + 1, y - 11, 2, 2);
  ctx.fillStyle = "#e8788a";
  ctx.fillRect(hx - 1, y - 9, 2, 1);

  if (nearPet) {
    const bob = REDUCED_MOTION ? 0 : Math.round(Math.sin(timeSec * 5) * 2);
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(x - 5, y - 24 + bob, 10, 8);
    ctx.fillStyle = "#ff5c7a";
    ctx.fillRect(x - 3, y - 23 + bob, 2, 2);
    ctx.fillRect(x + 1, y - 23 + bob, 2, 2);
    ctx.fillRect(x - 4, y - 21 + bob, 8, 3);
    ctx.fillRect(x - 2, y - 18 + bob, 4, 2);
  }
}

export function drawSecretItem(s, timeSec) {
  if (progress.secrets.includes(s.id)) return;
  const bob = REDUCED_MOTION ? 0 : Math.round(Math.sin(timeSec * 3.8 + s.x) * 2);
  const pulse = 0.55 + 0.45 * Math.sin(timeSec * 5 + s.y);
  const sx = Math.round(s.x);
  const sy = Math.round(s.y + bob);

  // Soft warm aura
  ctx.fillStyle = `rgba(255, 244, 150, ${(pulse * 0.38).toFixed(2)})`;
  ctx.fillRect(sx - 8, sy - 8, 16, 16);

  if (s.id === "clover") {
    // 16-bit four-leaf clover with rounded organic pixel silhouette
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(sx - 5, sy - 6, 10, 12);
    ctx.fillRect(sx - 6, sy - 5, 12, 10);
    ctx.fillRect(sx - 1, sy + 5, 3, 4);
    ctx.fillStyle = "#34b84a";
    ctx.fillRect(sx - 5, sy - 4, 4, 3);
    ctx.fillRect(sx - 4, sy - 5, 3, 4);
    ctx.fillRect(sx + 1, sy - 4, 4, 3);
    ctx.fillRect(sx + 1, sy - 5, 3, 4);
    ctx.fillRect(sx - 5, sy + 1, 4, 3);
    ctx.fillRect(sx - 4, sy + 1, 3, 4);
    ctx.fillRect(sx + 1, sy + 1, 4, 3);
    ctx.fillRect(sx + 1, sy + 1, 3, 4);
    ctx.fillStyle = "#98ff82";
    ctx.fillRect(sx - 4, sy - 4, 2, 2);
    ctx.fillRect(sx + 2, sy - 4, 2, 2);
    ctx.fillRect(sx - 4, sy + 2, 2, 1);
    ctx.fillRect(sx + 2, sy + 2, 2, 1);
    ctx.fillStyle = "#1f6e2b";
    ctx.fillRect(sx - 1, sy - 1, 2, 2);
    ctx.fillStyle = "#4cd459";
    ctx.fillRect(sx, sy + 5, 1, 3);
  } else if (s.id === "star") {
    // Glowing golden star fragment
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(sx - 2, sy - 7, 4, 14);
    ctx.fillRect(sx - 7, sy - 2, 14, 4);
    ctx.fillRect(sx - 5, sy - 5, 10, 10);
    ctx.fillStyle = "#ffcb38";
    ctx.fillRect(sx - 1, sy - 6, 2, 12);
    ctx.fillRect(sx - 6, sy - 1, 12, 2);
    ctx.fillRect(sx - 4, sy - 4, 8, 8);
    ctx.fillStyle = "#fff9cc";
    ctx.fillRect(sx - 2, sy - 2, 4, 4);
  } else {
    // Antique bronze pixel key
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(sx - 6, sy - 6, 8, 8);
    ctx.fillRect(sx + 1, sy - 3, 7, 4);
    ctx.fillRect(sx + 4, sy + 1, 4, 3);
    ctx.fillStyle = "#e8a245";
    ctx.fillRect(sx - 5, sy - 5, 6, 6);
    ctx.fillRect(sx + 1, sy - 2, 6, 2);
    ctx.fillRect(sx + 5, sy, 2, 3);
    ctx.fillStyle = "#ffe099";
    ctx.fillRect(sx - 4, sy - 4, 2, 2);
    ctx.fillStyle = INK_OUTLINE;
    ctx.fillRect(sx - 3, sy - 3, 2, 2);
  }

  // Twinkling sparkle dot
  if (pulse > 0.72) {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(sx + 5, sy - 7, 2, 2);
  }
}
