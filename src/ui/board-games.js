import {
  createChessState,
  pieceColor,
  getLegalMovesForSquare,
  applyChessMove,
  undoChessMove,
  pickNamChessMove,
  findKing,
  isInCheck
} from "../game/chess.js";
import {
  CARO_SIZE,
  createCaroState,
  applyCaroMove,
  undoCaroMove,
  pickNamCaroMove
} from "../game/caro.js";
import { SFX } from "../core/audio.js";
import { vibrate } from "./hud.js";
import { getVisitorName } from "../core/profile.js";
import { ROOM_ACTORS } from "../data/world.js";
import { BOARDGAME_COPY, NAM_ROOM_REACTIONS } from "../data/content.js";
import { player, spawnBurst, resetNamFollower, setNamRoomSpeech } from "../game/entities.js";
import { emitGardenEvent } from "../core/hooks.js";
import { syncAudioUi, toggleSound } from "./sound-controls.js";

const BG_SCORE_KEY = "nam_board_scores_v1";

const overlay = document.getElementById("boardgame-overlay");
const boardStage = document.getElementById("bg-stage");
const namSpeech = document.getElementById("bg-nam-speech");
const statusPill = document.getElementById("bg-status-pill");
const scoreBadge = document.getElementById("bg-score-badge");
const tabChess = document.getElementById("bg-tab-chess");
const tabCaro = document.getElementById("bg-tab-caro");
const btnSound = document.getElementById("bg-btn-sound");
const btnUndo = document.getElementById("bg-btn-undo");
const btnReset = document.getElementById("bg-btn-reset");
const btnClose = document.getElementById("bg-btn-close");

export let boardGameOpen = false;

function loadBoardScores() {
  try {
    const raw = JSON.parse(localStorage.getItem(BG_SCORE_KEY) || "{}");
    const norm = (g) => ({
      win: Number.isFinite(g?.win) ? Math.max(0, Math.floor(g.win)) : 0,
      lose: Number.isFinite(g?.lose) ? Math.max(0, Math.floor(g.lose)) : 0,
      draw: Number.isFinite(g?.draw) ? Math.max(0, Math.floor(g.draw)) : 0
    });
    return { chess: norm(raw.chess), caro: norm(raw.caro) };
  } catch {
    return { chess: { win: 0, lose: 0, draw: 0 }, caro: { win: 0, lose: 0, draw: 0 } };
  }
}

let boardScores = loadBoardScores();

function saveBoardScores() {
  try {
    localStorage.setItem(BG_SCORE_KEY, JSON.stringify(boardScores));
  } catch {}
}

function syncScoreBadge() {
  if (!scoreBadge) return;
  const s = boardScores[activeMode] || { win: 0, lose: 0, draw: 0 };
  scoreBadge.textContent = `Bạn ${s.win}–${s.lose} Nam`;
}

function recordMatchOutcome(mode, outcome) {
  if (!boardScores[mode]) return;
  if (outcome === "win" || outcome === "lose" || outcome === "draw") {
    boardScores[mode][outcome] += 1;
    saveBoardScores();
    syncScoreBadge();
  }
  emitGardenEvent("garden:boardgame-finish", {
    game: mode,
    outcome,
    scores: { ...boardScores[mode] }
  });
  const reactKey = outcome === "win" ? "boardWin" : outcome === "lose" ? "boardLose" : "boardDraw";
  setNamRoomSpeech(NAM_ROOM_REACTIONS[reactKey], 4.0);
}

let activeMode = "chess"; // "chess" | "caro"
let chessState = createChessState();
let chessSelected = null; // { r, c }
let chessLegalTargets = []; // Move[]
let caroState = createCaroState();
let aiThinking = false;
let aiTimer = null;
let focusBeforeOpen = null;

