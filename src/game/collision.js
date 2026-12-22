import { pondRange } from "./pond.js";
import { pondDistance, POND, ROOM_SOLIDS, WORLD_W, WORLD_H, BUILDINGS, TILE, ROOM_ACTORS, GATE } from "../data/world.js";
import { currentScene } from "./scene-state.js";
import { FAREWELL_COPY, OLD_BOX_COPY, THOUGHTS_COPY, POND_COPY, QUEST_ORDER, SECRETS, D } from "../data/content.js";
import { progress } from "../core/profile.js";
import { player, pets, namNpc } from "./entities.js";
import { getTimeState } from "../render/sky.js";
import { oldBox } from "./old-box.js";

function isBlockedRoom(nx, ny) {
  // Right entryway vestibule corridor (matching living room reference)
  if (nx >= 244 && nx <= 298 && ny >= 170 && ny <= 208) return false;
  // Main living room walkable floor boundaries
  if (nx < 28 || nx > 249 || ny < 104 || ny > 284) return true;
  for (const o of ROOM_SOLIDS) {
    if (nx + 5 > o.x0 && nx - 5 < o.x1 && ny + 3 > o.y0 && ny - 3 < o.y1) return true;
  }
  return false;
}

export function isBlocked(nx, ny) {
  if (currentScene === "room_home") return isBlockedRoom(nx, ny);
  if (nx < 16 || nx > WORLD_W - 16 || ny < 36 || ny > WORLD_H - 14) return true;
  if (Math.abs(nx - GATE.x) < 32 && ny > GATE.y - 26) return true;
  for (const b of BUILDINGS) {
    if (!b.solid) continue;
    if (b.isPond) {
      if (pondDistance(nx, ny) < 5) return true;
      continue;
    }
    const x0 = b.tx * TILE + 6;
    const y0 = b.ty * TILE + 12;
    const x1 = (b.tx + b.tw) * TILE - 6;
    const y1 = (b.ty + b.th) * TILE - 4;
    if (nx + 6 > x0 && nx - 6 < x1 && ny + 4 > y0 && ny - 4 < y1) return true;
  }
  return false;
}

// Moves any walker (the garden cats) by (dx, dy) while respecting isBlocked(), so
// nobody can walk through the pond. Axes are tried separately so the walker slides
// along the shore; when both are blocked (walker aimed straight at the water) it
// steps along the pond's ellipse tangent. The tangent side is remembered in
// `walker.slide` so a follower does not flip sides each frame.
export function stepWalker(walker, dx, dy) {
  const step = Math.hypot(dx, dy);
  const x0 = walker.x;
  const y0 = walker.y;
  if (!isBlocked(x0 + dx, y0)) walker.x += dx;
  if (!isBlocked(walker.x, y0 + dy)) walker.y += dy;
  // A sliver of motion along one axis (aimed almost straight at the water) is not
  // progress: fall through to the tangent step so the walker keeps going around.
  if (Math.hypot(walker.x - x0, walker.y - y0) >= step * 0.35) {
    walker.slide = 0;
    return true;
  }
  if (pondDistance(walker.x, walker.y) > 16) return walker.x !== x0 || walker.y !== y0;
  const px = walker.x - POND.cx;
  const py = walker.y - POND.cy;
  const nx = px / (POND.rx * POND.rx);
  const ny = py / (POND.ry * POND.ry);
  const nl = Math.hypot(nx, ny) || 1;
  const tx = -ny / nl;
  const ty = nx / nl;
  if (!walker.slide) walker.slide = tx * dx + ty * dy >= 0 ? 1 : -1;
  // Small outward bias: pondDistance() is an approximation of the ellipse distance,
  // so a pure tangent step could graze the blocked band and stall.
  const sx = (tx * walker.slide + (nx / nl) * 0.4) * step;
  const sy = (ty * walker.slide + (ny / nl) * 0.4) * step;
  if (!isBlocked(walker.x + sx, walker.y + sy)) {
    walker.x += sx;
    walker.y += sy;
    return true;
  }
  return false;
}

export function getNextQuestId() {
  return QUEST_ORDER.find((id) => !progress.visited.includes(id)) || null;
}

