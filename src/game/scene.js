import { pondTosses } from "./pond.js";
import { setCurrentScene, currentScene, sceneFade } from "./scene-state.js";
import { player, particles, roomState, resetNamFollower } from "./entities.js";
import { syncYardHud } from "../ui/yard-hud.js";
import { gameFrame, sceneExitBtn, refreshHud, vibrate, showToast } from "../ui/hud.js";
import { camera, isMobileView } from "../core/layout.js";
import { WORLD_W, WORLD_H, REDUCED_MOTION, ROOM_ACTORS } from "../data/world.js";
import { UI_TOASTS } from "../data/content.js";
import { AMBIENT, SFX } from "../core/audio.js";
import { emitGardenEvent } from "../core/hooks.js";
import { resetControls } from "./controls.js";
import { onBackToGarden, stopSanta } from "./santa.js";

// ---- Scene Transition Helpers (outdoor_farm <-> room_home) ----
export function applySceneSwitch(targetScene, spawnX, spawnY, spawnDir) {
  roomState.gift.step = "";
  if (targetScene !== "outdoor_farm") stopSanta();
  else if (currentScene !== targetScene) onBackToGarden();
  if (targetScene === "outdoor_farm" && currentScene !== targetScene) SFX.rustle();
  setCurrentScene(targetScene);
  player.x = spawnX;
  player.y = spawnY;
  player.dir = spawnDir || "down";
  player.target = null;
  player.tapPulse = null;
  player.moving = false;
  player.seatedOnSofa = false;
  player.seatedByPond = false;
  pondTosses.length = 0;
  particles.length = 0;
  roomState.aquariumPellets.length = 0;

  const inRoom = currentScene === "room_home";
  if (inRoom) {
    resetNamFollower(ROOM_ACTORS.nam.x, ROOM_ACTORS.nam.y, "left");
  }
  if (gameFrame) gameFrame.classList.toggle("in-room", inRoom);
  if (sceneExitBtn) sceneExitBtn.classList.toggle("visible", currentScene !== "outdoor_farm");
  syncYardHud();

  if (currentScene !== "outdoor_farm") {
    camera.x = 0;
    camera.y = 0;
  } else if (isMobileView) {
    camera.x = Math.max(0, Math.min(WORLD_W - camera.w, player.x - camera.w / 2));
    camera.y = Math.max(0, Math.min(WORLD_H - camera.h, player.y - camera.h / 2));
  }
  AMBIENT.updateSceneMood();
  refreshHud();
}

export function transitionToScene(targetScene, spawnX, spawnY, spawnDir = "down", afterEnter = null, snow = null) {
  if (sceneFade.active) return;
  resetControls();
  player.target = null;

  if (snow) SFX.gust();
  else SFX.door();
  vibrate(12);

  if (REDUCED_MOTION && !snow) {
    applySceneSwitch(targetScene, spawnX, spawnY, spawnDir);
    if (afterEnter) afterEnter();
    return;
  }

  sceneFade.active = true;
  sceneFade.phase = "out";
  sceneFade.alpha = 0;
  sceneFade.targetScene = targetScene;
  sceneFade.spawnX = spawnX;
  sceneFade.spawnY = spawnY;
  sceneFade.spawnDir = spawnDir;
  sceneFade.afterEnter = afterEnter;
  // Giảm chuyển động: chỉ mờ ngắn, không cuốn tuyết.
  sceneFade.snow = snow && !REDUCED_MOTION ? snow : null;
  syncYardHud();
}

// Bỏ qua đoạn chuyển cảnh: tới thẳng chỗ chơi được.
export function skipTransition() {
  if (!sceneFade.active || !sceneFade.snow) return;
  if (sceneFade.phase === "out") applySceneSwitch(sceneFade.targetScene, sceneFade.spawnX, sceneFade.spawnY, sceneFade.spawnDir);
  endTransition();
}
export function endTransition() {
  sceneFade.alpha = 0;
  sceneFade.active = false;
  sceneFade.snow = null;
  const cb = sceneFade.afterEnter;
  sceneFade.afterEnter = null;
  syncYardHud();
  if (cb) cb();
}

export function enterNamHouse(afterEnter = null) {
  transitionToScene("room_home", ROOM_ACTORS.enter.x, ROOM_ACTORS.enter.y, "up", () => {
    emitGardenEvent("garden:house-enter");
    if (afterEnter) {
      afterEnter();
    } else {
      showToast(UI_TOASTS.enterHouse, 2800);
    }
  });
}

export function exitHouseToGarden(afterEnter = null) {
  transitionToScene("outdoor_farm", 128, 154, "down", () => {
    if (afterEnter) {
      afterEnter();
    } else {
      showToast(UI_TOASTS.exitHouse, 1800);
    }
  });
}
