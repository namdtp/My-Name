// Zero-dependency 16-bit Chess rules engine & lightweight Alpha-Beta AI for Nam

export const PIECE_VALUE = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000
};

// Piece-square tables from White's perspective (row 0 = rank 8, row 7 = rank 1)
const PST_PAWN = [
  [ 0,  0,  0,  0,  0,  0,  0,  0],
  [50, 50, 50, 50, 50, 50, 50, 50],
  [10, 10, 20, 30, 30, 20, 10, 10],
  [ 5,  5, 10, 27, 27, 10,  5,  5],
  [ 0,  0,  0, 24, 24,  0,  0,  0],
  [ 5, -5,-10,  0,  0,-10, -5,  5],
  [ 5, 10, 10,-20,-20, 10, 10,  5],
  [ 0,  0,  0,  0,  0,  0,  0,  0]
];

const PST_KNIGHT = [
  [-50,-40,-30,-30,-30,-30,-40,-50],
  [-40,-20,  0,  0,  0,  0,-20,-40],
  [-30,  0, 12, 16, 16, 12,  0,-30],
  [-30,  5, 16, 22, 22, 16,  5,-30],
  [-30,  0, 16, 22, 22, 16,  0,-30],
  [-30,  5, 12, 16, 16, 12,  5,-30],
  [-40,-20,  0,  5,  5,  0,-20,-40],
  [-50,-40,-30,-30,-30,-30,-40,-50]
];

const PST_BISHOP = [
  [-20,-10,-10,-10,-10,-10,-10,-20],
  [-10,  0,  0,  0,  0,  0,  0,-10],
  [-10,  0,  6, 12, 12,  6,  0,-10],
  [-10,  6,  6, 12, 12,  6,  6,-10],
  [-10,  0, 12, 12, 12, 12,  0,-10],
  [-10, 10, 10, 10, 10, 10, 10,-10],
  [-10,  6,  0,  0,  0,  0,  6,-10],
  [-20,-10,-10,-10,-10,-10,-10,-20]
];

const PST_ROOK = [
  [ 0,  0,  0,  0,  0,  0,  0,  0],
  [ 5, 10, 10, 10, 10, 10, 10,  5],
  [-5,  0,  0,  0,  0,  0,  0, -5],
  [-5,  0,  0,  0,  0,  0,  0, -5],
  [-5,  0,  0,  0,  0,  0,  0, -5],
  [-5,  0,  0,  0,  0,  0,  0, -5],
  [-5,  0,  0,  0,  0,  0,  0, -5],
  [ 0,  0,  0,  5,  5,  0,  0,  0]
];

const PST_QUEEN = [
  [-20,-10,-10, -5, -5,-10,-10,-20],
  [-10,  0,  0,  0,  0,  0,  0,-10],
  [-10,  0,  5,  5,  5,  5,  0,-10],
  [ -5,  0,  5,  5,  5,  5,  0, -5],
  [  0,  0,  5,  5,  5,  5,  0, -5],
  [-10,  5,  5,  5,  5,  5,  0,-10],
  [-10,  0,  5,  0,  0,  0,  0,-10],
  [-20,-10,-10, -5, -5,-10,-10,-20]
];

const PST_KING = [
  [-30,-40,-40,-50,-50,-40,-40,-30],
  [-30,-40,-40,-50,-50,-40,-40,-30],
  [-30,-40,-40,-50,-50,-40,-40,-30],
  [-30,-40,-40,-50,-50,-40,-40,-30],
  [-20,-30,-30,-40,-40,-30,-30,-20],
  [-10,-20,-20,-20,-20,-20,-20,-10],
  [ 20, 20,  0,  0,  0,  0, 20, 20],
  [ 20, 30, 10,  0,  0, 10, 30, 20]
];

const PST = {
  p: PST_PAWN,
  n: PST_KNIGHT,
  b: PST_BISHOP,
  r: PST_ROOK,
  q: PST_QUEEN,
  k: PST_KING
};

const INITIAL_ROWS = [
  "rnbqkbnr",
  "pppppppp",
  "........",
  "........",
  "........",
  "........",
  "PPPPPPPP",
  "RNBQKBNR"
];

export function pieceColor(piece) {
  if (!piece) return null;
  return piece === piece.toUpperCase() ? "w" : "b";
}

