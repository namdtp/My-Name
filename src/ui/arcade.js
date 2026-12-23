import {
  TETRIS_COLS,
  TETRIS_ROWS,
  TETRIS_PIECES,
  createTetrisState,
  startTetrisGame,
  getGhostRow,
  moveTetris,
  rotateTetris,
  hardDropTetris,
  stepTetris
} from "../game/tetris.js";
import {
  MOLE_ROUND_SEC,
  createMoleState,
  startMoleRound,
  stepMole,
  whackMoleHole
} from "../game/whack-mole.js";
import { ARCADE_COPY, NAM_ROOM_REACTIONS } from "../data/content.js";
import { ROOM_ACTORS, REDUCED_MOTION } from "../data/world.js";
import { SFX } from "../core/audio.js";
import { vibrate } from "./hud.js";
import { spawnBurst, setNamRoomSpeech } from "../game/entities.js";
import { emitGardenEvent } from "../core/hooks.js";
import { setAmbientPopOpen, syncAudioUi, toggleSound } from "./sound-controls.js";

const overlay = document.getElementById("arcade-overlay");
const modalEl = document.getElementById("arcade-modal");
const kickerEl = overlay ? overlay.querySelector(".arc-kicker") : null;
const titleEl = document.getElementById("arc-title");
const tabTetris = document.getElementById("arc-tab-tetris");
const tabMole = document.getElementById("arc-tab-mole");
const speechEl = document.getElementById("arc-speech");
const statScore = document.getElementById("arc-stat-score");
const statBest = document.getElementById("arc-stat-best");
const statExtraLabel = document.getElementById("arc-stat-extra-label");
const statExtraVal = document.getElementById("arc-stat-extra-val");
const tetrisPane = document.getElementById("arc-tetris-pane");
const molePane = document.getElementById("arc-mole-pane");
const tetrisCanvas = document.getElementById("arc-tetris-canvas");
const tetrisCtx = tetrisCanvas ? tetrisCanvas.getContext("2d") : null;
const nextCanvas = document.getElementById("arc-next-canvas");
const nextCtx = nextCanvas ? nextCanvas.getContext("2d") : null;
const moleCanvas = document.getElementById("arc-mole-canvas");
const moleCtx = moleCanvas ? moleCanvas.getContext("2d") : null;
const stageOverlay = document.getElementById("arc-stage-overlay");
const overlayTitle = document.getElementById("arc-ov-title");
const overlayDesc = document.getElementById("arc-ov-desc");
const btnOverlayPlay = document.getElementById("arc-ov-play");
const btnSound = document.getElementById("arc-btn-sound");
const btnPause = document.getElementById("arc-btn-pause");
const btnRestart = document.getElementById("arc-btn-restart");
const btnClose = document.getElementById("arc-btn-close");
const tetrisPad = document.getElementById("arc-tetris-pad");

if (kickerEl && ARCADE_COPY.kicker) kickerEl.textContent = ARCADE_COPY.kicker;
if (titleEl && ARCADE_COPY.title) titleEl.textContent = ARCADE_COPY.title;

export let arcadeOpen = false;

let activeMode = "tetris"; // "tetris" | "mole"
const tetrisState = createTetrisState();
const moleState = createMoleState();
// Giữ kỷ lục trong phiên hiện tại (không lưu localStorage; lưu bền vững qua sự kiện ở bản Firebase)
const bestScores = { tetris: 0, mole: 0 };
let rafId = null;
let lastFrameMs = 0;
let focusBeforeOpen = null;

function saveScores() {}

function updateBest(mode, score) {
  if (score > bestScores[mode]) {
    bestScores[mode] = score;
    saveScores();
    return true;
  }
  return false;
}

function setSpeech(text) {
  if (speechEl) speechEl.textContent = text;
}

function getActiveState() {
  return activeMode === "tetris" ? tetrisState : moleState;
}

let lastStats;
function syncStatsAndOverlay() {
  const st = getActiveState();
  const ov = ARCADE_COPY.overlay;
  const stats = [activeMode, st.status, st.score, st.lines, st.level, st.combo, st.hits,
    activeMode === "mole" ? Math.ceil(st.timeLeft) : 0, bestScores[activeMode]];
  if (lastStats && stats.every((value, i) => value === lastStats[i])) return;
  lastStats = stats;
  if (activeMode === "tetris") {
    updateBest("tetris", tetrisState.score);
    if (statScore) statScore.textContent = String(tetrisState.score);
    if (statBest) statBest.textContent = String(bestScores.tetris);
    if (statExtraLabel) statExtraLabel.textContent = "Cấp · Hàng";
    if (statExtraVal) statExtraVal.textContent = `Lv.${tetrisState.level} · ${tetrisState.lines}`;
  } else {
    updateBest("mole", moleState.score);
    if (statScore) statScore.textContent = String(moleState.score);
    if (statBest) statBest.textContent = String(bestScores.mole);
    if (statExtraLabel) statExtraLabel.textContent = moleState.combo >= 3 ? "Combo · Giờ" : "Thời gian";
    const secStr = `${Math.ceil(moleState.timeLeft)}s`;
    if (statExtraVal) {
      statExtraVal.textContent = moleState.combo >= 3 ? `×${1 + Math.min(2, Math.floor((moleState.combo - 1) / 3))} · ${secStr}` : secStr;
    }
  }

  if (btnPause) {
    const canToggle = st.status === "playing" || st.status === "paused";
    btnPause.disabled = !canToggle;
    btnPause.textContent = st.status === "paused" ? ov.resumeShortBtn : ov.pauseBtn;
  }

  if (stageOverlay) {
    const showOv = st.status !== "playing";
    stageOverlay.hidden = !showOv;
    if (showOv) {
      if (st.status === "idle") {
        if (overlayTitle) overlayTitle.textContent = activeMode === "tetris" ? ov.tetrisIdleTitle : ov.moleIdleTitle;
        if (overlayDesc) {
          overlayDesc.textContent = activeMode === "tetris"
            ? ov.tetrisIdleDesc
            : ov.moleIdleDesc(MOLE_ROUND_SEC);
        }
        if (btnOverlayPlay) btnOverlayPlay.textContent = ov.playBtn;
      } else if (st.status === "paused") {
        if (overlayTitle) overlayTitle.textContent = ov.pausedTitle;
        if (overlayDesc) overlayDesc.textContent = ov.pausedDesc;
        if (btnOverlayPlay) btnOverlayPlay.textContent = ov.resumeBtn;
      } else if (st.status === "over") {
        if (overlayTitle) overlayTitle.textContent = activeMode === "tetris" ? ov.tetrisOverTitle : ov.moleOverTitle;
        if (overlayDesc) {
          overlayDesc.textContent = activeMode === "tetris"
            ? `Điểm: ${tetrisState.score} · Kỷ lục: ${bestScores.tetris}`
            : `Điểm: ${moleState.score} (${moleState.hits} trúng) · Kỷ lục: ${bestScores.mole}`;
        }
        if (btnOverlayPlay) btnOverlayPlay.textContent = ov.replayBtn;
      }
    }
  }
}

