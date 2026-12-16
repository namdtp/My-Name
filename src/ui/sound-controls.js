import { SFX, AMBIENT } from "../core/audio.js";
import { showToast } from "./hud.js";
import { loadingActive } from "./customizer.js";
import { AMBIENT_LABELS as AMB_LABELS } from "../data/content.js";

const btnAmbient = document.getElementById("btn-ambient");
const ambientPop = document.getElementById("ambient-pop");
const btnAmbientClose = document.getElementById("btn-ambient-close");
const btnSound = document.getElementById("btn-sound");
const soundIcon = document.getElementById("sound-icon");
const btnArcSound = document.getElementById("arc-btn-sound");
const btnBgSound = document.getElementById("bg-btn-sound");

export let ambientPopOpen = false;

export function syncAudioUi() {
  const on = SFX.enabled;
  soundIcon.textContent = on ? "🔊" : "🔇";
  btnSound.setAttribute("aria-pressed", String(on));
  for (const btn of [btnArcSound, btnBgSound]) {
    if (!btn) continue;
    btn.textContent = on ? "🔊" : "🔇";
    btn.setAttribute("aria-pressed", String(on));
  }
  const layers = AMBIENT.layers;
  if (btnAmbient) {
    btnAmbient.classList.toggle("on", Boolean(AMBIENT.running && AMBIENT.hasAnyLayer()));
  }
  if (ambientPop) {
    ambientPop.querySelectorAll(".amb-chip[data-amb]").forEach((chip) => {
      const key = chip.getAttribute("data-amb");
      const active = Boolean(layers[key]);
      chip.classList.toggle("active", active);
      chip.setAttribute("aria-pressed", String(active));
    });
  }
}

export function setAmbientPopOpen(nextOpen) {
  if (!ambientPop) return;
  ambientPopOpen = Boolean(nextOpen);
  ambientPop.classList.toggle("open", ambientPopOpen);
  ambientPop.setAttribute("aria-hidden", String(!ambientPopOpen));
  if (btnAmbient) btnAmbient.setAttribute("aria-expanded", String(ambientPopOpen));
}

export function toggleSound(announce = true) {
  const on = SFX.toggle();
  if (on) {
    AMBIENT.start();
    if (announce) showToast("🔊 Đã bật âm thanh 8-bit & tiếng thiên nhiên (lá, dế, ếch, mèo)!", 2600);
  } else {
    AMBIENT.stop();
    if (announce) showToast("🔇 Đã tắt toàn bộ âm thanh", 1800);
  }
  syncAudioUi();
}

btnSound.addEventListener("click", () => toggleSound());

if (btnAmbient) {
  btnAmbient.addEventListener("click", (e) => {
    e.stopPropagation();
    if (loadingActive) return;
    setAmbientPopOpen(!ambientPopOpen);
  });
}
if (btnAmbientClose) {
  btnAmbientClose.addEventListener("click", () => setAmbientPopOpen(false));
}
if (ambientPop) {
  ambientPop.querySelectorAll(".amb-chip[data-amb]").forEach((chip) => {
    chip.addEventListener("click", () => {
      const key = chip.getAttribute("data-amb");
      const isNowOn = AMBIENT.toggleLayer(key);
      syncAudioUi();
      showToast(`${isNowOn ? "Bật" : "Tắt"} ${AMB_LABELS[key] || key}`, 1700);
    });
  });
}
document.addEventListener("pointerdown", (e) => {
  if (!ambientPopOpen || !ambientPop) return;
  if (!ambientPop.contains(e.target) && (!btnAmbient || !btnAmbient.contains(e.target))) {
    setAmbientPopOpen(false);
  }
});