function isInside(r, c) {
  return r >= 0 && r < 8 && c >= 0 && c < 8;
}

function cloneBoard(board) {
  return board.map((row) => row.slice());
}

export function createChessState() {
  const board = INITIAL_ROWS.map((row) =>
    row.split("").map((ch) => (ch === "." ? null : ch))
  );
  return {
    board,
    turn: "w",
    castling: { wK: true, wQ: true, bK: true, bQ: true },
    enPassant: null,
    lastMove: null,
    status: "playing",
    moveCount: 0,
    capturedByW: [],
    capturedByB: [],
    history: []
  };
}

export function findKing(board, color) {
  const target = color === "w" ? "K" : "k";
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (board[r][c] === target) return { r, c };
    }
  }
  return null;
}

export function isSquareAttacked(board, r, c, attackerColor) {
  const isW = attackerColor === "w";
  // 1. Pawn attacks
  const pawnRow = isW ? r + 1 : r - 1;
  const pawnChar = isW ? "P" : "p";
  if (isInside(pawnRow, c - 1) && board[pawnRow][c - 1] === pawnChar) return true;
  if (isInside(pawnRow, c + 1) && board[pawnRow][c + 1] === pawnChar) return true;

  // 2. Knight attacks
  const knightChar = isW ? "N" : "n";
  const knightDeltas = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
  for (const [dr, dc] of knightDeltas) {
    const nr = r + dr;
    const nc = c + dc;
    if (isInside(nr, nc) && board[nr][nc] === knightChar) return true;
  }

  // 3. King adjacent
  const kingChar = isW ? "K" : "k";
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const nr = r + dr;
      const nc = c + dc;
      if (isInside(nr, nc) && board[nr][nc] === kingChar) return true;
    }
  }

  // 4. Orthogonal sliding (Rook / Queen)
  const rookChar = isW ? "R" : "r";
  const queenChar = isW ? "Q" : "q";
  for (const [dr, dc] of [[-1,0],[1,0],[0,-1],[0,1]]) {
    let nr = r + dr;
    let nc = c + dc;
    while (isInside(nr, nc)) {
      const p = board[nr][nc];
      if (p) {
        if (p === rookChar || p === queenChar) return true;
        break;
      }
      nr += dr;
      nc += dc;
    }
  }

  // 5. Diagonal sliding (Bishop / Queen)
  const bishopChar = isW ? "B" : "b";
  for (const [dr, dc] of [[-1,-1],[-1,1],[1,-1],[1,1]]) {
    let nr = r + dr;
    let nc = c + dc;
    while (isInside(nr, nc)) {
      const p = board[nr][nc];
      if (p) {
        if (p === bishopChar || p === queenChar) return true;
        break;
      }
      nr += dr;
      nc += dc;
    }
  }

  return false;
}

export function isInCheck(board, color) {
  const king = findKing(board, color);
  if (!king) return false;
  return isSquareAttacked(board, king.r, king.c, color === "w" ? "b" : "w");
}

