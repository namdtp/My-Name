import { SNOWMAN_COPY as COPY } from "../data/content.js";
import { currentScene, sceneFade } from "../game/scene-state.js";
import { btnProgress, btnAvatar, sceneExitBtn, hideToast } from "./hud.js";

// Lớp chữ và nút của sân tuyết, đặt trên khung chơi: lời Nam, thanh tiến độ, nút phụ, nút Bỏ qua.
const app = document.querySelector(".app");
const hud = document.getElementById("yard-hud");
const line = document.getElementById("yard-line");
const meter = document.getElementById("yard-meter");
const meterText = document.getElementById("yard-meter-text");
const help = document.getElementById("yard-help");
const act = document.getElementById("yard-act"); // thay nút A trên màn hình không có cần gạt
const skip = document.getElementById("yard-skip");
const gardenExit = sceneExitBtn?.textContent;
const gardenExitLabel = sceneExitBtn?.getAttribute?.("aria-label");

export function bindYardHud(onHelp, onSkip, onAct) {
  if (!COPY) return;
  skip.textContent = COPY.skip;
  help.addEventListener("click", () => { onHelp(); help.blur(); });
  act.addEventListener("click", () => { onAct(); act.blur(); });
  skip.addEventListener("click", () => { onSkip(); skip.blur(); });
}

export function syncYardHud() {
  if (!COPY) return;
  const inYard = currentScene === "snow_yard";
  const intro = sceneFade.snow?.intro != null;
  app.classList.toggle("snow-intro", intro);
  app.classList.toggle("in-yard", inYard || Boolean(sceneFade.snow));
  hud.hidden = !inYard && !sceneFade.snow;
  line.hidden = meter.hidden = help.hidden = act.hidden = true;
  if (intro && sceneFade.phase === "intro") line.hidden = !line.textContent;
  if (inYard && !sceneFade.active) {
    line.hidden = !line.textContent;
    meter.hidden = !meterText.textContent;
    help.hidden = !help.textContent;
    act.hidden = !act.textContent;
  }
  skip.hidden = !(sceneFade.active && sceneFade.snow);
  btnProgress.disabled = btnAvatar.disabled = inYard;
  sceneExitBtn.textContent = inYard ? COPY.exit : gardenExit;
  sceneExitBtn.setAttribute("aria-label", inYard ? COPY.exit : gardenExitLabel);
}

export function setYardLine(text) {
  if (text) hideToast(); // màn thấp: thông báo nằm chồng lên lời Nam
  if (line.textContent !== text) line.textContent = text;
  syncYardHud();
}
export function setYardHelp(label) {
  if (help.textContent === label) return;
  help.textContent = label;
  syncYardHud();
}
export function setYardAct(label) {
  if (act.textContent === label) return;
  act.textContent = label;
  syncYardHud();
}
export function setYardMeter(text, ratio = 0) {
  if (meterText.textContent === text) return;
  const toggled = !meterText.textContent !== !text;
  meterText.textContent = text;
  meter.style.setProperty("--ratio", ratio.toFixed(3));
  if (toggled) syncYardHud();
}
