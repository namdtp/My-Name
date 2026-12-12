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
import {
  dialogOpen,
  closeModal,
  openBuildingDialog,
  openTodolistDialog,
  openBookshelfDialog,
  openEndingDialog,
  dlgBody
} from "../ui/dialogs.js";
import { keys, bindJoystick } from "./controls.js";
import { player, pet } from "./entities.js";
import { interactNearby, collectSecret } from "./interactions.js";
import { QUEST_ORDER, SECRETS, D } from "../data/content.js";
import {
  walkToNamInside,
  isSegmentClear,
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
        if (Math.hypot(player.x - tx, player.y - ty) <= 14) {
          if (onArrive) onArrive();
          return;
        }
        const pts = isSegmentClear(player.x, player.y, tx, ty)
          ? [{ x: tx, y: ty }]
          : [{ x: 140, y: 196 }, { x: tx, y: ty }];
        setTargetWaypoints(pts, onArrive);
        player.tapPulse = { x: pulseX, y: pulseY, life: 0.45 };
      }

      // 1. Tap on NPC Nam / desk
      if (Math.hypot(rx - ROOM_ACTORS.nam.x, ry - (ROOM_ACTORS.nam.y - 12)) <= 30 || (rx >= 68 && rx <= 134 && ry >= 94 && ry <= 146)) {
        walkToNamInside();
        return;
      }
      // 2. Tap on Nam's Todolist Corkboard on back wall
      if (rx >= 136 && rx <= 166 && ry >= 66 && ry <= 122) {
        walkInRoomTo(ROOM_ACTORS.todolist.standX, ROOM_ACTORS.todolist.standY, () => openTodolistDialog(), 151, 88);
        return;
      }
      // 3. Tap on Center Bookshelf (random wisdom quote)
      if (rx >= 167 && rx <= 213 && ry >= 68 && ry <= 139) {
        walkInRoomTo(ROOM_ACTORS.bookshelf.standX, ROOM_ACTORS.bookshelf.standY, () => openBookshelfDialog(), 190, 108);
        return;
      }
      // 4. Tap on Telescope (interactive starry sky viewer)
      if (Math.hypot(rx - ROOM_ACTORS.telescope.x, ry - (ROOM_ACTORS.telescope.y - 10)) <= 22) {
        walkInRoomTo(ROOM_ACTORS.telescope.standX, ROOM_ACTORS.telescope.standY, () => openTelescopeViewer(), ROOM_ACTORS.telescope.x, ROOM_ACTORS.telescope.y);
        return;
      }
      // 5. Tap on Wardrobe Mirror
      if (rx >= 40 && rx <= 68 && ry >= 154 && ry <= 208) {
        walkInRoomTo(ROOM_ACTORS.mirror.standX, ROOM_ACTORS.mirror.standY, () => openSetupScreen(true), ROOM_ACTORS.mirror.standX, ROOM_ACTORS.mirror.standY);
        return;
      }
      // 6. Tap on Bottom Sunlit Brick Exit Doorway
      if (rx >= 130 && rx <= 190 && ry >= 250 && ry <= 312) {
        walkInRoomTo(ROOM_ACTORS.exit.standX, ROOM_ACTORS.exit.standY, () => exitHouseToGarden());
        return;
      }
      // 7. Tap open floor inside room -> walk there
      const tx = Math.max(54, Math.min(220, rx));
      const ty = Math.max(136, Math.min(244, ry));
      player.target = { x: tx, y: ty, onArrive: null };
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
      if (loadingActive || dialogOpen || telescopeOpen || sceneFade.active) return;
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
