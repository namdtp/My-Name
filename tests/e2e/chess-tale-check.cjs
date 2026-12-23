// Đánh xong ba ván cờ vua thì Nam kể chuyện. Chạy: node tests/e2e/chess-tale-check.cjs http://127.0.0.1:8791 [thư-mục-ảnh]
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const [base, shots] = process.argv.slice(2);
// Nam đi theo kịch bản để mỗi ván hết sau bốn nước
const engine = fs.readFileSync(path.join(__dirname, "../../src/game/chess.js"), "utf8")
  .replace("export function pickNamChessMove(state) {", `export function pickNamChessMove(state) {
  const plan = [[1, 4, 3, 4], [0, 1, 2, 2], [0, 6, 2, 5]].find(([r, c]) => state.board[r][c] && pieceColor(state.board[r][c]) === "b");
  if (plan) { const m = getAllLegalMoves(state, "b").find((x) => x.from.r === plan[0] && x.from.c === plan[1] && x.to.r === plan[2] && x.to.c === plan[3]); if (m) return m; }`);
const MATE = [[6, 4, 4, 4], [7, 5, 4, 2], [7, 3, 3, 7], [3, 7, 1, 5]];

async function run(browser, w, h, season) {
  const mobile = w < 720;
  const p = await (await browser.newContext({ viewport: { width: w, height: h }, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1 })).newPage();
  p.setDefaultTimeout(8000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.route("**/src/game/chess.js", (r) => r.fulfill({ contentType: "text/javascript", body: engine }));
  await p.goto(`${base}/?season=${season}`);
  await p.waitForSelector("#loading-screen.hidden", { state: "attached" });
  await p.waitForTimeout(400);
  await p.fill("#visitor-name-input", "Bé Na");
  await p.click("#btn-setup-ok");
  await p.evaluate(async () => (await import("/src/ui/board-games.js")).openSofaBoardGame("chess"));
  await p.waitForTimeout(300);
  const move = async ([a, b, c, d]) => {
    await p.click(`[data-r="${a}"][data-c="${b}"]`);
    await p.click(`[data-r="${c}"][data-c="${d}"]`);
    await p.waitForTimeout(420);
  };
  const play = async () => { for (const m of MATE) await move(m); assert.match(await p.textContent("#bg-status-pill"), /Sốp thắng/); };
  const tale = p.locator(".bg-tale");

  await play();
  await p.click("#bg-btn-undo"); // đi lại rồi thắng lần nữa không tính thêm ván
  await p.waitForTimeout(100);
  await move(MATE[3]);
  await p.click("#bg-btn-reset");
  await play();
  await p.waitForTimeout(2000);
  assert.equal(await tale.count(), 0, "mới hai ván thì chưa kể");
  await p.click("#bg-btn-reset");
  await play();
  await tale.waitFor();
  await p.waitForTimeout(400);
  if (shots) await p.screenshot({ path: `${shots}/tale-${w}.png` });
  assert.match(await tale.textContent(), /một cô gái.*Mã bên trái/s);
  assert.ok(await tale.evaluate((e) => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && e.scrollHeight <= e.clientHeight + 1; }), "thấy đủ chữ");
  await p.click(".bg-tale .btn");
  assert.equal(await tale.count(), 0);
  assert.equal(await p.locator(".chess-svg").count(), 32);
  await play();
  await p.waitForTimeout(2000);
  assert.equal(await tale.count(), 0, "chỉ kể một lần");
  assert.deepEqual(errors, []);
  await p.context().close();
  console.log("ok", w, h, season);
}

(async () => {
  const browser = await chromium.launch();
  const jobs = [[390, 844, "winter"], [390, 680, "green"], [320, 568, "winter"], [1280, 800, "green"]];
  await Promise.all(jobs.map((j) => run(browser, ...j).catch((e) => { console.log("FAIL", j.join(" "), e.message); process.exitCode = 1; })));
  await browser.close();
})();