function getPseudoMoves(state, r, c) {
  const board = state.board;
  const piece = board[r][c];
  if (!piece) return [];
  const color = pieceColor(piece);
  const opp = color === "w" ? "b" : "w";
  const kind = piece.toLowerCase();
  const moves = [];

  if (kind === "p") {
    const dir = color === "w" ? -1 : 1;
    const startRow = color === "w" ? 6 : 1;
    const promoRow = color === "w" ? 0 : 7;
    const oneR = r + dir;
    if (isInside(oneR, c) && !board[oneR][c]) {
      moves.push({ from: { r, c }, to: { r: oneR, c }, promo: oneR === promoRow });
      const twoR = r + dir * 2;
      if (r === startRow && !board[twoR][c]) {
        moves.push({ from: { r, c }, to: { r: twoR, c }, doublePush: true });
      }
    }
    for (const dc of [-1, 1]) {
      const nc = c + dc;
      if (!isInside(oneR, nc)) continue;
      const target = board[oneR][nc];
      if (target && pieceColor(target) === opp) {
        moves.push({ from: { r, c }, to: { r: oneR, c: nc }, captured: target, promo: oneR === promoRow });
      } else if (state.enPassant && state.enPassant.r === oneR && state.enPassant.c === nc) {
        moves.push({
          from: { r, c },
          to: { r: oneR, c: nc },
          captured: board[r][nc],
          enPassant: true
        });
      }
    }
  } else if (kind === "n") {
    for (const [dr, dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]) {
      const nr = r + dr;
      const nc = c + dc;
      if (!isInside(nr, nc)) continue;
      const target = board[nr][nc];
      if (!target || pieceColor(target) === opp) {
        moves.push({ from: { r, c }, to: { r: nr, c: nc }, captured: target || null });
      }
    }
  } else if (kind === "b" || kind === "r" || kind === "q") {
    const dirs = [];
    if (kind === "b" || kind === "q") dirs.push([-1,-1],[-1,1],[1,-1],[1,1]);
    if (kind === "r" || kind === "q") dirs.push([-1,0],[1,0],[0,-1],[0,1]);
    for (const [dr, dc] of dirs) {
      let nr = r + dr;
      let nc = c + dc;
      while (isInside(nr, nc)) {
        const target = board[nr][nc];
        if (!target) {
          moves.push({ from: { r, c }, to: { r: nr, c: nc } });
        } else {
          if (pieceColor(target) === opp) {
            moves.push({ from: { r, c }, to: { r: nr, c: nc }, captured: target });
          }
          break;
        }
        nr += dr;
        nc += dc;
      }
    }
  } else if (kind === "k") {
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const nr = r + dr;
        const nc = c + dc;
        if (!isInside(nr, nc)) continue;
        const target = board[nr][nc];
        if (!target || pieceColor(target) === opp) {
          moves.push({ from: { r, c }, to: { r: nr, c: nc }, captured: target || null });
        }
      }
    }
    // Castling
    const homeRow = color === "w" ? 7 : 0;
    const rookChar = color === "w" ? "R" : "r";
    if (r === homeRow && c === 4 && !isSquareAttacked(board, homeRow, 4, opp)) {
      const canK = color === "w" ? state.castling.wK : state.castling.bK;
      const canQ = color === "w" ? state.castling.wQ : state.castling.bQ;
      if (
        canK &&
        board[homeRow][7] === rookChar &&
        !board[homeRow][5] &&
        !board[homeRow][6] &&
        !isSquareAttacked(board, homeRow, 5, opp) &&
        !isSquareAttacked(board, homeRow, 6, opp)
      ) {
        moves.push({ from: { r, c }, to: { r: homeRow, c: 6 }, castle: "K" });
      }
      if (
        canQ &&
        board[homeRow][0] === rookChar &&
        !board[homeRow][1] &&
        !board[homeRow][2] &&
        !board[homeRow][3] &&
        !isSquareAttacked(board, homeRow, 3, opp) &&
        !isSquareAttacked(board, homeRow, 2, opp)
      ) {
        moves.push({ from: { r, c }, to: { r: homeRow, c: 2 }, castle: "Q" });
      }
    }
  }

  return moves;
}

function applyMoveLite(state, move) {
  const board = cloneBoard(state.board);
  const castling = { ...state.castling };
  const piece = board[move.from.r][move.from.c];
  const color = pieceColor(piece);

  board[move.from.r][move.from.c] = null;
  if (move.enPassant) {
    board[move.from.r][move.to.c] = null;
  }
  const placed = move.promo ? (color === "w" ? "Q" : "q") : piece;
  board[move.to.r][move.to.c] = placed;

  if (move.castle === "K") {
    const rr = move.from.r;
    board[rr][5] = board[rr][7];
    board[rr][7] = null;
  } else if (move.castle === "Q") {
    const rr = move.from.r;
    board[rr][3] = board[rr][0];
    board[rr][0] = null;
  }

  // Update castling rights
  if (piece === "K") { castling.wK = false; castling.wQ = false; }
  if (piece === "k") { castling.bK = false; castling.bQ = false; }
  if (move.from.r === 7 && move.from.c === 0) castling.wQ = false;
  if (move.from.r === 7 && move.from.c === 7) castling.wK = false;
  if (move.from.r === 0 && move.from.c === 0) castling.bQ = false;
  if (move.from.r === 0 && move.from.c === 7) castling.bK = false;
  if (move.to.r === 7 && move.to.c === 0) castling.wQ = false;
  if (move.to.r === 7 && move.to.c === 7) castling.wK = false;
  if (move.to.r === 0 && move.to.c === 0) castling.bQ = false;
  if (move.to.r === 0 && move.to.c === 7) castling.bK = false;

  const enPassant = move.doublePush
    ? { r: (move.from.r + move.to.r) / 2, c: move.from.c }
    : null;

  return {
    board,
    turn: color === "w" ? "b" : "w",
    castling,
    enPassant
  };
}

