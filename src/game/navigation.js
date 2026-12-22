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
  // Dò mỗi 2 điểm một lần, để đường chéo không cắt qua góc bàn.
  const clear = (a, b) => isSegmentClear(a.x, a.y, b.x, b.y, Math.max(20, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 2)));
  if (clear({ x: fromX, y: fromY }, { x: toX, y: toY })) return [{ x: toX, y: toY }];
  // Điểm nối trên vòng lối đi quanh sofa; tìm đường ngắn nhất qua các đoạn không vướng đồ.
  const nodes = [{ x: fromX, y: fromY }, { x: toX, y: toY }, ...ROOM_AISLES];
  const dist = nodes.map((_, i) => (i ? Infinity : 0));
  const prev = nodes.map(() => -1);
  const done = nodes.map(() => false);
  for (;;) {
    let at = -1;
    nodes.forEach((_, i) => { if (!done[i] && dist[i] < Infinity && (at < 0 || dist[i] < dist[at])) at = i; });
    if (at < 0 || at === 1) break;
    done[at] = true;
    nodes.forEach((p, i) => {
      const length = dist[at] + Math.hypot(p.x - nodes[at].x, p.y - nodes[at].y);
      if (!done[i] && length < dist[i] && clear(nodes[at], p)) {
        dist[i] = length;
        prev[i] = at;
      }
    });
  }
  const path = [];
  for (let i = 1; i > 0; i = prev[i]) path.unshift({ x: nodes[i].x, y: nodes[i].y });
  return path;
}

const ROOM_AISLES = [
  { x: 114, y: 138 }, { x: 160, y: 132 }, { x: 206, y: 138 },
  { x: 108, y: 196 }, { x: 212, y: 196 },
  { x: 112, y: 232 }, { x: 208, y: 232 }, { x: 160, y: 240 }
];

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
