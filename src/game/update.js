import { sceneFade, currentScene } from "./scene-state.js";
import { applySceneSwitch, exitHouseToGarden } from "./scene.js";
import { isUiBlocking } from "../ui/overlays.js";
import { keys, joy } from "./controls.js";
import { player, spawnDust, pet, particles, pebbles, ripples, spawnBurst } from "./entities.js";
import { isBlocked } from "./collision.js";
import { SFX } from "../core/audio.js";
import { SECRETS } from "../data/content.js";
import { progress } from "../core/profile.js";
import { collectSecret } from "./interactions.js";
import { camera, isMobileView } from "../core/layout.js";
import { WORLD_W, WORLD_H } from "../data/world.js";

let dustCooldown = 0;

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
      // Walk straight down through sunlit brick doorway to return outside
      if (player.y >= 264 && player.x >= 140 && player.x <= 180 && player.dir === "down") {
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

  // Pet Mướp AI (outdoor garden only)
  if (currentScene === "outdoor_farm") {
    if (pet.followTimer > 0) {
      pet.followTimer -= dt;
      const dx = player.x - pet.x;
      const dy = player.y - pet.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 28) {
        const spd = 68;
        pet.x += (dx / dist) * spd * dt;
        pet.y += (dy / dist) * spd * dt;
        pet.dir = dx >= 0 ? 1 : -1;
        pet.state = "walk";
        pet.walkPhase += dt;
      } else {
        pet.state = "idle";
      }
    } else {
      pet.timer -= dt;
      if (pet.timer <= 0) {
        if (pet.state === "walk") {
          pet.state = "idle";
          pet.timer = 1.6 + Math.random() * 2.2;
        } else {
          pet.state = "walk";
          pet.timer = 2.4 + Math.random() * 2.2;
          const waypoints = [
            [150, 158], [240, 160], [340, 158], [460, 158], [294, 240], [350, 304]
          ];
          const wp = waypoints[Math.floor(Math.random() * waypoints.length)];
          pet.targetX = wp[0];
          pet.targetY = wp[1];
        }
      }
      if (pet.state === "walk") {
        const dx = pet.targetX - pet.x;
        const dy = pet.targetY - pet.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 4) {
          const spd = 34;
          pet.x += (dx / dist) * spd * dt;
          pet.y += (dy / dist) * spd * dt;
          pet.dir = dx >= 0 ? 1 : -1;
          pet.walkPhase += dt;
        } else {
          pet.state = "idle";
        }
      }
    }
  }

  // Update particles, ripples, pebbles, tap pulse
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.gravity) p.vy += p.gravity * dt;
    p.life -= dt;
    if (p.life <= 0) particles.splice(i, 1);
  }

  for (let i = pebbles.length - 1; i >= 0; i--) {
    const pb = pebbles[i];
    pb.t += dt * 2.1;
    if (pb.t >= 1) {
      SFX.plop();
      ripples.push({ x: pb.tx, y: pb.ty, r: 2, life: 1.0 });
      ripples.push({ x: pb.tx, y: pb.ty, r: 0, life: 1.25 });
      spawnBurst(pb.tx, pb.ty, ["#d4f3ff", "#ffffff"], 7);
      pebbles.splice(i, 1);
    }
  }

  for (let i = ripples.length - 1; i >= 0; i--) {
    const rp = ripples[i];
    rp.r += dt * 22;
    rp.life -= dt * 0.9;
    if (rp.life <= 0) ripples.splice(i, 1);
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