// ---- Crisp 16-bit Pixel Tetris Renderer ----
function drawBevelCell(g, x, y, size, pieceDef, alpha = 1) {
  g.save();
  g.globalAlpha = alpha;
  g.fillStyle = "#121524";
  g.fillRect(x, y, size, size);
  g.fillStyle = pieceDef.color;
  g.fillRect(x + 1, y + 1, size - 2, size - 2);
  g.fillStyle = pieceDef.hi;
  g.fillRect(x + 1, y + 1, size - 2, 3);
  g.fillRect(x + 1, y + 1, 3, size - 2);
  g.fillStyle = pieceDef.shade;
  g.fillRect(x + 1, y + size - 4, size - 2, 3);
  g.fillRect(x + size - 4, y + 1, 3, size - 2);
  g.restore();
}

function renderTetris() {
  if (!tetrisCtx || !tetrisCanvas) return;
  const g = tetrisCtx;
  const cell = tetrisCanvas.width / TETRIS_COLS; // 18px

  // Deep retro CRT playfield
  g.fillStyle = "#10172b";
  g.fillRect(0, 0, tetrisCanvas.width, tetrisCanvas.height);

  // Subtle pixel grid
  g.fillStyle = "rgba(120, 152, 224, 0.09)";
  for (let c = 1; c < TETRIS_COLS; c++) g.fillRect(c * cell, 0, 1, tetrisCanvas.height);
  for (let r = 1; r < TETRIS_ROWS; r++) g.fillRect(0, r * cell, tetrisCanvas.width, 1);

  // Placed board blocks
  for (let r = 0; r < TETRIS_ROWS; r++) {
    for (let c = 0; c < TETRIS_COLS; c++) {
      const key = tetrisState.board[r][c];
      if (key && TETRIS_PIECES[key]) {
        drawBevelCell(g, c * cell, r * cell, cell, TETRIS_PIECES[key]);
      }
    }
  }

  // Ghost landing guide & active falling piece
  if (tetrisState.current) {
    const pieceDef = TETRIS_PIECES[tetrisState.current.key];
    const ghostRow = getGhostRow(tetrisState);
    const { shape, row, col } = tetrisState.current;

    if (ghostRow > row) {
      for (let r = 0; r < shape.length; r++) {
        for (let c = 0; c < shape[r].length; c++) {
          if (!shape[r][c]) continue;
          const gx = (col + c) * cell;
          const gy = (ghostRow + r) * cell;
          if (gy >= 0) {
            g.strokeStyle = pieceDef.color;
            g.globalAlpha = 0.42;
            g.lineWidth = 2;
            g.strokeRect(gx + 2, gy + 2, cell - 4, cell - 4);
            g.globalAlpha = 1;
          }
        }
      }
    }

    for (let r = 0; r < shape.length; r++) {
      for (let c = 0; c < shape[r].length; c++) {
        if (!shape[r][c]) continue;
        const px = (col + c) * cell;
        const py = (row + r) * cell;
        if (py >= -cell) drawBevelCell(g, px, py, cell, pieceDef);
      }
    }
  }

  // Brief golden-white line clear sparkle flash
  if (tetrisState.flashTimer > 0 && !REDUCED_MOTION) {
    g.fillStyle = `rgba(255, 245, 190, ${(tetrisState.flashTimer * 1.4).toFixed(2)})`;
    g.fillRect(0, 0, tetrisCanvas.width, tetrisCanvas.height);
  }

  // Next piece mini preview
  if (nextCtx && nextCanvas) {
    nextCtx.fillStyle = "#10172b";
    nextCtx.fillRect(0, 0, nextCanvas.width, nextCanvas.height);
    const nextDef = TETRIS_PIECES[tetrisState.nextKey];
    if (nextDef) {
      const sh = nextDef.shape;
      const mini = 12;
      // Compute bounding box of active cells to center cleanly
      let minR = 4, maxR = 0, minC = 4, maxC = 0;
      for (let r = 0; r < sh.length; r++) {
        for (let c = 0; c < sh[r].length; c++) {
          if (sh[r][c]) {
            if (r < minR) minR = r;
            if (r > maxR) maxR = r;
            if (c < minC) minC = c;
            if (c > maxC) maxC = c;
          }
        }
      }
      const pw = (maxC - minC + 1) * mini;
      const ph = (maxR - minR + 1) * mini;
      const ox = Math.floor((nextCanvas.width - pw) / 2);
      const oy = Math.floor((nextCanvas.height - ph) / 2);
      for (let r = minR; r <= maxR; r++) {
        for (let c = minC; c <= maxC; c++) {
          if (sh[r][c]) {
            drawBevelCell(nextCtx, ox + (c - minC) * mini, oy + (r - minR) * mini, mini, nextDef);
          }
        }
      }
    }
  }
}

