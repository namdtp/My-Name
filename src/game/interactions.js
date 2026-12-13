import { progress, saveProgress } from "../core/profile.js";
import { SFX } from "../core/audio.js";
import { vibrate, showToast, refreshHud } from "../ui/hud.js";
import { spawnBurst, pets, spawnHearts, tossPebbleToPond, roomState } from "./entities.js";
import { isUiBlocking } from "../ui/overlays.js";
import { findNearestInteractive, getNextQuestId } from "./collision.js";
import { currentScene } from "./scene-state.js";
import { D, PET_LINES, PET_DIALOGS, POND_QUOTES, TV_CHANNELS, AQUARIUM_LINES } from "../data/content.js";
import { ROOM_ACTORS } from "../data/world.js";
import { openBuildingDialog, openTodolistDialog, openBookshelfDialog } from "../ui/dialogs.js";
import { openTelescopeViewer } from "../ui/telescope.js";
import { openSofaBoardGame } from "../ui/board-games.js";
import { openArcadeCabinet } from "../ui/arcade.js";
import { exitHouseToGarden, enterNamHouse } from "./scene.js";
import { getTimeState } from "../render/sky.js";

export function interactAquarium() {
  const line = AQUARIUM_LINES[roomState.aquariumFeedCount % AQUARIUM_LINES.length];
  roomState.aquariumFeedCount += 1;
  roomState.aquariumFeedAt = performance.now();
  // Drop visible golden fish food pellets inside the aquarium tank (x: 218..246, y: 69)
  for (let i = 0; i < 6; i++) {
    roomState.aquariumPellets.push({
      x: 220 + Math.random() * 24,
      y: 69 + Math.random() * 3,
      vy: 6 + Math.random() * 5,
      life: 2.2 + Math.random() * 0.8
    });
  }
  SFX.plop();
  vibrate(10);
  spawnBurst(ROOM_ACTORS.aquarium.x, ROOM_ACTORS.aquarium.y - 34, ["#7ce8ff", "#ffffff", "#ffe159", "#ff8c42"], 12);
  showToast(line, 3600);
}

export function interactTv() {
  const ch = TV_CHANNELS[roomState.tvChannel % TV_CHANNELS.length];
  roomState.tvChannel = (roomState.tvChannel + 1) % TV_CHANNELS.length;
  SFX.pick();
  vibrate(8);
  spawnBurst(ROOM_ACTORS.tv.x, ROOM_ACTORS.tv.y - 24, ["#99d2ff", "#ffe26a", "#ff8fa3"], 8);
  showToast(`📺 ${ch.name} — ${ch.desc}`, 4400);
}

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
      showToast("🧭 Lại gần Sofa chơi cờ 🛋️, Máy game thùng 🕹️, Cho cá ăn 🐠, Tivi 📺, Tủ sách 📚, Todolist 📋 hay Kính thiên văn 🔭 nhé!", 3000);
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
  } else if (target.kind === "aquarium") {
    interactAquarium();
  } else if (target.kind === "arcade") {
    openArcadeCabinet();
  } else if (target.kind === "sofa") {
    openSofaBoardGame();
  } else if (target.kind === "tv") {
    interactTv();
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
    const cat = target.pet || pets[0];
    const lines = PET_DIALOGS[cat.id] || PET_LINES;
    const line = lines[cat.lineIdx % lines.length];
    cat.lineIdx += 1;
    progress.petCount += 1;
    saveProgress();
    cat.followTimer = 10;
    cat.heartTimer = 1.2;
    SFX.meow(cat.pitch || 1);
    vibrate(15);
    spawnHearts(cat.x, cat.y);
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
