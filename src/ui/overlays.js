import { dialogOpen } from "./dialogs.js";
import { telescopeOpen } from "./telescope.js";
import { setupOpen, loadingActive } from "./customizer.js";
import { sceneFade } from "../game/scene-state.js";

export function isUiBlocking() {
  return dialogOpen || telescopeOpen || setupOpen || loadingActive || sceneFade.active;
}
