import { REDUCED_MOTION } from "../data/world.js";

// Draw in scene coordinates, behind the characters. The remaining route runs
// backwards from the destination so its dots stay anchored as the player walks.
export function drawDestination(ctx, player, timeSec) {
  const { target, tapPulse } = player;
  if (!target && !tapPulse) return;
  ctx.save();
  if (target) {
    const points = target.waypoints;
    const end = points?.length ? points[points.length - 1] : target;
    ctx.beginPath();
    ctx.moveTo(end.x, end.y);
    if (points?.length) {
      for (let i = points.length - 2; i >= 0; i--) ctx.lineTo(points[i].x, points[i].y);
      ctx.lineTo(target.x, target.y);
    }
    ctx.lineTo(player.x, player.y);
    ctx.lineCap = "round";
    ctx.setLineDash([1, 8]);
    ctx.lineDashOffset = REDUCED_MOTION ? 0 : (timeSec * 12) % 9;
    ctx.strokeStyle = "rgba(62, 34, 17, .55)";
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.strokeStyle = "#fff2ad";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.setLineDash([]);

    const r = REDUCED_MOTION ? 5 : 5 + Math.sin(timeSec * 5) * 0.8;
    ctx.beginPath();
    ctx.moveTo(end.x, end.y - r);
    ctx.lineTo(end.x + r, end.y);
    ctx.lineTo(end.x, end.y + r);
    ctx.lineTo(end.x - r, end.y);
    ctx.closePath();
    ctx.fillStyle = "#ffdb59";
    ctx.fill();
    ctx.strokeStyle = "#573015";
    ctx.stroke();
    ctx.fillStyle = "#fffbe1";
    ctx.fillRect(end.x - 1, end.y - 1, 2, 2);
  }
  if (tapPulse && !REDUCED_MOTION) {
    const life = tapPulse.life / 0.45;
    ctx.globalAlpha = life;
    ctx.strokeStyle = "#fff5bb";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(tapPulse.x, tapPulse.y, 6 + 13 * (1 - life * life), 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}