// Crisp 16x16 pixel-art SVG chess piece renderer (matches 16-bit aesthetic cleanly)
function pieceSvg(piece) {
  const isW = piece === piece.toUpperCase();
  const k = piece.toLowerCase();
  const fill = isW ? "#fff8e4" : "#3a3548";
  const hi = isW ? "#ffffff" : "#6b6382";
  const shade = isW ? "#d9c293" : "#211d2b";
  const ink = "#1a1118";

  const shapes = {
    p: `
      <rect x="6" y="3" width="4" height="4" fill="${fill}"/>
      <rect x="7" y="4" width="1" height="1" fill="${hi}"/>
      <rect x="5" y="7" width="6" height="2" fill="${shade}"/>
      <rect x="6" y="9" width="4" height="3" fill="${fill}"/>
      <rect x="4" y="12" width="8" height="2" fill="${shade}"/>
    `,
    r: `
      <rect x="3" y="2" width="2" height="3" fill="${fill}"/>
      <rect x="7" y="2" width="2" height="3" fill="${fill}"/>
      <rect x="11" y="2" width="2" height="3" fill="${fill}"/>
      <rect x="3" y="4" width="10" height="2" fill="${fill}"/>
      <rect x="5" y="6" width="6" height="6" fill="${fill}"/>
      <rect x="6" y="6" width="2" height="5" fill="${hi}"/>
      <rect x="4" y="12" width="8" height="2" fill="${shade}"/>
    `,
    n: `
      <rect x="6" y="2" width="4" height="2" fill="${fill}"/>
      <rect x="4" y="4" width="7" height="3" fill="${fill}"/>
      <rect x="3" y="5" width="3" height="3" fill="${shade}"/>
      <rect x="6" y="5" width="1" height="1" fill="${ink}"/>
      <rect x="6" y="7" width="5" height="5" fill="${fill}"/>
      <rect x="8" y="4" width="2" height="4" fill="${hi}"/>
      <rect x="4" y="12" width="8" height="2" fill="${shade}"/>
    `,
    b: `
      <rect x="7" y="1" width="2" height="2" fill="${hi}"/>
      <rect x="5" y="3" width="6" height="4" fill="${fill}"/>
      <rect x="7" y="4" width="2" height="2" fill="${shade}"/>
      <rect x="6" y="7" width="4" height="5" fill="${fill}"/>
      <rect x="5" y="9" width="6" height="1" fill="${shade}"/>
      <rect x="4" y="12" width="8" height="2" fill="${shade}"/>
    `,
    q: `
      <rect x="2" y="3" width="2" height="2" fill="${hi}"/>
      <rect x="7" y="2" width="2" height="2" fill="${hi}"/>
      <rect x="12" y="3" width="2" height="2" fill="${hi}"/>
      <rect x="3" y="5" width="10" height="3" fill="${fill}"/>
      <rect x="5" y="8" width="6" height="4" fill="${fill}"/>
      <rect x="6" y="6" width="4" height="2" fill="${hi}"/>
      <rect x="4" y="12" width="8" height="2" fill="${shade}"/>
    `,
    k: `
      <rect x="7" y="1" width="2" height="4" fill="${hi}"/>
      <rect x="5" y="2" width="6" height="2" fill="${hi}"/>
      <rect x="4" y="5" width="8" height="4" fill="${fill}"/>
      <rect x="5" y="9" width="6" height="3" fill="${fill}"/>
      <rect x="6" y="6" width="2" height="3" fill="${hi}"/>
      <rect x="4" y="12" width="8" height="2" fill="${shade}"/>
    `
  };

  return `<svg class="chess-svg ${isW ? "is-w" : "is-b"}" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">${shapes[k] || ""}</svg>`;
}

const PIECE_NAMES_VI = BOARDGAME_COPY.pieceNames;
const NAM_CHESS_REPLY_LINES = BOARDGAME_COPY.chessReplies;
const NAM_CARO_REPLY_LINES = BOARDGAME_COPY.caroReplies;

function setNamMessage(text) {
  if (namSpeech) namSpeech.textContent = text;
}

function setStatusText(text, tone = "") {
  if (!statusPill) return;
  statusPill.textContent = text;
  statusPill.className = "bg-status-pill" + (tone ? ` tone-${tone}` : "");
}

function clearPendingAi() {
  if (aiTimer) {
    clearTimeout(aiTimer);
    aiTimer = null;
  }
  aiThinking = false;
}

