import { ROOM_SOLIDS, WORLD_W, WORLD_H, BUILDINGS, TILE, ROOM_ACTORS } from "../data/world.js";
import { currentScene } from "./scene-state.js";
import { QUEST_ORDER, SECRETS, D } from "../data/content.js";
import { progress } from "../core/profile.js";
import { player, pet } from "./entities.js";

function isBlockedRoom(nx, ny) {
  // Exit doorway corridor at bottom center
  if (nx >= 142 && nx <= 178 && ny >= 244 && ny <= 286) return false;
  // Main interior floor boundaries
  if (nx < 50 || nx > 268 || ny < 130 || ny > 248) return true;
  for (const o of ROOM_SOLIDS) {
    if (nx + 5 > o.x0 && nx - 5 < o.x1 && ny + 3 > o.y0 && ny - 3 < o.y1) return true;
  }
  return false;
}

export function isBlocked(nx, ny) {
  if (currentScene === "room_home") return isBlockedRoom(nx, ny);
  if (nx < 16 || nx > WORLD_W - 16 || ny < 36 || ny > WORLD_H - 14) return true;
  for (const b of BUILDINGS) {
    if (!b.solid) continue;
    const x0 = b.tx * TILE + 6;
    const y0 = b.ty * TILE + 12;
    const x1 = (b.tx + b.tw) * TILE - 6;
    const y1 = (b.ty + b.th) * TILE - 4;
    if (nx + 6 > x0 && nx - 6 < x1 && ny + 4 > y0 && ny - 4 < y1) return true;
  }
  return false;
}

export function getNextQuestId() {
  return QUEST_ORDER.find((id) => !progress.visited.includes(id)) || null;
}

export function findNearestInteractive() {
  if (currentScene === "room_home") {
    const candidates = [
      { kind: "nam",       pt: ROOM_ACTORS.nam,       maxR: 38, label: "Nói chuyện với Nam 👋",        btnSub: "Chào" },
      { kind: "todolist",  pt: ROOM_ACTORS.todolist,  maxR: 40, label: "Xem bảng Todolist của Nam 📋", btnSub: "Xem"  },
      { kind: "telescope", pt: ROOM_ACTORS.telescope, maxR: 34, label: "Ngắm trời qua kính thiên văn 🔭", btnSub: "Ngắm" },
      { kind: "bookshelf", pt: ROOM_ACTORS.bookshelf, maxR: 34, label: "Đọc châm ngôn từ tủ sách 📚",  btnSub: "Đọc"  },
      { kind: "aquarium",  pt: ROOM_ACTORS.aquarium,  maxR: 36, label: "Ngắm & cho cá ăn 🐠",          btnSub: "Ngắm" },
      { kind: "piano",     pt: ROOM_ACTORS.piano,     maxR: 38, label: "Chơi đàn Piano mini 🎹",       btnSub: "Đàn"  },
      { kind: "sofa",      pt: ROOM_ACTORS.sofa,      maxR: 42, label: "Ngồi sofa chơi Cờ Vua / Caro với Nam 🛋️", btnSub: "Chơi" },
      { kind: "tv",        pt: ROOM_ACTORS.tv,        maxR: 36, label: "Chuyển kênh Tivi 📺",          btnSub: "Xem"  },
      { kind: "exit",      pt: ROOM_ACTORS.exit,      maxR: 30, label: "Ra lại khu vườn 🌿",           btnSub: "Ra"   }
    ];
    let best = null;
    let bestDist = Infinity;
    for (const c of candidates) {
      const d = Math.hypot(player.x - c.pt.x, player.y - c.pt.y);
      if (d <= c.maxR && d < bestDist) {
        bestDist = d;
        best = c;
      }
    }
    return best ? { kind: best.kind, label: best.label, btnSub: best.btnSub } : null;
  }

  // 1. Check uncollected secret items (radius 26px)
  for (const s of SECRETS) {
    if (progress.secrets.includes(s.id)) continue;
    if (Math.hypot(player.x - s.x, player.y - s.y) <= 26) {
      return { kind: "secret", item: s, label: `Nhặt ${s.name}`, btnSub: "Nhặt" };
    }
  }
  // 2. Check the 5 buildings (radius 30px around door/entrance)
  let closest = null;
  let bestDist = 32;
  for (const b of BUILDINGS) {
    const d = Math.hypot(player.x - b.doorX, player.y - b.doorY);
    if (d < bestDist) {
      bestDist = d;
      closest = b;
    }
  }
  if (closest) {
    if (closest.isPond) {
      return { kind: "pond", building: closest, label: "Ngắm Ao sen & ném sỏi", btnSub: "Ngắm" };
    }
    return { kind: "building", building: closest, label: `Vào ${D[closest.id].name}`, btnSub: "Vào" };
  }
  // 3. Check Pet NPC (radius 32px)
  if (Math.hypot(player.x - pet.x, player.y - pet.y) <= 32) {
    return { kind: "pet", label: "Vuốt ve mèo Mướp 🐱", btnSub: "Vuốt" };
  }
  return null;
}
