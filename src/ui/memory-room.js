import { REDUCED_MOTION } from "../data/world.js";
import { MEMORY_COPY } from "../data/content.js";
import { frameLimiter } from "../core/frame-rate.js";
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
// exitOnly: chỉ đóng bằng nút hoặc Esc, để khách đang làm dở không lỡ tay chạm nền hay vuốt mà mất chỗ.
export function openMemoryRoom({ kind, title, width, height, scale = 2, label, draw, onSound, onClose, exitLabel = MEMORY_COPY.exitBtn, exitOnly = false }) {
  if (memoryRoom.open) return null;
  setAmbientPopOpen(false);
  resetControls();
  memoryRoom.dataset.kind = kind;
  heading.textContent = title;
  exitButton.textContent = exitLabel;
  canvas.width = width * scale;
  canvas.height = height * scale;
  canvas.setAttribute("aria-label", label);
  view.style.setProperty("--ratio", `${width} / ${height}`);
  view.hidden = false;
  const g = canvas.getContext("2d");
  const due = frameLimiter(30);
  let animation = 0;

  function render(now) {
    animation = requestAnimationFrame(render);
    if (view.hidden || !due(now)) return;
    g.setTransform(scale, 0, 0, scale, 0, 0);
    g.imageSmoothingEnabled = false;
    g.globalAlpha = 1;
    draw(g, REDUCED_MOTION ? 0 : now / 1000);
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

  // Vùng chạm đặt theo tọa độ của cảnh, nên khớp hình ở mọi cỡ màn hình.
  function spot(x, y, w, h, text, action, className = "") {
    const el = makeButton(text, action, className);
    el.style.cssText = `left:${x / width * 100}%;top:${y / height * 100}%;width:${w / width * 100}%;height:${h / height * 100}%`;
    spots.append(el);
    return el;
  }

  function close() {
    if (!memoryRoom.open) return;
    cancelAnimationFrame(animation);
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
  animation = requestAnimationFrame(render);
  return { panel, spots, view, screen, spot, close };
}
