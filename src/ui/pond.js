import { POND_COPY as copy } from "../data/content.js";
import { isNearPond } from "../game/pond.js";
import { isMobileView } from "../core/layout.js";

const group = document.getElementById("pond-actions");
const feed = document.getElementById("pond-feed");
const stone = document.getElementById("pond-stone");
const controls = document.querySelector(".mobile-controls");
const actionButton = document.getElementById("btn-action");
const stage = document.getElementById("stage-wrap");

export function bindPondActions(onAction) {
  group.setAttribute("aria-label", copy.title);
  feed.querySelector("span").textContent = copy.feed;
  stone.querySelector("span").textContent = copy.stone;
  feed.onclick = () => onAction("feed");
  stone.onclick = () => onAction("stone");
}

// Keep the same buttons in reach while a cat walks past or the camera pans.
export function syncPondActions(blocked, primary) {
  const show = !blocked && isNearPond();
  if (show) {
    const parent = isMobileView ? controls : stage;
    if (group.parentElement !== parent) parent.insertBefore(group, isMobileView ? actionButton : null);
    if (stone.hasAttribute("aria-keyshortcuts") !== primary) {
      if (primary) stone.setAttribute("aria-keyshortcuts", "E");
      else stone.removeAttribute("aria-keyshortcuts");
    }
  }
  if (group.hidden !== !show) group.hidden = !show;
}
