import { GARDEN_SEEDS as seeds, GARDEN_INKS as inks } from "../data/content.js";

const key = "nam_passion_garden_v1";
let memory;

export function loadGarden() {
  if (memory) return memory;
  let saved;
  try { saved = JSON.parse(localStorage.getItem(key)); } catch {}
  const ids = (list, limit) => Array.isArray(list)
    ? [...new Set(list.filter(i => Number.isInteger(i) && i >= 0 && i < limit))] : [];
  const pixels = saved?.pixels;
  const seed = saved?.seed;
  memory = {
    watered: ids(saved?.watered, 5),
    straight: saved?.straight === true,
    buds: ids(saved?.buds, 3),
    pixels: Array.isArray(pixels) && pixels.length === 64 &&
      pixels.every(n => Number.isInteger(n) && n >= 0 && n <= inks.length) ? pixels : Array(64).fill(0),
    seed: Number.isInteger(seed?.type) && seeds[seed.type] &&
      ["name","date","wish"].every(k => typeof seed[k] === "string" && seed[k].length <= 80) ? seed : null
  };
  return memory;
}

export function saveGarden() {
  try {
    localStorage.setItem(key, JSON.stringify(memory));
    return true;
  } catch {
    return false;
  }
}