// ---- Crisp 16-bit Pixel Whack-a-Mole Renderer (270x270, 3x3 holes) ----
function drawMolePixelSprite(g, cx, baseY, hole, timeSec) {
  const pop = hole.pop;
  if (pop <= 0.02) return;

  const h = Math.round(34 * pop);
  const topY = baseY - h;

  g.save();
  g.beginPath();
  g.rect(cx - 28, baseY - 46, 56, 48);
  g.clip();

  if (hole.kind === "bomb") {
    // Classic pixel retro bomb with flickering spark
    const squash = hole.state === "hit" ? 6 : 0;
    g.fillStyle = "#1d1421";
    g.fillRect(cx - 15, topY + 6 + squash, 30, 26 - squash);
    g.fillStyle = hole.state === "hit" ? "#ff5c5c" : "#3a354a";
    g.fillRect(cx - 13, topY + 8 + squash, 26, 22 - squash);
    g.fillStyle = "#696182";
    g.fillRect(cx - 10, topY + 10 + squash, 7, 6);
    // Fuse & glowing red spark
    g.fillStyle = "#d9a252";
    g.fillRect(cx - 2, topY + 1 + squash, 4, 6);
    const sparkOn = REDUCED_MOTION || Math.floor(timeSec * 12) % 2 === 0;
    g.fillStyle = sparkOn ? "#ff4d5a" : "#ffe054";
    g.fillRect(cx - 4, topY - 4 + squash, 8, 6);
    g.fillStyle = "#fff7cc";
    g.fillRect(cx - 2, topY - 2 + squash, 4, 2);
    // Danger skull/X icon on bomb belly
    g.fillStyle = "#ff6673";
    g.fillRect(cx - 5, topY + 16 + squash, 3, 3);
    g.fillRect(cx + 2, topY + 16 + squash, 3, 3);
    g.fillRect(cx - 2, topY + 19 + squash, 4, 3);
    g.restore();
    return;
  }

  const isGold = hole.kind === "gold";
  const body = isGold ? "#f5b82e" : "#8f5934";
  const hi = isGold ? "#ffe47a" : "#b87849";
  const muzzle = isGold ? "#fff4c2" : "#f2cf9d";
  const squash = hole.state === "hit" ? 8 : 0;
  const by = topY + squash;

  // Outline & plump rounded pixel mole body
  g.fillStyle = "#24140d";
  g.fillRect(cx - 16, by + 4, 32, 30 - squash);
  g.fillRect(cx - 13, by + 1, 26, 4);
  g.fillStyle = body;
  g.fillRect(cx - 14, by + 5, 28, 28 - squash);
  g.fillRect(cx - 11, by + 2, 22, 4);
  g.fillStyle = hi;
  g.fillRect(cx - 11, by + 4, 10, 6);

  // Tiny round ears
  g.fillStyle = "#24140d";
  g.fillRect(cx - 18, by + 5, 4, 6);
  g.fillRect(cx + 14, by + 5, 4, 6);
  g.fillStyle = body;
  g.fillRect(cx - 17, by + 6, 3, 4);
  g.fillRect(cx + 14, by + 6, 3, 4);

  // Cute golden crown on bonus golden mole!
  if (isGold) {
    g.fillStyle = "#24140d";
    g.fillRect(cx - 9, by - 5, 18, 7);
    g.fillStyle = "#ffe866";
    g.fillRect(cx - 8, by - 4, 16, 5);
    g.fillStyle = "#ff5c77";
    g.fillRect(cx - 1, by - 2, 2, 2);
  }

  // Face: eyes (>< squeak when whacked!), pink nose & cheeks
  if (hole.state === "hit") {
    g.fillStyle = "#24140d";
    // Squeezed '><' bonked eyes
    g.fillRect(cx - 10, by + 10, 4, 2);
    g.fillRect(cx - 7, by + 12, 3, 2);
    g.fillRect(cx - 10, by + 14, 4, 2);
    g.fillRect(cx + 6, by + 10, 4, 2);
    g.fillRect(cx + 4, by + 12, 3, 2);
    g.fillRect(cx + 6, by + 14, 4, 2);
    // Spinning dizzy bonk stars above head!
    const spin = REDUCED_MOTION ? 0 : Math.round(Math.sin(timeSec * 24) * 3);
    g.fillStyle = "#ffe45e";
    g.fillRect(cx - 14 + spin, by - 3, 4, 4);
    g.fillRect(cx + 10 - spin, by - 4, 4, 4);
    g.fillStyle = "#ffffff";
    g.fillRect(cx - 13 + spin, by - 2, 2, 2);
    g.fillRect(cx + 11 - spin, by - 3, 2, 2);
  } else {
    g.fillStyle = "#1b1218";
    g.fillRect(cx - 8, by + 10, 4, 5);
    g.fillRect(cx + 4, by + 10, 4, 5);
    g.fillStyle = "#ffffff";
    g.fillRect(cx - 7, by + 11, 2, 2);
    g.fillRect(cx + 5, by + 11, 2, 2);
  }

  // Snout & rosy blush
  g.fillStyle = muzzle;
  g.fillRect(cx - 7, by + 17, 14, 8);
  g.fillStyle = "#ff7d8f";
  g.fillRect(cx - 3, by + 16, 6, 4);
  g.fillStyle = "#ff9ea8";
  g.fillRect(cx - 12, by + 16, 4, 3);
  g.fillRect(cx + 8, by + 16, 4, 3);
  // Open squeaking mouth when bonked vs cute teeth when normal
  if (hole.state === "hit") {
    g.fillStyle = "#5c1d24";
    g.fillRect(cx - 3, by + 21, 6, 4);
    g.fillStyle = "#ff8599";
    g.fillRect(cx - 2, by + 23, 4, 2);
  } else {
    g.fillStyle = "#ffffff";
    g.fillRect(cx - 2, by + 22, 4, 3);
  }

  g.restore();
}

