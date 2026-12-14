import { progress, saveProgress } from "../core/profile.js";
import { SFX } from "../core/audio.js";
import { emitGardenEvent } from "../core/hooks.js";
import { vibrate, showToast, refreshHud } from "../ui/hud.js";
import { spawnBurst, pets, spawnHearts, roomState, setNamRoomSpeech } from "./entities.js";
import { isUiBlocking } from "../ui/overlays.js";
import { findNearestInteractive, getNextQuestId } from "./collision.js";
import { currentScene } from "./scene-state.js";
import { D, PET_LINES, PET_DIALOGS, TV_CHANNELS, AQUARIUM_SCENE_LINES, AQUARIUM_LINES, NAM_ROOM_REACTIONS, ROOM_TOASTS, POND_QUOTES, POND_STORIES } from "../data/content.js";
import { ROOM_ACTORS } from "../data/world.js";
import { openBuildingDialog, openTodolistDialog, openBookshelfDialog } from "../ui/dialogs.js";
import { openTelescopeViewer } from "../ui/telescope.js";
import { openSofaBoardGame } from "../ui/board-games.js";
import { openArcadeCabinet } from "../ui/arcade.js";
import { exitHouseToGarden, enterNamHouse } from "./scene.js";
import { isNearPond, tossToPond } from "./pond.js";
import { getTimeState } from "../render/sky.js";

const pondStoryState = {
  introShown: false,
  feedIdx: 0,
  stoneIdx: 0,
  seatIdx: 0,
  lastAction: null,
  lastShownAt: 0
};

export function tellPondSeatStory() {
  const now = performance.now();
  if (!pondStoryState.introShown) {
    pondStoryState.introShown = true;
    pondStoryState.lastAction = "seat";
    pondStoryState.lastShownAt = now;
    showToast(POND_STORIES.intro, 5600);
    return;
  }
  const seatPool = [POND_QUOTES[getTimeState().period], ...POND_STORIES.seat];
  const story = seatPool[pondStoryState.seatIdx % seatPool.length];
  pondStoryState.seatIdx += 1;
  pondStoryState.lastAction = "seat";
  pondStoryState.lastShownAt = now;
  showToast(story, 4800);
}

function tellPondActionStory(action) {
  const now = performance.now();
  if (!pondStoryState.introShown) {
    pondStoryState.introShown = true;
    pondStoryState.lastAction = action;
    pondStoryState.lastShownAt = now;
    showToast(POND_STORIES.intro, 5600);
    return;
  }
  // Avoid flickering stories during rapid spam clicks, while always switching on action change
  if (action === pondStoryState.lastAction && now - pondStoryState.lastShownAt < 900) {
    return;
  }
  const pool = action === "feed" ? POND_STORIES.feed : POND_STORIES.stone;
  const idxKey = action === "feed" ? "feedIdx" : "stoneIdx";
  const story = pool[pondStoryState[idxKey] % pool.length];
  pondStoryState[idxKey] += 1;
  pondStoryState.lastAction = action;
  pondStoryState.lastShownAt = now;
  showToast(story, 4800);
}

export function interactAquarium() {
  const idx = roomState.aquariumFeedCount;
  const sceneLine = AQUARIUM_SCENE_LINES[idx % AQUARIUM_SCENE_LINES.length];
  const namLine = AQUARIUM_LINES[idx % AQUARIUM_LINES.length];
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
  setNamRoomSpeech(namLine, 3.6);
  showToast(`${sceneLine} · Nam: “${namLine}”`, 4200);
}

export function interactTv() {
  const ch = TV_CHANNELS[roomState.tvChannel % TV_CHANNELS.length];
  roomState.tvChannel = (roomState.tvChannel + 1) % TV_CHANNELS.length;
  SFX.pick();
  vibrate(8);
  spawnBurst(ROOM_ACTORS.tv.x, ROOM_ACTORS.tv.y - 24, ["#99d2ff", "#ffe26a", "#ff8fa3"], 8);
  setNamRoomSpeech(NAM_ROOM_REACTIONS.tv, 3.0);
  showToast(`📺 Đang chiếu: ${ch.name} · Nam: “${ch.comment}”`, 4600);
}

export function collectSecret(secret) {
  if (progress.secrets.includes(secret.id)) return;
  progress.secrets.push(secret.id);
  saveProgress();
  emitGardenEvent("garden:secret-collect", {
    secretId: secret.id,
    secretsCount: progress.secrets.length
  });
  SFX.secret();
  vibrate(25);
  spawnBurst(secret.x, secret.y, [secret.color, "#ffffff", "#ffe26a"], 16);
  showToast(`${secret.icon} Nhặt được ${secret.name} (${progress.secrets.length}/3) · Nam: “${secret.note}”`, 4400);
  refreshHud();
}

export function interactNearby(target = findNearestInteractive()) {
  if (isUiBlocking()) return;
  if (!target) {
    if (currentScene === "room_home") {
      showToast(ROOM_TOASTS.noTargetInRoom, 3000);
    } else {
      const nextId = getNextQuestId();
      if (nextId) {
        showToast(ROOM_TOASTS.noTargetOutdoor(D[nextId].name), 2400);
      }
    }
    return;
  }
  if (target.kind === "nam") {
    openBuildingDialog("home");
  } else if (target.kind === "todolist") {
    setNamRoomSpeech(NAM_ROOM_REACTIONS.todolist, 3.0);
    openTodolistDialog();
  } else if (target.kind === "bookshelf") {
    setNamRoomSpeech(NAM_ROOM_REACTIONS.bookshelf, 3.0);
    openBookshelfDialog();
  } else if (target.kind === "telescope") {
    setNamRoomSpeech(NAM_ROOM_REACTIONS.telescope, 3.0);
    openTelescopeViewer();
  } else if (target.kind === "aquarium") {
    interactAquarium();
  } else if (target.kind === "arcade") {
    setNamRoomSpeech(NAM_ROOM_REACTIONS.arcade, 3.0);
    openArcadeCabinet();
  } else if (target.kind === "sofa") {
    setNamRoomSpeech(NAM_ROOM_REACTIONS.sofa, 3.0);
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
    cat.state = "idle";
    cat.followTimer = 10;
    cat.heartTimer = 1.6;
    emitGardenEvent("garden:pet-cat", {
      catId: cat.id,
      catName: cat.name,
      petCount: progress.petCount
    });
    SFX.meow(cat.pitch || 1);
    vibrate(15);
    spawnHearts(cat.x, cat.y);
    showToast(`${cat.name}: ${line}`, 4400);
  } else if (target.kind === "pond") {
    if (!isNearPond()) return;
    const action = target.action ?? "stone";
    tossToPond(action, target.aim);
    progress.pondCount += 1;
    saveProgress();
    emitGardenEvent("garden:pond-action", {
      action,
      pondCount: progress.pondCount
    });
    tellPondActionStory(action);
    vibrate(12);
  }
}
