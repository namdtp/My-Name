import { progress } from "../core/profile.js";
import { QUEST_ORDER, D } from "../data/content.js";
import { getNextQuestId } from "../game/collision.js";
import { currentScene } from "../game/scene-state.js";

const hudClock = document.getElementById("hud-clock");
const hudProgress = document.getElementById("hud-progress");
export const btnProgress = document.getElementById("btn-progress");

export const btnAvatar = document.getElementById("btn-avatar");
export const questBar = document.getElementById("quest-bar");
const questText = document.getElementById("quest-text");
const toastEl = document.getElementById("toast");
export const hintLine = document.getElementById("hint-line");
export const btnAction = document.getElementById("btn-action");
export const btnActionSub = document.getElementById("btn-action-sub");
const desktopSecrets = document.getElementById("desktop-secrets");
const mobileSecrets = document.getElementById("mobile-secrets");

export const gameFrame = document.getElementById("game-frame");
export const sceneExitBtn = document.getElementById("scene-exit-btn");

let toastTimer = null;

export function showToast(msg, durationMs = 3400) {
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), durationMs);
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
  btnProgress.title = complete ? "Bấm để xem lại Lá Thư Bí Mật" : `Đã ghé ${count}/5 góc`;

  const nextId = getNextQuestId();
  if (currentScene === "room_home") {
    if (!progress.visited.includes("home")) {
      questText.textContent = "Gợi ý 1/5: Chào Nam hoặc ngồi sofa chơi cờ 🛋️";
    } else if (nextId) {
      const stepNum = count + 1;
      questText.textContent = `Ra vườn · Gợi ý ${stepNum}/5: Ghé ${D[nextId].name} ${D[nextId].por}`;
    } else {
      questText.textContent = `✨ Đủ 5/5 góc! Mở Lá Thư Bí Mật 💌 (${progress.secrets.length}/3 bí mật)`;
    }
  } else if (nextId) {
    const stepNum = count + 1;
    questText.textContent = `Gợi ý ${stepNum}/5: Ghé ${D[nextId].name} ${D[nextId].por}`;
  } else {
    questText.textContent = `✨ Đủ 5/5 góc! Mở Lá Thư Bí Mật 💌 (${progress.secrets.length}/3 bí mật)`;
  }

  desktopSecrets.textContent = `✨ ${progress.secrets.length}/3 bí mật`;
  if (mobileSecrets) mobileSecrets.textContent = `✨ ${progress.secrets.length}/3`;

  document.querySelectorAll(".shortcut[data-go], .m-nav-btn[data-go]").forEach((btn) => {
    const id = btn.getAttribute("data-go");
    const isDone = progress.visited.includes(id);
    btn.classList.toggle("done", isDone);
    btn.classList.toggle("next-target", id === nextId);
    const chk = btn.querySelector(".chk, .m-chk");
    if (chk) chk.hidden = !isDone;
  });
}

let lastClockSec = -1;
const DAYS_VI = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];

export function updateClockHud(ts) {
  const sec = ts.now.getSeconds();
  if (sec === lastClockSec) return;
  lastClockSec = sec;
  const hh = String(ts.now.getHours()).padStart(2, "0");
  const mm = String(ts.now.getMinutes()).padStart(2, "0");
  const icon = ts.period === "morning" ? "🌅" : ts.period === "day" ? "☀️" : ts.period === "sunset" ? "🌇" : "🌙";
  hudClock.textContent = `${icon} ${DAYS_VI[ts.now.getDay()]} ${hh}:${mm}`;
}