function drawHammerSwing(g, cx, baseY, hammer) {
  const p = Math.min(1, hammer.t / hammer.dur);
  const alpha = p > 0.7 ? Math.max(0, 1 - (p - 0.7) / 0.3) : 1;

  // Handle extends LEFT (-x) from pivot: POSITIVE angle raises mallet UP, NEGATIVE smacks DOWN onto mole!
  let angle;
  if (REDUCED_MOTION) {
    angle = -0.06;
  } else if (p < 0.20) {
    const k = p / 0.20;
    angle = 0.68 - k * k * 0.78; // +0.68 (raised high) -> -0.10 (smack impact!)
  } else if (p < 0.46) {
    const k = (p - 0.20) / 0.26;
    angle = -0.10 + k * 0.14; // brief impact crunch + recoil
  } else {
    const k = (p - 0.46) / 0.54;
    angle = 0.04 + k * 0.46; // lift back up while fading out
  }

  // Comic impact starburst & shockwave ring right at contact moment
  if (p >= 0.14 && p <= 0.66) {
    const ip = (p - 0.14) / 0.52;
    const ringR = 11 + ip * 20;
    g.save();
    g.globalAlpha = (1 - ip) * 0.92;
    g.strokeStyle = hammer.bomb ? "#ff7552" : hammer.hit ? "#fff49e" : "#e8d5ad";
    g.lineWidth = 2.5;
    g.beginPath();
    g.ellipse(cx, baseY - 18, ringR, ringR * 0.42, 0, 0, Math.PI * 2);
    g.stroke();

    if (p < 0.46 && hammer.hit && !hammer.bomb) {
      // Crisp 8-bit comic 'BONK!' star rays
      g.fillStyle = "#fff8c4";
      g.fillRect(cx - 20, baseY - 26, 6, 3);
      g.fillRect(cx + 14, baseY - 26, 6, 3);
      g.fillRect(cx - 2, baseY - 39, 4, 6);
      g.fillRect(cx - 15, baseY - 35, 4, 4);
      g.fillRect(cx + 11, baseY - 35, 4, 4);
    }
    g.restore();
  }

  // Chunky 16-bit wooden toy arcade mallet pivoting from right side of hole
  g.save();
  g.globalAlpha = alpha;
  g.translate(cx + 26, baseY - 23);
  g.rotate(angle);

  // Wooden handle (extending left from pivot hand)
  g.fillStyle = "#24140d";
  g.fillRect(-30, -4, 32, 8);
  g.fillStyle = "#c98b49";
  g.fillRect(-29, -3, 30, 6);
  g.fillStyle = "#f0be7a";
  g.fillRect(-28, -3, 28, 2);

  // Cherry-red & gold cylindrical toy mallet head striking down onto mole forehead
  g.fillStyle = "#24140d";
  g.fillRect(-38, -20, 18, 26);
  g.fillStyle = "#cf3a44";
  g.fillRect(-36, -18, 14, 22);
  g.fillStyle = "#f2636d";
  g.fillRect(-35, -17, 5, 20);
  // Golden end caps on mallet head
  g.fillStyle = "#ffd859";
  g.fillRect(-37, -18, 16, 4);
  g.fillRect(-37, 0, 16, 4);
  g.fillStyle = "#fff5b8";
  g.fillRect(-35, -17, 6, 2);
  g.fillRect(-35, 1, 6, 2);

  g.restore();
}

