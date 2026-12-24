import { followFactor } from "../core/frame-rate.js";
import { pondTosses, updatePond } from "./pond.js";
import { sceneFade, currentScene } from "./scene-state.js";
import { applySceneSwitch, endTransition, exitHouseToGarden } from "./scene.js";
import { yard, spot, updateYard, updateSnowSpot, updateSnowIntro } from "./snow-yard.js";
import { snowman } from "./snowman.js";
import { santa, updateSanta } from "./santa.js";
import { updateHug } from "./tree-gift.js";
import { updateGardenSounds } from "./garden-sounds.js";
import { WINTER } from "../data/season.js";
import { isUiBlocking } from "../ui/overlays.js";
import { readMove } from "./controls.js";
import { player, spawnDust, pets, namNpc, roomState, particles } from "./entities.js";
import { isBlocked, stepWalker, slideInRoom } from "./collision.js";
import { buildRoomWaypoints } from "./navigation.js";
import { SFX } from "../core/audio.js";
import { SECRETS } from "../data/content.js";
import { progress } from "../core/profile.js";
import { collectSecret } from "./interactions.js";
import { visit, inviteCat, stepVisit, endVisit, restVisits } from "./cat-visit.js";
import { camera, isMobileView } from "../core/layout.js";
import { WORLD_W, WORLD_H, ROOM_ACTORS, ROOM_LAYOUT, ROOM_TANK } from "../data/world.js";
import { emitGardenEvent } from "../core/hooks.js";

let dustCooldown = 0;
let firstMoveEmitted = false;

// Giữ nhịp màn hình cho điều khiển, chuyển cảnh và các hiệu ứng ngắn.
// Khi chỉ còn chuyển động nền, vòng lặp vẫn cập nhật vật lý ở mỗi nhịp.
export function activeMotion() {
  if (sceneFade.active || player.moving || player.target || player.tapPulse || particles.length) return true;
  if (currentScene === "room_home") return namNpc.moving || Boolean(roomState.gift.step) || roomState.aquariumPellets.length > 0 || Object.values(roomState.toys).some((toy) => performance.now() / 1000 - toy.at < 2.2);
  if (currentScene === "snow_yard") {
    return yard.nam.moving || Boolean(yard.carry) || snowman.draft?.step === "stack";
  }
  return (santa.t !== null && !isUiBlocking()) || pondTosses.length > 0 || Boolean(spot.nam) || (spot.peek > 0 && spot.peek < 1);
}

// Chỗ Nam đứng chờ: trong lối đi rộng quanh sofa, không chắn món nào.
export const NAM_HOST_SPOTS = [
  { x: 114, y: 186 },
  { x: 204, y: 158 },
  { x: 108, y: 226 },
  { x: 212, y: 224 },
  { x: 196, y: 246 },
  { x: 126, y: 246 }
];

const ROOM_PROP_POINTS = Object.keys(ROOM_LAYOUT).map((kind) => ROOM_ACTORS[kind]);

function facePoint(actor, tx, ty) {
  const dx = tx - actor.x;
  const dy = ty - actor.y;
  if (Math.abs(dx) > Math.abs(dy)) {
    actor.dir = dx < 0 ? "left" : "right";
  } else {
    actor.dir = dy < 0 ? "up" : "down";
  }
}

function getFinalPlayerTarget() {
  if (!player.target) return null;
  if (player.target.waypoints && player.target.waypoints.length) {
    return player.target.waypoints[player.target.waypoints.length - 1];
  }
  return { x: player.target.x, y: player.target.y };
}

function pickPoliteNamSpot(anchorX, anchorY, avoidTarget) {
  // Detect if the anchor is right beside a specific room prop so Nam doesn't stand between player and prop
  let activeProp = null;
  let activePropDist = 42;
  for (const prop of ROOM_PROP_POINTS) {
    const d = Math.hypot(anchorX - prop.x, anchorY - prop.y);
    if (d < activePropDist) {
      activePropDist = d;
      activeProp = prop;
    }
  }

  let best = null;
  let bestScore = Infinity;
  let fallback = NAM_HOST_SPOTS[0];
  let fallbackDist = -1;

  for (const spot of NAM_HOST_SPOTS) {
    const dPlayer = Math.hypot(spot.x - player.x, spot.y - player.y);
    const dAnchor = Math.hypot(spot.x - anchorX, spot.y - anchorY);
    if (dPlayer > fallbackDist) {
      fallbackDist = dPlayer;
      fallback = spot;
    }
    if (dPlayer < 36 || dAnchor < 36) continue;
    if (avoidTarget && Math.hypot(spot.x - avoidTarget.x, spot.y - avoidTarget.y) < 32) continue;

    let score = Math.abs(dAnchor - 54) + Math.hypot(spot.x - namNpc.x, spot.y - namNpc.y) * 0.25;
    if (activeProp) {
      const spotToProp = Math.hypot(spot.x - activeProp.x, spot.y - activeProp.y);
      if (spotToProp < activePropDist + 8) score += 26;
    }
    if (score < bestScore) {
      bestScore = score;
      best = spot;
    }
  }
  return best || fallback;
}

