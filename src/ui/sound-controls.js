import { SFX, AMBIENT } from "../core/audio.js";
import { BGM } from "../core/bgm.js";
import { SANTA_MUSIC } from "../core/santa-music.js";
import { showToast } from "./hud.js";
import { loadingActive } from "./customizer.js";
import { AMBIENT_LABELS as AMB_LABELS, UI_TOASTS } from "../data/content.js";

const btnAmbient = document.getElementById("btn-ambient");
const ambientPop = document.getElementById("ambient-pop");
const ambientNote = ambientPop ? ambientPop.querySelector(".ambient-note") : null;
const btnAmbientClose = document.getElementById("btn-ambient-close");
const btnSound = document.getElementById("btn-sound");
const soundIcon = document.getElementById("sound-icon");
const btnArcSound = document.getElementById("arc-btn-sound");
const btnBgSound = document.getElementById("bg-btn-sound");
const btnBarSound = document.getElementById("bar-sound");
const btnPassionSound = document.getElementById("passion-sound");
const btnMemoriesSound = document.getElementById("memories-sound");

export let ambientPopOpen = false;

export function syncAudioUi() {
  const on = SFX.enabled;
  const heard = on || SANTA_MUSIC.playing; // nhạc chuyến bay có thể kêu khi loa chưa bật
  soundIcon.textContent = heard ? "🔊" : "🔇";
  btnSound.setAttribute("aria-pressed", String(heard));
  for (const btn of [btnArcSound, btnBgSound, btnBarSound, btnPassionSound, btnMemoriesSound]) {
    if (!btn) continue;
    btn.textContent = on ? "🔊" : "🔇";
    btn.setAttribute("aria-pressed", String(on));
  }
  const layers = AMBIENT.layers;
  if (btnAmbient) {
    btnAmbient.classList.toggle("on", Boolean(AMBIENT.running && AMBIENT.hasAnyLayer()));
  }
  if (ambientPop) {
    ambientPop.classList.toggle("is-muted", !on);
    ambientPop.querySelectorAll(".amb-chip[data-amb]").forEach((chip) => {
      const key = chip.getAttribute("data-amb");
      const active = Boolean(on && layers[key]);
      chip.classList.toggle("active", active);
      chip.classList.toggle("selected-muted", Boolean(!on && layers[key]));
      chip.setAttribute("aria-pressed", String(active));
    });
    if (ambientNote) {
      ambientNote.textContent = on ? UI_TOASTS.ambientNoteActive : UI_TOASTS.ambientNoteMuted;
    }
  }
}

export function setAmbientPopOpen(nextOpen) {
  if (!ambientPop) return;
  ambientPopOpen = Boolean(nextOpen);
  if (ambientPopOpen) syncAudioUi();
  ambientPop.classList.toggle("open", ambientPopOpen);
  ambientPop.setAttribute("aria-hidden", String(!ambientPopOpen));
  if (btnAmbient) btnAmbient.setAttribute("aria-expanded", String(ambientPopOpen));
}

SANTA_MUSIC.onChange = syncAudioUi;

export function toggleSound(announce = true) {
  // Loa chưa bật mà nhạc chuyến bay đang kêu: bấm loa là để tắt nhạc đó.
  if (!SFX.enabled && SANTA_MUSIC.playing) {
    SFX.mute();
    SANTA_MUSIC.stop();
    if (announce) showToast(UI_TOASTS.soundOff, 1800);
    return syncAudioUi();
  }
  const on = SFX.toggle();
  if (on) {
    AMBIENT.start();
    BGM.start();
    if (announce) showToast(UI_TOASTS.soundOn, 2600);
  } else {
    AMBIENT.stop();
    BGM.stop();
    SANTA_MUSIC.stop();
    if (announce) showToast(UI_TOASTS.soundOff, 1800);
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
      const res = AMBIENT.toggleLayer(key);
      syncAudioUi();
      const label = AMB_LABELS[key] || key;
      showToast(res.wokeMaster ? UI_TOASTS.ambientWoke(label) : UI_TOASTS.ambientToggle(res.active, label), 1900);
    });
  });
}
document.addEventListener("pointerdown", (e) => {
  if (!ambientPopOpen || !ambientPop) return;
  if (!ambientPop.contains(e.target) && (!btnAmbient || !btnAmbient.contains(e.target))) {
    setAmbientPopOpen(false);
  }
});