function renderChessBoard() {
  const checkedKing =
    chessState.status === "check" || chessState.status === "checkmate_w" || chessState.status === "checkmate_b"
      ? findKing(chessState.board, chessState.turn)
      : null;

  const legalMap = new Map();
  for (const mv of chessLegalTargets) {
    legalMap.set(`${mv.to.r},${mv.to.c}`, mv);
  }

  let html = '<div class="chess-board" role="grid" aria-label="Bàn Cờ Vua 8x8">';
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = chessState.board[r][c];
      const light = (r + c) % 2 === 0;
      const isSelected = chessSelected && chessSelected.r === r && chessSelected.c === c;
      const legalMove = legalMap.get(`${r},${c}`);
      const isLastFrom = chessState.lastMove && chessState.lastMove.from.r === r && chessState.lastMove.from.c === c;
      const isLastTo = chessState.lastMove && chessState.lastMove.to.r === r && chessState.lastMove.to.c === c;
      const isKingCheck = checkedKing && checkedKing.r === r && checkedKing.c === c;

      const classes = ["chess-sq", light ? "sq-light" : "sq-dark"];
      if (isSelected) classes.push("is-selected");
      if (isLastFrom || isLastTo) classes.push("is-last");
      if (isKingCheck) classes.push("is-check");
      if (legalMove) classes.push(legalMove.captured ? "is-capture" : "is-legal");

      const coord = `${String.fromCharCode(97 + c)}${8 - r}`;
      const pName = piece ? `${pieceColor(piece) === "w" ? "Trắng" : "Đen"} ${PIECE_NAMES_VI[piece.toLowerCase()]}` : "ô trống";
      html += `<button type="button" class="${classes.join(" ")}" data-r="${r}" data-c="${c}" aria-label="Ô ${coord}: ${pName}">`;
      if (piece) html += pieceSvg(piece);
      if (legalMove) html += '<span class="chess-dot" aria-hidden="true"></span>';
      html += "</button>";
    }
  }
  html += "</div>";
  boardStage.innerHTML = html;

  // Update status badge
  if (chessState.status === "checkmate_w") {
    setStatusText("🎉 Bạn thắng (Chiếu bí!)", "win");
  } else if (chessState.status === "checkmate_b") {
    setStatusText("🏆 Nam thắng (Chiếu bí)", "lose");
  } else if (chessState.status === "stalemate" || chessState.status === "draw") {
    setStatusText("🤝 Hòa cờ", "draw");
  } else if (aiThinking) {
    setStatusText("🤔 Nam đang nghĩ...", "wait");
  } else if (chessState.status === "check") {
    setStatusText(chessState.turn === "w" ? "⚠️ Bạn đang bị chiếu!" : "⚡ Chiếu vua Nam!", "warn");
  } else {
    setStatusText(chessState.turn === "w" ? "⬜ Lượt bạn (Trắng)" : "⬛ Lượt Nam (Đen)", "turn");
  }

  if (btnUndo) btnUndo.disabled = aiThinking || chessState.history.length === 0;
}