function updateNamFollower(dt) {
  if (updateHug(dt, isUiBlocking())) return;
  if (player.seatedOnSofa) {
    namNpc.x = ROOM_ACTORS.sofa.seatNamX;
    namNpc.y = ROOM_ACTORS.sofa.seatY;
    namNpc.dir = "up";
    namNpc.moving = false;
    namNpc.path.length = 0;
    namNpc.goal = null;
    return;
  }

  // If the player explicitly tapped Nam (or pressed shortcut 1) to chat, hold still and face the player warmly
  if (player.target && player.target.forNam) {
    namNpc.moving = false;
    namNpc.path.length = 0;
    namNpc.goal = null;
    facePoint(namNpc, player.x, player.y);
    return;
  }

  const distToPlayer = Math.hypot(player.x - namNpc.x, player.y - namNpc.y);
  const finalTarget = getFinalPlayerTarget();
  const tooClose = distToPlayer < 34;
  const tooFar = distToPlayer > 78;
  const inDoorway = Math.hypot(namNpc.x - ROOM_ACTORS.exit.x, namNpc.y - ROOM_ACTORS.exit.y) < 34;
  const blockingTarget = Boolean(
    finalTarget && Math.hypot(namNpc.x - finalTarget.x, namNpc.y - finalTarget.y) < 32
  );

  const goalStillClear = Boolean(
    namNpc.goal &&
    Math.hypot(namNpc.goal.x - player.x, namNpc.goal.y - player.y) >= 34 &&
    (!finalTarget || Math.hypot(namNpc.goal.x - finalTarget.x, namNpc.goal.y - finalTarget.y) >= 30)
  );

  if ((tooClose || tooFar || inDoorway || blockingTarget) && (!goalStillClear || namNpc.path.length === 0)) {
    const anchor = finalTarget || player;
    const spot = pickPoliteNamSpot(anchor.x, anchor.y, finalTarget);
    if (Math.hypot(spot.x - namNpc.x, spot.y - namNpc.y) > 8) {
      namNpc.goal = spot;
      namNpc.path = buildRoomWaypoints(namNpc.x, namNpc.y, spot.x, spot.y);
    }
  }

  if (namNpc.path.length > 0) {
    const wp = namNpc.path[0];
    const dx = wp.x - namNpc.x;
    const dy = wp.y - namNpc.y;
    const d = Math.hypot(dx, dy);
    if (d <= 4) {
      namNpc.x = wp.x;
      namNpc.y = wp.y;
      namNpc.path.shift();
      if (namNpc.path.length === 0) {
        namNpc.moving = false;
        namNpc.goal = null;
        facePoint(namNpc, player.x, player.y);
      }
      return;
    }

    const spd = tooClose || blockingTarget ? 114 : 92;
    const step = Math.min(d, spd * dt);
    const stepX = (dx / d) * step;
    const stepY = (dy / d) * step;
    let moved = false;
    if (!isBlocked(namNpc.x + stepX, namNpc.y)) {
      namNpc.x += stepX;
      moved = true;
    }
    if (!isBlocked(namNpc.x, namNpc.y + stepY)) {
      namNpc.y += stepY;
      moved = true;
    }
    if (!moved) {
      namNpc.path.shift();
    }
    facePoint(namNpc, wp.x, wp.y);
    namNpc.moving = moved;
    if (moved) namNpc.walkPhase += dt;
  } else {
    namNpc.moving = false;
    facePoint(namNpc, player.x, player.y);
  }
}

