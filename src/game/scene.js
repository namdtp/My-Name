import { pondTosses } from "./pond.js";
import { setCurrentScene, currentScene, sceneFade } from "./scene-state.js";
import { player, particles, roomState, resetNamFollower, setNamRoomSpeech } from "./entities.js";
import { gameFrame, sceneExitBtn, refreshHud, vibrate, showToast } from "../ui/hud.js";
import { camera, isMobileView } from "../core/layout.js";
import { WORLD_W, WORLD_H, REDUCED_MOTION } from "../data/world.js";
import { AMBIENT, SFX } from "../core/audio.js";
import { resetControls } from "./controls.js";
import { ROOM_TOASTS, NAM_ROOM_REACTIONS } from "../data/content.js";
import { progress } from "../core/profile.js";

// ---- Scene Transition Helpers (outdoor_farm <-> room_home) ----
export function applySceneSwitch(targetScene, spawnX, spawnY, spawnDir) {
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
    resetNamFollower(222, 196, "right");
  }
  if (gameFrame) gameFrame.classList.toggle("in-room", inRoom);
  if (sceneExitBtn) sceneExitBtn.classList.toggle("visible", inRoom);

  if (inRoom) {
    camera.x = 0;
    camera.y = 0;
  } else if (isMobileView) {
    camera.x = Math.max(0, Math.min(WORLD_W - camera.w, player.x - camera.w / 2));
    camera.y = Math.max(0, Math.min(WORLD_H - camera.h, player.y - camera.h / 2));
  }
  AMBIENT.updateSceneMood();
  refreshHud();
}

function transitionToScene(targetScene, spawnX, spawnY, spawnDir = "down", afterEnter = null) {
  if (sceneFade.active) return;
  resetControls();
  player.target = null;

  SFX.door();
  vibrate(12);

  if (REDUCED_MOTION) {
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
}

export function enterNamHouse(afterEnter = null) {
  transitionToScene("room_home", 268, 192, "left", () => {
    if (afterEnter) {
      afterEnter();
    } else {
      const visitedHome = progress.visited.includes("home");
      setNamRoomSpeech(visitedHome ? NAM_ROOM_REACTIONS.enterReturn : NAM_ROOM_REACTIONS.enterFirst, 3.8);
      showToast(visitedHome ? ROOM_TOASTS.enterReturn : ROOM_TOASTS.enterFirst, 3200);
    }
  });
}

export function exitHouseToGarden(afterEnter = null) {
  transitionToScene("outdoor_farm", 128, 154, "down", () => {
    if (afterEnter) {
      afterEnter();
    } else {
      showToast(ROOM_TOASTS.exitToGarden, 1800);
    }
  });
}