function handleChessSquareClick(r, c) {
  if (aiThinking || chessState.turn !== "w") return;
  if (chessState.status === "checkmate_w" || chessState.status === "checkmate_b" || chessState.status === "stalemate" || chessState.status === "draw") {
    return;
  }

  // If clicking a legal target of the currently selected piece, execute the move!
  const chosenMove = chessLegalTargets.find((mv) => mv.to.r === r && mv.to.c === c);
  if (chosenMove) {
    chessState = applyChessMove(chessState, chosenMove);
    chessSelected = null;
    chessLegalTargets = [];
    SFX.pieceMove(Boolean(chosenMove.captured));
    vibrate(10);

    if (chessState.status === "checkmate_w") {
      SFX.fanfare();
      recordMatchOutcome("chess", "win");
      setNamMessage(`Đỉnh quá ${getVisitorName()} ơi! Bạn chiếu bí Nam rồi 🎉 Làm ván phục thù không?`);
      renderChessBoard();
      return;
    }
    if (chessState.status === "stalemate" || chessState.status === "draw") {
      recordMatchOutcome("chess", "draw");
      setNamMessage("Ván này cân tài cân sức quá — hòa cờ đẹp mắt luôn 🤝");
      renderChessBoard();
      return;
    }

    aiThinking = true;
    setNamMessage(chessState.status === "check" ? "Ái chà, chiếu vua mình luôn rồi! Để Nam đỡ nha..." : "Hmm, để Nam tính nước đi tiếp theo chút...");
    renderChessBoard();

    aiTimer = setTimeout(() => {
      aiTimer = null;
      if (!boardGameOpen || activeMode !== "chess") return;
      const aiMove = pickNamChessMove(chessState);
      aiThinking = false;
      if (aiMove) {
        chessState = applyChessMove(chessState, aiMove);
        SFX.pieceMove(Boolean(aiMove.captured));
        if (chessState.status === "checkmate_b") {
          recordMatchOutcome("chess", "lose");
          setNamMessage("Khà khà, ván này Nam chiếu bí rồi nha 😄 Bấm 'Ván mới' phục thù đi!");
        } else if (chessState.status === "stalemate" || chessState.status === "draw") {
          recordMatchOutcome("chess", "draw");
          setNamMessage("Hòa cờ rồi! Cả hai bên giữ thế trận chặt ghê 🤝");
        } else if (chessState.status === "check") {
          setNamMessage("Chiếu tướng rồi nha! Bạn cẩn thận giữ Vua nhé ⚡");
        } else if (aiMove.captured) {
          setNamMessage(`Nam ăn quân ${PIECE_NAMES_VI[aiMove.captured.toLowerCase()]} này nhé 😄 Tới lượt bạn!`);
        } else {
          setNamMessage(NAM_CHESS_REPLY_LINES[chessState.moveCount % NAM_CHESS_REPLY_LINES.length]);
        }
      }
      renderChessBoard();
    }, 340);
    return;
  }

  // Otherwise select a White piece (or deselect)
  const piece = chessState.board[r][c];
  if (piece && pieceColor(piece) === "w") {
    if (chessSelected && chessSelected.r === r && chessSelected.c === c) {
      chessSelected = null;
      chessLegalTargets = [];
    } else {
      chessSelected = { r, c };
      chessLegalTargets = getLegalMovesForSquare(chessState, r, c);
      SFX.pick();
    }
    renderChessBoard();
  } else if (chessSelected) {
    chessSelected = null;
    chessLegalTargets = [];
    renderChessBoard();
  }
}

function renderCaroBoard() {
  const winSet = new Set(caroState.winLine.map((pt) => `${pt.r},${pt.c}`));

  let html = `<div class="caro-board" style="--caro-n:${CARO_SIZE}" role="grid" aria-label="Bàn Cờ Caro ${CARO_SIZE}x${CARO_SIZE}">`;
  for (let r = 0; r < CARO_SIZE; r++) {
    for (let c = 0; c < CARO_SIZE; c++) {
      const val = caroState.board[r][c];
      const isLast = caroState.lastMove && caroState.lastMove.r === r && caroState.lastMove.c === c;
      const isWin = winSet.has(`${r},${c}`);
      const classes = ["caro-cell"];
      if (val === "X") classes.push("is-x");
      else if (val === "O") classes.push("is-o");
      if (isLast) classes.push("is-last");
      if (isWin) classes.push("is-win");

      const label = val ? `Hàng ${r + 1} cột ${c + 1}: quân ${val}` : `Hàng ${r + 1} cột ${c + 1}: trống`;
      html += `<button type="button" class="${classes.join(" ")}" data-r="${r}" data-c="${c}" aria-label="${label}">`;
      if (val === "X") html += '<span class="caro-mark-x" aria-hidden="true">✕</span>';
      else if (val === "O") html += '<span class="caro-mark-o" aria-hidden="true">◯</span>';
      html += "</button>";
    }
  }
  html += "</div>";
  boardStage.innerHTML = html;

  if (caroState.winner === "X") {
    setStatusText("🎉 Bạn thắng 5 liên tiếp!", "win");
  } else if (caroState.winner === "O") {
    setStatusText("🏆 Nam thắng 5 liên tiếp", "lose");
  } else if (caroState.winner === "draw") {
    setStatusText("🤝 Bàn cờ đầy — Hòa!", "draw");
  } else if (aiThinking) {
    setStatusText("🤔 Nam đang nhìn bàn...", "wait");
  } else {
    setStatusText("✕ Lượt bạn (X) · 5 quân thắng", "turn");
  }

  if (btnUndo) btnUndo.disabled = aiThinking || caroState.history.length === 0;
}

