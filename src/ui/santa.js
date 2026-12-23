import { SANTA_COPY } from "../data/content.js";
import { camera } from "../core/layout.js";
import { player } from "../game/entities.js";
import { gameFrame } from "./hud.js";

const SHOW_MS = 11_000;
let card = null;
let timer = 0;

// Bầu trời quanh khung vườn cũng tối theo màn bay (styles/santa.css)
let dimmed = false;
export function dimSky(on) {
  if (dimmed === on) return;
  dimmed = on;
  document.documentElement.classList.toggle("santa-show", on);
}

// Thiệp chúc nằm trong khung vườn, không chặn chạm và tự tắt.
export function showWish(wish) {
  if (!card) {
    card = document.createElement("div");
    card.id = "santa-wish";
    card.setAttribute("role", "status");
    card.append(document.createElement("strong"), document.createElement("p"));
    gameFrame.append(card);
  }
  // Khách đứng ở nửa dưới thì thiệp lên trên, để không che nhân vật
  card.classList.toggle("at-top", player.y - camera.y > camera.h * 0.55);
  card.firstChild.textContent = SANTA_COPY.title;
  card.lastChild.textContent = wish;
  card.classList.add("show");
  clearTimeout(timer);
  timer = setTimeout(hideWish, SHOW_MS);
}

export function hideWish() {
  clearTimeout(timer);
  card?.classList.remove("show");
}
