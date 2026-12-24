import { SANTA_COPY } from "../data/content.js";

let deck = [];
let lastWish = "";

// Số giờ tính từ 0 giờ ngày 24/12 theo giờ Việt Nam, năm nào cũng vậy. Ngoài tháng 12 thì là NaN.
function christmasHour(ms) {
  const vn = new Date(ms + 7 * 3600_000);
  return vn.getUTCMonth() === 11 ? (vn.getUTCDate() - 24) * 24 + vn.getUTCHours() : NaN;
}

/** Lời chúc chỉ có từ 22:00 ngày 24/12 tới 22:00 ngày 26/12. */
export function isWishTime(ms = Date.now()) {
  const hour = christmasHour(ms);
  return hour >= 22 && hour < 70;
}

// Thêm ?gift=1 vào đường dẫn để mở quà thử trước giờ.
const GIFT_PREVIEW = typeof location !== "undefined" && new URLSearchParams(location.search).has("gift");

/** Quà dưới cây thông mở từ 23:00 ngày 24/12 tới 22:00 ngày 26/12: "before" | "open" | "after". */
export function giftPhase(ms = Date.now(), preview = GIFT_PREVIEW) {
  const hour = christmasHour(ms);
  if (preview || (hour >= 23 && hour < 70)) return "open";
  return hour >= 70 ? "after" : "before";
}

// Rút hết 30 lời mới xáo lại, và không lặp ngay lời vừa đọc.
export function nextWish() {
  if (!deck.length) {
    deck = SANTA_COPY.wishes.map((wish) => [Math.random(), wish]).sort((a, b) => a[0] - b[0]).map(([, wish]) => wish);
    if (deck[0] === lastWish) deck.push(deck.shift());
  }
  return (lastWish = deck.shift());
}
