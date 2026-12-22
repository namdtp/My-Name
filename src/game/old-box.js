import { OLD_BOX_COPY } from "../data/content.js";
import { OLD_BOX_SPOTS } from "../data/world.js";
import { onGardenEvent } from "../core/hooks.js";
import { SFX } from "../core/audio.js";
import { currentScene } from "./scene-state.js";
import { player, spawnBurst } from "./entities.js";
import { showToast } from "../ui/hud.js";
import { isUiBlocking } from "../ui/overlays.js";

// Easter egg: mỗi lượt ghé bốc ngầm một việc. Khách làm đúng việc đó thì chiếc hộp hiện ra
// ở một chỗ ngẫu nhiên trong cảnh đang đứng, rồi nằm yên đó tới hết lượt ghé.
export const BOX_TRIGGERS = [
  ["garden:pet-cat", (e) => e.catId === "muc"],
  ["garden:book-read", () => true],
  ["garden:fish-feed", () => true],
  ["garden:pond-action", (e) => e.action === "stone"],
  ["garden:cheer", () => true]
];
export const oldBox = { spot: null };

const [event, matches] = BOX_TRIGGERS[Math.floor(Math.random() * BOX_TRIGGERS.length)];
let waiting = false;
const stopListening = onGardenEvent(event, (e) => {
  if (waiting || !matches(e)) return;
  waiting = true;
  stopListening();
  // Chờ khách đóng hộp thoại rồi mới hiện, để không ai bỏ lỡ tiếng sột soạt.
  const timer = setInterval(() => {
    if (document.hidden || isUiBlocking()) return;
    if (reveal()) clearInterval(timer);
  }, 900);
});

function reveal() {
  // Không để hộp hiện ngay dưới chân khách. Sân tuyết không có chỗ đặt: chờ khách về vườn hoặc vào nhà.
  const spots = (OLD_BOX_SPOTS[currentScene] ?? []).filter((s) => Math.hypot(s.x - player.x, s.y - player.y) > 30);
  if (!spots.length) return false;
  const spot = spots[Math.floor(Math.random() * spots.length)];
  oldBox.spot = { ...spot, scene: currentScene };
  SFX.page();
  spawnBurst(spot.x, spot.y - 8, ["#ffe9b0", "#d7a46b", "#ffffff"], 14);
  showToast(OLD_BOX_COPY.appear(OLD_BOX_COPY.places[spot.id]), 5200);
  return true;
}
