import { barRoom } from "./bar.js";
import { dialogOpen } from "./dialogs.js";
import { telescopeOpen } from "./telescope.js";
import { boardGameOpen } from "./board-games.js";
import { setupOpen, loadingActive } from "./customizer.js";
import { sceneFade } from "../game/scene-state.js";

export function isUiBlocking() {
  return barRoom.open || dialogOpen || telescopeOpen || boardGameOpen || setupOpen || loadingActive || sceneFade.active;
}
