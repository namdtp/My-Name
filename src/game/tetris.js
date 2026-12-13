export const TETRIS_COLS = 10;
export const TETRIS_ROWS = 20;

export const TETRIS_PIECES = {
  I: {
    color: "#52d1f7",
    hi: "#b5f1ff",
    shade: "#2684a8",
    shape: [
      [0, 0, 0, 0],
      [1, 1, 1, 1],
      [0, 0, 0, 0],
      [0, 0, 0, 0]
    ]
  },
  O: {
    color: "#ffd94a",
    hi: "#fff4b3",
    shade: "#bd8f1c",
    shape: [
      [1, 1],
      [1, 1]
    ]
  },
  T: {
    color: "#b47aff",
    hi: "#e0c7ff",
    shade: "#6d3ca8",
    shape: [
      [0, 1, 0],
      [1, 1, 1],
      [0, 0, 0]
    ]
  },
  S: {
    color: "#5ee080",
    hi: "#b8f7c6",
    shade: "#2a9147",
    shape: [
      [0, 1, 1],
      [1, 1, 0],
      [0, 0, 0]
    ]
  },
  Z: {
    color: "#ff6673",
    hi: "#ffb8be",
    shade: "#b02e3b",
    shape: [
      [1, 1, 0],
      [0, 1, 1],
      [0, 0, 0]
    ]
  },
  J: {
    color: "#5c8dff",
    hi: "#b5cbff",
    shade: "#2c50a8",
    shape: [
      [1, 0, 0],
      [1, 1, 1],
      [0, 0, 0]
    ]
  },
  L: {
    color: "#ff9d47",
    hi: "#ffd4a8",
    shade: "#b85c18",
    shape: [
      [0, 0, 1],
      [1, 1, 1],
      [0, 0, 0]
    ]
  }
};

const PIECE_KEYS = Object.keys(TETRIS_PIECES);
const LINE_SCORES = [0, 100, 300, 500, 800];

function cloneMatrix(m) {
  return m.map((row) => row.slice());
}

function makeShuffledBag() {
  const bag = PIECE_KEYS.slice();
  for (let i = bag.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [bag[i], bag[j]] = [bag[j], bag[i]];
  }
  return bag;
}

function pullFromBag(state) {
  if (!state.bag.length) state.bag = makeShuffledBag();
  return state.bag.pop();
}

function makePiece(key) {
  const shape = cloneMatrix(TETRIS_PIECES[key].shape);
  const col = Math.floor((TETRIS_COLS - shape[0].length) / 2);
  return { key, shape, row: 0, col };
}

export function canPlacePiece(board, shape, row, col) {
  for (let r = 0; r < shape.length; r++) {
    for (let c = 0; c < shape[r].length; c++) {
      if (!shape[r][c]) continue;
      const br = row + r;
      const bc = col + c;
      if (bc < 0 || bc >= TETRIS_COLS || br >= TETRIS_ROWS) return false;
      if (br >= 0 && board[br][bc]) return false;
    }
  }
  return true;
}

export function getDropIntervalMs(level) {
  return Math.max(105, 760 - (level - 1) * 62);
}

export function createTetrisState() {
  const state = {
    board: Array.from({ length: TETRIS_ROWS }, () => Array(TETRIS_COLS).fill(null)),
    bag: makeShuffledBag(),
    current: null,
    nextKey: null,
    score: 0,
    lines: 0,
    level: 1,
    status: "idle", // "idle" | "playing" | "paused" | "over"
    dropAccMs: 0,
    flashTimer: 0
  };
  state.nextKey = pullFromBag(state);
  state.current = makePiece(pullFromBag(state));
  return state;
}

export function startTetrisGame(state) {
  const fresh = createTetrisState();
  Object.assign(state, fresh);
  state.status = "playing";
  return state;
}

export function getGhostRow(state) {
  if (!state.current) return 0;
  let r = state.current.row;
  while (canPlacePiece(state.board, state.current.shape, r + 1, state.current.col)) {
    r++;
  }
  return r;
}

function lockAndSpawn(state) {
  const { shape, row, col, key } = state.current;
  for (let r = 0; r < shape.length; r++) {
    for (let c = 0; c < shape[r].length; c++) {
      if (!shape[r][c]) continue;
      const br = row + r;
      const bc = col + c;
      if (br >= 0 && br < TETRIS_ROWS && bc >= 0 && bc < TETRIS_COLS) {
        state.board[br][bc] = key;
      }
    }
  }

  let cleared = 0;
  for (let r = TETRIS_ROWS - 1; r >= 0; r--) {
    if (state.board[r].every(Boolean)) {
      state.board.splice(r, 1);
      state.board.unshift(Array(TETRIS_COLS).fill(null));
      cleared++;
      r++;
    }
  }

  if (cleared > 0) {
    state.lines += cleared;
    state.score += (LINE_SCORES[cleared] || 800) * state.level;
    state.level = Math.floor(state.lines / 10) + 1;
    state.flashTimer = 0.22;
  }

  const next = makePiece(state.nextKey);
  state.nextKey = pullFromBag(state);
  state.current = next;
  state.dropAccMs = 0;

  if (!canPlacePiece(state.board, next.shape, next.row, next.col)) {
    state.status = "over";
    return { locked: true, cleared, over: true };
  }
  return { locked: true, cleared, over: false };
}

export function moveTetris(state, dc, dr) {
  if (state.status !== "playing" || !state.current) {
    return { moved: false, locked: false, cleared: 0, over: false };
  }
  const nr = state.current.row + dr;
  const nc = state.current.col + dc;
  if (canPlacePiece(state.board, state.current.shape, nr, nc)) {
    state.current.row = nr;
    state.current.col = nc;
    if (dr > 0) {
      state.score += 1;
      state.dropAccMs = 0;
    }
    return { moved: true, locked: false, cleared: 0, over: false };
  }
  if (dr > 0) {
    return { moved: false, ...lockAndSpawn(state) };
  }
  return { moved: false, locked: false, cleared: 0, over: false };
}

export function rotateTetris(state) {
  if (state.status !== "playing" || !state.current) return false;
  const src = state.current.shape;
  const n = src.length;
  const rot = Array.from({ length: n }, (_, r) =>
    Array.from({ length: n }, (_, c) => src[n - 1 - c][r])
  );
  const kicks = [0, -1, 1, -2, 2];
  for (const dx of kicks) {
    if (canPlacePiece(state.board, rot, state.current.row, state.current.col + dx)) {
      state.current.shape = rot;
      state.current.col += dx;
      return true;
    }
  }
  return false;
}

export function hardDropTetris(state) {
  if (state.status !== "playing" || !state.current) {
    return { dropped: 0, locked: false, cleared: 0, over: false };
  }
  const targetRow = getGhostRow(state);
  const dropped = Math.max(0, targetRow - state.current.row);
  state.current.row = targetRow;
  state.score += dropped * 2;
  return { dropped, ...lockAndSpawn(state) };
}

export function stepTetris(state, dtMs) {
  if (state.flashTimer > 0) {
    state.flashTimer = Math.max(0, state.flashTimer - dtMs / 1000);
  }
  if (state.status !== "playing") {
    return { locked: false, cleared: 0, over: false };
  }
  state.dropAccMs += dtMs;
  const interval = getDropIntervalMs(state.level);
  if (state.dropAccMs >= interval) {
    state.dropAccMs -= interval;
    return moveTetris(state, 0, 1);
  }
  return { locked: false, cleared: 0, over: false };
}
