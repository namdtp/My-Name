import { progress, saveProgress } from "../core/profile.js";
import { SFX } from "../core/audio.js";
import { emitGardenEvent } from "../core/hooks.js";
import { vibrate, showToast, refreshHud } from "../ui/hud.js";
import { player, spawnBurst, pets, spawnHearts, roomState, setNamRoomSpeech } from "./entities.js";
import { isUiBlocking } from "../ui/overlays.js";
import { findNearestInteractive, getNextQuestId } from "./collision.js";
import { currentScene } from "./scene-state.js";
import { D, PET_LINES, PET_DIALOGS, TV_CHANNELS, AQUARIUM_LINES, NAM_ROOM_REACTIONS, ROOM_TOY_LINES, UI_TOASTS, THOUGHTS_COPY, POND_COPY, POND_QUOTES } from "../data/content.js";
import { ROOM_ACTORS, ROOM_TANK, ROOM_TOYS } from "../data/world.js";
import { openBuildingDialog, openTodolistDialog, openBookshelfDialog } from "../ui/dialogs.js";
import { openTelescopeViewer } from "../ui/telescope.js";
import { openSofaBoardGame } from "../ui/board-games.js";
import { openArcadeCabinet } from "../ui/arcade.js";
import { exitHouseToGarden, enterNamHouse } from "./scene.js";
import { openTreeGift } from "./tree-gift.js";
import { isNearPond, sitByPond, tossToPond } from "./pond.js";
import { getTimeState } from "../render/sky.js";
import { openFarewell } from "../ui/farewell.js";
import { openOldBox } from "../ui/old-box.js";
import { openThoughtRoom } from "../ui/thoughts.js";
import { pressYard } from "./snow-yard.js";
import { openSnowInvite, openSnowTalk } from "../ui/snowman.js";

const pondSaid = new Set(); // mỗi câu bên ao chỉ nói một lần trong lượt ghé

export function interactAquarium() {
  const line = AQUARIUM_LINES[roomState.aquariumFeedCount % AQUARIUM_LINES.length];
  roomState.aquariumFeedCount += 1;
  roomState.aquariumFeedAt = performance.now();
  // Drop visible golden fish food pellets inside the aquarium tank (ROOM_TANK)
  for (let i = 0; i < 6; i++) {
    roomState.aquariumPellets.push({
      x: ROOM_TANK.x + 4 + Math.random() * 24,
      y: ROOM_TANK.y + 1 + Math.random() * 3,
      vy: 6 + Math.random() * 5,
      life: 2.2 + Math.random() * 0.8
    });
  }
  SFX.nibble();
  vibrate(10);
  spawnBurst(ROOM_ACTORS.aquarium.x, ROOM_ACTORS.aquarium.y - 34, ["#7ce8ff", "#ffffff", "#ffe159", "#ff8c42"], 12);
  setNamRoomSpeech(NAM_ROOM_REACTIONS.aquarium, 3.2);
  emitGardenEvent("garden:fish-feed");
  showToast(line, 3600);
}

export function interactTv() {
  // Đổi kênh trước rồi mới đọc tên, để lời báo khớp với hình đang hiện trên màn hình.
  roomState.tvChannel = (roomState.tvChannel + 1) % TV_CHANNELS.length;
  const ch = TV_CHANNELS[roomState.tvChannel];
  emitGardenEvent("garden:tv-channel", { channel: roomState.tvChannel + 1 });
  SFX.tvSwitch();
  vibrate(8);
  spawnBurst(ROOM_ACTORS.tv.x, ROOM_ACTORS.tv.y - 24, ["#99d2ff", "#ffe26a", "#ff8fa3"], 8);
  setNamRoomSpeech(NAM_ROOM_REACTIONS.tv, 3.0);
  showToast(`📺 ${ch.name} — ${ch.desc}`, 4800);
}

// Bàn làm việc: ban đêm mở Căn phòng của những suy nghĩ, ban ngày Nam hẹn tối quay lại.
export function interactDesk() {
  if (getTimeState().nightFactor > 0.55) return openThoughtRoom();
  setNamRoomSpeech(THOUGHTS_COPY.daySpeech, 4);
  showToast(THOUGHTS_COPY.dayToast, 4200);
  SFX.pick();
}

// Món nhỏ trong phòng: hình tự cử động theo roomState.toys (render/room-props.js), Nam nói một câu.
function playToy(kind) {
  if (kind === "tree" && openTreeGift()) return;
  const count = roomState.toys[kind]?.count || 0, lines = ROOM_TOY_LINES[kind];
  roomState.toys[kind] = { at: performance.now() / 1000, count: count + 1 };
  setNamRoomSpeech(lines[count % lines.length], 3.4);
  emitGardenEvent("garden:room-toy", { toy: kind });
  vibrate(8);
  if (kind === "tree") SFX.wish();
  else SFX.pick();
  if (kind === "hearth") {
    const [l, , r, b] = ROOM_TOYS.hearth.box;
    spawnBurst((l + r) / 2, b - 14, ["#ff9a2e", "#ffe27a", "#e0451f"], 10);
  }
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
  showToast(UI_TOASTS.secretFound(secret.icon, secret.name, progress.secrets.length, secret.note), 4200);
  refreshHud();
}

export function interactNearby(target = findNearestInteractive()) {
  if (isUiBlocking()) return;
  if (!target) {
    if (currentScene === "room_home") {
      showToast(UI_TOASTS.roomHint, 3400);
    } else {
      const nextId = getNextQuestId();
      if (nextId) {
        showToast(UI_TOASTS.outdoorHint(D[nextId].name), 2600);
      }
    }
    return;
  }
  if (target.kind === "yard") {
    pressYard();
  } else if (target.kind === "snowtree") {
    openSnowInvite();
  } else if (target.kind === "snowman") {
    openSnowTalk();
  } else if (target.kind === "nam") {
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
  } else if (target.kind === "desk") {
    interactDesk();
  } else if (ROOM_TOYS[target.kind]) {
    playToy(target.kind);
  } else if (target.kind === "oldbox") {
    openOldBox();
  } else if (target.kind === "gate") {
    openFarewell();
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
    SFX.purr();
    vibrate(15);
    spawnHearts(cat.x, cat.y);
    if (cat.id === "muc" && Math.random() < 0.3) {
      emitGardenEvent("garden:cat-kiss");
      spawnHearts(player.x, player.y - 14);
      showToast(UI_TOASTS.mucKiss, 4000);
    } else {
      showToast(line, 4000);
    }
  } else if (target.kind === "seat") {
    sitByPond(target.seat);
    SFX.step("wood");
    vibrate(10);
    showToast(POND_QUOTES[getTimeState().period], 2200);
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
    vibrate(12);
    const line = ["firstVisit", action === "feed" ? "firstFeed" : "firstStone"].find((key) => !pondSaid.has(key));
    if (line) {
      pondSaid.add(line);
      showToast(POND_COPY[line], line === "firstVisit" ? 4800 : 2600);
    }
  }
}
