import { POND_COPY as copy } from "../data/content.js";
import { bindTouchAction } from "../game/controls.js";
import { isMobileView } from "../core/layout.js";

const hint = document.getElementById("pond-hint");
const nearby = document.getElementById("pond-nearby");
const stoneLabel = document.getElementById("pond-stone-label");
const mobileFeed = document.getElementById("btn-feed");

export function bindPondActions(onFeed) {
  mobileFeed.querySelector(".btn-sub").textContent = copy.feed;
  document.getElementById("pond-feed-label").textContent = copy.feed;
  stoneLabel.textContent = copy.stone;
  bindTouchAction(mobileFeed, onFeed);
}

export function syncPondActions(show, otherTarget, action) {
  const hideFeed = !show || !isMobileView;
  const hideHint = !show || isMobileView;
  if (mobileFeed.hidden !== hideFeed) mobileFeed.hidden = hideFeed;
  if (hint.hidden !== hideHint) hint.hidden = hideHint;
  if (!hideHint) {
    if (stoneLabel.textContent !== action) stoneLabel.textContent = action;
    const extra = otherTarget ? "Space · " + otherTarget.label : "";
    if (nearby.textContent !== extra) nearby.textContent = extra;
  }
}
