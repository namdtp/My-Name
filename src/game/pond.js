import { POND, REDUCED_MOTION, pondDistance } from "../data/world.js";
import { SFX } from "../core/audio.js";
import { player } from "./entities.js";
import { currentScene } from "./scene-state.js";

export const pondTosses = [];
export const flightTime = REDUCED_MOTION ? 0 : 0.42;

const land = (action) => (action === "feed" ? SFX.nibble() : SFX.splash());

export function pondRange() {
  if (currentScene !== "outdoor_farm") return Infinity;
  const shore = pondDistance(player.x, player.y) + 8;
  // Ignore seat range when walking behind the parasol along the main Bar avenue.
  if (player.y < POND.seatY - 16) return shore;
  return Math.min(
    shore,
    Math.hypot(POND.seats[0] - player.x, POND.seatY - player.y),
    Math.hypot(POND.seats[1] - player.x, POND.seatY - player.y)
  );
}

export function isNearPond() {
  return pondRange() < 32;
}

/** Ghế trống ngay cạnh khách (0 hoặc 1), hoặc -1 khi không có hay đang ngồi rồi. */
export function seatNear() {
  if (currentScene !== "outdoor_farm" || player.seatedByPond) return -1;
  const far = POND.seats.map((x) => Math.hypot(x - player.x, POND.seatY - player.y));
  const seat = far[0] <= far[1] ? 0 : 1;
  return far[seat] <= 24 ? seat : -1;
}

export function sitByPond(seat) {
  player.target = player.tapPulse = null;
  player.x = POND.seats[seat];
  player.y = POND.seatY;
  player.dir = "down";
  player.seatedByPond = true;
}

export function tossToPond(action, aim) {
  // Keep the splash inside the stone rim, even when tapping the edge.
  const dx = aim ? aim.x - POND.cx : (Math.random() - 0.5) * 62;
  const dy = aim ? aim.y - POND.cy : (Math.random() - 0.5) * 32;
  const scale = Math.max(1, Math.hypot(dx / 44, dy / 26));
  const x = Math.round(POND.cx + dx / scale);
  const y = Math.round(POND.cy + dy / scale);
  const side = x >= player.x ? 1 : -1;
  if (!player.seatedByPond && !player.moving) {
    player.dir = Math.abs(x - player.x) > Math.abs(y - player.y)
      ? (side > 0 ? "right" : "left") : (y > player.y ? "down" : "up");
  }
  // Negative age means airborne. Every throw keeps its own launch position.
  if (pondTosses.length >= 32) pondTosses.shift();
  pondTosses.push({ action, sx: player.x + side * 8, sy: player.y - 8, x, y, age: -flightTime });
  if (flightTime) SFX.toss();
  else land(action);
}

export function updatePond(dt) {
  for (let i = pondTosses.length - 1; i >= 0; i--) {
    const toss = pondTosses[i];
    const flying = toss.age < 0;
    toss.age += dt;
    if (flying && toss.age >= 0) land(toss.action);
    if (toss.age >= 3) pondTosses.splice(i, 1);
  }
}
