// Ông già Noel bay ngang vườn. Chạy: node tests/e2e/santa-check.cjs http://127.0.0.1:8791 [thư-mục-ảnh]
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const [base, shots] = process.argv.slice(2);
const IN = "2026-12-25T12:00:00+07:00", BEFORE = "2026-12-24T21:50:00+07:00";

async function garden(browser, { w = 390, h = 844, at = IN, query = "season=winter", random = 0, reduced = false } = {}) {
  const mobile = w < 720;
  const page = await (await browser.newContext({ viewport: { width: w, height: h }, isMobile: mobile, hasTouch: mobile, reducedMotion: reduced ? "reduce" : "no-preference" })).newPage();
  page.errors = [];
  page.on("pageerror", (e) => page.errors.push(e.message));
  await page.clock.setFixedTime(new Date(at));
  await page.goto(`${base}/?${query}`);
  await page.waitForSelector("#loading-screen.hidden", { state: "attached" });
  await page.waitForTimeout(400);
  await page.fill("#visitor-name-input", "Bé Na");
  await page.click("#btn-setup-ok");
  await page.waitForTimeout(400);
  await page.evaluate(async (value) => {
    Math.random = () => value;
    const [scene, state, santa, dialogs, tune] = await Promise.all(["game/scene", "game/scene-state", "game/santa", "ui/dialogs", "core/layout"].map((m) => import(`/src/${m}.js`)));
    window.T = { scene, state, santa, dialogs, tune };
  }, random);
  return page;
}
const inScene = (page, name) => page.waitForFunction((n) => T.state.currentScene === n && !T.state.sceneFade.active, name, { timeout: 9000 });
const flying = (page) => page.waitForFunction(() => T.santa.santa.t !== null, null, { timeout: 9000 }).then(() => page.evaluate(() => ({ ...T.santa.santa })));
const idle = (page) => page.evaluate(() => T.santa.santa.t === null && !T.santa.santa.wait);
async function viaHouse(page) {
  await page.evaluate(() => T.scene.enterNamHouse());
  await inScene(page, "room_home");
  await page.evaluate(() => T.scene.exitHouseToGarden());
  await inScene(page, "outdoor_farm");
}

