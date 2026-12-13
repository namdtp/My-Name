import { getTimeState, drawBackdrop } from "./render/sky.js";
import { updateClockHud, refreshHud } from "./ui/hud.js";
import { updateGame } from "./game/update.js";
import { renderGame } from "./render/render.js";
import { setupOpen, renderSetupPreview, initCustomizerUi, runLoadingSplash } from "./ui/customizer.js";
import { telescopeOpen, renderTelescopeSky } from "./ui/telescope.js";
import { bindInput } from "./game/input.js";
import { renderHudAvatar } from "./render/avatars.js";
import { syncAudioUi } from "./ui/sound-controls.js";
import { resizeLayout } from "./core/layout.js";
import { gardenRoom } from "./ui/garden.js";
import { barRoom } from "./ui/bar.js";
import { initPortraitMode, portraitGuide } from "./ui/portrait.js";

// Main loop
let lastTs = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastTs) / 1000);
  lastTs = now;
  if (gardenRoom.open || barRoom.open || portraitGuide.open) {
    requestAnimationFrame(frame);
    return;
  }
  const timeSec = now / 1000;
  const ts = getTimeState();
  updateClockHud(ts);
  drawBackdrop(ts, dt, timeSec);
  updateGame(dt);
  renderGame(ts, timeSec);
  if (setupOpen) renderSetupPreview(timeSec);
  if (telescopeOpen) renderTelescopeSky(ts, dt, timeSec);
  requestAnimationFrame(frame);
}

// Boot
initPortraitMode();
bindInput();
initCustomizerUi();
renderHudAvatar();
syncAudioUi();
resizeLayout();
refreshHud();
runLoadingSplash();
requestAnimationFrame(frame);
