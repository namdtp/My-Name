// Ghế cạnh ao: nút A là "Ngồi" khi lại gần ghế trống. Chạy: node tests/e2e/pond-check.cjs http://127.0.0.1:8791 [thư-mục-ảnh]
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const [base, shots] = process.argv.slice(2);

async function run(browser, w, h, season) {
  const mobile = w < 720;
  const p = await (await browser.newContext({ viewport: { width: w, height: h }, isMobile: mobile, hasTouch: mobile })).newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto(`${base}/?season=${season}`);
  await p.waitForSelector("#loading-screen.hidden", { state: "attached" });
  await p.waitForTimeout(400);
  await p.fill("#visitor-name-input", "Bé Na");
  await p.click("#btn-setup-ok");
  await p.waitForTimeout(400);
  await p.evaluate(async () => { window.T = { ...(await import("/src/game/entities.js")), ...(await import("/src/game/pond.js")) }; });
  const stand = async (x, y) => { await p.evaluate(([a, b]) => Object.assign(T.player, { x: a, y: b, seatedByPond: false }), [x, y]); await p.waitForTimeout(250); };
  const label = () => p.locator(mobile ? "#btn-action-sub" : "#pond-stone-label").textContent();
  const act = async () => { if (mobile) await p.tap("#btn-action"); else await p.keyboard.press("e"); await p.waitForTimeout(250); };
  const state = () => p.evaluate(() => [T.player.seatedByPond, T.player.x, T.pondTosses.length]);

  await stand(448, 196);
  assert.equal(await label(), "Ném sỏi");
  for (const [x, seat] of [[318, 329], [372, 361]]) {
    await stand(x, 206);
    assert.equal(await label(), "Ngồi");
    if (shots && seat === 329) await p.screenshot({ path: `${shots}/seat-${w}-a.png` });
    await act();
    assert.deepEqual(await state(), [true, seat, 0]);
    assert.equal(await label(), "Ném sỏi");
  }
  if (shots) await p.screenshot({ path: `${shots}/seat-${w}-b.png` });
  await act();
  assert.deepEqual(await state(), [true, 361, 1]);
  await p.keyboard.down("ArrowLeft"); // bước đi thì đứng dậy, lại ngồi được
  await p.waitForTimeout(120);
  await p.keyboard.up("ArrowLeft");
  await p.waitForTimeout(250);
  assert.equal((await state())[0], false);
  assert.equal(await label(), "Ngồi");
  assert.deepEqual(errors, []);
  await p.context().close();
  console.log("ok", w, h, season);
}

(async () => {
  const browser = await chromium.launch();
  await Promise.all([run(browser, 390, 844, "winter"), run(browser, 360, 740, "green"), run(browser, 1280, 800, "winter")]).catch((e) => { console.log("FAIL", e.message); process.exitCode = 1; });
  await browser.close();
})();
