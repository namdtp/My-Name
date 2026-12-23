import { SANTA_COPY } from "../data/content.js";

let deck = [];
let lastWish = "";

/** Lời chúc chỉ có từ 22:00 ngày 24/12 tới 22:00 ngày 26/12, tính theo giờ Việt Nam, năm nào cũng vậy. */
export function isWishTime(ms = Date.now()) {
  const vn = new Date(ms + 7 * 3600_000);
  if (vn.getUTCMonth() !== 11) return false;
  const hours = (vn.getUTCDate() - 24) * 24 + vn.getUTCHours();
  return hours >= 22 && hours < 70;
}

// Rút hết 30 lời mới xáo lại, và không lặp ngay lời vừa đọc.
export function nextWish() {
  if (!deck.length) {
    deck = SANTA_COPY.wishes.map((wish) => [Math.random(), wish]).sort((a, b) => a[0] - b[0]).map(([, wish]) => wish);
    if (deck[0] === lastWish) deck.push(deck.shift());
  }
  return (lastWish = deck.shift());
}