function drawBombExplosion(g, cx, baseY, exp) {
  const p = Math.min(1, exp.t / exp.dur);
  const ey = baseY - 14;

  g.save();
  // Expanding fiery blast shockwave ring
  if (p < 0.62) {
    const rk = p / 0.62;
    const rad = 14 + rk * 26;
    g.globalAlpha = (1 - rk) * 0.92;
    g.strokeStyle = p < 0.25 ? "#fff6b0" : "#ff6b3d";
    g.lineWidth = 3;
    g.beginPath();
    g.ellipse(cx, ey + 4, rad, rad * 0.62, 0, 0, Math.PI * 2);
    g.stroke();
  }

  // Stage 1: Blinding white-yellow core flash + pixel blast spikes
  if (p < 0.36) {
    const k = p / 0.36;
    const rad = Math.round(14 + k * 24);
    g.fillStyle = "#ffffff";
    g.globalAlpha = 1 - k * 0.52;
    g.fillRect(cx - rad, ey - Math.round(rad * 0.32), rad * 2, Math.round(rad * 0.64));
    g.fillRect(cx - Math.round(rad * 0.32), ey - rad, Math.round(rad * 0.64), rad * 2);
    g.fillStyle = "#fff59e";
    g.fillRect(cx - Math.round(rad * 0.72), ey - Math.round(rad * 0.72), Math.round(rad * 1.44), Math.round(rad * 1.44));
  }

  // Stage 2: Expanding fiery pixel fireball clouds with crisp 16-bit dark rim
  if (p < 0.78) {
    const k = p / 0.78;
    const alpha = p < 0.48 ? 1 : Math.max(0, 1 - (p - 0.48) / 0.30);
    g.globalAlpha = alpha;
    const puffs = [
      { dx: 0,   dy: -4,  r: 20 + k * 14, col: "#ff5138" },
      { dx: -15, dy: -10, r: 13 + k * 10, col: "#ff8c2b" },
      { dx: 16,  dy: -8,  r: 13 + k * 10, col: "#ff8c2b" },
      { dx: -11, dy: 6,   r: 11 + k * 8,  col: "#d92b3a" },
      { dx: 12,  dy: 7,   r: 11 + k * 8,  col: "#d92b3a" },
      { dx: 0,   dy: -2,  r: 12 + k * 8,  col: "#ffe054" },
      { dx: 0,   dy: -2,  r: 7 + k * 3,   col: "#fff8cc" }
    ];
    // Crisp dark silhouette behind outer fire clouds
    g.fillStyle = "#2b1218";
    for (let i = 0; i < 5; i++) {
      const pf = puffs[i];
      const s = Math.round(pf.r) + 4;
      const px = Math.round(cx + pf.dx * (0.5 + k * 0.8) - s / 2);
      const py = Math.round(ey + pf.dy * (0.5 + k * 0.8) - s / 2);
      g.fillRect(px, py, s, s);
    }
    for (const pf of puffs) {
      const s = Math.round(pf.r);
      const px = Math.round(cx + pf.dx * (0.5 + k * 0.8) - s / 2);
      const py = Math.round(ey + pf.dy * (0.5 + k * 0.8) - s / 2);
      g.fillStyle = pf.col;
      g.fillRect(px, py, s, s);
    }
  }

  // Stage 3: Billowing charcoal pixel smoke clouds rising upward
  if (p > 0.24) {
    const sk = (p - 0.24) / 0.76;
    g.globalAlpha = Math.max(0, (1 - sk) * 0.85);
    const smokes = [
      { dx: -16, dy: -16 - sk * 18, s: 14 + sk * 8, col: "#3d2a38" },
      { dx: 14,  dy: -14 - sk * 20, s: 13 + sk * 7, col: "#4f3a4a" },
      { dx: 0,   dy: -24 - sk * 22, s: 16 + sk * 9, col: "#2b1d29" },
      { dx: -6,  dy: -8  - sk * 12, s: 12 + sk * 6, col: "#5c4557" }
    ];
    for (const sm of smokes) {
      const s = Math.round(sm.s);
      g.fillStyle = sm.col;
      g.fillRect(Math.round(cx + sm.dx - s / 2), Math.round(ey + sm.dy - s / 2), s, s);
    }
  }
  g.restore();
}

