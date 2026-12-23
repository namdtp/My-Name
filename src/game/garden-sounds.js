import { SFX } from "../core/audio.js";
import { SNOW_SPOT, pondDistance } from "../data/world.js";
import { WINTER } from "../data/season.js";
import { getTimeState } from "../render/sky.js";
import { player, pets } from "./entities.js";

// Tiếng lác đác ngoài vườn, tùy chỗ khách đang đứng. Số là giây chờ tới lần kế, [ít nhất, nhiều nhất].
const GAPS = { cat: [7, 16], fish: [5, 12], sky: [14, 30], tree: [6, 12] };
const HEAR = { cat: 95, fish: 90, tree: 46 };
const left = { cat: 3, fish: 3, sky: 9, tree: 0 };

export function updateGardenSounds(dt) {
  for (const key of Object.keys(left)) left[key] = Math.max(0, left[key] - dt);
  const again = (key) => { const [a, b] = GAPS[key]; left[key] = a + Math.random() * (b - a); };

  if (!left.cat) {
    const cat = pets.find((c) => c.state !== "nap" && Math.hypot(c.x - player.x, c.y - player.y) < HEAR.cat);
    if (cat) { SFX.meow(cat.pitch); again("cat"); }
  }
  if (!left.fish) {
    const far = pondDistance(player.x, player.y);
    if (far < HEAR.fish) { SFX.fish(1 - far / HEAR.fish * 0.7); again("fish"); }
  }
  if (!left.sky) {
    if (getTimeState().nightFactor > 0.55) SFX.owl(); else SFX.chirp();
    again("sky");
  }
  const { x, y } = SNOW_SPOT.tree;
  if (WINTER && !left.tree && player.moving && Math.hypot(player.x - x, player.y - y) < HEAR.tree) { SFX.ornaments(); again("tree"); }
}