function handleCaroCellClick(r, c) {
  if (aiThinking || caroState.winner || caroState.turn !== "X") return;
  if (caroState.board[r][c] !== null) return;

  caroState = applyCaroMove(caroState, r, c);
  SFX.pieceMove(false);
  vibrate(8);

  if (caroState.winner === "X") {
    SFX.fanfare();
    recordMatchOutcome("caro", "win");
    setNamMessage(`Hay quá ${getVisitorName()} ơi! Xếp đủ 5 quân X cực mượt luôn 🎉`);
    renderCaroBoard();
    return;
  }
  if (caroState.winner === "draw") {
    recordMatchOutcome("caro", "draw");
    setNamMessage("Bàn cờ kín mít luôn rồi, hòa ván này nha 🤝");
    renderCaroBoard();
    return;
  }

  aiThinking = true;
  setNamMessage("Để Nam xem nước này chặn ở đâu cho chắc...");
  renderCaroBoard();

  aiTimer = setTimeout(() => {
    aiTimer = null;
    if (!boardGameOpen || activeMode !== "caro") return;
    const mv = pickNamCaroMove(caroState);
    aiThinking = false;
    if (mv) {
      caroState = applyCaroMove(caroState, mv.r, mv.c);
      SFX.pieceMove(false);
      if (caroState.winner === "O") {
        recordMatchOutcome("caro", "lose");
        setNamMessage("Haha, 5 quân O thẳng hàng rồi! Ván sau bạn phục thù nha 😄");
      } else if (caroState.winner === "draw") {
        recordMatchOutcome("caro", "draw");
        setNamMessage("Kín bàn rồi — hai đứa hòa đẹp nha 🤝");
      } else {
        setNamMessage(NAM_CARO_REPLY_LINES[caroState.history.length % NAM_CARO_REPLY_LINES.length]);
      }
    }
    renderCaroBoard();
  }, 260);
}

function renderActiveGame() {
  if (tabChess) {
    const isChess = activeMode === "chess";
    tabChess.classList.toggle("active", isChess);
    tabChess.setAttribute("aria-selected", String(isChess));
  }
  if (tabCaro) {
    const isCaro = activeMode === "caro";
    tabCaro.classList.toggle("active", isCaro);
    tabCaro.setAttribute("aria-selected", String(isCaro));
  }
  syncScoreBadge();
  if (activeMode === "chess") renderChessBoard();
  else renderCaroBoard();
}

export function switchBoardGameMode(mode) {
  if (mode !== "chess" && mode !== "caro") return;
  clearPendingAi();
  activeMode = mode;
  chessSelected = null;
  chessLegalTargets = [];
  SFX.pick();
  if (mode === "chess") {
    setNamMessage(`Chơi Cờ Vua nha ${getVisitorName()}! Bạn cầm quân Trắng đi trước ♟️`);
  } else {
    setNamMessage(`Đổi qua Cờ Caro (5 quân liên tiếp) nha ${getVisitorName()}! Bạn đi X trước ✕`);
  }
  renderActiveGame();
}

