import { pondRange } from "./pond.js";
import { pondDistance, POND, ROOM_SOLIDS, WORLD_W, WORLD_H, BUILDINGS, TILE, ROOM_LAYOUT, ROOM_TOYS, ROOM_HEX, roomHalfWidth, propColumn, GATE, SNOW_SPOT } from "../data/world.js";
import { WINTER } from "../data/season.js";
import { snowman } from "./snowman.js";
import { yardAction } from "./snow-yard.js";
import { currentScene } from "./scene-state.js";
import { FAREWELL_COPY, OLD_BOX_COPY, OUTDOOR_HINTS, ROOM_HINTS, THOUGHTS_COPY, SNOWMAN_COPY, POND_COPY, TREE_GIFT_COPY, QUEST_ORDER, SECRETS, D } from "../data/content.js";
import { progress } from "../core/profile.js";
import { player, pets, namNpc, roomState } from "./entities.js";
import { giftPhase } from "./santa-wishes.js";
import { getTimeState } from "../render/sky.js";
import { oldBox } from "./old-box.js";

// Trong sàn lục giác, chừa lề để chân không lấn lên tường.
export function insideRoom(x, y) {
  return y >= ROOM_HEX.top + 6 && y <= ROOM_HEX.bottom - 6 && Math.abs(x - ROOM_HEX.cx) <= roomHalfWidth(y) - 6;
}

function isBlockedRoom(nx, ny) {
  if (!insideRoom(nx, ny)) return true;
  for (const o of ROOM_SOLIDS) {
    if (nx + 5 > o.x0 && nx - 5 < o.x1 && ny + 3 > o.y0 && ny - 3 < o.y1) return true;
  }
  return false;
}

