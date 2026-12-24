import { progress } from "../core/profile.js";
import { QUEST_ORDER } from "../data/content.js";

const hudClock = document.getElementById("hud-clock");
const hudProgress = document.getElementById("hud-progress");
export const btnProgress = document.getElementById("btn-progress");

export const btnAvatar = document.getElementById("btn-avatar");
const toastEl = document.getElementById("toast");
export const btnAction = document.getElementById("btn-action");
export const btnActionSub = document.getElementById("btn-action-sub");

export const gameFrame = document.getElementById("game-frame");
export const sceneExitBtn = document.getElementById("scene-exit-btn");

let toastTimer = null;

export function showToast(msg, durationMs = 3400) {
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), durationMs);
}

export function hideToast() {
  clearTimeout(toastTimer);
  toastEl.classList.remove("show");
}

export function vibrate(ms = 15) {
  try {
    if (navigator.vibrate) navigator.vibrate(ms);
  } catch (_) {}
}

export function refreshHud() {
  const count = progress.visited.length;
  const complete = count >= QUEST_ORDER.length;
  hudProgress.textContent = complete ? "5/5 💌" : `${count}/5 góc`;
  const hudPips = document.getElementById("hud-pips");
  if (hudPips) {
    Array.from(hudPips.children).forEach((pip, idx) => {
      pip.classList.toggle("f", idx < count);
    });
  }
  btnProgress.classList.toggle("complete", complete);
  btnProgress.title = complete
    ? "Đủ 5 góc rồi! Bấm để xem lại lá thư cuối"
    : `Đã ghé ${count}/5 góc · Tìm thấy ${progress.secrets.length}/3 bí mật`;
}

let lastClockMinute = -1;
const DAYS_VI = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];

export function updateClockHud(ts) {
  const minute = Math.floor(ts.now.getTime() / 60000);
  if (minute === lastClockMinute) return;
  lastClockMinute = minute;
  const hh = String(ts.now.getHours()).padStart(2, "0");
  const mm = String(ts.now.getMinutes()).padStart(2, "0");
  const icon = ts.period === "morning" ? "🌅" : ts.period === "day" ? "☀️" : ts.period === "sunset" ? "🌇" : "🌙";
  hudClock.textContent = `${icon} ${DAYS_VI[ts.now.getDay()]} ${hh}:${mm}`;
}
