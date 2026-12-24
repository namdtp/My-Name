import { REDUCED_MOTION } from "../data/world.js";
import { MEMORY_COPY } from "../data/content.js";
import { animateView } from "../core/frame-rate.js";
import { SFX } from "../core/audio.js";
import { bindSheetSwipe } from "./overlays.js";
import { toggleSound, setAmbientPopOpen, syncAudioUi } from "./sound-controls.js";
import { resetControls } from "../game/controls.js";

// Khung hộp thoại dùng chung cho Chiếc hộp đồ cũ, Cuộn phim và Căn phòng của những suy nghĩ.
export const memoryRoom = document.getElementById("memories");
const header = memoryRoom.querySelector("header");
const heading = document.getElementById("memories-title");
const exitButton = document.getElementById("memories-exit");
const soundButton = document.getElementById("memories-sound");
const view = memoryRoom.querySelector(".memories-view");
const canvas = view.querySelector("canvas");
const spots = view.querySelector(".memories-spots");
const panel = document.getElementById("memories-panel");

export function makeButton(label, action, className = "") {
  const el = document.createElement("button");
  el.type = "button";
  el.textContent = label;
  el.className = className;
  el.onclick = action;
  return el;
}

// width × height: kích thước cảnh theo pixel vẽ tay; scale: độ nét của canvas.
// fluid: cảnh tự vẽ rộng thêm cho kín khung thay vì chừa dải trống; draw nhận bề ngang mới, spot vẫn tính theo width gốc.
// exitOnly: chỉ đóng bằng nút hoặc Esc, để khách đang làm dở không lỡ tay chạm nền hay vuốt mà mất chỗ.
export function openMemoryRoom({ kind, title, width, height, scale = 2, label, draw, onSound, onClose, exitLabel = MEMORY_COPY.exitBtn, exitOnly = false, fluid = false }) {
  if (memoryRoom.open) return null;
  setAmbientPopOpen(false);
  resetControls();
  memoryRoom.dataset.kind = kind;
  heading.textContent = title;
  exitButton.textContent = exitLabel;
  let sceneW = width;
  canvas.width = width * scale;
  canvas.height = height * scale;
  canvas.setAttribute("aria-label", label);
  view.style.setProperty("--ratio", width / height);
  view.hidden = false;
  const g = canvas.getContext("2d");

  // Chỉ đổi khi khung đổi cỡ. Số chẵn để tâm cảnh rơi đúng điểm ảnh.
  function fitScene() {
    if (!fluid || !view.clientHeight) return;
    const w = Math.max(width, Math.min(width * 2.5, 2 * Math.round(height * view.clientWidth / view.clientHeight / 2)));
    if (w === sceneW) return;
    sceneW = w;
    canvas.width = w * scale;
    for (const el of spots.children) placeSpot(el);
  }

  function render(now) {
    fitScene();
    g.setTransform(scale, 0, 0, scale, 0, 0);
    g.imageSmoothingEnabled = false;
    g.globalAlpha = 1;
    draw(g, REDUCED_MOTION ? 0 : now / 1000, sceneW);
  }

  function screen(headline, message, options = []) {
    const h = document.createElement("h3");
    h.textContent = headline;
    const p = document.createElement("p");
    p.textContent = message;
    p.hidden = !message;
    const row = document.createElement("div");
    row.className = "memories-actions";
    row.append(...options.map(([text, action]) => makeButton(text, action)));
    panel.replaceChildren(h, p, row);
    panel.scrollTop = 0;
    try { panel.focus({ preventScroll: true }); } catch {}
    return row;
  }

  function placeSpot(el) {
    const [x, y, w, h] = el.sceneBox;
    Object.assign(el.style, { left: `${(x + (sceneW - width) / 2) / sceneW * 100}%`, top: `${y / height * 100}%`, width: `${w / sceneW * 100}%`, height: `${h / height * 100}%` });
  }

  // Vùng chạm đặt theo tọa độ của cảnh, nên khớp hình ở mọi cỡ màn hình.
  function spot(x, y, w, h, text, action, className = "") {
    const el = makeButton(text, action, className);
    el.sceneBox = [x, y, w, h];
    placeSpot(el);
    spots.append(el);
    return el;
  }

  function close() {
    if (!memoryRoom.open) return;
    stopDrawing();
    unbindSwipe();
    onClose?.();
    memoryRoom.close();
    panel.replaceChildren();
    spots.replaceChildren();
    exitButton.onclick = soundButton.onclick = memoryRoom.onclick = memoryRoom.oncancel = null;
    SFX.close();
  }

  exitButton.onclick = close;
  soundButton.onclick = () => {
    toggleSound(false);
    onSound?.();
  };
  memoryRoom.onclick = (event) => { if (event.target === memoryRoom && !exitOnly) close(); };
  memoryRoom.oncancel = (event) => {
    if (event.target !== memoryRoom) return;
    event.preventDefault();
    close();
  };
  const unbindSwipe = exitOnly ? () => {} : bindSheetSwipe(memoryRoom, header, close);
  syncAudioUi();
  SFX.open();
  memoryRoom.showModal();
  const stopDrawing = animateView(memoryRoom, view, 30, render);
  return { panel, spots, view, screen, spot, close };
}