export function updateGame(dt) {
  // Scene fade transition state machine
  if (sceneFade.active) {
    if (sceneFade.phase === "intro") {
      if (updateSnowIntro(dt)) endTransition();
      return;
    }
    if (sceneFade.phase === "out") {
      sceneFade.alpha = Math.min(1, sceneFade.alpha + dt * (sceneFade.snow?.out ?? 5.2));
      if (sceneFade.alpha >= 1) {
        applySceneSwitch(sceneFade.targetScene, sceneFade.spawnX, sceneFade.spawnY, sceneFade.spawnDir);
        sceneFade.phase = "in";
      }
    } else {
      sceneFade.alpha = Math.max(0, sceneFade.alpha - dt * (sceneFade.snow?.in ?? 4.8));
      if (sceneFade.alpha <= 0) {
        if (sceneFade.snow?.intro != null) sceneFade.phase = "intro";
        else endTransition();
      }
    }
  }

  // Sân tuyết có luật riêng: không mèo, không ao, không bí mật.
  if (currentScene === "snow_yard") {
    updateYard(dt);
    fadeParticles(dt);
    return;
  }

  if (!isUiBlocking()) {
    let { vx, vy } = readMove();

    if (vx === 0 && vy === 0 && player.target) {
      if (player.target.forNam && Math.hypot(player.x - namNpc.x, player.y - namNpc.y) <= 36) {
        const cb = player.target.onArrive;
        player.target = null;
        if (cb) cb();
      }
    }

    if (vx === 0 && vy === 0 && player.target) {
      const dx = player.target.x - player.x;
      const dy = player.target.y - player.y;
      const dist = Math.hypot(dx, dy);
      if (dist <= 6) {
        if (player.target.waypoints && player.target.waypoints.length) {
          const nextPt = player.target.waypoints.shift();
          player.target.x = nextPt.x;
          player.target.y = nextPt.y;
        } else {
          const cb = player.target.onArrive;
          player.target = null;
          if (cb) cb();
        }
      } else {
        vx = dx / dist;
        vy = dy / dist;
      }
    }

    const mag = Math.hypot(vx, vy);
    if (mag > 0.05) {
      player.seatedByPond = false;
      const scale = mag > 1 ? 1 / mag : 1;
      const stepX = vx * scale * player.speed * dt;
      const stepY = vy * scale * player.speed * dt;
      const fromX = player.x, fromY = player.y;
      if (!isBlocked(player.x + stepX, player.y)) player.x += stepX;
      if (!isBlocked(player.x, player.y + stepY)) player.y += stepY;

      if (Math.hypot(player.x - fromX, player.y - fromY) < Math.hypot(stepX, stepY) * 0.3) {
        const to = slideInRoom(player.x, player.y, stepX, stepY);
        if (to) {
          player.x = to.x;
          player.y = to.y;
        }
      }

      const distance = Math.hypot(player.x - fromX, player.y - fromY);
      const moved = distance > 0;
      if (!moved && player.target) {
        player.target = null;
      }

      if (Math.abs(vx) > Math.abs(vy)) {
        player.dir = vx < 0 ? "left" : "right";
      } else {
        player.dir = vy < 0 ? "up" : "down";
      }

      player.moving = moved;
      if (moved) {
        if (!firstMoveEmitted && currentScene !== "room_home") {
          firstMoveEmitted = true;
          emitGardenEvent("garden:first-move", { x: Math.round(player.x), y: Math.round(player.y) });
        }
        player.walkPhase += distance / player.speed;
        SFX.step(currentScene === "room_home" ? "wood" : WINTER ? "snow" : "grass");
        dustCooldown -= dt;
        if (dustCooldown <= 0) {
          spawnDust(player.x, player.y);
          dustCooldown = 0.22;
        }
      }
    } else {
      player.moving = false;
    }

    if (currentScene === "room_home") {
      // Đi thẳng xuống qua thảm chùi chân là ra vườn
      if (player.y >= 281 && Math.abs(player.x - ROOM_ACTORS.exit.x) <= 15 && player.dir === "down" && player.moving) {
        exitHouseToGarden();
      }
    } else {
      updateSanta(dt);
      updateGardenSounds(dt);
      // Auto-collect outdoor secret items if player walks right over them
      for (const s of SECRETS) {
        if (!progress.secrets.includes(s.id) && Math.hypot(player.x - s.x, player.y - s.y) <= 18) {
          collectSecret(s);
        }
      }
    }
  } else {
    player.moving = false;
  }

  // Update Nam follower, speech timer & sinking aquarium fish pellets inside room_home
  if (currentScene === "room_home") {
    updateNamFollower(dt);
    SFX.tvHum(1 - Math.hypot(player.x - ROOM_ACTORS.tv.x, player.y - ROOM_ACTORS.tv.y) / 150);
    // Tăng tốc khi cho ăn mà không đổi đột ngột vị trí đàn cá.
    const fed = performance.now() - roomState.aquariumFeedAt < 4200;
    roomState.feeding += (Number(fed) - roomState.feeding) * followFactor(5, dt);
    roomState.swimTime += dt * (1 + 0.8 * roomState.feeding);
    if (namNpc.speechTimer > 0) {
      namNpc.speechTimer = Math.max(0, namNpc.speechTimer - dt);
      if (namNpc.speechTimer === 0) namNpc.speech = null;
    }
    for (let i = roomState.aquariumPellets.length - 1; i >= 0; i--) {
      const pel = roomState.aquariumPellets[i];
      pel.y += dt * pel.vy;
      pel.life -= dt;
      if (pel.life <= 0 || pel.y >= ROOM_TANK.y + 19) {
        roomState.aquariumPellets.splice(i, 1);
      }
    }
  }

  // 3 Garden cats AI: Sữa (mèo mướp), Mực (mèo đen), Husky (mèo xám)
  if (currentScene === "outdoor_farm") {
    restVisits(dt);
    let followerRank = 0;
    for (let i = 0; i < pets.length; i++) {
      const cat = pets[i];
      if (cat.heartTimer > 0) cat.heartTimer = Math.max(0, cat.heartTimer - dt);

      if (cat.followTimer > 0) {
        if (visit.cat === cat) endVisit(); // được vuốt thì bỏ bạn tuyết mà đi theo khách
        cat.followTimer = Math.max(0, cat.followTimer - dt);
        const followDist = 28 + followerRank * 15;
        followerRank += 1;
        const dx = player.x - cat.x;
        const dy = player.y - cat.y;
        const dist = Math.hypot(dx, dy);
        if (dist > followDist) {
          const spd = cat.id === "husky" ? 74 : 66;
          const moved = stepWalker(cat, (dx / dist) * spd * dt, (dy / dist) * spd * dt);
          cat.dir = dx >= 0 ? 1 : -1;
          cat.state = moved ? "walk" : "idle";
          if (moved) cat.walkPhase += dt;
        } else {
          cat.state = "idle";
        }
      } else if (!stepVisit(cat, dt)) {
        // Wake a napping cat gently when the player walks right up to it
        if (cat.state === "nap" && player.moving && Math.hypot(player.x - cat.x, player.y - cat.y) < 34) {
          cat.state = "idle";
          cat.dir = player.x >= cat.x ? 1 : -1;
          cat.timer = 1.6;
        }
        cat.timer -= dt;
        if (cat.timer <= 0 && !inviteCat(cat)) {
          if (cat.state === "walk") {
            const takeNap = Math.random() < (cat.id === "sua" ? 0.42 : 0.3);
            cat.state = takeNap ? "nap" : "idle";
            cat.timer = takeNap ? 3.8 + Math.random() * 3.2 : 1.6 + Math.random() * 2.2;
          } else {
            cat.state = "walk";
            cat.timer = 2.4 + Math.random() * 2.2;
            const wp = cat.waypoints[Math.floor(Math.random() * cat.waypoints.length)];
            cat.targetX = wp[0];
            cat.targetY = wp[1];
          }
        }
        if (cat.state === "walk") {
          const dx = cat.targetX - cat.x;
          const dy = cat.targetY - cat.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 4) {
            const spd = cat.id === "husky" ? 40 : 33;
            const moved = stepWalker(cat, (dx / dist) * spd * dt, (dy / dist) * spd * dt);
            cat.dir = dx >= 0 ? 1 : -1;
            if (moved) cat.walkPhase += dt;
            else cat.state = "idle"; // blocked (pond / building): pick a new waypoint soon
          } else {
            cat.state = "idle";
          }
        }
      }
    }

    // Gentle separation so cats never overlap onto the exact same pixel
    for (let i = 0; i < pets.length; i++) {
      for (let j = i + 1; j < pets.length; j++) {
        const a = pets[i];
        const b = pets[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.hypot(dx, dy);
        if (d > 0.01 && d < 18) {
          const push = ((18 - d) * 0.5) * Math.min(1, dt * 6);
          // Separation must never shove a cat into the pond or a building.
          const ax = a.x - (dx / d) * push, ay = a.y - (dy / d) * push;
          const bx = b.x + (dx / d) * push, by = b.y + (dy / d) * push;
          if (!isBlocked(ax, ay)) { a.x = ax; a.y = ay; }
          if (!isBlocked(bx, by)) { b.x = bx; b.y = by; }
        }
      }
    }
  }

  updatePond(dt);
  updateSnowSpot(dt);
  fadeParticles(dt);

  // Camera follow: locked 1:1 inside room_home, smooth follow outdoors on mobile
  if (currentScene === "room_home") {
    camera.x = 0;
    camera.y = 0;
  } else if (isMobileView) {
    const targetCamX = Math.max(0, Math.min(WORLD_W - camera.w, player.x - camera.w / 2));
    const targetCamY = Math.max(0, Math.min(WORLD_H - camera.h, player.y - camera.h / 2));
    const follow = followFactor(8.6, dt);
    camera.x += (targetCamX - camera.x) * follow;
    camera.y += (targetCamY - camera.y) * follow;
  }
}

// Update particles and tap pulse
function fadeParticles(dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.gravity) p.vy += p.gravity * dt;
    p.life -= dt;
    if (p.life <= 0) particles.splice(i, 1);
  }

  if (player.tapPulse) {
    player.tapPulse.life -= dt;
    if (player.tapPulse.life <= 0) player.tapPulse = null;
  }
}
