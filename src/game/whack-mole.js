export const MOLE_HOLES = 9;
export const MOLE_ROUND_SEC = 30;

function makeHole() {
  return {
    state: "empty", // "empty" | "up" | "hit"
    kind: "normal", // "normal" | "gold" | "bomb"
    timer: 0,
    dur: 1,
    pop: 0,
    scorchTimer: 0
  };
}

export function createMoleState() {
  return {
    holes: Array.from({ length: MOLE_HOLES }, makeHole),
    score: 0,
    hits: 0,
    misses: 0,
    combo: 0,
    maxCombo: 0,
    timeLeft: MOLE_ROUND_SEC,
    spawnAcc: 0,
    status: "idle", // "idle" | "playing" | "paused" | "over"
    popups: [],     // { hole, text, color, life, maxLife }
    hammers: [],    // { hole, t, dur, hit, bomb }
    explosions: [], // { hole, t, dur }
    sparks: [],     // { hole, x, y, vx, vy, color, size, life, maxLife }
    shakeTimer: 0,
    flashAlpha: 0
  };
}

function spawnImpactSparks(state, holeIndex, palette, count = 8, speed = 72) {
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
    const spd = speed * (0.55 + Math.random() * 0.65);
    state.sparks.push({
      hole: holeIndex,
      x: 0,
      y: -8,
      vx: Math.cos(angle) * spd,
      vy: Math.sin(angle) * spd - 26,
      color: palette[i % palette.length],
      size: i % 3 === 0 ? 4 : 3,
      life: 0.32 + Math.random() * 0.2,
      maxLife: 0.52
    });
  }
}

function spawnOneMole(state) {
  const emptyIdxs = [];
  for (let i = 0; i < state.holes.length; i++) {
    if (state.holes[i].state === "empty") emptyIdxs.push(i);
  }
  if (!emptyIdxs.length) return false;

  const idx = emptyIdxs[Math.floor(Math.random() * emptyIdxs.length)];
  const progress = 1 - state.timeLeft / MOLE_ROUND_SEC;
  const roll = Math.random();
  let kind = "normal";
  if (roll > 0.85) kind = "bomb";
  else if (roll > 0.69) kind = "gold";

  const baseDur = kind === "gold" ? 0.84 : kind === "bomb" ? 1.05 : 1.16;
  const dur = Math.max(0.56, baseDur - progress * 0.34);

  const hole = state.holes[idx];
  hole.state = "up";
  hole.kind = kind;
  hole.dur = dur;
  hole.timer = dur;
  hole.pop = 0.15;
  return true;
}

export function startMoleRound(state) {
  const fresh = createMoleState();
  Object.assign(state, fresh);
  state.status = "playing";
  spawnOneMole(state);
  return state;
}

export function stepMole(state, dtSec) {
  // Always decay visual FX cleanly (even right after round end so final impact finishes)
  for (let i = state.popups.length - 1; i >= 0; i--) {
    state.popups[i].life -= dtSec;
    if (state.popups[i].life <= 0) state.popups.splice(i, 1);
  }
  for (let i = state.hammers.length - 1; i >= 0; i--) {
    state.hammers[i].t += dtSec;
    if (state.hammers[i].t >= state.hammers[i].dur) state.hammers.splice(i, 1);
  }
  for (let i = state.explosions.length - 1; i >= 0; i--) {
    state.explosions[i].t += dtSec;
    if (state.explosions[i].t >= state.explosions[i].dur) state.explosions.splice(i, 1);
  }
  for (let i = state.sparks.length - 1; i >= 0; i--) {
    const sp = state.sparks[i];
    sp.x += sp.vx * dtSec;
    sp.y += sp.vy * dtSec;
    sp.vy += 170 * dtSec;
    sp.life -= dtSec;
    if (sp.life <= 0) state.sparks.splice(i, 1);
  }
  if (state.shakeTimer > 0) state.shakeTimer = Math.max(0, state.shakeTimer - dtSec);
  if (state.flashAlpha > 0) state.flashAlpha = Math.max(0, state.flashAlpha - dtSec * 2.6);
  for (const h of state.holes) {
    if (h.scorchTimer > 0) h.scorchTimer = Math.max(0, h.scorchTimer - dtSec);
  }

  if (state.status !== "playing") {
    return { finished: false };
  }

  state.timeLeft = Math.max(0, state.timeLeft - dtSec);
  if (state.timeLeft <= 0) {
    state.status = "over";
    for (const h of state.holes) {
      h.state = "empty";
      h.pop = 0;
    }
    return { finished: true };
  }

  let activeCount = 0;
  for (const h of state.holes) {
    if (h.state === "up") {
      activeCount++;
      h.timer -= dtSec;
      const elapsed = h.dur - h.timer;
      if (elapsed < 0.11) h.pop = Math.min(1, elapsed / 0.11);
      else if (h.timer < 0.12) h.pop = Math.max(0, h.timer / 0.12);
      else h.pop = 1;

      if (h.timer <= 0) {
        if (h.kind !== "bomb") {
          state.combo = 0;
        }
        h.state = "empty";
        h.pop = 0;
      }
    } else if (h.state === "hit") {
      h.timer -= dtSec;
      // Brief arcade hit-hold so player clearly sees the squished '><' squeaking face before mole ducks
      h.pop = h.timer > 0.18 ? 1 : Math.max(0, h.timer / 0.18);
      if (h.timer <= 0) {
        h.state = "empty";
        h.pop = 0;
      }
    }
  }

  const progress = 1 - state.timeLeft / MOLE_ROUND_SEC;
  const maxConcurrent = progress > 0.45 ? 3 : 2;
  const spawnInterval = Math.max(0.38, 0.74 - progress * 0.3);

  state.spawnAcc += dtSec;
  if (state.spawnAcc >= spawnInterval) {
    state.spawnAcc = 0;
    if (activeCount < maxConcurrent) {
      spawnOneMole(state);
    }
  }
  return { finished: false };
}

