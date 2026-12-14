import { isBlocked } from "./collision.js";
import { player, namNpc } from "./entities.js";
import { BUILDINGS } from "../data/world.js";
import { openBuildingDialog } from "../ui/dialogs.js";
import { currentScene } from "./scene-state.js";
import { enterNamHouse, exitHouseToGarden } from "./scene.js";

export function isSegmentClear(x0, y0, x1, y1, steps = 20) {
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    if (isBlocked(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t)) return false;
  }
  return true;
}

export function setTargetWaypoints(points, onArrive) {
  if (!points || !points.length) return;
  const first = points[0];
  player.target = {
    x: first.x,
    y: first.y,
    waypoints: points.slice(1),
    onArrive
  };
  const last = points[points.length - 1];
  player.tapPulse = { x: last.x, y: last.y, life: 0.45 };
}

export function buildOutdoorWaypoints(fromX, fromY, toX, toY, targetId) {
  const steps = Math.ceil(Math.hypot(toX - fromX, toY - fromY) / 4);
  if (isSegmentClear(fromX, fromY, toX, toY, steps)) {
    return [{ x: toX, y: toY }];
  }
  // Prefer a clear path around the shore. The south path goes below the
  // mailbox, so the fallen star and both chairs remain reachable from either side.
  const nw = { x: 329, y: 171 }, ne = { x: 565, y: 171 };
  const sw = { x: 329, y: 318 }, se = { x: 565, y: 318 };
  const end = { x: toX, y: toY };
  const routes = [
    [nw], [ne], [sw], [se], [sw,nw], [nw,sw], [ne,se], [se,ne],
    [sw,se], [se,sw], [nw,ne], [ne,nw]
  ];
  let best, shortest = Infinity;
  for (const route of routes) {
    let x = fromX, y = fromY, length = 0;
    for (const pt of [...route, end]) {
      const distance = Math.hypot(pt.x-x, pt.y-y);
      length += distance;
      if (length >= shortest || !isSegmentClear(x, y, pt.x, pt.y, Math.ceil(distance / 4))) {
        length = Infinity;
        break;
      }
      x = pt.x;
      y = pt.y;
    }
    if (length < shortest) {
      best = [...route, end];
      shortest = length;
    }
  }
  if (best) return best;
  // Approach the main path from the narrow lanes between buildings.
  const lane = { x: fromX, y: 160 };
  return targetId === "mail" ? [lane, ne, se, end] : [lane, { x: toX, y: 160 }, end];
}

export function buildRoomWaypoints(fromX, fromY, toX, toY) {
  if (isSegmentClear(fromX, fromY, toX, toY)) {
    return [{ x: toX, y: toY }];
  }
  // Key open living-room aisle intersections around coffee table, sofa, TV, and entryway
  const hubs = {
    ul: { x: 96,  y: 136 }, // Upper-left aisle (near window/telescope/bookshelf/desk)
    ur: { x: 224, y: 136 }, // Upper-right aisle (near sofa right / aquarium)
    ll: { x: 96,  y: 206 }, // Lower-left aisle (between coffee table & arcade/TV)
    lr: { x: 226, y: 202 }, // Lower-right aisle (right in front of entryway & TV right)
    en: { x: 242, y: 192 }  // Entryway vestibule mouth
  };

  const hubCandidates = [
    [hubs.ul], [hubs.ur], [hubs.ll], [hubs.lr], [hubs.en],
    [hubs.en, hubs.ur], [hubs.en, hubs.lr],
    [hubs.lr, hubs.ur], [hubs.ur, hubs.lr],
    [hubs.lr, hubs.ll], [hubs.ll, hubs.lr],
    [hubs.ur, hubs.ul], [hubs.ul, hubs.ur],
    [hubs.ll, hubs.ul], [hubs.ul, hubs.ll],
    [hubs.en, hubs.ur, hubs.ul],
    [hubs.en, hubs.lr, hubs.ll],
    [hubs.ul, hubs.ur, hubs.en],
    [hubs.ll, hubs.lr, hubs.en]
  ];

  let bestPath = null;
  let bestLen = Infinity;

  for (const mids of hubCandidates) {
    const full = [...mids, { x: toX, y: toY }];
    let prevX = fromX;
    let prevY = fromY;
    let totalLen = 0;
    let ok = true;
    for (const pt of full) {
      if (!isSegmentClear(prevX, prevY, pt.x, pt.y)) {
        ok = false;
        break;
      }
      totalLen += Math.hypot(pt.x - prevX, pt.y - prevY);
      prevX = pt.x;
      prevY = pt.y;
    }
    if (ok && totalLen < bestLen) {
      bestLen = totalLen;
      bestPath = full;
    }
  }
  return bestPath || [hubs.ur, { x: toX, y: toY }];
}

export function walkToNamInside() {
  if (Math.hypot(player.x - namNpc.x, player.y - namNpc.y) <= 62) {
    openBuildingDialog("home");
    return;
  }
  const pts = buildRoomWaypoints(player.x, player.y, namNpc.x, namNpc.y);
  setTargetWaypoints(pts, () => openBuildingDialog("home"));
  if (player.target) player.target.forNam = true;
}

export function walkToBuilding(id) {
  if (id === "home") {
    if (currentScene === "room_home") {
      walkToNamInside();
      return;
    }
    const homeB = BUILDINGS.find((item) => item.id === "home");
    if (!homeB) return;
    if (Math.hypot(player.x - homeB.doorX, player.y - homeB.doorY) <= 24) {
      enterNamHouse();
      return;
    }
    const pts = buildOutdoorWaypoints(player.x, player.y, homeB.doorX, homeB.doorY, "home");
    setTargetWaypoints(pts, () => enterNamHouse());
    return;
  }

  if (currentScene === "room_home") {
    exitHouseToGarden(() => walkToBuilding(id));
    return;
  }

  const b = BUILDINGS.find((item) => item.id === id);
  if (!b) return;
  if (Math.hypot(player.x - b.doorX, player.y - b.doorY) <= 20) {
    openBuildingDialog(id);
    return;
  }
  const pts = buildOutdoorWaypoints(player.x, player.y, b.doorX, b.doorY, id);
  setTargetWaypoints(pts, () => openBuildingDialog(id));
}
