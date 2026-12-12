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
  if (isSegmentClear(fromX, fromY, toX, toY)) {
    return [{ x: toX, y: toY }];
  }
  const pts = [];
  // Step out around bottom-right mailbox/pond cleanly when starting near mail
  if (fromX > 495 && fromY > 235) {
    pts.push({ x: 566, y: 306 }, { x: 566, y: 160 });
  } else if (fromY > 185) {
    pts.push({ x: fromX < 380 ? 292 : 566, y: 160 });
  } else if (fromY < 154) {
    pts.push({ x: fromX, y: 160 });
  }

  if (targetId === "mail") {
    pts.push({ x: 566, y: 160 }, { x: 566, y: 306 }, { x: toX, y: toY });
  } else if (targetId === "crops") {
    pts.push({ x: 292, y: 160 }, { x: 292, y: 206 }, { x: toX, y: toY });
  } else {
    pts.push({ x: toX, y: 160 }, { x: toX, y: toY });
  }
  return pts;
}

export function buildRoomWaypoints(fromX, fromY, toX, toY) {
  if (isSegmentClear(fromX, fromY, toX, toY)) {
    return [{ x: toX, y: toY }];
  }
  // Key open living-room aisle intersections around coffee table, sofa, TV, and entryway
  const hubs = {
    ul: { x: 96,  y: 136 }, // Upper-left aisle (near window/telescope/bookshelf/desk)
    ur: { x: 224, y: 136 }, // Upper-right aisle (near sofa right / aquarium)
    ll: { x: 96,  y: 206 }, // Lower-left aisle (between coffee table & piano/TV)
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
  if (Math.hypot(player.x - namNpc.x, player.y - namNpc.y) <= 44) {
    openBuildingDialog("home");
    return;
  }
  const pts = buildRoomWaypoints(player.x, player.y, namNpc.x, namNpc.y);
  setTargetWaypoints(pts, () => openBuildingDialog("home"));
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
