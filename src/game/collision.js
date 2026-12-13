import { POND, pondDistance, ROOM_SOLIDS, WORLD_W, WORLD_H, BUILDINGS, TILE, ROOM_ACTORS } from "../data/world.js";
import { currentScene } from "./scene-state.js";
import { POND_COPY, QUEST_ORDER, SECRETS, D } from "../data/content.js";
import { progress } from "../core/profile.js";
import { player, pets, namNpc } from "./entities.js";
import { getTimeState } from "../render/sky.js";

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

export function getNextQuestId() {
  return QUEST_ORDER.find((id) => !progress.visited.includes(id)) || null;
}

export function findNearestInteractive() {
  if (currentScene === "room_home") {
    const isNight = getTimeState().nightFactor > 0.55;
    const candidates = [
      { kind: "sofa",      pt: ROOM_ACTORS.sofa,      maxR: 34, label: "Ngồi sofa chơi Cờ Vua / Caro với Nam 🛋️", btnSub: "Chơi" },
      { kind: "todolist",  pt: ROOM_ACTORS.todolist,  maxR: 28, label: "Xem bảng Todolist của Nam 📋", btnSub: "Xem"  },
      { kind: "telescope", pt: ROOM_ACTORS.telescope, maxR: 30, label: isNight ? "Ngắm bầu trời sao 🔭" : "Ngắm mặt trời lặn 🌇", btnSub: "Ngắm" },
      { kind: "bookshelf", pt: ROOM_ACTORS.bookshelf, maxR: 32, label: "Đọc châm ngôn từ tủ sách 📚",  btnSub: "Đọc"  },
      { kind: "aquarium",  pt: ROOM_ACTORS.aquarium,  maxR: 32, label: "Cho cá ăn 🐠",                 btnSub: "Cho ăn" },
      { kind: "arcade",    pt: ROOM_ACTORS.arcade,    maxR: 38, label: "Chơi máy game (Tetris / Đập chuột) 🕹️", btnSub: "Chơi" },
      { kind: "tv",        pt: ROOM_ACTORS.tv,        maxR: 40, label: "Chuyển kênh Tivi 📺",          btnSub: "Kênh" },
      { kind: "exit",      pt: ROOM_ACTORS.exit,      maxR: 28, label: "Ra lại khu vườn 🌿",           btnSub: "Ra"   },
      { kind: "nam",       pt: namNpc,                maxR: 44, label: "Nói chuyện với Nam 👋",        btnSub: "Chào" }
    ];
    let best = null;
    let bestDist = Infinity;
    for (const c of candidates) {
      const d = Math.hypot(player.x - c.pt.x, player.y - c.pt.y);
      // Slightly prefer nearby furniture props over following Nam unless user is not next to any prop
      const score = c.kind === "nam" ? d + 10 : d;
      if (d <= c.maxR && score < bestDist) {
        bestDist = score;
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
  // 2. The whole shoreline and both seats are interactive.
  let closest = null;
  let bestDist = 32;
  for (const b of BUILDINGS) {
    const d = b.isPond
      ? Math.min(pondDistance(player.x, player.y) + 8,
          Math.hypot(POND.seats[0] - player.x, POND.seatY - player.y),
          Math.hypot(POND.seats[1] - player.x, POND.seatY - player.y))
      : Math.hypot(player.x - b.doorX, player.y - b.doorY);
    if (d < bestDist) {
      bestDist = d;
      closest = b;
    }
  }
  // 3. Check the 3 garden cats: Sữa, Mực, Husky (radius 32px)
  let nearCat = null;
  let nearCatDist = bestDist; // A cat can stand next to a door.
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
  if (closest) {
    if (closest.isPond) {
      const seat = Math.abs(player.x - POND.seats[0]) < Math.abs(player.x - POND.seats[1]) ? 0 : 1;
      return { kind: "pond", seat, building: closest, label: POND_COPY.hint, btnSub: POND_COPY.action };
    }
    return { kind: "building", building: closest, label: `Vào ${D[closest.id].name}`, btnSub: "Vào" };
  }
  return null;
}
