// Mở quà dưới cây thông và cái ôm từ Nam. Chạy: node tests/e2e/tree-gift-check.cjs http://127.0.0.1:8791 [thư-mục-ảnh]
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const [base, shots] = process.argv.slice(2);
const BEFORE = "2026-12-24T22:58:00+07:00", IN = "2026-12-24T23:00:00+07:00", AFTER = "2026-12-26T22:00:00+07:00";

async function room(browser, { w = 390, h = 844, at = IN, query = "season=winter", reduced = false, look = null } = {}) {
  const mobile = w < 720;
  const page = await (await browser.newContext({ viewport: { width: w, height: h }, isMobile: mobile, hasTouch: mobile, reducedMotion: reduced ? "reduce" : "no-preference" })).newPage();
  page.errors = [];
  page.on("pageerror", (e) => page.errors.push(e.message));
  page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource|ERR_|\/api\//.test(m.text())) page.errors.push(m.text()); });
  await page.clock.setFixedTime(new Date(at));
  await page.goto(`${base}/?${query}`);
  await page.waitForSelector("#loading-screen.hidden", { state: "attached" });
  await page.waitForTimeout(400);
  await page.fill("#visitor-name-input", "Bé Na");
  await page.click("#btn-setup-ok");
  await page.waitForTimeout(400);
  await page.evaluate(async (look) => {
    const [scene, state, ent, col, prof, audio] = await Promise.all(["game/scene", "game/scene-state", "game/entities", "game/collision", "core/profile", "core/audio"].map((m) => import(`/src/${m}.js`)));
    window.T = { scene, state, ...ent, gift: ent.roomState.gift, col, events: [], bells: 0 };
    if (look) Object.assign(prof.progress.appearance, look);
    for (const name of ["garden:tree-gift", "garden:room-toy"]) window.addEventListener(name, () => T.events.push(name));
    const ring = audio.SFX.treeGift;
    audio.SFX.treeGift = () => { T.bells += 1; ring(); };
    scene.enterNamHouse();
  }, look);
  await page.waitForFunction(() => T.state.currentScene === "room_home" && !T.state.sceneFade.active, null, { timeout: 9000 });
  await page.evaluate(() => { Object.assign(T.player, { x: 100, y: 237, dir: "left" }); });
  await page.waitForTimeout(200);
  return page;
}
const press = (p) => p.evaluate(() => document.activeElement?.blur()).then(() => p.keyboard.press("e"));
const step = (p, name) => p.waitForFunction((n) => T.gift.step === n, name, { timeout: 9000 });
const said = (p) => p.evaluate(() => T.namNpc.speech);
const hint = (p) => p.evaluate(() => T.col.findNearestInteractive());
const shot = (p, name) => shots && p.screenshot({ path: `${shots}/gift-${name}.png` });

