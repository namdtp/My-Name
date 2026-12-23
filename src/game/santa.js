import { SANTA_COPY } from "../data/content.js";
import { isWishTime, nextWish } from "./santa-wishes.js";
import { REDUCED_MOTION } from "../data/world.js";
import { SFX } from "../core/audio.js";
import { SANTA_MUSIC } from "../core/santa-music.js";
import { camera } from "../core/layout.js";
import { spawnBurst } from "./entities.js";
import { isUiBlocking } from "../ui/overlays.js";
import { showWish, hideWish } from "../ui/santa.js";
import { showToast, vibrate } from "../ui/hud.js";

// Từ một căn phòng ra lại vườn thì thỉnh thoảng ông già Noel bay ngang. Mùa thường SANTA_COPY là null.
export const SANTA_TUNE = {
  chance: 0.4, maxMisses: 2,       // hụt hai lần liền thì lần sau chắc chắn gặp
  wait: 2, lead: 2.8, flight: 8.5, // giây: chờ lời báo ra vườn, nghe tiếng từ xa, rồi bay hết khung
  seenAt: 0.16, goneAt: 0.9,       // lúc thấy xe và lúc xe khuất, theo phần đường bay
  dropAt: 0.45, fall: 1.4          // thả quà ở chừng này đường bay, rơi trong bấy nhiêu giây
};
export const GIFT_LANDS = 0.74; // quà chạm đất ở chừng này chiều cao khung nhìn
// Thêm ?santa=1 vào đường dẫn để xem thử: lần nào cũng bay và luôn có lời chúc.
const PREVIEW = typeof location !== "undefined" && new URLSearchParams(location.search).has("santa");

// t âm là đoạn mới nghe tiếng, xe chưa vào khung; từ 0 tới flight là đang bay.
export const santa = { wait: 0, t: null, dir: 1, gift: null, wish: "" };
let misses = 0;

export function onBackToGarden() {
  if (!SANTA_COPY || santa.wait || santa.t !== null) return;
  if (!PREVIEW && Math.random() >= SANTA_TUNE.chance && misses < SANTA_TUNE.maxMisses) { misses += 1; return; }
  misses = 0;
  santa.wait = SANTA_TUNE.wait;
  SANTA_MUSIC.prepare();
}

export function stopSanta() {
  Object.assign(santa, { wait: 0, t: null, gift: null, wish: "" });
  SANTA_MUSIC.stop();
  hideWish();
}

function openGift() {
  santa.gift = null;
  SFX.secret();
  vibrate(12);
  if (!REDUCED_MOTION) spawnBurst(camera.x + camera.w / 2, camera.y + camera.h * GIFT_LANDS, ["#ffd247", "#c62f3a", "#1f7a4d", "#ffffff"], 26);
  showWish(santa.wish);
}

/** Chỉ gọi khi đang ở ngoài vườn. Có hộp thoại che thì đứng chờ, để khách không lỡ mất. */
export function updateSanta(dt) {
  if (isUiBlocking()) return;
  if (santa.wait) {
    santa.wait = Math.max(0, santa.wait - dt);
    if (santa.wait) return;
    Object.assign(santa, { t: -SANTA_TUNE.lead, dir: Math.random() < 0.5 ? 1 : -1, gift: null, wish: PREVIEW || isWishTime() ? nextWish() : "" });
    showToast(SANTA_COPY.coming, SANTA_TUNE.lead * 1000);
    SANTA_MUSIC.start();
    return;
  }
  if (santa.t === null) return;
  const before = santa.t;
  santa.t += dt;
  const { lead, flight, seenAt, goneAt } = SANTA_TUNE;
  const passed = (at) => before < at && santa.t >= at;
  SANTA_MUSIC.follow(santa.t / flight, santa.dir, lead / flight);
  if (passed(flight * seenAt)) { showToast(SANTA_COPY.seen, 2600); SFX.wish(); }
  if (passed(flight * goneAt)) showToast(SANTA_COPY.gone, 3000);
  const drop = flight * SANTA_TUNE.dropAt;
  if (santa.wish && !REDUCED_MOTION) {
    if (passed(drop)) santa.gift = 0;
    else if (santa.gift !== null && (santa.gift += dt) >= SANTA_TUNE.fall) openGift();
  } else if (santa.wish && passed(drop)) openGift();
  if (santa.t >= flight) { santa.t = null; SANTA_MUSIC.stop(); }
}