const CASES = {
  async "nhà của Nam, rồi vào lại nhà thì dừng"(b) {
    const p = await garden(b);
    await viaHouse(p);
    assert.ok((await flying(p)).wish);
    await p.waitForSelector("#santa-wish.show", { timeout: 24000 });
    await p.evaluate(() => T.scene.enterNamHouse());
    await inScene(p, "room_home");
    assert.ok(await idle(p));
    assert.equal(await p.locator("#santa-wish.show").count(), 0);
    return p;
  },
  async "sân tuyết"(b) {
    const p = await garden(b);
    await p.evaluate(() => import("/src/game/snow-yard.js").then((m) => m.enterYard(true)));
    await inScene(p, "snow_yard");
    await p.evaluate(() => import("/src/game/snow-yard.js").then((m) => m.leaveYard()));
    assert.ok((await flying(p)).wish);
    return p;
  },
  async "quầy bar và vườn đam mê"(b) {
    const p = await garden(b);
    for (const [id, exit] of [["shop", "#bar-exit"], ["crops", "#passion-exit"]]) {
      await p.evaluate((x) => T.dialogs.openBuildingDialog(x), id);
      await p.waitForSelector(exit);
      assert.ok(await idle(p));
      await p.click(exit);
      assert.ok((await flying(p)).wish, id);
      await p.evaluate(() => T.santa.stopSanta());
    }
    return p;
  },
  async "chưa tới 22h ngày 24: vẫn bay, không có lời chúc"(b) {
    const p = await garden(b, { at: BEFORE });
    await viaHouse(p);
    assert.equal((await flying(p)).wish, "");
    // Mạch dẫn: nghe tiếng từ xa → thấy xe → bay khuất
    for (const line of ["Hình như có gì đó đang tới", "Ông già Noel kìa", "Ông bay mất rồi"]) await p.waitForFunction((x) => document.getElementById("toast").textContent.includes(x), line, { timeout: 20000 });
    await p.waitForFunction(() => T.santa.santa.t === null, null, { timeout: 20000 });
    assert.equal(await p.locator("html.santa-show").count(), 0);
    assert.equal(await p.locator("#santa-wish").count(), 0);
    return p;
  },
  async "ngẫu nhiên: hụt hai lần thì lần ba chắc chắn gặp"(b) {
    const p = await garden(b, { random: 0.99 });
    assert.deepEqual(await p.evaluate(() => [1, 6, 11].map((t) => T.santa.passAt(t).dir * T.santa.santa.dir)), [1, -1, 1]); // bay qua, bay lại, bay qua
    assert.deepEqual(await p.evaluate(() => [1, 2, 3].map(() => { T.santa.onBackToGarden(); return T.santa.santa.wait > 0; })), [false, false, true]);
    return p;
  },
  async "giảm chuyển động: xe đứng yên, có lời chúc"(b) {
    const p = await garden(b, { reduced: true });
    await viaHouse(p);
    await p.waitForSelector("#santa-wish.show", { timeout: 24000 });
    if (shots) await p.screenshot({ path: `${shots}/santa-reduced.png` });
    return p;
  },
  async "nhạc: tự phát kể cả khi loa chưa bật, to dần rồi nhỏ dần, bấm loa là tắt và không tự phát lại"(b) {
    const p = await garden(b);
    // Gắn máy đo vào ngõ ra nhạc để nghe đúng thứ khách nghe
    await p.evaluate(async () => {
      const [{ SFX }, { SANTA_MUSIC }] = await Promise.all([import("/src/core/audio.js"), import("/src/core/santa-music.js")]);
      Object.assign(T, { SFX, MUSIC: SANTA_MUSIC, heard: [] });
      const ac = SFX.getCtx(), meter = ac.createAnalyser(), data = new Float32Array(meter.fftSize = 8192);
      SFX.musicBus.connect(meter);
      setInterval(() => {
        const { t } = T.santa.santa;
        if (t === null || t < 0) return;
        meter.getFloatTimeDomainData(data);
        T.heard.push([t / T.santa.FLIGHT, Math.sqrt(data.reduce((a, v) => a + v * v, 0) / data.length)]);
      }, 60);
    });
    // Luật riêng: loa chưa bật (không phải khách tắt) thì nhạc chuyến bay vẫn kêu
    await p.evaluate(async () => { (await import("/src/core/bgm.js")).BGM.stop(); T.SFX.setEnabled(false); });
    await viaHouse(p);
    await flying(p);
    await p.waitForFunction(() => T.MUSIC.playing);
    assert.equal(await p.evaluate(() => T.SFX.enabled), false);
    await p.waitForFunction(() => T.santa.santa.t > 6.8, null, { timeout: 15000 });
    if (shots) await p.screenshot({ path: `${shots}/santa-magic-390.png` });
    await p.waitForFunction(() => T.santa.santa.t === null, null, { timeout: 20000 });
    const [start, middle, end] = await p.evaluate(() => [[0, 0.06], [0.45, 0.55], [0.93, 1]].map(([a, c]) => {
      const part = T.heard.filter(([q]) => q >= a && q <= c).map(([, v]) => v);
      return part.reduce((x, v) => x + v, 0) / part.length;
    }));
    console.log("      mức tiếng đầu/giữa/cuối:", ...[start, middle, end].map((v) => v.toFixed(4)));
    assert.ok(middle > 0.01 && middle > start * 1.5 && middle > end * 3, [start, middle, end].join(" "));
    await p.evaluate(() => T.SFX.setEnabled(true));
    await viaHouse(p);
    await p.waitForFunction(() => T.MUSIC.playing, null, { timeout: 9000 });
    await p.click("#btn-sound");
    assert.deepEqual(await p.evaluate(() => [T.MUSIC.playing, T.SFX.enabled, T.SFX.mutedByUser]), [false, false, true]);
    await p.evaluate(() => T.santa.stopSanta());
    await viaHouse(p);
    await flying(p);
    await p.waitForTimeout(400);
    assert.equal(await p.evaluate(() => T.MUSIC.playing), false);
    return p;
  },
  async "nhạc nền đang bật thì nhường, bay xong phát lại"(b) {
    const p = await garden(b, { w: 1280, h: 800 });
    const bgm = () => p.evaluate(() => import("/src/core/bgm.js").then(({ BGM }) => [BGM.playing, BGM.held]));
    await p.waitForFunction(() => import("/src/core/bgm.js").then(({ BGM }) => BGM.playing), null, { timeout: 8000 });
    await viaHouse(p);
    await flying(p);
    await p.waitForTimeout(400);
    assert.deepEqual(await bgm(), [false, true]);
    if (shots) for (const [i, t] of [[1, 2.3], [2, 7.4]]) {
      await p.waitForFunction((x) => T.santa.santa.t > x, t, { timeout: 15000 });
      await p.screenshot({ path: `${shots}/santa-pass-${i}.png` });
    }
    await p.waitForFunction(() => T.santa.santa.gift > 0.6, null, { timeout: 20000 });
    if (shots) await p.screenshot({ path: `${shots}/santa-magic-1280.png` });
    // Mở quầy bar giữa chừng: nhạc chuyến bay im, nhạc nền về lại
    await p.evaluate(() => T.dialogs.openBuildingDialog("shop"));
    await p.waitForTimeout(1200);
    assert.deepEqual(await bgm(), [true, false]);
    await p.click("#bar-exit");
    await p.waitForFunction(() => T.santa.santa.t === null, null, { timeout: 20000 });
    await p.waitForTimeout(100);
    assert.deepEqual(await bgm(), [true, false]);
    return p;
  },
  async "mùa xanh: không có gì"(b) {
    const p = await garden(b, { query: "season=green&santa=1" });
    await viaHouse(p);
    await p.waitForTimeout(2200);
    assert.ok(await idle(p));
    return p;
  }
};
// Cả 30 lời phải nằm gọn trong khung vườn ở mọi cỡ màn hình
for (const [w, h] of [[1280, 800], [390, 844], [390, 680], [375, 667], [360, 740]]) CASES[`thiệp vừa khung ${w}×${h}`] = async (b) => {
  const p = await garden(b, { w, h });
  const bad = await p.evaluate(async () => {
    const [{ showWish }, { SANTA_COPY }, { player }] = await Promise.all(["ui/santa", "data/content", "game/entities"].map((m) => import(`/src/${m}.js`)));
    const frame = document.getElementById("game-frame").getBoundingClientRect(), out = [];
    for (const y of [20, 380]) for (const wish of SANTA_COPY.wishes) {
      player.y = y;
      showWish(wish);
      const card = document.getElementById("santa-wish");
      card.style.transition = "none";
      const [box, title, text] = [card, card.firstChild, card.lastChild].map((el) => el.getBoundingClientRect());
      if (box.left < frame.left || box.right > frame.right || box.top < frame.top || box.bottom > frame.bottom || title.bottom > text.top || text.bottom > box.bottom || box.height > frame.height * 0.4) out.push(wish);
    }
    player.y = 160;
    showWish(SANTA_COPY.wishes.reduce((a, c) => c.length > a.length ? c : a));
    return out;
  });
  assert.deepEqual(bad, []);
  assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  if (shots) await p.screenshot({ path: `${shots}/santa-card-${w}x${h}.png` });
  return p;
};

(async () => {
  const browser = await chromium.launch();
  const jobs = Object.entries(CASES);
  let failed = 0;
  await Promise.all([0, 1, 2, 3].map(async () => {
    for (let job; (job = jobs.shift());) {
      try {
        const page = await job[1](browser);
        assert.deepEqual(page.errors, []);
        await page.context().close();
        console.log("ok  ", job[0]);
      } catch (e) { failed += 1; console.log("FAIL", job[0], "-", e.message.split("\n").slice(0, 3).join(" ")); }
    }
  }));
  await browser.close();
  process.exitCode = failed ? 1 : 0;
})();