export function findNearestInteractive() {
  const box = oldBox.spot;
  if (box?.scene === currentScene && Math.hypot(player.x - box.x, player.y - box.y) <= 24) {
    return { kind: "oldbox", label: OLD_BOX_COPY.hint, btnSub: OLD_BOX_COPY.action };
  }
  if (currentScene === "room_home") {
    const isNight = getTimeState().nightFactor > 0.55;
    // Tier 1: Room interactive areas/props ALWAYS take priority over following NPC Nam
    const roomAreas = [
      { kind: "sofa",      pt: ROOM_ACTORS.sofa,      maxR: 34, label: "Ngồi sofa chơi Cờ Vua / Caro với Nam 🛋️", btnSub: "Chơi" },
      { kind: "todolist",  pt: ROOM_ACTORS.todolist,  maxR: 28, label: "Xem bảng Todolist của Nam 📋", btnSub: "Xem"  },
      { kind: "telescope", pt: ROOM_ACTORS.telescope, maxR: 30, label: isNight ? "Ngắm bầu trời sao 🔭" : "Ngắm mặt trời lặn 🌇", btnSub: "Ngắm" },
      { kind: "bookshelf", pt: ROOM_ACTORS.bookshelf, maxR: 32, label: "Đọc châm ngôn từ tủ sách 📚",  btnSub: "Đọc"  },
      { kind: "aquarium",  pt: ROOM_ACTORS.aquarium,  maxR: 32, label: "Cho cá ăn 🐠",                 btnSub: "Cho ăn" },
      { kind: "arcade",    pt: ROOM_ACTORS.arcade,    maxR: 38, label: "Chơi máy game (Tetris / Đập chuột) 🕹️", btnSub: "Chơi" },
      { kind: "desk",      pt: ROOM_ACTORS.desk,      maxR: 27, label: isNight ? THOUGHTS_COPY.nightHint : THOUGHTS_COPY.dayHint, btnSub: THOUGHTS_COPY.action },
      { kind: "tv",        pt: ROOM_ACTORS.tv,        maxR: 40, label: "Chuyển kênh Tivi 📺",          btnSub: "Kênh" },
      { kind: "exit",      pt: ROOM_ACTORS.exit,      maxR: 24, label: "Ra lại khu vườn 🌿",           btnSub: "Ra"   }
    ];
    let best = null;
    let bestDist = Infinity;
    for (const c of roomAreas) {
      const d = Math.hypot(player.x - c.pt.x, player.y - c.pt.y);
      if (d <= c.maxR && d < bestDist) {
        bestDist = d;
        best = c;
      }
    }
    if (best) {
      return { kind: best.kind, label: best.label, btnSub: best.btnSub };
    }
    // Tier 2: Only offer talking to Nam via E/Space/A when player is not next to any room area
    if (Math.hypot(player.x - namNpc.x, player.y - namNpc.y) <= 76) {
      return { kind: "nam", label: "Nói chuyện với Nam 👋", btnSub: "Chào" };
    }
    return null;
  }

  // 1. Check uncollected secret items (radius 26px)
  for (const s of SECRETS) {
    if (progress.secrets.includes(s.id)) continue;
    if (Math.hypot(player.x - s.x, player.y - s.y) <= 26) {
      return { kind: "secret", item: s, label: `Nhặt ${s.name}`, btnSub: "Nhặt" };
    }
  }
  // 2. The whole shoreline and both seats are interactive.
  let closest = null;
  let bestDist = 32;
  for (const b of BUILDINGS) {
    const d = b.isPond
      ? pondRange()
      : Math.hypot(player.x - b.doorX, player.y - b.doorY);
    if (d < bestDist) {
      bestDist = d;
      closest = b;
    }
  }
  // 3. Check the 3 garden cats: Sữa, Mực, Husky (radius 32px)
  // Pond keeps dedicated F/E (desktop) and B/A (mobile) controls when nearby,
  // so a cat next to a seated/shoreline player should still surface within 32px.
  let nearCat = null;
  let nearCatDist = closest?.isPond ? 32 : bestDist;
  for (const cat of pets) {
    const d = Math.hypot(player.x - cat.x, player.y - cat.y);
    if (d <= nearCatDist) {
      nearCatDist = d;
      nearCat = cat;
    }
  }
  if (nearCat) {
    return { kind: "pet", pet: nearCat, label: `Vuốt ve mèo ${nearCat.name} 🐱`, btnSub: "Vuốt" };
  }
  if (Math.hypot(player.x - GATE.doorX, player.y - GATE.doorY) <= 26) {
    return { kind: "gate", label: FAREWELL_COPY.gateHint, btnSub: FAREWELL_COPY.gateAction };
  }
  if (closest) {
    if (closest.isPond) {
      return { kind: "pond", building: closest, label: POND_COPY.hint, btnSub: POND_COPY.action };
    }
    return { kind: "building", building: closest, label: `Vào ${D[closest.id].name}`, btnSub: "Vào" };
  }
  return null;
}