export function openSofaBoardGame(initialMode = activeMode) {
  if (!overlay) return;
  clearPendingAi();
  focusBeforeOpen = document.activeElement;

  // Seat player cleanly onto the sofa cushion & let Nam join right next to you!
  player.seatedOnSofa = true;
  player.x = ROOM_ACTORS.sofa.seatPlayerX;
  player.y = ROOM_ACTORS.sofa.seatY;
  player.dir = "down";
  player.moving = false;
  player.target = null;
  spawnBurst(ROOM_ACTORS.sofa.x, ROOM_ACTORS.sofa.y - 8, ["#ffe26a", "#fff7d6", "#7cc2b5"], 12);

  activeMode = initialMode === "caro" ? "caro" : "chess";
  chessSelected = null;
  chessLegalTargets = [];
  boardGameOpen = true;
  SFX.open();
  vibrate(14);

  if (activeMode === "chess") {
    setNamMessage(
      chessState.moveCount === 0
        ? `Ngồi sofa làm ván Cờ Vua với Nam nha ${getVisitorName()}! Bạn cầm Trắng đi trước ♟️`
        : "Tiếp tục ván Cờ Vua đang dở trên sofa nha ♟️"
    );
  } else {
    setNamMessage(
      caroState.history.length === 0
        ? `Làm ván Cờ Caro 5 quân với Nam nha ${getVisitorName()}! Bạn đi X trước ✕`
        : "Tiếp tục ván Cờ Caro đang dở nha ✕"
    );
  }

  renderActiveGame();
  syncAudioUi();
  overlay.classList.add("open");
  overlay.setAttribute("aria-hidden", "false");
  setTimeout(() => {
    try { if (btnClose) btnClose.focus({ preventScroll: true }); } catch (_) {}
  }, 25);
}

export function closeSofaBoardGame() {
  if (!boardGameOpen || !overlay) return;
  clearPendingAi();
  boardGameOpen = false;
  overlay.classList.remove("open");
  overlay.setAttribute("aria-hidden", "true");
  SFX.close();

  // Stand player & Nam gently back up beside the sofa so Nam smoothly resumes following
  player.seatedOnSofa = false;
  player.x = ROOM_ACTORS.sofa.standX;
  player.y = ROOM_ACTORS.sofa.standY;
  player.dir = "down";
  player.moving = false;
  player.target = null;
  resetNamFollower(ROOM_ACTORS.sofa.standX + 26, ROOM_ACTORS.sofa.standY, "left");

  if (focusBeforeOpen && typeof focusBeforeOpen.focus === "function") {
    try { focusBeforeOpen.focus({ preventScroll: true }); } catch (_) {}
  }
}

// Wire controls inside modal
if (tabChess) tabChess.addEventListener("click", () => switchBoardGameMode("chess"));
if (tabCaro) tabCaro.addEventListener("click", () => switchBoardGameMode("caro"));
if (btnSound) btnSound.addEventListener("click", () => toggleSound(false));

if (boardStage) {
  boardStage.addEventListener("click", (e) => {
    const cell = e.target.closest("[data-r][data-c]");
    if (!cell) return;
    const r = Number(cell.dataset.r);
    const c = Number(cell.dataset.c);
    if (activeMode === "chess") handleChessSquareClick(r, c);
    else handleCaroCellClick(r, c);
  });
}

if (btnUndo) {
  btnUndo.addEventListener("click", () => {
    if (aiThinking) return;
    SFX.pick();
    if (activeMode === "chess") {
      chessState = undoChessMove(chessState);
      chessSelected = null;
      chessLegalTargets = [];
      setNamMessage("Okii cho bạn đi lại nước vừa rồi đó 😉");
    } else {
      caroState = undoCaroMove(caroState);
      setNamMessage("Okii rút lại nước cờ vừa rồi nha 😉");
    }
    renderActiveGame();
  });
}

if (btnReset) {
  btnReset.addEventListener("click", () => {
    clearPendingAi();
    SFX.open();
    if (activeMode === "chess") {
      chessState = createChessState();
      chessSelected = null;
      chessLegalTargets = [];
      setNamMessage("Xếp bàn Cờ Vua mới rồi! Mời bạn đi trước ♟️");
    } else {
      caroState = createCaroState();
      setNamMessage("Làm ván Cờ Caro mới nha! Mời bạn đặt quân X đầu tiên ✕");
    }
    renderActiveGame();
  });
}

if (btnClose) btnClose.addEventListener("click", closeSofaBoardGame);
if (overlay) {
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) closeSofaBoardGame();
  });
}
