import { progress, saveProgress } from "../core/profile.js";
import { SFX } from "../core/audio.js";
import { vibrate, showToast, refreshHud } from "../ui/hud.js";
import { spawnBurst, pet, spawnHearts, tossPebbleToPond } from "./entities.js";
import { isUiBlocking } from "../ui/overlays.js";
import { findNearestInteractive, getNextQuestId } from "./collision.js";
import { currentScene } from "./scene-state.js";
import { D, PET_LINES, POND_QUOTES } from "../data/content.js";
import { openBuildingDialog, openTodolistDialog, openBookshelfDialog } from "../ui/dialogs.js";
import { openTelescopeViewer } from "../ui/telescope.js";
import { openSetupScreen } from "../ui/customizer.js";
import { exitHouseToGarden, enterNamHouse } from "./scene.js";
import { getTimeState } from "../render/sky.js";

export function collectSecret(secret) {
  if (progress.secrets.includes(secret.id)) return;
  progress.secrets.push(secret.id);
  saveProgress();
  SFX.secret();
  vibrate(25);
  spawnBurst(secret.x, secret.y, [secret.color, "#ffffff", "#ffe26a"], 16);
  showToast(`${secret.icon} Nhặt được ${secret.name} (${progress.secrets.length}/3)! ${secret.note}`, 4200);
  refreshHud();
}

export function interactNearby() {
  if (isUiBlocking()) return;
  const target = findNearestInteractive();
  if (!target) {
    if (currentScene === "room_home") {
      showToast("🧭 Lại gần Nam, bảng Todolist 📋, tủ sách 📚, kính thiên văn 🔭 hay gương 🪞 nhé!", 2800);
    } else {
      const nextId = getNextQuestId();
      if (nextId) {
        showToast(`🧭 Chạm vào công trình có dấu ! hoặc đi tới ${D[nextId].name} nhé!`, 2400);
      }
    }
    return;
  }
  if (target.kind === "nam") {
    openBuildingDialog("home");
  } else if (target.kind === "todolist") {
    openTodolistDialog();
  } else if (target.kind === "bookshelf") {
    openBookshelfDialog();
  } else if (target.kind === "telescope") {
    openTelescopeViewer();
  } else if (target.kind === "mirror") {
    SFX.pick();
    vibrate(12);
    openSetupScreen(true);
  } else if (target.kind === "exit") {
    exitHouseToGarden();
  } else if (target.kind === "secret") {
    collectSecret(target.item);
  } else if (target.kind === "building") {
    if (target.building.id === "home") {
      enterNamHouse();
    } else {
      openBuildingDialog(target.building.id);
    }
  } else if (target.kind === "pet") {
    const line = PET_LINES[progress.petCount % PET_LINES.length];
    progress.petCount += 1;
    saveProgress();
    pet.followTimer = 10;
    pet.heartTimer = 1.2;
    SFX.meow();
    vibrate(15);
    spawnHearts(pet.x, pet.y);
    showToast(line, 4000);
  } else if (target.kind === "pond") {
    progress.pondCount += 1;
    saveProgress();
    vibrate(12);
    tossPebbleToPond();
    const ts = getTimeState();
    showToast(POND_QUOTES[ts.period], 4200);
  }
}
