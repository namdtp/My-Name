import { SANTA_COPY } from "../data/content.js";
import { isWishTime, nextWish } from "./santa-wishes.js";
import { REDUCED_MOTION } from "../data/world.js";
import { SFX } from "../core/audio.js";
import { SANTA_MUSIC } from "../core/santa-music.js";
import { camera } from "../core/layout.js";
import { spawnBurst } from "./entities.js";
import { isUiBlocking } from "../ui/overlays.js";
import { dimSky, showWish, hideWish } from "../ui/santa.js";
import { showToast, vibrate } from "../ui/hud.js";

// Từ một căn phòng ra lại vườn thì thỉnh thoảng ông già Noel bay ngang. Mùa thường SANTA_COPY là null.
export const SANTA_TUNE = {
  chance: 0.4, maxMisses: 2,       // hụt hai lần liền thì lần sau chắc chắn gặp
  wait: 2, lead: 2.8,              // giây: chờ lời báo ra vườn, rồi nghe tiếng từ xa
  pass: 4.8, passes: REDUCED_MOTION ? 1 : 3, // mỗi lượt bay ngang mấy giây, bay qua bay lại mấy lượt
  seenAt: 0.25, goneAt: 0.88,      // lúc thấy xe (lượt đầu) và lúc xe khuất (lượt cuối), theo phần lượt bay
  dropAt: 0.42, fall: 1.4          // lượt cuối thả quà ở chừng này, rơi trong bấy nhiêu giây
};
const LAST = SANTA_TUNE.pass * (SANTA_TUNE.passes - 1);
export const FLIGHT = LAST + SANTA_TUNE.pass;
export const DROP = LAST + SANTA_TUNE.pass * SANTA_TUNE.dropAt;
export const GIFT_LANDS = 0.74; // quà chạm đất ở chừng này chiều cao khung nhìn
// Thêm ?santa=1 vào đường dẫn để xem thử: lần nào cũng bay và luôn có lời chúc.
const PREVIEW = typeof location !== "undefined" && new URLSearchParams(location.search).has("santa");

/** Lúc t xe đang ở lượt nào (turn), đi được bao nhiêu phần lượt đó (p) và quay mặt về đâu. */
export function passAt(t) {
  const { pass, passes } = SANTA_TUNE, turn = Math.min(passes - 1, Math.max(0, Math.floor(t / pass)));
  return { turn, p: t / pass - turn, dir: turn % 2 ? -santa.dir : santa.dir };
}

const ease = (x) => { const v = Math.min(1, Math.max(0, x)); return v * v * (3 - 2 * v); };
/** Vườn tối dần khi nghe tiếng chuông, sáng lại khi quà đã mở. */
export const darkness = (t) => ease((t + 1.6) / 1.8) * ease((FLIGHT - t) / 1.3);

// t âm là đoạn mới nghe tiếng, xe chưa vào khung; từ 0 tới FLIGHT là đang bay.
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
  dimSky(false);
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
    dimSky(true);
    return;
  }
  if (santa.t === null) return;
  const before = santa.t;
  santa.t += dt;
  const { lead, pass, seenAt, goneAt } = SANTA_TUNE, { p, dir } = passAt(santa.t);
  const passed = (at) => before < at && santa.t >= at;
  SANTA_MUSIC.follow({ all: (santa.t + lead) / (FLIGHT + lead), p, dir });
  if (passed(pass * seenAt)) { showToast(SANTA_COPY.seen, 2600); SFX.wish(); }
  if (passed(LAST + pass * goneAt)) showToast(SANTA_COPY.gone, 3000);
  if (passed(FLIGHT - 1.3)) dimSky(false);
  if (santa.wish && REDUCED_MOTION && passed(DROP)) openGift();
  else if (santa.wish && !REDUCED_MOTION) {
    if (passed(DROP)) santa.gift = 0;
    else if (santa.gift !== null && (santa.gift += dt) >= SANTA_TUNE.fall) openGift();
  }
  if (santa.t >= FLIGHT) { santa.t = null; SANTA_MUSIC.stop(); }
}