export function isBlocked(nx, ny) {
  if (currentScene === "room_home") return isBlockedRoom(nx, ny);
  if (nx < 16 || nx > WORLD_W - 16 || ny < 36 || ny > WORLD_H - 14) return true;
  if (Math.abs(nx - GATE.x) < 32 && ny > GATE.y - 26) return true;
  const base = snowman.done && SNOW_SPOT.solid;
  if (base && nx + 6 > base.x0 && nx - 6 < base.x1 && ny + 3 > base.y0 && ny - 3 < base.y1) return true;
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

// Khi cần gạt đẩy vào chỗ chắn: trượt dọc theo tường chéo, hoặc lách qua góc đồ vật nếu chỉ vướng vài điểm.
// Trả về vị trí mới, hoặc null khi thật sự hết đường.
export function slideInRoom(x, y, stepX, stepY) {
  if (currentScene !== "room_home") return null;
  if (!insideRoom(x + stepX, y + stepY)) {
    const rise = ROOM_HEX.mid - ROOM_HEX.top, len = Math.hypot(ROOM_HEX.slant, rise);
    const down = y > ROOM_HEX.mid ? 1 : -1, side = x < ROOM_HEX.cx ? -1 : 1;
    const tx = -side * ROOM_HEX.slant / len, ty = down * rise / len; // hướng dọc theo mảng tường
    const along = stepX * tx + stepY * ty;
    const to = { x: x + tx * along, y: y + ty * along };
    return Math.abs(along) > 0.01 && !isBlocked(to.x, to.y) ? to : null;
  }
  const pace = Math.hypot(stepX, stepY), sideways = Math.abs(stepX) > Math.abs(stepY);
  for (let off = 1; off <= 8; off++) for (const s of [1, -1]) {
    const free = sideways ? !isBlocked(x + stepX, y + s * off) : !isBlocked(x + s * off, y + stepY);
    if (!free) continue;
    const d = s * Math.min(off, pace);
    const to = sideways ? { x, y: y + d } : { x: x + d, y };
    if (!isBlocked(to.x, to.y)) return to;
  }
  return null;
}

// Món đồ nằm dưới ngón tay. Món nhỏ được nới vùng chạm tới 44 điểm nếu còn chỗ trống (44px thật trên màn hình 360px).
export function roomPropAt(x, y) {
  for (const [kind, p] of Object.entries(ROOM_LAYOUT)) {
    const span = propColumn(p, Math.floor(x)); // trúng hình món nào thì là món đó, phần trống xét sau
    if (span && y >= span[0] && y <= span[1]) return kind;
  }
  for (const [kind, { box: [l, t, r, b] }] of Object.entries(ROOM_TOYS)) {
    if (x >= l && x < r && y >= t && y < b) return kind;
  }
  let best = null, bestDist = Infinity;
  for (const [kind, p] of Object.entries(ROOM_LAYOUT)) {
    const [l, t, r, b] = p.tap || p.box;
    const cx = (l + r) / 2, cy = (t + b) / 2;
    const halfW = Math.max(44, r - l) / 2, halfH = Math.max(44, b - t) / 2;
    const dx = Math.abs(x - cx) / halfW, dy = Math.abs(y - cy) / halfH;
    if (dx <= 1 && dy <= 1 && Math.max(dx, dy) < bestDist) {
      bestDist = Math.max(dx, dy);
      best = kind;
    }
  }
  return best;
}

export function getNextQuestId() {
  return QUEST_ORDER.find((id) => !progress.visited.includes(id)) || null;
}

const hintFor = (kind, [label, btnSub], rest) => ({ kind, label, btnSub, ...rest });

export function findNearestInteractive() {
  if (currentScene === "snow_yard") return yardAction();
  const box = oldBox.spot;
  if (box?.scene === currentScene && Math.hypot(player.x - box.x, player.y - box.y) <= 24) {
    return { kind: "oldbox", label: OLD_BOX_COPY.hint, btnSub: OLD_BOX_COPY.action };
  }
  if (currentScene === "room_home") {
    const isNight = getTimeState().nightFactor > 0.55;
    // Tier 1: Room interactive areas/props ALWAYS take priority over following NPC Nam
    const hints = {
      ...ROOM_HINTS,
      telescope: isNight ? ROOM_HINTS.telescopeNight : ROOM_HINTS.telescope,
      desk: [isNight ? THOUGHTS_COPY.nightHint : THOUGHTS_COPY.dayHint, THOUGHTS_COPY.action]
    };
    const { gift } = roomState;
    if (WINTER && giftPhase() === "open") hints.tree = gift.hugs ? TREE_GIFT_COPY.againHint : TREE_GIFT_COPY.openHint;
    let best = null;
    let bestDist = Infinity;
    for (const [kind, { pt, r }] of Object.entries(ROOM_LAYOUT)) {
      const d = Math.hypot(player.x - pt[0], player.y - pt[1]);
      if (d <= r && d < bestDist) {
        bestDist = d;
        best = kind;
      }
    }
    if (best) return hintFor(best, hints[best]);
    // Món nhỏ để nghịch: nhường cho Nam nếu Nam đang đứng gần khách hơn.
    const namDist = Math.hypot(player.x - namNpc.x, player.y - namNpc.y);
    for (const [kind, { pt, r }] of Object.entries(ROOM_TOYS)) {
      const d = pt ? Math.hypot(player.x - pt[0], player.y - pt[1]) : Infinity;
      if (d <= r && (d < namDist || (kind === "tree" && gift.step))) return hintFor(kind, hints[kind]);
    }
    // Tier 2: Only offer talking to Nam via E/Space/A when player is not next to any room area
    if (namDist <= 76) {
      return hintFor("nam", hints.nam);
    }
    return null;
  }

  // Người tuyết và gốc cây thông đứng trước mèo trong bán kính nhỏ, để mèo đi theo khách không giành nút A.
  if (WINTER) {
    const { friend, tree, reach } = SNOW_SPOT, done = snowman.done;
    const at = done ? friend : tree;
    if (Math.hypot(player.x - at.x, player.y - at.y) <= reach) {
      return done
        ? { kind: "snowman", label: SNOWMAN_COPY.talkHint(done.name), btnSub: SNOWMAN_COPY.talkAction }
        : { kind: "snowtree", label: SNOWMAN_COPY.hint, btnSub: snowman.draft ? SNOWMAN_COPY.resumeAction : SNOWMAN_COPY.action };
    }
  }
  // 1. Check uncollected secret items (radius 26px)
  for (const s of SECRETS) {
    if (progress.secrets.includes(s.id)) continue;
    if (Math.hypot(player.x - s.x, player.y - s.y) <= 26) {
      return hintFor("secret", OUTDOOR_HINTS.secret(s.name), { item: s });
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
    return hintFor("pet", OUTDOOR_HINTS.pet(nearCat.name), { pet: nearCat });
  }
  if (Math.hypot(player.x - GATE.doorX, player.y - GATE.doorY) <= 26) {
    return { kind: "gate", label: FAREWELL_COPY.gateHint, btnSub: FAREWELL_COPY.gateAction };
  }
  if (closest) {
    if (closest.isPond) {
      return { kind: "pond", building: closest, label: POND_COPY.hint, btnSub: POND_COPY.action };
    }
    return hintFor("building", OUTDOOR_HINTS.enter(D[closest.id].name), { building: closest });
  }
  return null;
}
