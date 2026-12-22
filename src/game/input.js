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
import { arcadeOpen, openArcadeCabinet, handleArcadeKeydown } from "../ui/arcade.js";
import {
  dialogOpen,
  closeModal,
  openBuildingDialog,
  openTodolistDialog,
  openBookshelfDialog,
  openEndingDialog,
  dlgBody
} from "../ui/dialogs.js";
import { keys, bindJoystick, bindTouchAction } from "./controls.js";
import { player, pets, namNpc } from "./entities.js";
import { interactNearby, collectSecret, interactAquarium, interactTv } from "./interactions.js";
import { QUEST_ORDER, SECRETS, D, POND_QUOTES, UI_TOASTS } from "../data/content.js";
import {
  walkToNamInside,
  buildRoomWaypoints,
  setTargetWaypoints,
  buildOutdoorWaypoints,
  walkToBuilding
} from "./navigation.js";
import { enterNamHouse, exitHouseToGarden } from "./scene.js";
import { isUiBlocking, trapFocusIn } from "../ui/overlays.js";
import {
  btnAction,
  btnAvatar,
  sceneExitBtn,
  btnProgress,
  showToast
} from "../ui/hud.js";
import { gameCanvas } from "../core/canvas.js";
import { camera } from "../core/layout.js";
import { getRoomDrawOffset } from "../render/interior.js";
import { bindPondActions } from "../ui/pond.js";
import { isNearPond, sitByPond } from "./pond.js";
import { getTimeState } from "../render/sky.js";
import { atParasol, pondDistance, POND, ROOM_ACTORS, GATE, WORLD_W, WORLD_H, BUILDINGS, TILE } from "../data/world.js";
import { memoryRoom } from "../ui/memory-room.js";
import { oldBox } from "./old-box.js";
import { gardenRoom } from "../ui/garden.js";
import { barRoom } from "../ui/bar.js";
import { progress } from "../core/profile.js";
import { SFX } from "../core/audio.js";
import { getNextQuestId } from "./collision.js";

