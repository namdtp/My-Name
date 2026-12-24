import "./ui/season-page.js";
import { frameLimiter } from "./core/frame-rate.js";
import { getTimeState, drawBackdrop } from "./render/sky.js";
import { updateClockHud, refreshHud } from "./ui/hud.js";
import { updateGame, activeMotion } from "./game/update.js";
import { renderGame } from "./render/render.js";
import { setupOpen, loadingActive, renderSetupPreview, initCustomizerUi, runLoadingSplash } from "./ui/customizer.js";
import { telescopeOpen, renderTelescopeSky } from "./ui/telescope.js";
import { bindInput } from "./game/input.js";
import { renderHudAvatar } from "./render/avatars.js";
import { syncAudioUi } from "./ui/sound-controls.js";
import { resizeLayout, layoutVersion } from "./core/layout.js";
import { gardenRoom } from "./ui/garden.js";
import { barRoom } from "./ui/bar.js";
import { memoryRoom } from "./ui/memory-room.js";
import "./core/journey.js";
import { initPortraitMode, portraitGuide } from "./ui/portrait.js";

import { arcadeOpen } from "./ui/arcade.js";
import { boardGameOpen } from "./ui/board-games.js";
import { dialogOpen } from "./ui/dialogs.js";
import { currentScene } from "./game/scene-state.js";
import { REDUCED_MOTION } from "./data/world.js";
import { progress, hydrateProgress, getProgressSnapshot } from "./core/profile.js";
import { hydrateGarden } from "./core/garden.js";
import { clearLocalGameCache, initNoLocalCacheGuard } from "./core/cache.js";
import { initRemember } from "./ui/remember.js";
import { onBackToGarden } from "./game/santa.js";
import { exposeGardenBridge, emitGardenEvent } from "./core/hooks.js";

// Tự động xóa sạch cache cục bộ ngay khi mở trang (mọi việc lưu bền vững thuộc bản Firebase)
const cacheCleanup = initNoLocalCacheGuard();

// Main loop
const skyDue = frameLimiter(REDUCED_MOTION ? 1 : 24);
const setupPreviewDue = frameLimiter(REDUCED_MOTION ? 1 : 24);
const idleDue = frameLimiter(REDUCED_MOTION ? 15 : 30);
const telescopeDue = frameLimiter(30);
let lastScope = -Infinity;
let lastSky = -Infinity;
let wasPaused = true;
let lastDialog = false;
let skyScene;
let drawnLayout = -1;
let lastTs = performance.now();

document.addEventListener("visibilitychange", () => {
  lastTs = performance.now();
  lastScope = -Infinity;
  wasPaused = true;
});

function frame(now) {
  const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
  lastTs = now;
  const resized = drawnLayout !== layoutVersion;
  const covered = arcadeOpen || boardGameOpen || gardenRoom.open || barRoom.open || memoryRoom.open || portraitGuide.open;
  const worldPaused = covered || setupOpen || loadingActive || telescopeOpen;
  const resumed = wasPaused && !worldPaused;
  wasPaused = worldPaused || document.hidden;
  if (document.hidden || (covered && !resized)) {
    requestAnimationFrame(frame);
    return;
  }
  const timeSec = now / 1000;
  const ts = getTimeState();
  updateClockHud(ts);

  // Tạm dừng vẽ thế giới phía sau khi màn tạo nhân vật / loading / kính thiên văn đang che
  // để tránh ép trình duyệt blur lại toàn canvas 60 lần/giây trên mobile.
  if (!worldPaused || resized) {
    // Luôn đọc điều khiển và cập nhật vật lý. Chỉ giảm nhịp vẽ khi đứng nghỉ.
    if (!worldPaused && dt > 0) updateGame(dt);
    const refresh = resized || resumed || skyScene !== currentScene || lastDialog !== dialogOpen;
    lastDialog = dialogOpen;
    const skyElapsed = now - lastSky;
    if (skyDue(now) || refresh) {
      drawBackdrop(ts, Math.min(0.1, skyElapsed / 1000), timeSec);
      lastSky = now;
      skyScene = currentScene;
    }
    drawnLayout = layoutVersion;
    if (refresh || activeMotion() || idleDue(now)) renderGame(ts, timeSec);
  }
  if (setupOpen && (setupPreviewDue(now) || resized)) renderSetupPreview(timeSec);
  if (!telescopeOpen) lastScope = -Infinity;
  else if (telescopeDue(now)) {
    const elapsed = Number.isFinite(lastScope) ? (now - lastScope) / 1000 : 0;
    renderTelescopeSky(ts, Math.min(0.1, elapsed), timeSec);
    lastScope = now;
  }
  requestAnimationFrame(frame);
}

// Đóng quầy bar hay vườn đam mê cũng là ra lại vườn (hai góc này là hộp thoại, không đổi cảnh).
for (const room of [barRoom, gardenRoom]) room.addEventListener("close", onBackToGarden);

// Boot
exposeGardenBridge(
  () => ({
    ...getProgressSnapshot(),
    scene: currentScene
  }),
  {
    clearLocalCache: clearLocalGameCache,
    hydrateState(payload = {}) {
      if (payload.profile) {
        hydrateProgress(payload.profile);
        renderHudAvatar();
        refreshHud();
      }
      if (payload.garden) {
        hydrateGarden(payload.garden);
      }
      return getProgressSnapshot();
    }
  }
);
initPortraitMode();
bindInput();
const visitorRestored = initRemember();
initCustomizerUi();
renderHudAvatar();
syncAudioUi();
resizeLayout();
refreshHud();
emitGardenEvent("garden:cache-cleared", cacheCleanup);
emitGardenEvent("garden:boot", { returningLocal: false, localCacheEnabled: false });
runLoadingSplash(visitorRestored);
requestAnimationFrame(frame);