function renderMole(timeSec) {
  if (!moleCtx || !moleCanvas) return;
  const g = moleCtx;
  const w = moleCanvas.width; // 270
  const h = moleCanvas.height; // 270
  const cell = w / 3; // 90

  g.save();
  // Damped screen shake when a bomb explodes!
  if (moleState.shakeTimer > 0 && !REDUCED_MOTION) {
    const mag = 5.5 * (moleState.shakeTimer / 0.34);
    const sx = Math.round((Math.random() - 0.5) * 2 * mag);
    const sy = Math.round((Math.random() - 0.5) * 2 * mag);
    g.translate(sx, sy);
  }

  // Cozy 16-bit pixel garden lawn backdrop
  g.fillStyle = "#5aa346";
  g.fillRect(-8, -8, w + 16, h + 16);
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      g.fillStyle = (r + c) % 2 === 0 ? "#67b54e" : "#569c42";
      g.fillRect(c * cell + 3, r * cell + 3, cell - 6, cell - 6);
    }
  }
  // Decorative pixel grass tufts
  g.fillStyle = "#8ce063";
  for (let i = 0; i < 18; i++) {
    const tx = 10 + ((i * 53) % (w - 20));
    const ty = 10 + ((i * 37) % (h - 20));
    g.fillRect(tx, ty, 3, 2);
    g.fillRect(tx + 2, ty - 2, 2, 2);
  }

  // 3x3 Earth mounds & holes
  for (let i = 0; i < 9; i++) {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const cx = col * cell + cell / 2;
    const baseY = row * cell + 68;
    const hole = moleState.holes[i];

    // Brief charred soot ring around bombed hole
    if (hole.scorchTimer > 0) {
      g.fillStyle = `rgba(30, 18, 24, ${(Math.min(1, hole.scorchTimer / 0.75) * 0.52).toFixed(2)})`;
      g.fillRect(cx - 34, baseY - 12, 68, 30);
    }

    // Back rim of dirt mound
    g.fillStyle = "#4d2c19";
    g.fillRect(cx - 28, baseY - 8, 56, 16);
    g.fillStyle = "#26150e"; // Deep dark burrow interior
    g.fillRect(cx - 23, baseY - 5, 46, 11);

    // Draw popping mole / golden mole / bomb
    drawMolePixelSprite(g, cx, baseY + 1, hole, timeSec);

    // Front lip of earthy soil mound overlapping mole bottom
    g.fillStyle = "#3a1e11";
    g.fillRect(cx - 30, baseY + 3, 60, 12);
    g.fillStyle = "#8c5430";
    g.fillRect(cx - 28, baseY + 4, 56, 9);
    g.fillStyle = "#b57445";
    g.fillRect(cx - 24, baseY + 5, 48, 3);

    // Subtle hole number hint (1..9) for keyboard speedrunners
    g.fillStyle = "rgba(255, 244, 206, 0.55)";
    g.font = "bold 9px 'IBM Plex Mono', monospace";
    g.textAlign = "left";
    g.fillText(String(i + 1), col * cell + 8, row * cell + 16);
  }

  // Flying pixel impact sparks / debris
  for (const sp of moleState.sparks) {
    const col = sp.hole % 3;
    const row = Math.floor(sp.hole / 3);
    const cx = col * cell + cell / 2;
    const baseY = row * cell + 68;
    g.globalAlpha = Math.max(0, Math.min(1, sp.life / sp.maxLife * 1.4));
    g.fillStyle = sp.color;
    g.fillRect(Math.round(cx + sp.x), Math.round(baseY + sp.y), sp.size, sp.size);
  }
  g.globalAlpha = 1;

  // Animated 16-bit wooden mallet swings right over tapped holes
  for (const hm of moleState.hammers) {
    const col = hm.hole % 3;
    const row = Math.floor(hm.hole / 3);
    drawHammerSwing(g, col * cell + cell / 2, row * cell + 68, hm);
  }

  // Pixel bomb fireball & smoke explosions (drawn over mallet so blast engulfs strike!)
  for (const exp of moleState.explosions) {
    const col = exp.hole % 3;
    const row = Math.floor(exp.hole / 3);
    drawBombExplosion(g, col * cell + cell / 2, row * cell + 68, exp);
  }

  // Brief fiery red blast flash on bomb detonation
  if (moleState.flashAlpha > 0.01 && !REDUCED_MOTION) {
    g.fillStyle = `rgba(255, 92, 64, ${moleState.flashAlpha.toFixed(2)})`;
    g.fillRect(-8, -8, w + 16, h + 16);
  }

  // Floating hit popups (Chít! +10, Chít! +30 ★, 💥 BÙM! -15, Hụt!)
  g.font = "bold 12px 'IBM Plex Mono', monospace";
  g.textAlign = "center";
  for (const pop of moleState.popups) {
    const col = pop.hole % 3;
    const row = Math.floor(pop.hole / 3);
    const cx = col * cell + cell / 2;
    const elapsed = (pop.maxLife || 0.65) - pop.life;
    const py = row * cell + 26 - elapsed * 24;
    g.globalAlpha = Math.max(0, Math.min(1, pop.life * 2.2));
    g.fillStyle = "#1b1014";
    g.fillText(pop.text, cx + 1, py + 1);
    g.fillStyle = pop.color;
    g.fillText(pop.text, cx, py);
  }
  g.globalAlpha = 1;
  g.restore();
}

function handleTetrisOver() {
  SFX.close();
  vibrate(25);
  const isNewBest = updateBest("tetris", tetrisState.score);
  if (isNewBest && tetrisState.score > 0) setNamRoomSpeech(NAM_ROOM_REACTIONS.arcadeRecord, 4.2);
  emitGardenEvent("garden:arcade-score", {
    game: "tetris",
    score: tetrisState.score,
    lines: tetrisState.lines,
    level: tetrisState.level,
    best: bestScores.tetris,
    isNewBest
  });
  setSpeech(ARCADE_COPY.tetris.over(tetrisState.score, bestScores.tetris));
}

// ---- Main Arcade Frame Loop ----
function tick(now) {
  if (!arcadeOpen) return;
  rafId = requestAnimationFrame(tick);
  const dtMs = Math.min(50, Math.max(0, now - lastFrameMs));
  lastFrameMs = now;
  if (getActiveState().status !== "playing") return;

  if (activeMode === "tetris") {
    const row = tetrisState.current?.row;
    const flashing = tetrisState.flashTimer > 0;
    const res = stepTetris(tetrisState, dtMs);
    // Thao tác phím đã vẽ ngay. Giữa hai nhịp rơi chỉ hiệu ứng xóa hàng thay đổi.
    if (!flashing && !res.locked && !res.over && row === tetrisState.current?.row) return;
    if (res.cleared > 0) {
      SFX.secret();
      vibrate(14);
    } else if (res.locked) {
      SFX.pieceMove(false);
    }
    if (res.over) handleTetrisOver();
    renderTetris();
  } else {
    const res = stepMole(moleState, dtMs / 1000);
    if (res.finished) {
      SFX.fanfare();
      vibrate(25);
      const isNewBest = updateBest("mole", moleState.score);
      if (isNewBest && moleState.score > 0) setNamRoomSpeech(NAM_ROOM_REACTIONS.arcadeRecord, 4.2);
      emitGardenEvent("garden:arcade-score", {
        game: "mole",
        score: moleState.score,
        best: bestScores.mole,
        hits: moleState.hits,
        isNewBest
      });
      setSpeech(ARCADE_COPY.mole.over(moleState.score, bestScores.mole, moleState.hits));
    }
    renderMole(now / 1000);
  }
  syncStatsAndOverlay();
}

