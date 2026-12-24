import { REDUCED_MOTION } from "../data/world.js";
import { drawCharacterSprite } from "../render/character.js";
import {
  progress,
  sanitizeAppearance,
  saveProgress,
  emitProfileSavedHook,
  getVisitorName
} from "../core/profile.js";
import { SFX } from "../core/audio.js";
import { vibrate, refreshHud, showToast } from "./hud.js";
import { APPEARANCE_OPTIONS, LOADING_STEPS, UI_TOASTS } from "../data/content.js";
import { renderHudAvatar } from "../render/avatars.js";
import { isMobileView } from "../core/layout.js";
import { mountExtensions, emitGardenEvent } from "../core/hooks.js";

let previousFocus = null;
const previewCanvas = document.getElementById("preview-canvas");
const previewCtx = previewCanvas ? previewCanvas.getContext("2d") : null;

export function renderSetupPreview(timeSec) {
  if (!previewCtx || !setupOpen) return;
  const g = previewCtx;
  g.clearRect(0, 0, 48, 48);
  // Gentle decorative grass tufts & sunlight flecks on preview card
  g.fillStyle = "rgba(255, 255, 255, 0.55)";
  g.fillRect(6, 7, 10, 2);
  g.fillRect(8, 5, 6, 2);
  g.fillRect(33, 10, 9, 2);
  g.fillStyle = "#3f7d32";
  g.fillRect(7, 36, 2, 2);
  g.fillRect(38, 39, 2, 2);
  g.fillStyle = "#ffe875";
  g.fillRect(8, 35, 1, 1);
  g.fillRect(39, 38, 1, 1);

  const anim = REDUCED_MOTION ? 0 : timeSec * 4.2;
  const bob = REDUCED_MOTION ? 0 : Math.round(Math.abs(Math.sin(anim)) * 1.4);
  const legSwing = REDUCED_MOTION ? 0 : Math.round(Math.sin(anim) * 1.4);
  const armSwing = REDUCED_MOTION ? 0 : Math.round(Math.sin(anim) * 1.2);
  drawCharacterSprite(g, 24, 37, {
    dir: previewDir,
    bob,
    legSwing,
    armSwing,
    appearance: draftAppearance
  });
}

const loadingScreen = document.getElementById("loading-screen");
const loadingBarFill = document.getElementById("loading-bar-fill");
const loadingStatus = document.getElementById("loading-status");

const setupScreen = document.getElementById("setup-screen");
const setupForm = document.getElementById("setup-form");
const optHat = document.getElementById("opt-hat");
const optHair = document.getElementById("opt-hair");
const optSkin = document.getElementById("opt-skin");
const optOutfit = document.getElementById("opt-outfit");
const btnPrevTurn = document.getElementById("btn-prev-turn");
const btnPrevRand = document.getElementById("btn-prev-rand");
const visitorNameInput = document.getElementById("visitor-name-input");
const btnSetupCancel = document.getElementById("btn-setup-cancel");
const btnSetupOk = document.getElementById("btn-setup-ok");

export let loadingActive = true;
export let setupOpen = false;
export let setupAllowCancel = false;

let draftAppearance = { ...progress.appearance };
let previewDir = "down";
const DIRS_CYCLE = ["down", "right", "up", "left"];

// ---- Screen 0 (Loading Splash) & Screen 1 (Character Customizer) ----
function syncSetupControls() {
  if (optHat) {
    optHat.querySelectorAll(".opt-chip[data-hat]").forEach((btn) => {
      const active = btn.getAttribute("data-hat") === draftAppearance.hat;
      btn.classList.toggle("selected", active);
      btn.setAttribute("aria-pressed", String(active));
    });
  }
  const groups = [
    [optHair, "hair"],
    [optSkin, "skin"],
    [optOutfit, "outfit"]
  ];
  for (const [el, key] of groups) {
    if (!el) continue;
    el.querySelectorAll(".swatch[data-value]").forEach((btn) => {
      const active = btn.getAttribute("data-value") === draftAppearance[key];
      btn.classList.toggle("selected", active);
      btn.setAttribute("aria-pressed", String(active));
    });
  }
}

