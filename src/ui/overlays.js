import { gardenRoom } from "./garden.js";
import { barRoom } from "./bar.js";
import { memoryRoom } from "./memory-room.js";
import { dialogOpen } from "./dialogs.js";
import { telescopeOpen } from "./telescope.js";
import { boardGameOpen } from "./board-games.js";
import { arcadeOpen } from "./arcade.js";
import { setupOpen, loadingActive } from "./customizer.js";
import { sceneFade } from "../game/scene-state.js";

export function isUiBlocking() {
  return gardenRoom.open || barRoom.open || memoryRoom.open || dialogOpen || telescopeOpen || boardGameOpen || arcadeOpen || setupOpen || loadingActive || sceneFade.active;
}

const FOCUSABLE_SEL = 'button:not([disabled]):not([hidden]), a[href], input:not([disabled]):not([hidden]), textarea:not([disabled]):not([hidden]), select:not([disabled]):not([hidden]), [tabindex]:not([tabindex="-1"])';

export function trapFocusIn(container, e) {
  if (!container || e.key !== "Tab") return;
  const focusables = Array.from(container.querySelectorAll(FOCUSABLE_SEL)).filter((el) => {
    const st = window.getComputedStyle(el);
    return st.display !== "none" && st.visibility !== "hidden" && !el.closest("[hidden]");
  });
  if (!focusables.length) {
    e.preventDefault();
    try { container.focus({ preventScroll: true }); } catch {}
    return;
  }
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  const active = document.activeElement;
  if (e.shiftKey) {
    if (active === first || active === container || !container.contains(active)) {
      e.preventDefault();
      try { last.focus({ preventScroll: true }); } catch {}
    }
  } else if (active === last || !container.contains(active)) {
    e.preventDefault();
    try { first.focus({ preventScroll: true }); } catch {}
  }
}

export function bindSheetSwipe(sheetEl, handleEl, onDismiss, opts = {}) {
  const handles = (Array.isArray(handleEl) ? handleEl : [handleEl]).filter(Boolean);
  if (!sheetEl || !handles.length) return () => {};
  const drag = { active: false, id: null, startY: 0, startTime: 0, deltaY: 0 };

  const onDown = (e) => {
    if (window.innerWidth >= 620) return;
    if (opts.canDrag && !opts.canDrag()) return;
    if (e.target.closest("button, a, input, textarea")) return;
    drag.active = true;
    drag.id = e.pointerId;
    drag.startY = e.clientY;
    drag.startTime = performance.now();
    drag.deltaY = 0;
    sheetEl.style.transition = "none";
    sheetEl.classList.add("is-dragging");
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch {}
  };

  const onMove = (e) => {
    if (!drag.active || e.pointerId !== drag.id) return;
    const dy = Math.max(0, e.clientY - drag.startY);
    drag.deltaY = dy;
    sheetEl.style.transform = `translate3d(0, ${dy.toFixed(0)}px, 0)`;
    if (opts.onDrag) opts.onDrag(dy);
  };

  const onUp = (e) => {
    if (!drag.active || e.pointerId !== drag.id) return;
    drag.active = false;
    sheetEl.classList.remove("is-dragging");
    const dy = drag.deltaY;
    const elapsed = Math.max(16, performance.now() - drag.startTime);
    const velocity = dy / elapsed;
    drag.deltaY = 0;
    if (dy > 72 || (dy > 38 && velocity > 0.45)) {
      sheetEl.style.transform = "";
      sheetEl.style.transition = "";
      if (opts.onReset) opts.onReset();
      onDismiss();
    } else {
      if (opts.onReset) opts.onReset();
      sheetEl.style.transition = "transform 0.2s cubic-bezier(0.2, 0.9, 0.3, 1)";
      sheetEl.style.transform = "translate3d(0, 0, 0)";
    }
  };

  for (const el of handles) {
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
  }

  return () => {
    for (const el of handles) {
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
    }
    sheetEl.style.transform = "";
    sheetEl.style.transition = "";
    sheetEl.classList.remove("is-dragging");
    if (opts.onReset) opts.onReset();
  };
}