// ---- Actions & Controls ----
function startOrResumeActive() {
  const st = getActiveState();
  if (st.status === "paused") {
    st.status = "playing";
    SFX.pick();
    setSpeech(activeMode === "tetris" ? ARCADE_COPY.tetris.playing : ARCADE_COPY.mole.playing);
  } else {
    restartActive();
    return;
  }
  syncStatsAndOverlay();
}

function restartActive() {
  const old = getActiveState();
  if (old.status === "playing" || old.status === "paused") {
    emitGardenEvent("garden:arcade-quit", { game: activeMode, score: old.score, lines: old.lines, level: old.level, hits: old.hits });
  }
  emitGardenEvent("garden:arcade-start", { game: activeMode });
  SFX.open();
  vibrate(10);
  if (activeMode === "tetris") {
    startTetrisGame(tetrisState);
    setSpeech(ARCADE_COPY.tetris.playing);
    renderTetris();
  } else {
    startMoleRound(moleState);
    setSpeech(ARCADE_COPY.mole.playing);
    renderMole(performance.now() / 1000);
  }
  syncStatsAndOverlay();
}

function togglePauseActive() {
  const st = getActiveState();
  if (st.status === "playing") {
    st.status = "paused";
    SFX.pick();
    setSpeech(activeMode === "tetris" ? ARCADE_COPY.tetris.paused : ARCADE_COPY.mole.paused);
  } else if (st.status === "paused") {
    st.status = "playing";
    SFX.pick();
    setSpeech(activeMode === "tetris" ? ARCADE_COPY.tetris.playing : ARCADE_COPY.mole.playing);
  }
  syncStatsAndOverlay();
}

function doTetrisAction(action) {
  if (activeMode !== "tetris") return;
  if (tetrisState.status === "idle" || tetrisState.status === "over") {
    restartActive();
    return;
  }
  if (tetrisState.status !== "playing") return;

  let res = { locked: false, cleared: 0, over: false };
  if (action === "left") {
    const r = moveTetris(tetrisState, -1, 0);
    if (r.moved) SFX.pick();
  } else if (action === "right") {
    const r = moveTetris(tetrisState, 1, 0);
    if (r.moved) SFX.pick();
  } else if (action === "down") {
    res = moveTetris(tetrisState, 0, 1);
  } else if (action === "rotate") {
    if (rotateTetris(tetrisState)) {
      SFX.pick();
      vibrate(6);
    }
  } else if (action === "drop") {
    res = hardDropTetris(tetrisState);
    vibrate(10);
  }

  if (res.cleared > 0) {
    SFX.secret();
    vibrate(14);
  } else if (res.locked) {
    SFX.pieceMove(false);
  }
  if (res.over) handleTetrisOver();
  renderTetris();
  syncStatsAndOverlay();
}

function doWhackHole(index) {
  if (activeMode !== "mole") return;
  if (moleState.status !== "playing") return;
  const res = whackMoleHole(moleState, index);
  if (res.result === "hit") {
    SFX.hammerThud(true);
    SFX.moleSqueak(res.kind === "gold");
    vibrate(res.kind === "gold" ? 18 : 10);
  } else if (res.result === "bomb") {
    SFX.hammerThud(true);
    SFX.bombExplode();
    vibrate(35);
  } else if (res.result === "miss") {
    SFX.hammerThud(false);
    vibrate(6);
  }
  renderMole(performance.now() / 1000);
  syncStatsAndOverlay();
}

export function switchArcadeMode(mode) {
  if (mode !== "tetris" && mode !== "mole") return;
  // Auto-pause the previous game if switching mid-session
  if (tetrisState.status === "playing") tetrisState.status = "paused";
  if (moleState.status === "playing") moleState.status = "paused";

  activeMode = mode;
  SFX.pick();
  const isTetris = mode === "tetris";
  if (tabTetris) {
    tabTetris.classList.toggle("active", isTetris);
    tabTetris.setAttribute("aria-selected", String(isTetris));
  }
  if (tabMole) {
    tabMole.classList.toggle("active", !isTetris);
    tabMole.setAttribute("aria-selected", String(!isTetris));
  }
  if (tetrisPane) tetrisPane.hidden = !isTetris;
  if (molePane) molePane.hidden = isTetris;

  const st = getActiveState();
  if (st.status === "idle") {
    setSpeech(isTetris ? ARCADE_COPY.tetris.intro : ARCADE_COPY.mole.intro);
  } else if (st.status === "paused") {
    setSpeech(isTetris ? ARCADE_COPY.tetris.paused : ARCADE_COPY.mole.paused);
  }

  if (isTetris) renderTetris();
  else renderMole(performance.now() / 1000);
  syncStatsAndOverlay();
}

export function handleArcadeKeydown(e) {
  if (!arcadeOpen) return false;
  if (e.key === "Escape") {
    e.preventDefault();
    closeArcadeCabinet();
    return true;
  }
  const k = e.key.toLowerCase();
  if (k === "p") {
    e.preventDefault();
    togglePauseActive();
    return true;
  }
  if (activeMode === "tetris") {
    if (k === "arrowleft" || k === "a") {
      e.preventDefault();
      doTetrisAction("left");
      return true;
    }
    if (k === "arrowright" || k === "d") {
      e.preventDefault();
      doTetrisAction("right");
      return true;
    }
    if (k === "arrowdown" || k === "s") {
      e.preventDefault();
      doTetrisAction("down");
      return true;
    }
    if (k === "arrowup" || k === "w" || k === "x") {
      e.preventDefault();
      doTetrisAction("rotate");
      return true;
    }
    if (e.key === " ") {
      e.preventDefault();
      doTetrisAction("drop");
      return true;
    }
  } else if (activeMode === "mole" && k >= "1" && k <= "9") {
    e.preventDefault();
    doWhackHole(Number(k) - 1);
    return true;
  }
  return false;
}

