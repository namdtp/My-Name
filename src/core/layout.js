import { WORLD_W, WORLD_H } from "../data/world.js";
import { resizeBgCanvas } from "../render/sky.js";
import { gameCanvas, ctx } from "./canvas.js";

const stageWrap = document.getElementById("stage-wrap");

export let isMobileView = false;
export let layoutVersion = 0;
export const camera = { x: 0, y: 0, w: WORLD_W, h: WORLD_H };

export function resizeLayout() {
  const vw = window.innerWidth;
  const vh = Math.round(window.visualViewport?.height || window.innerHeight);
  const wrapW = stageWrap.clientWidth;
  const wrapH = stageWrap.clientHeight;
  const availW = Math.max(200, wrapW - 12);
  const availH = Math.max(200, wrapH - 12);
  isMobileView = !((vw >= 720 && vh >= 520) || (vw > vh && vw >= 680));

  camera.w = isMobileView ? 320 : WORLD_W;
  camera.h = isMobileView ? 320 : WORLD_H;
  if (!isMobileView) camera.x = camera.y = 0;
  const scale = Math.min(availW / camera.w, availH / camera.h, isMobileView ? 420 / 320 : 1.35);
  const width = Math.floor(camera.w * scale);
  const height = Math.floor(camera.h * scale);

  // Keep coordinates logical. Draw text and curves at 2x, then let the browser
  // filter the final fractional scale. Sprite texels stay sharp inside the buffer.
  const density = window.devicePixelRatio || 1;
  const factor = width * density > camera.w ? 2 : 1;
  const w = camera.w * factor, h = camera.h * factor;
  if (gameCanvas.width !== w || gameCanvas.height !== h) {
    gameCanvas.width = w;
    gameCanvas.height = h;
  }
  ctx.setTransform(factor, 0, 0, factor, 0, 0);
  ctx.imageSmoothingEnabled = false;
  gameCanvas.style.width = width + "px";
  gameCanvas.style.height = height + "px";
  stageWrap.style.setProperty("--map-height", height + "px");
  const spare = wrapH - height;
  stageWrap.classList.toggle("toast-above", spare >= 84);
  stageWrap.style.setProperty("--map-offset", Math.max(0, 64 - spare / 2) + "px");
  resizeBgCanvas();
  layoutVersion++;
}

// A mobile browser can fire both resize events during one toolbar transition.
let pending = false;
function scheduleLayout() {
  if (pending) return;
  pending = true;
  requestAnimationFrame(() => {
    pending = false;
    resizeLayout();
  });
}
window.addEventListener("resize", scheduleLayout);
window.visualViewport?.addEventListener("resize", scheduleLayout);
