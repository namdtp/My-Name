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

export function resetControls() {
  for (const key in keys) keys[key] = false;
  resetJoystick();
}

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