const CASES = {
  async "trước 23h: vẫn đóng, Nam hẹn giờ"(b) {
    const p = await room(b, { at: BEFORE });
    assert.equal((await hint(p)).btnSub, "Ngó");
    await press(p);
    assert.match(await said(p), /23 giờ đêm 24\/12/);
    await shot(p, "before");
    await p.waitForTimeout(1500);
    assert.deepEqual(await p.evaluate(() => [T.gift.openedAt, T.gift.step, T.events, T.bells]), [Infinity, "", ["garden:room-toy"], 0]);
    return p;
  },
  async "sau 22h ngày 26: quà đã mở hết"(b) {
    const p = await room(b, { at: AFTER });
    await press(p);
    assert.match(await said(p), /năm sau/);
    await p.waitForTimeout(300);
    await shot(p, "after");
    assert.deepEqual(await p.evaluate(() => [T.gift.step, T.events]), ["", ["garden:room-toy"]]);
    return p;
  },
  async "đúng 23h: mở nắp, pháo giấy, chuông, ôm, rồi ôm thêm"(b) {
    const p = await room(b);
    assert.equal((await hint(p)).btnSub, "Mở quà");
    await press(p);
    assert.equal(await p.evaluate(() => T.particles.length > 20 && T.bells), 1);
    await p.waitForTimeout(350);
    await shot(p, "open");
    await press(p); // bấm dồn không mở lại, không bật hộp thoại
    await step(p, "come");
    await press(p);
    await step(p, "hold");
    assert.match(await said(p), /Giáng sinh vui vẻ/);
    const gap = await p.evaluate(() => [Math.abs(T.namNpc.x - T.player.x), T.namNpc.y - T.player.y, T.player.dir !== T.namNpc.dir]);
    assert.deepEqual(gap, [13, 0, true]);
    await p.waitForTimeout(500);
    assert.ok(await p.evaluate(() => T.particles.some((x) => x.kind === "heart")));
    await shot(p, "hug");
    await step(p, "");
    assert.equal((await hint(p)).kind === "tree" ? (await hint(p)).btnSub : "Ôm", "Ôm");
    await p.waitForFunction(() => Math.hypot(T.namNpc.x - T.player.x, T.namNpc.y - T.player.y) > 30, null, { timeout: 6000 }); // Nam lại lùi ra như cũ
    await p.waitForTimeout(600);
    await shot(p, "opened");
    await press(p);
    assert.match(await said(p), /Ôm thêm/);
    await step(p, "hold");
    assert.deepEqual(await p.evaluate(() => [T.bells, T.gift.hugs, T.events.filter((e) => e === "garden:tree-gift").length]), [1, 2, 2]);
    return p;
  },
  async "đi giữa chừng thì thôi, điều khiển không bị khóa"(b) {
    const p = await room(b, { w: 1280, h: 800 });
    await press(p);
    await step(p, "hold");
    const x = await p.evaluate(() => T.player.x);
    await p.keyboard.down("ArrowUp");
    await step(p, "");
    await p.waitForTimeout(400);
    await p.keyboard.up("ArrowUp");
    assert.ok(await p.evaluate(() => T.player.y < 235), String(x));
    await p.waitForTimeout(500);
    assert.equal(await p.evaluate(() => T.gift.step), "");
    return p;
  },
  async "ra vườn giữa chừng, vào lại hộp vẫn mở"(b) {
    const p = await room(b);
    await press(p);
    await step(p, "come");
    await p.evaluate(() => T.scene.exitHouseToGarden());
    await p.waitForFunction(() => T.state.currentScene === "outdoor_farm" && !T.state.sceneFade.active, null, { timeout: 9000 });
    assert.equal(await p.evaluate(() => T.gift.step), "");
    await p.evaluate(() => T.scene.enterNamHouse());
    await p.waitForFunction(() => T.state.currentScene === "room_home" && !T.state.sceneFade.active, null, { timeout: 9000 });
    assert.ok(await p.evaluate(() => T.gift.openedAt < Infinity));
    return p;
  },
  async "chạm vào cây từ xa: đi tới rồi mở"(b) {
    const p = await room(b);
    await p.evaluate(() => { Object.assign(T.player, { x: 160, y: 262 }); });
    const box = await p.evaluate(() => import("/src/core/canvas.js").then(({ gameCanvas }) => { const c = gameCanvas.getBoundingClientRect(); return { x: c.left, y: c.top, width: c.width }; }));
    const k = box.width / 320;
    await p.touchscreen.tap(box.x + 74 * k, box.y + 230 * k);
    await step(p, "hold");
    return p;
  },
  async "giảm chuyển động: không pháo giấy, vẫn được ôm"(b) {
    const p = await room(b, { reduced: true });
    await press(p);
    assert.equal(await p.evaluate(() => T.particles.length), 0);
    await step(p, "hold");
    await p.waitForTimeout(300);
    assert.equal(await p.evaluate(() => T.particles.length), 0);
    await shot(p, "reduced");
    return p;
  },
  async "?gift=1 mở thử trước giờ"(b) {
    const p = await room(b, { at: BEFORE, query: "season=winter&gift=1" });
    await press(p);
    await step(p, "hold");
    return p;
  },
  async "mùa thường không có quà"(b) {
    const p = await room(b, { query: "season=green&gift=1" });
    await press(p);
    assert.equal(await p.evaluate(() => T.gift.step), "");
    return p;
  }
};
const LOOKS = [{ hat: "straw" }, { hat: "reindeer", outfit: "noel" }, { hat: "beanie", outfit: "scarf" }, { hat: "none" }, { hat: "santa" }];
[[1280, 800], [390, 844], [390, 680], [375, 667], [360, 740]].forEach(([w, h], i) => {
  CASES[`${w}×${h}: ôm trong khung, không tràn ngang`] = async (b) => {
    const p = await room(b, { w, h, look: LOOKS[i] });
    if (i % 2) await p.evaluate(() => { Object.assign(T.player, { x: 95, y: 262 }); });
    await press(p);
    await step(p, "hold");
    await p.waitForTimeout(900);
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await shot(p, `${w}x${h}`);
    return p;
  };
});

(async () => {
  const browser = await chromium.launch();
  const jobs = Object.entries(CASES);
  let failed = 0;
  await Promise.all([0, 1, 2].map(async () => {
    for (let job; (job = jobs.shift());) {
      try {
        const page = await job[1](browser);
        assert.deepEqual(page.errors, []);
        await page.context().close();
        console.log("ok  ", job[0]);
      } catch (e) { failed += 1; console.log("FAIL", job[0], "-", e.message.split("\n").slice(0, 8).join(" ")); }
    }
  }));
  await browser.close();
  process.exitCode = failed ? 1 : 0;
})();
