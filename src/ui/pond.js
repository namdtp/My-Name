import { POND, REDUCED_MOTION } from "../data/world.js";
import { POND_COPY as copy } from "../data/content.js";
import { frameLimiter } from "../core/frame-rate.js";
import { progress } from "../core/profile.js";
import { SFX } from "../core/audio.js";
import { resetControls } from "../game/controls.js";
import { player } from "../game/entities.js";
import { drawPondVisit } from "../render/pond.js";
import { getTimeState } from "../render/sky.js";

export const pondRoom = document.getElementById("pond");
const canvas = pondRoom.querySelector("canvas");
const g = canvas.getContext("2d");
const header = pondRoom.querySelector("header");
const exit = document.getElementById("pond-exit");
const story = document.getElementById("pond-story");
const thought = document.getElementById("pond-thought");
const first = document.getElementById("pond-first");
const second = document.getElementById("pond-second");
const shouldDraw = frameLimiter(30);
let visit;

document.getElementById("pond-title").textContent = copy.title;
canvas.setAttribute("aria-label", copy.scene);
exit.textContent = copy.exit + " ×";
exit.onclick = () => pondRoom.close();

export function openPond(seat = 0) {
  if (pondRoom.open) return;
  resetControls();
  player.target = player.tapPulse = null;
  visit = { x: POND.seats[seat], appearance: progress.appearance, action: null, elapsed: 0 };
  story.textContent = copy.opening(getTimeState().period);
  thought.textContent = copy.thought;
  first.textContent = copy.feed;
  second.textContent = copy.stone;
  first.onclick = () => choose("feed");
  second.onclick = () => choose("stone");
  renderPondVisit(performance.now(), true);
  pondRoom.showModal();
}

function choose(action) {
  const feed = action === "feed";
  visit.action = action;
  visit.started = performance.now();
  visit.splashed = false;
  story.textContent = feed ? copy.fed : copy.splash;
  thought.textContent = feed ? copy.company : copy.reply;
  first.textContent = feed ? copy.stone : copy.feed;
  first.onclick = () => choose(feed ? "stone" : "feed");
  second.textContent = copy.goodbye;
  second.onclick = () => pondRoom.close();
  renderPondVisit(visit.started, true);
}

// Driven by the main loop. Closing the dialog stops both visuals and sound cues.
export function renderPondVisit(now, force = false) {
  if (!force && (REDUCED_MOTION || !shouldDraw(now))) return;
  if (visit.action) {
    visit.elapsed = REDUCED_MOTION ? 1.85 : Math.max(0, (now - visit.started) / 1000);
    if (!visit.splashed && visit.elapsed >= 0.42) {
      SFX.plop();
      visit.splashed = true;
    }
  }
  drawPondVisit(g, getTimeState(), now / 1000, visit);
}

let swipe;
header.onpointerdown = e => {
  if (e.target === exit) return;
  swipe = e.clientY;
  try { header.setPointerCapture(e.pointerId); } catch {}
};
header.onpointercancel = () => { swipe = undefined; };
header.onpointerup = e => {
  if (e.clientY - swipe > 60) pondRoom.close();
  swipe = undefined;
};
pondRoom.onclick = e => {
  if (e.target !== pondRoom) return;
  const r = pondRoom.getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) pondRoom.close();
};