export function getLegalMovesForSquare(state, r, c) {
  const piece = state.board[r][c];
  if (!piece || pieceColor(piece) !== state.turn) return [];
  const color = state.turn;
  const pseudo = getPseudoMoves(state, r, c);
  const legal = [];
  for (const mv of pseudo) {
    const next = applyMoveLite(state, mv);
    if (!isInCheck(next.board, color)) {
      legal.push(mv);
    }
  }
  return legal;
}

export function getAllLegalMoves(state, color = state.turn) {
  const temp = color === state.turn ? state : { ...state, turn: color };
  const moves = [];
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = temp.board[r][c];
      if (p && pieceColor(p) === color) {
        const list = getLegalMovesForSquare(temp, r, c);
        for (const mv of list) moves.push(mv);
      }
    }
  }
  return moves;
}

function isInsufficientMaterial(board) {
  const minors = [];
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (!p) continue;
      const k = p.toLowerCase();
      if (k === "k") continue;
      if (k === "p" || k === "r" || k === "q") return false;
      minors.push(k);
    }
  }
  return minors.length <= 1;
}

export function applyChessMove(state, move) {
  const snapshot = {
    board: cloneBoard(state.board),
    turn: state.turn,
    castling: { ...state.castling },
    enPassant: state.enPassant ? { ...state.enPassant } : null,
    lastMove: state.lastMove,
    status: state.status,
    moveCount: state.moveCount,
    capturedByW: state.capturedByW.slice(),
    capturedByB: state.capturedByB.slice()
  };

  const moverColor = state.turn;
  const moverPiece = state.board[move.from.r][move.from.c];
  const captured = move.captured || state.board[move.to.r][move.to.c] || null;
  const nextLite = applyMoveLite(state, move);

  const capturedByW = state.capturedByW.slice();
  const capturedByB = state.capturedByB.slice();
  if (captured) {
    if (moverColor === "w") capturedByW.push(captured);
    else capturedByB.push(captured);
  }

  const nextState = {
    board: nextLite.board,
    turn: nextLite.turn,
    castling: nextLite.castling,
    enPassant: nextLite.enPassant,
    lastMove: { from: move.from, to: move.to, piece: moverPiece, captured, promo: Boolean(move.promo), castle: move.castle || null },
    moveCount: state.moveCount + 1,
    capturedByW,
    capturedByB,
    status: "playing",
    history: [...state.history, snapshot]
  };

  const oppMoves = getAllLegalMoves(nextState, nextState.turn);
  const inChk = isInCheck(nextState.board, nextState.turn);
  if (oppMoves.length === 0) {
    nextState.status = inChk ? (nextState.turn === "w" ? "checkmate_b" : "checkmate_w") : "stalemate";
  } else if (isInsufficientMaterial(nextState.board)) {
    nextState.status = "draw";
  } else if (inChk) {
    nextState.status = "check";
  }

  return nextState;
}

export function undoChessMove(state) {
  if (!state.history.length) return state;
  // Undo back to White's turn (2 plies after Nam replies, or 1 ply if currently Black's turn)
  const hist = state.history.slice();
  let snap = hist.pop();
  if (snap && snap.turn === "b" && hist.length > 0) {
    snap = hist.pop();
  }
  return { ...snap, history: hist };
}

// ---- Lightweight Alpha-Beta AI for Nam (Black) ----
function evaluateBoardForBlack(board) {
  let score = 0;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (!p) continue;
      const k = p.toLowerCase();
      const base = PIECE_VALUE[k] || 0;
      const pstTable = PST[k];
      if (pieceColor(p) === "b") {
        const pstVal = pstTable ? pstTable[7 - r][c] : 0;
        score += base + pstVal;
      } else {
        const pstVal = pstTable ? pstTable[r][c] : 0;
        score -= base + pstVal;
      }
    }
  }
  return score;
}

