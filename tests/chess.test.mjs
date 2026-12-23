import test from "node:test";
import assert from "node:assert/strict";
import { createChessState, getAllLegalMoves, applyChessMove, pickNamChessMove } from "../src/game/chess.js";

test("Nam luôn mở đầu bằng Mã b8, sốp đi nước nào cũng vậy", () => {
  const start = createChessState();
  const openings = getAllLegalMoves(start, "w");
  assert.equal(openings.length, 20);
  for (const move of openings) {
    const reply = pickNamChessMove(applyChessMove(start, move));
    assert.deepEqual([reply.from.r, reply.from.c, reply.to.r, reply.to.c], [0, 1, 2, 2]);
  }
});
