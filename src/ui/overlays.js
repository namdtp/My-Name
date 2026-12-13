import { pondRoom } from "./pond.js";
import { gardenRoom } from "./garden.js";
import { barRoom } from "./bar.js";
import { dialogOpen } from "./dialogs.js";
import { telescopeOpen } from "./telescope.js";
import { boardGameOpen } from "./board-games.js";
import { arcadeOpen } from "./arcade.js";
import { setupOpen, loadingActive } from "./customizer.js";
import { sceneFade } from "../game/scene-state.js";

export function isUiBlocking() {
  return gardenRoom.open || barRoom.open || pondRoom.open || dialogOpen || telescopeOpen || boardGameOpen || arcadeOpen || setupOpen || loadingActive || sceneFade.active;
}
