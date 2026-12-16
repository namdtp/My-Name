import { frameLimiter } from "./core/frame-rate.js";
import { getTimeState, drawBackdrop } from "./render/sky.js";
import { updateClockHud, refreshHud } from "./ui/hud.js";
import { updateGame } from "./game/update.js";
import { renderGame } from "./render/render.js";
import { setupOpen, renderSetupPreview, initCustomizerUi, runLoadingSplash } from "./ui/customizer.js";
import { telescopeOpen, renderTelescopeSky } from "./ui/telescope.js";
import { bindInput } from "./game/input.js";
import { renderHudAvatar } from "./render/avatars.js";
import { syncAudioUi } from "./ui/sound-controls.js";
import { resizeLayout, layoutVersion } from "./core/layout.js";
import { gardenRoom } from "./ui/garden.js";
import { barRoom } from "./ui/bar.js";
import { initPortraitMode, portraitGuide } from "./ui/portrait.js";

import { arcadeOpen } from "./ui/arcade.js";
import { boardGameOpen } from "./ui/board-games.js";
import { currentScene } from "./game/scene-state.js";
import { REDUCED_MOTION } from "./data/world.js";
import { progress } from "./core/profile.js";
import { exposeGardenBridge, emitGardenEvent } from "./core/hooks.js";

// Main loop
const skyDue = frameLimiter(REDUCED_MOTION ? 1 : 24);
let lastSky = -Infinity;
let skyScene;
let drawnLayout = -1;
let lastTs = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastTs) / 1000);
  lastTs = now;
  const resized = drawnLayout !== layoutVersion;
  const covered = arcadeOpen || boardGameOpen || gardenRoom.open || barRoom.open || portraitGuide.open;
  if (document.hidden || (covered && !resized)) {
    requestAnimationFrame(frame);
    return;
  }
  const timeSec = now / 1000;
  const ts = getTimeState();
  updateClockHud(ts);
  // Clouds move slowly. Keep input and movement at the display refresh rate.
  const skyElapsed = now - lastSky;
  if (skyDue(now) || resized || skyScene !== currentScene) {
    drawBackdrop(ts, Math.min(0.1, skyElapsed / 1000), timeSec);
    lastSky = now;
    skyScene = currentScene;
  }
  drawnLayout = layoutVersion;
  if (!covered) updateGame(dt);
  renderGame(ts, timeSec);
  if (setupOpen) renderSetupPreview(timeSec);
  if (telescopeOpen) renderTelescopeSky(ts, dt, timeSec);
  requestAnimationFrame(frame);
}

// Boot
exposeGardenBridge(() => ({
  visited: [...progress.visited],
  secrets: [...progress.secrets],
  petCount: progress.petCount,
  pondCount: progress.pondCount,
  seenEnding: progress.seenEnding,
  scene: currentScene
}));
initPortraitMode();
bindInput();
initCustomizerUi();
renderHudAvatar();
syncAudioUi();
resizeLayout();
refreshHud();
emitGardenEvent("garden:boot", { returningLocal: Boolean(progress.profileSaved) });
runLoadingSplash();
requestAnimationFrame(frame);
