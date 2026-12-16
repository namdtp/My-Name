// Zero-dependency 11x11 Caro (Gomoku, 5-in-a-row) rules & smart heuristic AI for Nam

export const CARO_SIZE = 11;
const DIRS = [
  [0, 1],
  [1, 0],
  [1, 1],
  [1, -1]
];

function isInside(r, c) {
  return r >= 0 && r < CARO_SIZE && c >= 0 && c < CARO_SIZE;
}

export function createCaroState() {
  const board = Array.from({ length: CARO_SIZE }, () => Array(CARO_SIZE).fill(null));
  return {
    size: CARO_SIZE,
    board,
    turn: "X", // Player is X, Nam is O
    winner: null, // null | 'X' | 'O' | 'draw'
    winLine: [],
    lastMove: null,
    history: []
  };
}

function findWinLine(board, r, c, mark) {
  for (const [dr, dc] of DIRS) {
    const line = [{ r, c }];
    let nr = r + dr;
    let nc = c + dc;
    while (isInside(nr, nc) && board[nr][nc] === mark) {
      line.push({ r: nr, c: nc });
      nr += dr;
      nc += dc;
    }
    nr = r - dr;
    nc = c - dc;
    while (isInside(nr, nc) && board[nr][nc] === mark) {
      line.unshift({ r: nr, c: nc });
      nr -= dr;
      nc -= dc;
    }
    if (line.length >= 5) return line;
  }
  return [];
}

export function applyCaroMove(state, r, c) {
  if (state.winner || !isInside(r, c) || state.board[r][c]) return state;

  const board = state.board.map((row) => row.slice());
  const mark = state.turn;
  board[r][c] = mark;

  const winLine = findWinLine(board, r, c, mark);
  let winner = null;
  if (winLine.length >= 5) {
    winner = mark;
  } else {
    const hasEmpty = board.some((row) => row.some((cell) => cell === null));
    if (!hasEmpty) winner = "draw";
  }

  return {
    size: state.size,
    board,
    turn: mark === "X" ? "O" : "X",
    winner,
    winLine,
    lastMove: { r, c, mark },
    history: [
      ...state.history,
      {
        r,
        c,
        mark,
        prevLastMove: state.lastMove
      }
    ]
  };
}

export function undoCaroMove(state) {
  if (!state.history.length) return state;
  const board = state.board.map((row) => row.slice());
  const history = state.history.slice();

  // Undo Nam's reply + player's move so it returns to player's ('X') turn
  let popped = history.pop();
  if (popped) board[popped.r][popped.c] = null;
  if (popped && popped.mark === "O" && history.length > 0) {
    popped = history.pop();
    if (popped) board[popped.r][popped.c] = null;
  }

  const lastEntry = history.length ? history[history.length - 1] : null;
  return {
    size: state.size,
    board,
    turn: "X",
    winner: null,
    winLine: [],
    lastMove: lastEntry ? { r: lastEntry.r, c: lastEntry.c, mark: lastEntry.mark } : null,
    history
  };
}

function evalPointForMark(board, r, c, mark) {
  let total = 0;
  let strongThreats = 0;

  for (const [dr, dc] of DIRS) {
    let count = 1;
    let openEnds = 0;

    let nr = r + dr;
    let nc = c + dc;
    while (isInside(nr, nc) && board[nr][nc] === mark) {
      count++;
      nr += dr;
      nc += dc;
    }
    if (isInside(nr, nc) && board[nr][nc] === null) openEnds++;

    nr = r - dr;
    nc = c - dc;
    while (isInside(nr, nc) && board[nr][nc] === mark) {
      count++;
      nr -= dr;
      nc -= dc;
    }
    if (isInside(nr, nc) && board[nr][nc] === null) openEnds++;

    if (count >= 5) {
      total += 1_000_000;
    } else if (count === 4) {
      if (openEnds === 2) {
        total += 120_000;
        strongThreats++;
      } else if (openEnds === 1) {
        total += 15_000;
        strongThreats++;
      }
    } else if (count === 3) {
      if (openEnds === 2) {
        total += 12_500;
        strongThreats++;
      } else if (openEnds === 1) {
        total += 1_100;
      }
    } else if (count === 2) {
      if (openEnds === 2) total += 820;
      else if (openEnds === 1) total += 130;
    } else if (count === 1 && openEnds === 2) {
      total += 28;
    }
  }

  // Fork bonus (e.g. double open-3 or closed-4 + open-3)
  if (strongThreats >= 2) total += 65_000;
  return total;
}

export function pickNamCaroMove(state) {
  const board = state.board;
  const center = Math.floor(CARO_SIZE / 2);

  if (!state.history.length) {
    return { r: center, c: center };
  }

  // Collect empty cells near any occupied cell (radius 2)
  const candidates = [];
  for (let r = 0; r < CARO_SIZE; r++) {
    for (let c = 0; c < CARO_SIZE; c++) {
      if (board[r][c] !== null) continue;
      let near = false;
      for (let dr = -2; dr <= 2 && !near; dr++) {
        for (let dc = -2; dc <= 2 && !near; dc++) {
          if (dr === 0 && dc === 0) continue;
          const nr = r + dr;
          const nc = c + dc;
          if (isInside(nr, nc) && board[nr][nc] !== null) near = true;
        }
      }
      if (near) candidates.push({ r, c });
    }
  }

  if (!candidates.length) return { r: center, c: center };

  let bestScore = -Infinity;
  let best = candidates[0];

  for (const cell of candidates) {
    const attack = evalPointForMark(board, cell.r, cell.c, "O");
    const defense = evalPointForMark(board, cell.r, cell.c, "X");
    // Instant win always beats everything; instant block of opponent 5 comes second
    let score;
    if (attack >= 1_000_000) {
      score = 5_000_000;
    } else if (defense >= 1_000_000) {
      score = 4_000_000;
    } else {
      const centerBonus = Math.max(0, 8 - Math.hypot(cell.r - center, cell.c - center)) * 4;
      score = attack * 1.08 + defense + centerBonus + Math.random() * 14;
    }

    if (score > bestScore) {
      bestScore = score;
      best = cell;
    }
  }

  return best;
}
