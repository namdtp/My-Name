import test from "node:test";
import assert from "node:assert/strict";
import { ACTIVITY } from "../src/services/activity-list.js";
import { validateActivityPayload } from "../server/validation.js";

test("Kết quả ván cờ và máy game ghi đủ chi tiết, kể cả số lớn nhất vẫn được máy chủ nhận", () => {
  const cases = [
    ["boardgame-start", { game: "chess" }, "chess"],
    ["boardgame-finish", { game: "chess", outcome: "win", moves: 24, undos: 0 }, "chess:win:moves-24"],
    ["boardgame-finish", { game: "caro", outcome: "draw", moves: 999, undos: 9999 }, "caro:draw:moves-999:undo-9999"],
    ["boardgame-quit", { game: "caro", moves: 7 }, "caro:moves-7"],
    ["arcade-start", { game: "mole" }, "mole"],
    ["arcade-score", { game: "tetris", score: 9999999, lines: 9999, level: 999, isNewBest: true }, "tetris:9999999:lines-9999:level-999:best"],
    ["arcade-score", { game: "mole", score: 0, hits: 0, isNewBest: false }, "mole:0:hits-0"],
    ["arcade-quit", { game: "mole", score: 40, hits: 4 }, "mole:40:hits-4"]
  ];
  cases.forEach(([action, event, detail], seq) => {
    assert.equal(ACTIVITY[action](event), detail);
    validateActivityPayload({ consentVersion: "v4", sessionId: "act_session_1", events: [{ seq, action, detail, count: 1, ago: 0 }] });
  });
});
