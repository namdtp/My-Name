import { OLD_BOX_ITEMS, OLD_BOX_COPY } from "../data/content.js";
import { SFX } from "../core/audio.js";
import { emitGardenEvent } from "../core/hooks.js";
import { drawBoxInside, BOX_PLACES } from "../render/old-box.js";
import { openMemoryRoom } from "./memory-room.js";

export function openOldBox() {
  const seen = new Set();
  let picked = null;
  const room = openMemoryRoom({
    kind: "oldbox", title: OLD_BOX_COPY.title, width: 240, height: 150, scale: 3, label: OLD_BOX_COPY.sceneLabel,
    draw: (g, time) => drawBoxInside(g, time, picked)
  });
  if (!room) return;
  emitGardenEvent("garden:old-box");

  function lid() {
    picked = null;
    room.spots.hidden = false;
    room.screen(OLD_BOX_COPY.introTitle, seen.size === OLD_BOX_ITEMS.length ? OLD_BOX_COPY.allSeen : OLD_BOX_COPY.introText);
  }

  function pick(item) {
    picked = item.id;
    seen.add(item.id);
    emitGardenEvent("garden:old-box-item", { item: item.id });
    room.spots.hidden = true;
    SFX.page();
    room.screen(item.name, item.memory, [[OLD_BOX_COPY.putBackBtn, lid]]);
  }

  for (const item of OLD_BOX_ITEMS) {
    const [x, y] = BOX_PLACES[item.id];
    room.spot(x - 30, y - 24, 60, 48, "", () => pick(item)).setAttribute("aria-label", item.name);
  }
  lid();
}