function openShortcut(id) {
  if (!id) return;
  player.target = null;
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
  bindPondActions(() => interactNearby({ kind: "pond", action: "feed" }));
  window.addEventListener("keydown", (e) => {
    if (gardenRoom.open || barRoom.open || memoryRoom.open || loadingActive || sceneFade.active) return;

    if (e.key === "Escape" && ambientPopOpen) {
      e.preventDefault();
      setAmbientPopOpen(false);
      return;
    }

    if (arcadeOpen) {
      if (e.key === "Tab") {
        trapFocusIn(document.getElementById("arcade-modal"), e);
        return;
      }
      handleArcadeKeydown(e);
      return;
    }

    if (boardGameOpen) {
      if (e.key === "Tab") {
        trapFocusIn(document.getElementById("boardgame-modal"), e);
        return;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        closeSofaBoardGame();
      }
      return;
    }

    if (telescopeOpen) {
      if (e.key === "Tab") {
        trapFocusIn(document.getElementById("sky-modal"), e);
        return;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        closeTelescopeViewer();
      }
      return;
    }

    if (setupOpen) {
      if (e.key === "Tab") {
        trapFocusIn(document.getElementById("setup-form"), e);
        return;
      }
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
      if (e.key === "Tab") {
        trapFocusIn(document.getElementById("dialog"), e);
        return;
      }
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
    } else if ((k === "f" || k === "e") && isNearPond() && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      interactNearby({ kind: "pond", action: k === "f" ? "feed" : "stone" });
    } else if (k === "e" || k === "enter" || k === " ") {
      if (k !== "e" && e.target.closest?.("#btn-feed, #btn-action")) return;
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
  bindTouchAction(btnAction, () => {
    if (isNearPond()) interactNearby({ kind: "pond", action: "stone" });
    else interactNearby();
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
      if (rx < 16 || rx > 306 || ry < 22 || ry > 298) return;

      function walkInRoomTo(tx, ty, onArrive, pulseX = tx, pulseY = ty) {
        if (Math.hypot(player.x - tx, player.y - ty) <= 18) {
          if (onArrive) onArrive();
          return;
        }
        const pts = buildRoomWaypoints(player.x, player.y, tx, ty);
        setTargetWaypoints(pts, onArrive);
        player.tapPulse = { x: pulseX, y: pulseY, life: 0.45 };
      }

      const box = oldBox.spot;
      if (box?.scene === "room_home" && Math.abs(rx - box.x) <= 16 && ry >= box.y - 20 && ry <= box.y + 8) {
        walkInRoomTo(box.x, box.y, () => interactNearby({ kind: "oldbox" }));
        return;
      }
      // 1. Tap on Tall Left Bookshelf (random wisdom quote)
      if (rx >= 24 && rx <= 49 && ry >= 52 && ry <= 118) {
        walkInRoomTo(ROOM_ACTORS.bookshelf.standX, ROOM_ACTORS.bookshelf.standY, () => openBookshelfDialog(), 36, 86);
        return;
      }
      // 2. Tap on Window or Telescope placed right at window
      if (rx >= 52 && rx <= 104 && ry >= 40 && ry <= 118) {
        walkInRoomTo(ROOM_ACTORS.telescope.standX, ROOM_ACTORS.telescope.standY, () => openTelescopeViewer(), ROOM_ACTORS.telescope.x, ROOM_ACTORS.telescope.y - 10);
        return;
      }
      // 3. Tap on Nam's Todolist Board on sage wall above Sofa
      if (rx >= 143 && rx <= 172 && ry >= 37 && ry <= 77) {
        walkInRoomTo(ROOM_ACTORS.todolist.standX, ROOM_ACTORS.todolist.standY, () => openTodolistDialog(), 157, 56);
        return;
      }
      // 4. Tap on Back-Wall Sofa or Center Chess Coffee Table -> sit on sofa & play Chess/Caro with Nam!
      if ((rx >= 110 && rx <= 194 && ry >= 82 && ry <= 124) || (rx >= 122 && rx <= 184 && ry >= 156 && ry <= 190)) {
        walkInRoomTo(ROOM_ACTORS.sofa.standX, ROOM_ACTORS.sofa.standY, () => openSofaBoardGame(), 152, 108);
        return;
      }
      // 5. Tap on Illuminated Aquarium (feed the fish!)
      if (rx >= 212 && rx <= 254 && ry >= 60 && ry <= 120) {
        walkInRoomTo(ROOM_ACTORS.aquarium.standX, ROOM_ACTORS.aquarium.standY, () => interactAquarium(), 233, 82);
        return;
      }
      // 6. Tap on Lower-Left Retro Arcade Cabinet -> play Tetris or Whack-a-Mole!
      if (rx >= 24 && rx <= 70 && ry >= 206 && ry <= 270) {
        walkInRoomTo(ROOM_ACTORS.arcade.standX, ROOM_ACTORS.arcade.standY, () => openArcadeCabinet(), 48, 236);
        return;
      }
      // 6b. Tap on Nam's work desk (night: room of thoughts)
      if (rx >= 24 && rx <= 75 && ry >= 134 && ry <= 186) {
        walkInRoomTo(ROOM_ACTORS.desk.standX, ROOM_ACTORS.desk.standY, () => interactNearby({ kind: "desk" }), 46, 160);
        return;
      }
      // 7. Tap on Bottom Back-Facing TV -> switch between 3 channels
      if (rx >= 120 && rx <= 186 && ry >= 218 && ry <= 276) {
        walkInRoomTo(ROOM_ACTORS.tv.standX, ROOM_ACTORS.tv.standY, () => interactTv(), 153, 236);
        return;
      }
      // 8. Tap on Right Entryway Vestibule welcome mat -> return to garden
      if (rx >= 260 && rx <= 304 && ry >= 166 && ry <= 214) {
        walkInRoomTo(ROOM_ACTORS.exit.standX, ROOM_ACTORS.exit.standY, () => exitHouseToGarden(), 286, 192);
        return;
      }
      // 9. Tap directly on following NPC Nam (checked after furniture so Nam never blocks area taps)
      if (Math.hypot(rx - namNpc.x, ry - (namNpc.y - 12)) <= 16) {
        walkToNamInside();
        return;
      }
      // 10. Tap open floor inside living room
      const tx = Math.max(30, Math.min(286, rx));
      const ty = Math.max(122, Math.min(282, ry));
      const pts = buildRoomWaypoints(player.x, player.y, tx, ty);
      setTargetWaypoints(pts, null);
      player.tapPulse = { x: tx, y: ty, life: 0.45 };
      return;
    }

    const wx = Math.max(16, Math.min(WORLD_W - 16, camera.x + sx));
    const wy = Math.max(36, Math.min(WORLD_H - 14, camera.y + sy));

    // 0. Tap on the old box or the farewell gate
    const box = oldBox.spot;
    if (box?.scene === "outdoor_farm" && Math.abs(wx - box.x) <= 18 && wy >= box.y - 22 && wy <= box.y + 10) {
      setTargetWaypoints(buildOutdoorWaypoints(player.x, player.y, box.x, box.y + 4, "oldbox"), () => interactNearby({ kind: "oldbox" }));
      return;
    }
    if (Math.abs(wx - GATE.x) <= 32 && wy >= GATE.y - 48) {
      if (Math.hypot(player.x - GATE.doorX, player.y - GATE.doorY) <= 26) interactNearby({ kind: "gate" });
      else setTargetWaypoints(buildOutdoorWaypoints(player.x, player.y, GATE.doorX, GATE.doorY, "gate"), () => interactNearby({ kind: "gate" }));
      return;
    }
    // 1. Tap on secret item
    for (const s of SECRETS) {
      if (!progress.secrets.includes(s.id) && Math.hypot(wx - s.x, wy - s.y) <= 22) {
        setTargetWaypoints(buildOutdoorWaypoints(player.x, player.y, s.x, s.y, s.id), () => collectSecret(s));
        return;
      }
    }
    // 2. Tap on any of the 3 garden cats (Sữa, Mực, Husky)
    let tappedCat = null;
    let tappedDist = 24;
    for (const cat of pets) {
      const d = Math.hypot(wx - cat.x, wy - cat.y);
      if (d <= tappedDist) {
        tappedDist = d;
        tappedCat = cat;
      }
    }
    if (tappedCat) {
      player.target = {
        // Keep following the chosen cat even as it moves past another interaction.
        get x() { return tappedCat.x; },
        get y() { return tappedCat.y + 12; },
        onArrive: () => interactNearby({ kind: "pet", pet: tappedCat })
      };
      player.tapPulse = { x: tappedCat.x, y: tappedCat.y, life: 0.45 };
      return;
    }
    // 3. Route to the selected chair or the north bank.
    const chair = atParasol(wx, wy);
    if (chair || pondDistance(wx, wy) <= 9) {
      const seat = wx < (POND.seats[0] + POND.seats[1]) / 2 ? 0 : 1;
      const tx = chair ? POND.seats[seat] : POND.doorX;
      const ty = chair ? POND.seatY : POND.doorY;
      const arrive = () => {
        if (!chair) return interactNearby({ kind: "pond", aim: { x: wx, y: wy } });
        sitByPond(seat);
        showToast(POND_QUOTES[getTimeState().period], 2200);
      };
      if (chair ? Math.hypot(player.x - tx, player.y - ty) < 6 : isNearPond()) arrive();
      else setTargetWaypoints(buildOutdoorWaypoints(player.x, player.y, tx, ty, "pond"), arrive);
      return;
    }
    // 4. Other buildings
    for (const b of BUILDINGS) {
      if (b.isPond) continue;
      const x0 = b.tx * TILE;
      const y0 = b.ty * TILE;
      const x1 = x0 + b.tw * TILE;
      const y1 = y0 + b.th * TILE;
      if (wx >= x0 - 6 && wx <= x1 + 6 && wy >= y0 - 12 && wy <= y1 + 8) {
        const pts = buildOutdoorWaypoints(player.x, player.y, b.doorX, b.doorY, b.id);
        setTargetWaypoints(pts, () => (b.id === "home" ? enterNamHouse() : openBuildingDialog(b.id)));
        return;
      }
    }
    // 5. Tap open ground -> walk there
    player.target = { x: wx, y: wy, onArrive: null };
    player.tapPulse = { x: wx, y: wy, life: 0.45 };
  });

  if (btnAvatar) {
    btnAvatar.addEventListener("click", () => {
      if (isUiBlocking()) return;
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
    if (isUiBlocking()) return;
    if (progress.visited.length >= QUEST_ORDER.length) {
      openEndingDialog();
    } else {
      const nextId = getNextQuestId();
      if (!nextId) return;
      const left = QUEST_ORDER.length - progress.visited.length;
      showToast(UI_TOASTS.progressHint(progress.visited.length, left, D[nextId].name, D[nextId].por), 3000);
    }
  });

  gardenRoom.addEventListener("garden:next", event => walkToBuilding(event.detail));
  barRoom.addEventListener("bar:next", event => walkToBuilding(event.detail));

  dlgBody.addEventListener("click", (event) => {
    const next = event.target.closest("[data-walk-next]");
    if (!next) return;
    closeModal();
    walkToBuilding(next.dataset.walkNext);
  });
}
