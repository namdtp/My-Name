export const MOLE_HOLES = 9;
export const MOLE_ROUND_SEC = 30;

function makeHole() {
  return {
    state: "empty", // "empty" | "up" | "hit"
    kind: "normal", // "normal" | "gold" | "bomb"
    timer: 0,
    dur: 1,
    pop: 0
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
    popups: [] // { hole, text, color, life }
  };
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

  const baseDur = kind === "gold" ? 0.82 : kind === "bomb" ? 1.05 : 1.15;
  const dur = Math.max(0.55, baseDur - progress * 0.34);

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
  // Decay floating popups
  for (let i = state.popups.length - 1; i >= 0; i--) {
    state.popups[i].life -= dtSec;
    if (state.popups[i].life <= 0) state.popups.splice(i, 1);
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
      h.pop = Math.max(0, h.timer / 0.24);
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
  if (h.state !== "up") {
    state.misses += 1;
    state.combo = 0;
    state.popups.push({ hole: index, text: "Hụt!", color: "#d6c6a5", life: 0.45 });
    return { result: "miss", points: 0 };
  }

  const kind = h.kind;
  h.state = "hit";
  h.timer = 0.24;

  if (kind === "bomb") {
    state.combo = 0;
    state.score = Math.max(0, state.score - 15);
    state.popups.push({ hole: index, text: "💥 -15", color: "#ff7582", life: 0.65 });
    return { result: "bomb", kind, points: -15 };
  }

  state.hits += 1;
  state.combo += 1;
  if (state.combo > state.maxCombo) state.maxCombo = state.combo;

  const mult = 1 + Math.min(2, Math.floor((state.combo - 1) / 3));
  const base = kind === "gold" ? 30 : 10;
  const points = base * mult;
  state.score += points;

  const badge = kind === "gold"
    ? `+${points} ★`
    : mult > 1
      ? `+${points} ×${mult}`
      : `+${points}`;
  const color = kind === "gold" ? "#ffe45e" : mult > 1 ? "#7dffb3" : "#fff4cc";
  state.popups.push({ hole: index, text: badge, color, life: 0.6 });

  return { result: "hit", kind, points, combo: state.combo, mult };
}
