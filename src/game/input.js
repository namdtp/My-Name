import {
  loadingActive,
  setupOpen,
  setupAllowCancel,
  closeSetupScreen,
  openSetupScreen
} from "../ui/customizer.js";
import { sceneFade, currentScene } from "./scene-state.js";
import { ambientPopOpen, setAmbientPopOpen } from "../ui/sound-controls.js";
import { telescopeOpen, closeTelescopeViewer, openTelescopeViewer } from "../ui/telescope.js";
import { boardGameOpen, closeSofaBoardGame, openSofaBoardGame } from "../ui/board-games.js";
import {
  dialogOpen,
  closeModal,
  openBuildingDialog,
  openTodolistDialog,
  openBookshelfDialog,
  openPianoDialog,
  openEndingDialog,
  dlgBody
} from "../ui/dialogs.js";
import { keys, bindJoystick } from "./controls.js";
import { player, pet } from "./entities.js";
import { interactNearby, collectSecret, interactAquarium, interactTv } from "./interactions.js";
import { QUEST_ORDER, SECRETS, D } from "../data/content.js";
import {
  walkToNamInside,
  buildRoomWaypoints,
  setTargetWaypoints,
  buildOutdoorWaypoints,
  walkToBuilding
} from "./navigation.js";
import { enterNamHouse, exitHouseToGarden } from "./scene.js";
import { isUiBlocking } from "../ui/overlays.js";
import {
  btnAction,
  btnAvatar,
  sceneExitBtn,
  btnProgress,
  showToast,
  questBar,
  vibrate
} from "../ui/hud.js";
import { gameCanvas } from "../core/canvas.js";
import { camera } from "../core/layout.js";
import { getRoomDrawOffset } from "../render/interior.js";
import { ROOM_ACTORS, WORLD_W, WORLD_H, BUILDINGS, TILE } from "../data/world.js";
import { progress } from "../core/profile.js";
import { SFX } from "../core/audio.js";
import { getNextQuestId } from "./collision.js";

function openShortcut(id) {
  if (!id) return;
  if (id === "home") {
    if (currentScene === "room_home") walkToNamInside();
    else enterNamHouse();
  } else if (currentScene === "room_home") {
    exitHouseToGarden(() => openBuildingDialog(id));
  } else {
    openBuildingDialog(id);
  }
}

