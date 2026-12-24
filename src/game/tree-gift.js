// Mở quà dưới cây thông: nắp hộp bật ra, pháo giấy, chuông, rồi Nam đi tới ôm khách một cái.
// Trạng thái ở roomState.gift; khung giờ ở santa-wishes.js; hình vẽ ở render/room-props.js và render/interior.js.
import { REDUCED_MOTION, ROOM_TOYS } from "../data/world.js";
import { TREE_GIFT_COPY } from "../data/content.js";
import { SFX } from "../core/audio.js";
import { emitGardenEvent } from "../core/hooks.js";
import { vibrate } from "../ui/hud.js";
import { isBlocked } from "./collision.js";
import { buildRoomWaypoints } from "./navigation.js";
import { player, namNpc, roomState, setNamRoomSpeech, spawnBurst, spawnHearts } from "./entities.js";
import { giftPhase } from "./santa-wishes.js";

const GAP = 13;       // khoảng cách hai người lúc ôm
const HOLD = 3.2;     // giây ôm
const WALK = 108;     // tốc độ Nam đi tới
const COLORS = ["#ffd247", "#e0454f", "#5ab8ff", "#ffffff", "#7fd06a"];
const { gift } = roomState;

function moveTo(step) {
  gift.step = step;
  gift.t = 0;
}

/** Chạm vào cây. Trả về false khi chưa tới giờ, để cây lắc hộp quà như thường. */
export function openTreeGift() {
  const phase = giftPhase();
  if (gift.step) return true;
  if (phase === "before") return false;
  emitGardenEvent("garden:room-toy", { toy: "tree" });
  if (phase === "after") {
    setNamRoomSpeech(TREE_GIFT_COPY.after, 4);
    SFX.pick();
    return true;
  }
  if (gift.openedAt === Infinity) {
    gift.openedAt = performance.now() / 1000;
    SFX.treeGift();
    vibrate(25);
    if (!REDUCED_MOTION) {
      const [l, , r, b] = ROOM_TOYS.tree.box;
      for (const x of [l + 9, (l + r) / 2, r - 7]) spawnBurst(x, b - 14, COLORS, 16);
    }
  } else {
    SFX.wish();
    vibrate(8);
  }
  setNamRoomSpeech(gift.hugs ? TREE_GIFT_COPY.again : TREE_GIFT_COPY.come, 6);
  moveTo("wait");
  return true;
}

// Nam đi tới bên cạnh khách, ưu tiên phía không vướng đồ.
function comeCloser() {
  const free = (side) => !isBlocked(player.x + side * GAP, player.y);
  gift.side = free(1) || !free(-1) ? 1 : -1;
  gift.x = player.x;
  gift.y = player.y;
  namNpc.goal = null;
  namNpc.path = buildRoomWaypoints(namNpc.x, namNpc.y, player.x + gift.side * GAP, player.y);
  moveTo("come");
}

// Đi hết các điểm nối, không dừng vì va chạm: đường đã được dò sẵn nên Nam luôn tới nơi.
function walkPath(dt) {
  let left = WALK * dt;
  while (left > 0 && namNpc.path.length) {
    const { x, y } = namNpc.path[0], dx = x - namNpc.x, dy = y - namNpc.y, d = Math.hypot(dx, dy);
    if (d <= left) {
      Object.assign(namNpc, { x, y });
      namNpc.path.shift();
    } else {
      namNpc.x += dx / d * left;
      namNpc.y += dy / d * left;
      namNpc.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? "left" : "right") : (dy < 0 ? "up" : "down");
    }
    left -= d;
  }
  namNpc.moving = namNpc.path.length > 0;
  if (namNpc.moving) namNpc.walkPhase += dt;
  return !namNpc.moving;
}

/** Gọi mỗi nhịp trong phòng. Trả về true khi cái ôm đang điều khiển Nam. */
export function updateHug(dt, blocked) {
  if (!gift.step) return false;
  gift.t += dt;
  const waiting = gift.step === "wait";
  const [tx, ty] = ROOM_TOYS.tree.pt;
  // Khách bỏ đi, ngồi xuống hay mở hộp thoại thì thôi; điều khiển không bao giờ bị khóa.
  const left = waiting
    ? Math.hypot(player.x - tx, player.y - ty) > 44
    : player.moving || player.target || Math.hypot(player.x - gift.x, player.y - gift.y) > 3;
  if (blocked || player.seatedOnSofa || left) {
    gift.step = "";
    namNpc.path.length = 0;
    namNpc.speechTimer = Math.min(namNpc.speechTimer, 0.4);
    return false;
  }
  if (waiting) {
    namNpc.moving = false;
    // Đợi nắp hộp rơi xong và khách đứng yên.
    if (gift.t > (gift.hugs ? 0.3 : 1.1) && !player.moving && !player.target) comeCloser();
  } else if (gift.step === "come") {
    if (walkPath(dt)) {
      namNpc.dir = gift.side > 0 ? "left" : "right";
      player.dir = gift.side > 0 ? "right" : "left";
      gift.hugs += 1;
      setNamRoomSpeech(TREE_GIFT_COPY.hug, HOLD + 0.6);
      emitGardenEvent("garden:tree-gift");
      SFX.wish();
      vibrate(30);
      moveTo("hold");
    }
  } else {
    const beat = (t) => Math.floor(t / 0.8);
    if (!REDUCED_MOTION && (gift.t === dt || beat(gift.t) !== beat(gift.t - dt)) && gift.t < HOLD - 0.4) {
      spawnHearts(gift.x + gift.side * GAP / 2, gift.y - 22);
    }
    if (gift.t >= HOLD) gift.step = "";
  }
  return true;
}
