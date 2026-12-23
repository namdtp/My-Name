import { letters } from "../core/letters.js";
import { SNOWMAN_COPY as COPY } from "../data/content.js";
import { emitGardenEvent } from "../core/hooks.js";

// Người tuyết của khách: bản nháp, bản đã xong và luật chơi. Chỉ nằm trong RAM của lượt ghé.
// Phần này không vẽ và không đụng giao diện (xem snow-yard.js, ../ui/snowman.js).

// Mọi con số chỉnh cảm giác chơi nằm ở đây.
export const SNOW_TUNE = {
  intro: { seconds: 6, impact: 2.35, chosen: 4.05 },
  walk: 112,
  balls: [ // roll: quãng lăn cho đủ cỡ; speed: tốc độ đẩy khi quả đã lớn; r0 → r1: bán kính
    { roll: 420, speed: 70, r0: 7, r1: 21 },
    { roll: 300, speed: 80, r0: 6, r1: 16 },
    { roll: 180, speed: 95, r0: 5, r1: 12 }
  ],
  big: [34, 26, 20],   // bán kính ba quả khi dựng và trang trí
  balanced: 0.15,      // độ lệch so với bán kính quả bên dưới
  tilted: 0.45,
  helpAfter: 2,        // trượt mấy lần thì Nam xin đỡ
  aimSpeed: 46,
  heartSeconds: 1.5,
  silenceMs: 3000,
  nameMax: 24
};

export const snowman = { draft: null, done: null, peeked: false };

export function startDraft() {
  snowman.draft ??= {
    step: "roll",            // roll → stack → decorate → name → heart
    part: 0,                 // quả đang lăn hoặc đang dựng
    rolled: [0, 0, 0],
    ball: null,              // { x, y } trong sân
    lean: [0, 0],            // độ lệch của thân và đầu, theo bán kính quả bên dưới
    slips: [0, 0],
    look: { hat: "santa", eyes: "happy", nose: "carrot", scarf: "red", arms: "twigs", held: "none" },
    name: "",
    heart: 0
  };
  return snowman.draft;
}

// ---- Lăn ----
export const ballRatio = (draft, part = draft.part) => Math.min(1, draft.rolled[part] / SNOW_TUNE.balls[part].roll);
export function ballRadius(draft, part = draft.part) {
  const { r0, r1 } = SNOW_TUNE.balls[part];
  return r0 + (r1 - r0) * ballRatio(draft, part);
}
export function pushSpeed(draft) {
  return SNOW_TUNE.walk + (SNOW_TUNE.balls[draft.part].speed - SNOW_TUNE.walk) * ballRatio(draft);
}
// Dời quả cầu, chặn ở mép sân. Chỉ quãng thật sự lăn được mới làm quả lớn thêm.
export function rollBall(draft, dx, dy, field) {
  const from = draft.ball;
  const x = Math.max(field.x0, Math.min(field.x1, from.x + dx));
  const y = Math.max(field.y0, Math.min(field.y1, from.y + dy));
  const moved = Math.hypot(x - from.x, y - from.y);
  draft.ball = { x, y };
  draft.rolled[draft.part] = Math.min(SNOW_TUNE.balls[draft.part].roll, draft.rolled[draft.part] + moved);
  return moved;
}
// Quả đang lăn đã đủ cỡ: cất vào chỗ chờ, sang quả kế hoặc sang bước dựng.
export function finishBall(draft) {
  if (draft.step !== "roll" || ballRatio(draft) < 1) return false;
  draft.ball = null;
  if (draft.part < 2) draft.part += 1;
  else { draft.step = "stack"; draft.part = 1; }
  return true;
}

// ---- Dựng ----
export function judgeDrop(offset, part) {
  const lean = offset / SNOW_TUNE.big[part - 1];
  const size = Math.abs(lean);
  return { lean, result: size <= SNOW_TUNE.balanced ? "balanced" : size <= SNOW_TUNE.tilted ? "tilted" : "slipped" };
}
export function placeBall(draft, lean) {
  draft.lean[draft.part - 1] = lean;
  if (draft.part < 2) draft.part += 1;
  else draft.step = "decorate";
}

// ---- Tên: đếm theo ký tự nhìn thấy, không cắt đôi dấu tiếng Việt hay emoji ----
export { letters };
export const clipName = (text) => letters(text).slice(0, SNOW_TUNE.nameMax).join("");
export const cleanName = (text) => clipName(String(text ?? "").replace(/[\s\p{Cc}]+/gu, " ").trim()).trim() || COPY.nameDefault;

// ---- Chốt: tim đầy là xong, và chỉ xong một lần. Bạn cũ (nếu có) đứng yên tới đúng lúc này ----
export function completeSnowman(me) {
  const { draft } = snowman;
  if (!draft || draft.step !== "heart") return snowman.done;
  draft.heart = 1;
  snowman.done = { look: { ...draft.look }, lean: [...draft.lean], name: cleanName(draft.name), at: new Date(), me: { ...me }, queue: [], last: null };
  snowman.draft = null;
  // Sự kiện chỉ mang mã ngoại hình. Tên khách tự đặt ở lại trong RAM.
  emitGardenEvent("garden:snowman-complete", { look: { ...snowman.done.look }, lean: [...snowman.done.lean] });
  return snowman.done;
}

// ---- Đổi đồ sau khi đã xong: câu chuyện, tên và dáng giữ nguyên, chỉ thay diện mạo ----
export function wearLook(look) {
  Object.assign(snowman.done, { look: { ...look }, queue: [] });
}
export function finishRestyle() {
  const { look, lean } = snowman.done;
  emitGardenEvent("garden:snowman-restyle", { look: { ...look }, lean: [...lean] });
}

// ---- Trò chuyện ----
export function linesFor(look) {
  const { own, shared } = COPY;
  return { own: [own.held[look.held], own.eyes[look.eyes], own.arms[look.arms]].filter(Boolean), shared };
}
const shuffle = (list) => {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};
// Lần đầu ưu tiên câu hợp trang phục, rồi xen câu chung với câu riêng. Hết thì xáo lại, không lặp liền nhau.
export function nextLine(friend) {
  if (!friend.queue.length) {
    const { own, shared } = linesFor(friend.look);
    const mine = friend.last ? shuffle(own) : own, common = shuffle(shared);
    const queue = [];
    while (mine.length || common.length) {
      if (mine.length) queue.push(mine.shift());
      if (common.length) queue.push(common.shift());
    }
    if (queue[0] === friend.last) queue.push(queue.shift());
    friend.queue = queue;
  }
  friend.last = friend.queue.shift();
  return friend.last;
}