export function openArcadeCabinet(initialMode = activeMode) {
  if (!overlay) return;
  setAmbientPopOpen(false);
  focusBeforeOpen = document.activeElement;
  arcadeOpen = true;
  SFX.open();
  vibrate(14);
  spawnBurst(ROOM_ACTORS.arcade.x, ROOM_ACTORS.arcade.y - 10, ["#6bc7ff", "#ffd859", "#ff5c77", "#5ee0b0"], 12);

  switchArcadeMode(initialMode === "mole" ? "mole" : "tetris");
  syncAudioUi();
  overlay.classList.add("open");
  overlay.setAttribute("aria-hidden", "false");
  lastFrameMs = performance.now();
  cancelAnimationFrame(rafId);
  rafId = requestAnimationFrame(tick);

  setTimeout(() => {
    try {
      (modalEl || btnClose)?.focus({ preventScroll: true });
    } catch {}
  }, 25);
}

export function closeArcadeCabinet() {
  if (!arcadeOpen || !overlay) return;
  if (tetrisState.status === "playing") tetrisState.status = "paused";
  if (moleState.status === "playing") moleState.status = "paused";
  arcadeOpen = false;
  cancelAnimationFrame(rafId);
  rafId = null;
  overlay.classList.remove("open");
  overlay.setAttribute("aria-hidden", "true");
  SFX.close();
  if (focusBeforeOpen && typeof focusBeforeOpen.focus === "function") {
    try { focusBeforeOpen.focus({ preventScroll: true }); } catch {}
  }
}

// ---- Wire DOM Listeners ----
if (tabTetris) tabTetris.addEventListener("click", () => switchArcadeMode("tetris"));
if (tabMole) tabMole.addEventListener("click", () => switchArcadeMode("mole"));
if (btnOverlayPlay) btnOverlayPlay.addEventListener("click", startOrResumeActive);
if (btnSound) btnSound.addEventListener("click", () => toggleSound(false));
if (btnPause) btnPause.addEventListener("click", togglePauseActive);
if (btnRestart) btnRestart.addEventListener("click", restartActive);
if (btnClose) btnClose.addEventListener("click", closeArcadeCabinet);

if (overlay) {
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) closeArcadeCabinet();
  });
}

if (tetrisPad) {
  tetrisPad.addEventListener("pointerdown", (e) => {
    const btn = e.target.closest("[data-act]");
    if (!btn) return;
    e.preventDefault();
    doTetrisAction(btn.dataset.act);
  });
}

if (tetrisCanvas) {
  const swipe = { active: false, id: null, startX: 0, startY: 0, lastX: 0, lastY: 0, startTime: 0, moved: false };
  tetrisCanvas.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    if (tetrisState.status === "idle" || tetrisState.status === "over") {
      restartActive();
      return;
    }
    if (tetrisState.status !== "playing") return;
    swipe.active = true;
    swipe.id = e.pointerId;
    swipe.startX = swipe.lastX = e.clientX;
    swipe.startY = swipe.lastY = e.clientY;
    swipe.startTime = performance.now();
    swipe.moved = false;
    try { tetrisCanvas.setPointerCapture(e.pointerId); } catch {}
  });
  tetrisCanvas.addEventListener("pointermove", (e) => {
    if (!swipe.active || e.pointerId !== swipe.id || tetrisState.status !== "playing") return;
    const dx = e.clientX - swipe.lastX;
    const dy = e.clientY - swipe.lastY;
    if (Math.abs(dx) >= 22) {
      const steps = Math.trunc(dx / 22);
      for (let i = 0; i < Math.abs(steps); i++) {
        doTetrisAction(steps > 0 ? "right" : "left");
      }
      swipe.lastX += steps * 22;
      swipe.moved = true;
    } else if (dy >= 26) {
      doTetrisAction("down");
      swipe.lastY += 26;
      swipe.moved = true;
    }
  });
  const endSwipe = (e) => {
    if (!swipe.active || e.pointerId !== swipe.id) return;
    swipe.active = false;
    if (tetrisState.status !== "playing") return;
    const totalDx = e.clientX - swipe.startX;
    const totalDy = e.clientY - swipe.startY;
    const elapsed = performance.now() - swipe.startTime;
    if (!swipe.moved && Math.hypot(totalDx, totalDy) < 14) {
      doTetrisAction("rotate");
    } else if (totalDy >= 44 && Math.abs(totalDx) < 36 && elapsed < 260) {
      doTetrisAction("drop");
    }
  };
  tetrisCanvas.addEventListener("pointerup", endSwipe);
  tetrisCanvas.addEventListener("pointercancel", () => { swipe.active = false; });
}

if (moleCanvas) {
  moleCanvas.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    if (moleState.status === "idle" || moleState.status === "over") {
      restartActive();
      return;
    }
    const rect = moleCanvas.getBoundingClientRect();
    const col = Math.max(0, Math.min(2, Math.floor(((e.clientX - rect.left) / rect.width) * 3)));
    const row = Math.max(0, Math.min(2, Math.floor(((e.clientY - rect.top) / rect.height) * 3)));
    doWhackHole(row * 3 + col);
  });
}
