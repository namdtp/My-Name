import { WORLD_W, WORLD_H } from "../data/world.js";
import { resizeBgCanvas } from "../render/sky.js";
import { gameCanvas } from "./canvas.js";

const stageWrap = document.getElementById("stage-wrap");

export let isMobileView = false;
export const camera = { x: 0, y: 0, w: WORLD_W, h: WORLD_H };

export function resizeLayout() {
  resizeBgCanvas();
  const vw = window.innerWidth;
  const vh = (window.visualViewport && window.visualViewport.height) ? Math.round(window.visualViewport.height) : window.innerHeight;
  const desktop = (vw >= 720 && vh >= 520) || (vw > vh && vw >= 680);
  isMobileView = !desktop;

  // Collapse canvas briefly so #stage-wrap reports true available flex space
  gameCanvas.style.width = "0px";
  gameCanvas.style.height = "0px";
  const wrapW = stageWrap ? stageWrap.clientWidth : vw - 20;
  const wrapH = stageWrap ? stageWrap.clientHeight : vh - 260;
  const availW = Math.max(200, wrapW - 12);
  const availH = Math.max(200, wrapH - 12);

  if (isMobileView) {
    camera.w = 320;
    camera.h = 320;
    gameCanvas.width = 320;
    gameCanvas.height = 320;
    const size = Math.max(210, Math.min(availW, availH, 420));
    gameCanvas.style.width = `${Math.floor(size)}px`;
    gameCanvas.style.height = `${Math.floor(size)}px`;
  } else {
    camera.w = WORLD_W;
    camera.h = WORLD_H;
    camera.x = 0;
    camera.y = 0;
    gameCanvas.width = WORLD_W;
    gameCanvas.height = WORLD_H;
    const scale = Math.max(0.6, Math.min(availW / WORLD_W, availH / WORLD_H, 1.35));
    gameCanvas.style.width = `${Math.floor(WORLD_W * scale)}px`;
    gameCanvas.style.height = `${Math.floor(WORLD_H * scale)}px`;
  }
}

window.addEventListener("resize", resizeLayout);
try {
  if (window.visualViewport) window.visualViewport.addEventListener("resize", resizeLayout);
} catch (_) {}
