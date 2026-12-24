import { GARDEN_SEEDS as seeds, GARDEN_INKS as inks } from "../data/content.js";
import { emitGardenEvent } from "./hooks.js";

let memory;

function sanitizeGarden(saved) {
  const ids = (list, limit) => Array.isArray(list)
    ? [...new Set(list.filter(i => Number.isInteger(i) && i >= 0 && i < limit))] : [];
  const pixels = saved?.pixels;
  const seed = saved?.seed;
  return {
    watered: ids(saved?.watered, 5),
    straight: saved?.straight === true,
    buds: ids(saved?.buds, 3),
    pixels: Array.isArray(pixels) && pixels.length === 64 &&
      pixels.every(n => Number.isInteger(n) && n >= 0 && n <= inks.length) ? [...pixels] : Array(64).fill(0),
    seed: Number.isInteger(seed?.type) && seeds[seed.type] &&
      ["name", "date", "wish"].every(k => typeof seed[k] === "string" && seed[k].length <= 80)
      ? { type: seed.type, name: seed.name, date: seed.date, wish: seed.wish }
      : null
  };
}

export function loadGarden() {
  if (!memory) memory = sanitizeGarden(null);
  return memory;
}

export function hydrateGarden(remote) {
  memory = sanitizeGarden(remote);
  return memory;
}

export function saveGarden() {
  // Không lưu localStorage — giữ trong RAM phiên hiện tại và phát sự kiện cho bản Firebase
  if (!memory) memory = sanitizeGarden(null);
  emitGardenEvent("garden:garden-save", {
    garden: sanitizeGarden(memory)
  });
  return true;
}