export function whackMoleHole(state, index) {
  if (state.status !== "playing" || index < 0 || index >= MOLE_HOLES) {
    return { result: "ignored", points: 0 };
  }
  const h = state.holes[index];

  // Replace any lingering hammer swing on the exact same hole so rapid taps stay snappy
  for (let i = state.hammers.length - 1; i >= 0; i--) {
    if (state.hammers[i].hole === index) state.hammers.splice(i, 1);
  }

  if (h.state !== "up") {
    state.misses += 1;
    state.combo = 0;
    state.hammers.push({ hole: index, t: 0, dur: 0.28, hit: false, bomb: false });
    spawnImpactSparks(state, index, ["#c99a6b", "#a37045", "#e8d2a6"], 5, 44);
    state.popups.push({ hole: index, text: "Hụt!", color: "#e6d8b5", life: 0.48, maxLife: 0.48 });
    return { result: "miss", points: 0 };
  }

  const kind = h.kind;
  h.state = "hit";
  h.timer = kind === "bomb" ? 0.14 : 0.36;

  if (kind === "bomb") {
    state.combo = 0;
    state.score = Math.max(0, state.score - 15);
    h.scorchTimer = 0.85;
    state.shakeTimer = 0.36;
    state.flashAlpha = 0.48;
    state.hammers.push({ hole: index, t: 0, dur: 0.28, hit: true, bomb: true });
    state.explosions.push({ hole: index, t: 0, dur: 0.64 });
    spawnImpactSparks(state, index, ["#fff7b2", "#ffbe3b", "#ff4f38", "#3a2633"], 16, 98);
    state.popups.push({ hole: index, text: "💥 BÙM! -15", color: "#ff7582", life: 0.78, maxLife: 0.78 });
    return { result: "bomb", kind, points: -15 };
  }

  state.hits += 1;
  state.combo += 1;
  if (state.combo > state.maxCombo) state.maxCombo = state.combo;

  const mult = 1 + Math.min(2, Math.floor((state.combo - 1) / 3));
  const base = kind === "gold" ? 30 : 10;
  const points = base * mult;
  state.score += points;

  state.hammers.push({ hole: index, t: 0, dur: 0.34, hit: true, bomb: false });
  spawnImpactSparks(
    state,
    index,
    kind === "gold" ? ["#fff7b2", "#ffd84a", "#ff9e5e", "#ffffff"] : ["#ffe875", "#ffffff", "#ffb4a2"],
    kind === "gold" ? 12 : 8,
    kind === "gold" ? 84 : 64
  );

  const badge = kind === "gold"
    ? `Chít! +${points} ★`
    : mult > 1
      ? `Chít! +${points} ×${mult}`
      : `Chít! +${points}`;
  const color = kind === "gold" ? "#ffe45e" : mult > 1 ? "#7dffb3" : "#fff4cc";
  state.popups.push({ hole: index, text: badge, color, life: 0.66, maxLife: 0.66 });

  return { result: "hit", kind, points, combo: state.combo, mult };
}
