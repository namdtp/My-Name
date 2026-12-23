import { player } from "./entities.js";
import { isUiBlocking } from "../ui/overlays.js";

export const keys = {};

// Analog virtual joystick with pointer capture & deadzone 0.25
const joyEl = document.getElementById("joy");
const joyKnob = document.getElementById("joy-knob");
export const joy = { active: false, id: null, dx: 0, dy: 0 };

function resetJoystick() {
  joy.active = false;
  joy.id = null;
  joy.dx = 0;
  joy.dy = 0;
  joyEl.classList.remove("active");
  joyKnob.style.transform = "translate3d(0, 0, 0)";
}

// Hướng khách đang gạt cần hoặc giữ phím, mỗi trục từ -1 đến 1.
export function readMove() {
  if (joy.dx !== 0 || joy.dy !== 0) return { vx: joy.dx, vy: joy.dy };
  return {
    vx: Number(Boolean(keys.arrowright || keys.d)) - Number(Boolean(keys.arrowleft || keys.a)),
    vy: Number(Boolean(keys.arrowdown || keys.s)) - Number(Boolean(keys.arrowup || keys.w))
  };
}

export function resetControls() {
  for (const key in keys) keys[key] = false;
  resetJoystick();
}

// Release-click guard (touch and mouse). Many actions fire on pointerdown (the A button, a tap on the
// game canvas) and open a full-screen overlay or dialog under the finger. The click that follows the
// release then lands on whatever just appeared there: the backdrop ("tap outside to close") or a button
// inside it, so the panel closes at once or a choice is picked by accident. A click is only genuine when
// the press started on the same element, or on one related to it (child/ancestor).
const pressTargets = new Map();
let lastPress = null;
window.addEventListener("pointerdown", event => {
  if (pressTargets.size > 16) pressTargets.clear();
  pressTargets.set(event.pointerId, event.target);
  lastPress = event.target;
}, true);
window.addEventListener("pointercancel", event => pressTargets.delete(event.pointerId), true);
window.addEventListener("click", event => {
  // detail 0 = keyboard or assistive activation, which has no press to compare with.
  if (event.detail === 0) return;
  const press = pressTargets.get(event.pointerId) ?? lastPress;
  pressTargets.delete(event.pointerId);
  lastPress = null;
  const target = event.target;
  if (!press || !press.isConnected || !(target instanceof Node)) return;
  if (press === target || press.contains(target) || target.contains(press)) return;
  event.stopPropagation();
  event.preventDefault();
}, true);

// A secondary touch may never produce a click while the joystick is held.
export function bindTouchAction(button, onPress) {
  button.addEventListener("pointerdown", event => {
    event.preventDefault();
    onPress();
  });
  button.addEventListener("click", event => {
    // Keyboard and assistive activation have no preceding pointer press.
    if (event.detail === 0) onPress();
  });
}

export function bindJoystick() {
  let rect;
  function updateJoyFromPointer(clientX, clientY) {
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.36;
    let vx = clientX - cx;
    let vy = clientY - cy;
    const dist = Math.hypot(vx, vy);
    if (dist > maxR) {
      vx = (vx / dist) * maxR;
      vy = (vy / dist) * maxR;
    }
    joyKnob.style.transform = `translate3d(${vx.toFixed(1)}px, ${vy.toFixed(1)}px, 0)`;
    const norm = dist / maxR;
    if (norm < 0.25) {
      joy.dx = 0;
      joy.dy = 0;
    } else {
      joy.dx = vx / maxR;
      joy.dy = vy / maxR;
      player.target = null;
    }
  }

  joyEl.addEventListener("pointerdown", (e) => {
    if (isUiBlocking()) return;
    rect = joyEl.getBoundingClientRect();
    joy.active = true;
    joy.id = e.pointerId;
    joyEl.classList.add("active");
    try { joyEl.setPointerCapture(e.pointerId); } catch (_) {}
    updateJoyFromPointer(e.clientX, e.clientY);
  });
  joyEl.addEventListener("pointermove", (e) => {
    if (!joy.active || e.pointerId !== joy.id) return;
    updateJoyFromPointer(e.clientX, e.clientY);
  });
  function releaseJoy(e) {
    if (!joy.active || e.pointerId !== joy.id) return;
    resetJoystick();
  }
  joyEl.addEventListener("pointerup", releaseJoy);
  joyEl.addEventListener("pointercancel", releaseJoy);
  joyEl.addEventListener("lostpointercapture", releaseJoy);
  window.addEventListener("resize", resetJoystick);
}
