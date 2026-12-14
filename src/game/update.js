import { updatePond } from "./pond.js";
import { sceneFade, currentScene } from "./scene-state.js";
import { applySceneSwitch, exitHouseToGarden } from "./scene.js";
import { isUiBlocking } from "../ui/overlays.js";
import { keys, joy } from "./controls.js";
import { player, spawnDust, pets, namNpc, roomState, particles } from "./entities.js";
import { isBlocked } from "./collision.js";
import { isSegmentClear } from "./navigation.js";
import { SFX } from "../core/audio.js";
import { SECRETS } from "../data/content.js";
import { progress } from "../core/profile.js";
import { collectSecret } from "./interactions.js";
import { camera, isMobileView } from "../core/layout.js";
import { WORLD_W, WORLD_H, ROOM_ACTORS } from "../data/world.js";
import { emitGardenEvent } from "../core/hooks.js";

let dustCooldown = 0;
let firstMoveEmitted = false;

function updateNamFollower(dt) {
  if (player.seatedOnSofa) {
    namNpc.x = ROOM_ACTORS.sofa.seatNamX;
    namNpc.y = ROOM_ACTORS.sofa.seatY;
    namNpc.dir = "down";
    namNpc.moving = false;
    namNpc.trail.length = 0;
    return;
  }

  // Record breadcrumb trail behind the player so Nam smoothly navigates around furniture
  const last = namNpc.trail[namNpc.trail.length - 1];
  if (!last || Math.hypot(player.x - last.x, player.y - last.y) >= 6) {
    namNpc.trail.push({ x: player.x, y: player.y });
    if (namNpc.trail.length > 64) namNpc.trail.shift();
  }

  const distToPlayer = Math.hypot(player.x - namNpc.x, player.y - namNpc.y);
  if (distToPlayer > 36) {
    // Drop oldest crumbs already reached
    while (namNpc.trail.length > 1 && Math.hypot(namNpc.trail[0].x - namNpc.x, namNpc.trail[0].y - namNpc.y) <= 8) {
      namNpc.trail.shift();
    }
    // Prefer direct line of sight when clear; otherwise follow recorded player trail
    let goal = { x: player.x, y: player.y };
    if (!isSegmentClear(namNpc.x, namNpc.y, player.x, player.y) && namNpc.trail.length > 0) {
      goal = namNpc.trail[0];
    }

    const dx = goal.x - namNpc.x;
    const dy = goal.y - namNpc.y;
    const d = Math.hypot(dx, dy);
    if (d > 1) {
      const spd = Math.min(104, Math.max(76, distToPlayer * 2.2));
      const stepX = (dx / d) * spd * dt;
      const stepY = (dy / d) * spd * dt;
      let moved = false;
      if (!isBlocked(namNpc.x + stepX, namNpc.y)) {
        namNpc.x += stepX;
        moved = true;
      }
      if (!isBlocked(namNpc.x, namNpc.y + stepY)) {
        namNpc.y += stepY;
        moved = true;
      }
      // Fallback: gently advance toward breadcrumb center if brushing a corner
      if (!moved && namNpc.trail.length > 0) {
        const nextCrumb = namNpc.trail.shift();
        namNpc.x += (nextCrumb.x - namNpc.x) * Math.min(1, dt * 6);
        namNpc.y += (nextCrumb.y - namNpc.y) * Math.min(1, dt * 6);
        moved = true;
      }
      if (Math.abs(dx) > Math.abs(dy)) {
        namNpc.dir = dx < 0 ? "left" : "right";
      } else {
        namNpc.dir = dy < 0 ? "up" : "down";
      }
      namNpc.moving = moved;
      if (moved) namNpc.walkPhase += dt;
    } else {
      namNpc.moving = false;
    }
  } else {
    namNpc.moving = false;
    const dx = player.x - namNpc.x;
    const dy = player.y - namNpc.y;
    if (Math.abs(dx) > Math.abs(dy)) {
      namNpc.dir = dx < 0 ? "left" : "right";
    } else {
      namNpc.dir = dy < 0 ? "up" : "down";
    }
  }
}