export function bindInput() {
  window.addEventListener("keydown", (e) => {
    if (loadingActive || sceneFade.active) return;

    if (e.key === "Escape" && ambientPopOpen) {
      e.preventDefault();
      setAmbientPopOpen(false);
      return;
    }

    if (boardGameOpen) {
      if (e.key === "Escape") {
        e.preventDefault();
        closeSofaBoardGame();
      }
      return;
    }

    if (telescopeOpen) {
      if (e.key === "Escape") {
        e.preventDefault();
        closeTelescopeViewer();
      }
      return;
    }

    if (setupOpen) {
      if (e.key === "Escape" && setupAllowCancel) {
        e.preventDefault();
        closeSetupScreen(false);
      }
      return;
    }

    // Never intercept typing when focused on any input field
    const tag = e.target && e.target.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA") return;

    if (dialogOpen) {
      if (e.key === "Escape") {
        e.preventDefault();
        closeModal();
      }
      return;
    }

    const k = e.key.toLowerCase();
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", "w", "a", "s", "d"].includes(k)) {
      keys[k] = true;
      player.target = null;
    } else if (k === "e" || k === "enter" || k === " ") {
      e.preventDefault();
      interactNearby();
    } else if (["1", "2", "3", "4", "5"].includes(k)) {
      const id = QUEST_ORDER[Number(k) - 1];
      openShortcut(id);
    }
  });

  window.addEventListener("keyup", (e) => {
    keys[e.key.toLowerCase()] = false;
  });

  bindJoystick();

  // Action A button (supports multi-touch alongside joystick!)
  btnAction.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    interactNearby();
  });

  // Tap / click directly on game canvas (scene-aware!)
  gameCanvas.addEventListener("pointerdown", (e) => {
    if (isUiBlocking()) return;
    const rect = gameCanvas.getBoundingClientRect();
    const sx = ((e.clientX - rect.left) / rect.width) * camera.w;
    const sy = ((e.clientY - rect.top) / rect.height) * camera.h;

    if (currentScene === "room_home") {
      const { ox, oy } = getRoomDrawOffset();
      const rx = sx - ox;
      const ry = sy - oy;
      if (rx < 28 || rx > 292 || ry < 8 || ry > 314) return;

      function walkInRoomTo(tx, ty, onArrive, pulseX = tx, pulseY = ty) {
        if (Math.hypot(player.x - tx, player.y - ty) <= 16) {
          if (onArrive) onArrive();
          return;
        }
        const pts = buildRoomWaypoints(player.x, player.y, tx, ty);
        setTargetWaypoints(pts, onArrive);
        player.tapPulse = { x: pulseX, y: pulseY, life: 0.45 };
      }

      // 1. Tap on Nam's Todolist Corkboard (wall above left side of desk)
      if (rx >= 44 && rx <= 69 && ry >= 66 && ry <= 104) {
        walkInRoomTo(ROOM_ACTORS.todolist.standX, ROOM_ACTORS.todolist.standY, () => openTodolistDialog(), 57, 84);
        return;
      }
      // 2. Tap on NPC Nam / work desk
      if (Math.hypot(rx - ROOM_ACTORS.nam.x, ry - (ROOM_ACTORS.nam.y - 12)) <= 24 || (rx >= 44 && rx <= 108 && ry >= 92 && ry <= 146)) {
        walkToNamInside();
        return;
      }
      // 3. Tap on Window or Telescope placed right at the window
      if (rx >= 114 && rx <= 168 && ry >= 65 && ry <= 138) {
        walkInRoomTo(ROOM_ACTORS.telescope.standX, ROOM_ACTORS.telescope.standY, () => openTelescopeViewer(), ROOM_ACTORS.telescope.x, ROOM_ACTORS.telescope.y - 10);
        return;
      }
      // 4. Tap on Tidy Bookshelf (random wisdom quote)
      if (rx >= 174 && rx <= 220 && ry >= 64 && ry <= 138) {
        walkInRoomTo(ROOM_ACTORS.bookshelf.standX, ROOM_ACTORS.bookshelf.standY, () => openBookshelfDialog(), 197, 106);
        return;
      }
      // 5. Tap on Illuminated Aquarium (watch & feed fish)
      if (rx >= 224 && rx <= 278 && ry >= 82 && ry <= 140) {
        walkInRoomTo(ROOM_ACTORS.aquarium.standX, ROOM_ACTORS.aquarium.standY, () => interactAquarium(), 251, 104);
        return;
      }
      // 6. Tap on Upright Piano (mini playable piano)
      if (rx >= 42 && rx <= 94 && ry >= 182 && ry <= 234) {
        walkInRoomTo(ROOM_ACTORS.piano.standX, ROOM_ACTORS.piano.standY, () => openPianoDialog(), 68, 204);
        return;
      }
      // 7. Tap on Sofa / Chess Coffee Table -> sit on sofa & play Chess or Caro with Nam!
      if (rx >= 140 && rx <= 202 && ry >= 170 && ry <= 220) {
        walkInRoomTo(ROOM_ACTORS.sofa.standX, ROOM_ACTORS.sofa.standY, () => openSofaBoardGame(), 171, 194);
        return;
      }
      // 8. Tap on TV Console -> switch cozy pixel TV channel
      if (rx >= 224 && rx <= 276 && ry >= 172 && ry <= 216) {
        walkInRoomTo(ROOM_ACTORS.tv.standX, ROOM_ACTORS.tv.standY, () => interactTv(), 250, 188);
        return;
      }
      // 9. Tap on Bottom Sunlit Brick Exit Doorway
      if (rx >= 130 && rx <= 190 && ry >= 250 && ry <= 312) {
        walkInRoomTo(ROOM_ACTORS.exit.standX, ROOM_ACTORS.exit.standY, () => exitHouseToGarden());
        return;
      }
      // 10. Tap open floor inside room -> walk there smartly
      const tx = Math.max(52, Math.min(266, rx));
      const ty = Math.max(146, Math.min(246, ry));
      const pts = buildRoomWaypoints(player.x, player.y, tx, ty);
      setTargetWaypoints(pts, null);
      player.tapPulse = { x: tx, y: ty, life: 0.45 };
      return;
    }

    const wx = Math.max(16, Math.min(WORLD_W - 16, camera.x + sx));
    const wy = Math.max(36, Math.min(WORLD_H - 14, camera.y + sy));

    // 1. Tap on secret item
    for (const s of SECRETS) {
      if (!progress.secrets.includes(s.id) && Math.hypot(wx - s.x, wy - s.y) <= 22) {
        player.target = { x: s.x, y: s.y, onArrive: () => collectSecret(s) };
        player.tapPulse = { x: s.x, y: s.y, life: 0.45 };
        return;
      }
    }
    // 2. Tap on pet Mướp
    if (Math.hypot(wx - pet.x, wy - pet.y) <= 24) {
      player.target = {
        x: pet.x,
        y: pet.y + 12,
        onArrive: () => interactNearby()
      };
      player.tapPulse = { x: pet.x, y: pet.y, life: 0.45 };
      return;
    }
    // 3. Tap on any building or pond
    for (const b of BUILDINGS) {
      const x0 = b.tx * TILE;
      const y0 = b.ty * TILE;
      const x1 = x0 + b.tw * TILE;
      const y1 = y0 + b.th * TILE;
      if (wx >= x0 - 6 && wx <= x1 + 6 && wy >= y0 - 12 && wy <= y1 + 8) {
        const pts = buildOutdoorWaypoints(player.x, player.y, b.doorX, b.doorY, b.id);
        setTargetWaypoints(pts, () => (b.isPond ? interactNearby() : b.id === "home" ? enterNamHouse() : openBuildingDialog(b.id)));
        return;
      }
    }
    // 4. Tap open ground -> walk there
    player.target = { x: wx, y: wy, onArrive: null };
    player.tapPulse = { x: wx, y: wy, life: 0.45 };
  });

  if (btnAvatar) {
    btnAvatar.addEventListener("click", () => {
      if (loadingActive || dialogOpen || telescopeOpen || boardGameOpen || sceneFade.active) return;
      SFX.pick();
      openSetupScreen(true);
    });
  }

  if (sceneExitBtn) {
    sceneExitBtn.addEventListener("click", () => {
      if (isUiBlocking() || currentScene !== "room_home") return;
      exitHouseToGarden();
    });
  }

  btnProgress.addEventListener("click", () => {
    if (loadingActive || setupOpen) return;
    if (progress.visited.length >= QUEST_ORDER.length) {
      openEndingDialog();
    } else {
      const nextId = getNextQuestId();
      showToast(`Đã ghé ${progress.visited.length}/5 góc · Tiếp theo: ${D[nextId].name} ${D[nextId].por}`, 2600);
    }
  });

  questBar.addEventListener("click", () => {
    if (isUiBlocking()) return;
    if (currentScene === "room_home" && !progress.visited.includes("home")) {
      vibrate(10);
      walkToNamInside();
      showToast("👋 Đang lại bàn làm việc gặp Nam...", 1800);
      return;
    }
    const nextId = getNextQuestId();
    if (nextId) {
      vibrate(10);
      walkToBuilding(nextId);
      showToast(`🧭 Đang đi tới ${D[nextId].name}...`, 1800);
    } else {
      openEndingDialog();
    }
  });

  document.querySelectorAll(".shortcut[data-go]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (isUiBlocking()) return;
      const id = btn.getAttribute("data-go");
      openShortcut(id);
    });
  });

  document.querySelectorAll(".m-nav-btn[data-go]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (isUiBlocking()) return;
      const id = btn.getAttribute("data-go");
      if (!id || !D[id]) return;
      vibrate(10);
      walkToBuilding(id);
      showToast(`🧭 Đi tới ${D[id].name} ${D[id].por}`, 1600);
    });
  });

  dlgBody.addEventListener("click", (event) => {
    const next = event.target.closest("[data-walk-next]");
    if (!next) return;
    closeModal();
    walkToBuilding(next.dataset.walkNext);
  });
}
