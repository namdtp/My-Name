import { SNOWMAN_COPY as COPY } from "../data/content.js";
import { SNOW_SPOT, REDUCED_MOTION } from "../data/world.js";
import { snowman } from "./snowman.js";
import { spot } from "./snow-yard.js";
import { player, spawnHearts } from "./entities.js";
import { stepWalker } from "./collision.js";
import { buildOutdoorWaypoints } from "./navigation.js";

// Thỉnh thoảng một bé mèo ghé chơi với bạn tuyết. Mỗi lúc một bé, không chặn lối và vẫn vuốt được.
const TUNE = { chance: 0.2, fishChance: 0.6, stay: 9, rest: 18, pace: 40 };
export const visit = { cat: null, path: [], side: 1, there: false, t: 0, rest: 6 };

export function endVisit() {
  if (visit.cat) visit.cat.timer = 0.8;
  Object.assign(visit, { cat: null, path: [], there: false, t: 0, rest: TUNE.rest });
}

// Bé mèo vừa định đi dạo: có rẽ qua chỗ bạn tuyết không?
export function inviteCat(cat, roll = Math.random()) {
  const { done } = snowman;
  if (!done || visit.cat || visit.rest > 0) return false;
  const fishing = cat.id === "sua" && done.look.held === "fish";
  if (roll >= (fishing ? TUNE.fishChance : TUNE.chance)) return false;
  const at = SNOW_SPOT.visit[fishing ? "left" : "right"];
  Object.assign(visit, { cat, side: fishing ? 1 : -1, there: false, t: 0, path: buildOutdoorWaypoints(cat.x, cat.y, at.x, at.y) });
  return true;
}

export const restVisits = (dt) => { if (!visit.cat) visit.rest = Math.max(0, visit.rest - dt); };

export function stepVisit(cat, dt) {
  if (visit.cat !== cat) return false;
  visit.t += dt;
  if (visit.there) {
    cat.dir = visit.side;
    cat.state = cat.id === "husky" ? "nap" : "idle";
    if (cat.id === "muc") cat.heartTimer = Math.max(cat.heartTimer, 0.2);
    if (visit.t > TUNE.stay) endVisit();
    return true;
  }
  const to = visit.path[0], dx = to.x - cat.x, dy = to.y - cat.y, d = Math.hypot(dx, dy);
  if (d < 3) {
    visit.path.shift();
    if (visit.path.length) return true;
    Object.assign(visit, { there: true, t: 0 });
    cat.dir = visit.side;
    if (cat.id === "muc") spawnHearts(cat.x, cat.y);
    const { friend } = SNOW_SPOT, line = cat.id === "sua" && visit.side > 0 ? "fish" : cat.id;
    if (!spot.bubble && Math.hypot(player.x - friend.x, player.y - friend.y) < 110) spot.bubble = { text: COPY.cats[line], t: 4 };
    return true;
  }
  const step = Math.min(d, TUNE.pace * dt), moved = stepWalker(cat, dx / d * step, dy / d * step);
  cat.state = moved ? "walk" : "idle";
  if (Math.abs(dx) > 1) cat.dir = dx >= 0 ? 1 : -1;
  if (moved) cat.walkPhase += dt;
  if (!moved || visit.t > 25) endVisit(); // vướng lối thì thôi, đi dạo tiếp
  return true;
}

// Dáng khi đang chơi: Sữa nhảy vồ, Mực dụi. tug: khăn bị kéo mấy điểm.
export function visitPose(cat, time) {
  if (visit.cat !== cat || !visit.there || REDUCED_MOTION) return { dx: 0, dy: 0, tug: 0 };
  if (cat.id === "sua") {
    const hop = Math.max(0, Math.sin(time * 5));
    return { dx: Math.round(hop * 3) * visit.side, dy: -Math.round(hop * 6), tug: visit.side < 0 && hop > 0.5 ? 2 : 0 };
  }
  if (cat.id === "muc") return { dx: Math.round((Math.sin(time * 3) + 1) * 1.6) * visit.side, dy: 0, tug: 0 };
  return { dx: 0, dy: 0, tug: 0 };
}