function scoreMoveOrder(state, mv) {
  let s = 0;
  if (mv.captured) {
    const victim = PIECE_VALUE[mv.captured.toLowerCase()] || 100;
    const attacker = PIECE_VALUE[(state.board[mv.from.r][mv.from.c] || "p").toLowerCase()] || 100;
    s += victim * 10 - attacker;
  }
  if (mv.promo) s += 850;
  if (mv.castle) s += 120;
  return s;
}

function quiesce(state, alpha, beta, maximizing, qDepth) {
  const standPat = evaluateBoardForBlack(state.board);
  if (qDepth <= 0) return standPat;

  if (maximizing) {
    if (standPat >= beta) return beta;
    if (standPat > alpha) alpha = standPat;
    const captures = getAllLegalMoves(state, "b").filter((m) => m.captured || m.promo);
    captures.sort((a, b) => scoreMoveOrder(state, b) - scoreMoveOrder(state, a));
    for (const mv of captures) {
      const next = applyMoveLite(state, mv);
      const val = quiesce(next, alpha, beta, false, qDepth - 1);
      if (val >= beta) return beta;
      if (val > alpha) alpha = val;
    }
    return alpha;
  } else {
    if (standPat <= alpha) return alpha;
    if (standPat < beta) beta = standPat;
    const captures = getAllLegalMoves(state, "w").filter((m) => m.captured || m.promo);
    captures.sort((a, b) => scoreMoveOrder(state, b) - scoreMoveOrder(state, a));
    for (const mv of captures) {
      const next = applyMoveLite(state, mv);
      const val = quiesce(next, alpha, beta, true, qDepth - 1);
      if (val <= alpha) return alpha;
      if (val < beta) beta = val;
    }
    return beta;
  }
}

function alphaBeta(state, depth, alpha, beta, maximizing) {
  const color = maximizing ? "b" : "w";
  const moves = getAllLegalMoves(state, color);
  if (moves.length === 0) {
    if (isInCheck(state.board, color)) {
      return maximizing ? -18000 - depth * 10 : 18000 + depth * 10;
    }
    return 0;
  }
  if (depth === 0) {
    return quiesce(state, alpha, beta, maximizing, 1);
  }

  moves.sort((a, b) => scoreMoveOrder(state, b) - scoreMoveOrder(state, a));

  if (maximizing) {
    let best = -Infinity;
    for (const mv of moves) {
      const next = applyMoveLite(state, mv);
      const val = alphaBeta(next, depth - 1, alpha, beta, false);
      if (val > best) best = val;
      if (best > alpha) alpha = best;
      if (beta <= alpha) break;
    }
    return best;
  } else {
    let best = Infinity;
    for (const mv of moves) {
      const next = applyMoveLite(state, mv);
      const val = alphaBeta(next, depth - 1, alpha, beta, true);
      if (val < best) best = val;
      if (best < beta) beta = best;
      if (beta <= alpha) break;
    }
    return best;
  }
}

export function pickNamChessMove(state) {
  const moves = getAllLegalMoves(state, "b");
  if (!moves.length) return null;
  // Khai cuộc quen của Nam: Mã b8, bên tay phải Nam và bên trái màn hình của khách
  if (state.moveCount === 1) {
    const knight = moves.find((m) => m.from.r === 0 && m.from.c === 1 && m.to.r === 2 && m.to.c === 2);
    if (knight) return knight;
  }
  moves.sort((a, b) => scoreMoveOrder(state, b) - scoreMoveOrder(state, a));

  let bestScore = -Infinity;
  let bestMoves = [];

  for (const mv of moves) {
    const next = applyMoveLite(state, mv);
    const val = alphaBeta(next, 1, -Infinity, Infinity, false);
    const jittered = val + (Math.random() - 0.5) * 6;
    if (jittered > bestScore) {
      bestScore = jittered;
      bestMoves = [mv];
    } else if (Math.abs(jittered - bestScore) < 3) {
      bestMoves.push(mv);
    }
  }

  return bestMoves[Math.floor(Math.random() * bestMoves.length)] || moves[0];
}