export function updateGame(dt) {
  // Scene fade transition state machine
  if (sceneFade.active) {
    if (sceneFade.phase === "out") {
      sceneFade.alpha = Math.min(1, sceneFade.alpha + dt * 5.2);
      if (sceneFade.alpha >= 1) {
        applySceneSwitch(sceneFade.targetScene, sceneFade.spawnX, sceneFade.spawnY, sceneFade.spawnDir);
        sceneFade.phase = "in";
      }
    } else {
      sceneFade.alpha = Math.max(0, sceneFade.alpha - dt * 4.8);
      if (sceneFade.alpha <= 0) {
        sceneFade.active = false;
        const cb = sceneFade.afterEnter;
        sceneFade.afterEnter = null;
        if (cb) cb();
      }
    }
  }

  if (!isUiBlocking()) {
    let vx = 0;
    let vy = 0;
    if (keys.arrowleft || keys.a) vx -= 1;
    if (keys.arrowright || keys.d) vx += 1;
    if (keys.arrowup || keys.w) vy -= 1;
    if (keys.arrowdown || keys.s) vy += 1;

    if (joy.dx !== 0 || joy.dy !== 0) {
      vx = joy.dx;
      vy = joy.dy;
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
      let moved = false;

      if (!isBlocked(player.x + stepX, player.y)) {
        player.x += stepX;
        moved = true;
      }
      if (!isBlocked(player.x, player.y + stepY)) {
        player.y += stepY;
        moved = true;
      }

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
        player.walkPhase += dt;
        SFX.step();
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
      // Walk right through the entryway vestibule welcome mat to return outside
      if (player.x >= 290 && player.y >= 166 && player.y <= 212 && player.dir === "right") {
        exitHouseToGarden();
      }
    } else {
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
    if (namNpc.speechTimer > 0) {
      namNpc.speechTimer = Math.max(0, namNpc.speechTimer - dt);
      if (namNpc.speechTimer === 0) namNpc.speech = null;
    }
    for (let i = roomState.aquariumPellets.length - 1; i >= 0; i--) {
      const pel = roomState.aquariumPellets[i];
      pel.y += dt * pel.vy;
      pel.life -= dt;
      if (pel.life <= 0 || pel.y >= 87) {
        roomState.aquariumPellets.splice(i, 1);
      }
    }
  }

  // 3 Garden cats AI: Sữa (mèo mướp), Mực (mèo đen), Husky (mèo xám)
  if (currentScene === "outdoor_farm") {
    let followerRank = 0;
    for (let i = 0; i < pets.length; i++) {
      const cat = pets[i];
      if (cat.heartTimer > 0) cat.heartTimer = Math.max(0, cat.heartTimer - dt);

      if (cat.followTimer > 0) {
        cat.followTimer = Math.max(0, cat.followTimer - dt);
        const followDist = 28 + followerRank * 15;
        followerRank += 1;
        const dx = player.x - cat.x;
        const dy = player.y - cat.y;
        const dist = Math.hypot(dx, dy);
        if (dist > followDist) {
          const spd = cat.id === "husky" ? 74 : 66;
          cat.x += (dx / dist) * spd * dt;
          cat.y += (dy / dist) * spd * dt;
          cat.dir = dx >= 0 ? 1 : -1;
          cat.state = "walk";
          cat.walkPhase += dt;
        } else {
          cat.state = "idle";
        }
      } else {
        // Wake a napping cat gently when the player walks right up to it
        if (cat.state === "nap" && player.moving && Math.hypot(player.x - cat.x, player.y - cat.y) < 34) {
          cat.state = "idle";
          cat.dir = player.x >= cat.x ? 1 : -1;
          cat.timer = 1.6;
        }
        cat.timer -= dt;
        if (cat.timer <= 0) {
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
            cat.x += (dx / dist) * spd * dt;
            cat.y += (dy / dist) * spd * dt;
            cat.dir = dx >= 0 ? 1 : -1;
            cat.walkPhase += dt;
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
          a.x -= (dx / d) * push;
          a.y -= (dy / d) * push;
          b.x += (dx / d) * push;
          b.y += (dy / d) * push;
        }
      }
    }
  }

  updatePond(dt);

  // Update particles and tap pulse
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

  // Camera follow: locked 1:1 inside room_home, smooth follow outdoors on mobile
  if (currentScene === "room_home") {
    camera.x = 0;
    camera.y = 0;
  } else if (isMobileView) {
    const targetCamX = Math.max(0, Math.min(WORLD_W - camera.w, player.x - camera.w / 2));
    const targetCamY = Math.max(0, Math.min(WORLD_H - camera.h, player.y - camera.h / 2));
    camera.x += (targetCamX - camera.x) * Math.min(1, dt * 8);
    camera.y += (targetCamY - camera.y) * Math.min(1, dt * 8);
  }
}