export function initCustomizerUi() {
  function populateSwatches(container, items, key) {
    if (!container) return;
    container.innerHTML = "";
    for (const item of items) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "swatch";
      btn.setAttribute("data-value", item.id);
      btn.setAttribute("aria-label", item.label);
      btn.title = item.label;
      btn.style.background = item.main;
      btn.addEventListener("click", () => {
        draftAppearance[key] = item.id;
        syncSetupControls();
        SFX.pick();
        vibrate(8);
      });
      container.appendChild(btn);
    }
  }

  populateSwatches(optHair, APPEARANCE_OPTIONS.hairs, "hair");
  populateSwatches(optSkin, APPEARANCE_OPTIONS.skins, "skin");
  populateSwatches(optOutfit, APPEARANCE_OPTIONS.outfits, "outfit");

  if (optHat) {
    optHat.querySelectorAll(".opt-chip[data-hat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        draftAppearance.hat = btn.getAttribute("data-hat");
        syncSetupControls();
        SFX.pick();
        vibrate(8);
      });
    });
  }

  if (btnPrevTurn) {
    btnPrevTurn.addEventListener("click", () => {
      const idx = DIRS_CYCLE.indexOf(previewDir);
      previewDir = DIRS_CYCLE[(idx + 1) % DIRS_CYCLE.length];
      SFX.pick();
    });
  }

  if (btnPrevRand) {
    btnPrevRand.addEventListener("click", () => {
      const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
      draftAppearance = {
        hat: pick(APPEARANCE_OPTIONS.hats),
        hair: pick(APPEARANCE_OPTIONS.hairs).id,
        skin: pick(APPEARANCE_OPTIONS.skins).id,
        outfit: pick(APPEARANCE_OPTIONS.outfits).id
      };
      syncSetupControls();
      SFX.pick();
      vibrate(10);
    });
  }

  if (btnSetupCancel) {
    btnSetupCancel.addEventListener("click", () => closeSetupScreen(false));
  }

  if (setupScreen) {
    setupScreen.addEventListener("click", (e) => {
      if (setupAllowCancel && e.target === setupScreen) {
        closeSetupScreen(false);
      }
    });
  }

  if (setupForm) {
    setupForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const rawName = visitorNameInput ? visitorNameInput.value.trim().slice(0, 24) : "";
      const isEdit = setupAllowCancel;
      progress.visitorName = rawName;
      progress.appearance = sanitizeAppearance(draftAppearance);
      progress.profileSaved = true;
      progress.seenWelcome = true;
      saveProgress();
      renderHudAvatar();
      refreshHud();
      emitProfileSavedHook(isEdit ? "edit" : "setup");
      emitGardenEvent("garden:setup-submit", { isEdit });
      SFX.open();
      vibrate(15);
      closeSetupScreen(true);

      const name = getVisitorName();
      if (isEdit) {
        showToast(UI_TOASTS.profileUpdated(name), 2400);
      } else {
        showToast(UI_TOASTS.welcomeNew(name), 3600);
      }
    });
  }

  const setupExtSlot = document.getElementById("setup-ext-slot");
  if (setupExtSlot) mountExtensions("setup", setupExtSlot, { form: setupForm });
}

export function openSetupScreen(allowCancel = false) {
  if (!setupScreen) return;
  previousFocus = document.activeElement;
  setupOpen = true;
  setupAllowCancel = allowCancel;
  draftAppearance = { ...progress.appearance };
  previewDir = "down";
  if (visitorNameInput) visitorNameInput.value = progress.visitorName || "";
  if (btnSetupCancel) btnSetupCancel.hidden = !allowCancel;
  syncSetupControls();
  emitGardenEvent("garden:setup-open", { allowCancel });
  setupScreen.classList.add("open");
  setupScreen.setAttribute("aria-hidden", "false");
  renderSetupPreview(performance.now() / 1000);
  // Avoid auto-focusing text input on mobile so soft keyboard does not cover preview
  setTimeout(() => {
    try {
      if (setupForm) setupForm.focus({ preventScroll: true });
      else if (!isMobileView && btnSetupOk) btnSetupOk.focus({ preventScroll: true });
    } catch (_) {}
  }, 40);
}

export function closeSetupScreen(saved = false) {
  if (!setupOpen || !setupScreen) return;
  setupOpen = false;
  setupScreen.classList.remove("open");
  setupScreen.setAttribute("aria-hidden", "true");
  if (!saved) SFX.close();
  if (previousFocus && typeof previousFocus.focus === "function") {
    try { previousFocus.focus({ preventScroll: true }); } catch (_) {}
  }
}

// `ready` (tùy chọn): promise nhận diện khách quen, phải tự có giới hạn thời gian chờ
export function runLoadingSplash(ready) {
  if (!loadingScreen) {
    loadingActive = false;
    if (!progress.profileSaved) openSetupScreen(false);
    return;
  }
  const steps = REDUCED_MOTION ? LOADING_STEPS.reduced : LOADING_STEPS.normal;

  for (const st of steps) {
    setTimeout(() => {
      if (loadingBarFill) loadingBarFill.style.width = `${st.pct}%`;
      if (loadingStatus) loadingStatus.textContent = st.msg;
    }, st.delay);
  }

  const finishDelay = REDUCED_MOTION ? 140 : 940;
  setTimeout(async () => {
    await ready;
    loadingScreen.classList.add("hidden");
    loadingActive = false;
    if (!progress.profileSaved) {
      openSetupScreen(false);
    } else {
      emitProfileSavedHook("restore");
      showToast(UI_TOASTS.welcomeBack(getVisitorName()), 3000);
    }
  }, finishDelay);
}
