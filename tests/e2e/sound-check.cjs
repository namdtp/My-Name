// Âm thanh: loa bật sẵn, luật riêng, tiếng bấm nút, gửi thư. Chạy: node tests/e2e/sound-check.cjs http://127.0.0.1:8791 [thư-mục-ảnh]
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const [base, shots] = process.argv.slice(2);

async function open(browser, { w = 390, h = 844, season = "winter" } = {}) {
  const mobile = w < 720;
  const page = await (await browser.newContext({ viewport: { width: w, height: h }, isMobile: mobile, hasTouch: mobile })).newPage();
  page.errors = [];
  page.on("pageerror", (e) => page.errors.push(e.message));
  await page.goto(`${base}/?season=${season}`);
  await page.waitForSelector("#loading-screen.hidden", { state: "attached" });
  await page.waitForTimeout(400);
  await page.evaluate(async () => {
    const [{ SFX, AMBIENT }, { BGM }, dialogs, entities] = await Promise.all(["core/audio", "core/bgm", "ui/dialogs", "game/entities"].map((m) => import(`/src/${m}.js`)));
    window.T = { SFX, AMBIENT, BGM, dialogs, entities };
  });
  return page;
}
async function enter(page) {
  await page.fill("#visitor-name-input", "Bé Na");
  await page.click("#btn-setup-ok");
  await page.waitForTimeout(500);
}
// Độ to đo ở ngõ ra hiệu ứng trong ms mili giây sau khi gọi play
const loud = (page, play, ms = 400) => page.evaluate(async ([code, wait]) => {
  const ac = T.SFX.getCtx(), meter = ac.createAnalyser(), data = new Float32Array(meter.fftSize = 2048);
  T.SFX.sfxBus.connect(meter);
  let peak = 0;
  const timer = setInterval(() => { meter.getFloatTimeDomainData(data); for (const v of data) peak = Math.max(peak, Math.abs(v)); }, 20);
  new Function("SFX", code)(T.SFX);
  await new Promise((r) => setTimeout(r, wait));
  clearInterval(timer);
  T.SFX.sfxBus.disconnect(meter);
  return peak;
}, [play, ms]);

const CASES = {
  async "loa bật sẵn, chạm lần đầu là có tiếng nền và nhạc"(b) {
    const p = await open(b);
    assert.equal(await p.locator("#sound-icon").textContent(), "🔊");
    assert.deepEqual(await p.evaluate(() => [T.SFX.enabled, T.SFX.running, T.AMBIENT.running, T.BGM.playing]), [true, false, false, false]);
    await p.evaluate(() => {
      window.longest = 0;
      let last = performance.now();
      const tick = (now) => { window.longest = Math.max(window.longest, now - last); last = now; requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    });
    await (await p.context().newCDPSession(p)).send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await p.tap("#visitor-name-input");
    await p.waitForFunction(() => T.SFX.running && T.AMBIENT.running && T.BGM.playing, null, { timeout: 8000 });
    await p.waitForTimeout(1200);
    console.log("      khung hình lâu nhất khi mở tiếng (máy chậm 4 lần):", Math.round(await p.evaluate(() => window.longest)), "ms");
    return p;
  },
  async "luật riêng: bước chân và mèo không phụ thuộc loa, chỉ im khi khách tự tắt"(b) {
    const p = await open(b);
    await enter(p);
    await p.evaluate(() => { T.AMBIENT.stop(); T.SFX.setEnabled(false); });
    await p.waitForTimeout(900);
    assert.ok(await loud(p, "SFX.meow(1)") > 0.02, "mèo");
    assert.ok(await loud(p, "SFX.step('snow')") > 0.005, "bước chân");
    assert.ok(await loud(p, "SFX.open()") < 0.001, "tiếng khác phải im");
    await p.evaluate(() => T.SFX.setEnabled(true));
    await p.click("#btn-sound");
    await p.waitForTimeout(600);
    assert.equal(await p.locator("#sound-icon").textContent(), "🔇");
    for (const play of ["SFX.meow(1)", "SFX.step('snow')", "SFX.door()"]) assert.ok(await loud(p, play) < 0.001, play);
    return p;
  },
  async "tiếng tách khi bấm lựa chọn, không chồng lên tiếng riêng"(b) {
    const p = await open(b);
    await enter(p);
    await p.evaluate(() => {
      T.taps = 0;
      const tap = T.SFX.tap;
      T.SFX.tap = () => { T.taps += 1; tap(); };
      for (const [id, act] of [["quiet", () => {}], ["loud", () => T.SFX.pick()]]) {
        const button = Object.assign(document.createElement("button"), { id, textContent: id, onclick: act });
        button.style.cssText = `position:fixed;z-index:999;top:100px;left:${id === "quiet" ? 20 : 120}px`;
        document.body.append(button);
      }
    });
    await p.tap("#quiet");
    await p.waitForTimeout(80);
    assert.equal(await p.evaluate(() => T.taps), 1);
    await p.tap("#loud");
    await p.waitForTimeout(80);
    assert.equal(await p.evaluate(() => T.taps), 1);
    return p;
  },
  async "gửi thư: nghe viết và gói xong rồi mới báo; tắt loa thì không phải chờ"(b) {
    const p = await open(b);
    await p.route("**/api/messages", (route) => route.fulfill({ status: 201, json: { ok: true, attachedProfile: true } }));
    await enter(p);
    const send = async () => {
      await p.fill("#mb-body", "Chào Nam");
      const from = Date.now();
      await p.click("#mb-submit");
      await p.waitForSelector("#mb-status.is-ok", { timeout: 6000 });
      return Date.now() - from;
    };
    // Máy chủ tĩnh không có backend nên gắn thẳng khung viết thư
    await p.evaluate(async () => {
      const { mountMailboxComposer } = await import("/src/ui/mailbox.js");
      const { setAnalyticsConsent } = await import("/src/services/consent.js");
      setAnalyticsConsent(true);
      T.dialogs.openBuildingDialog("mail");
      mountMailboxComposer(document.getElementById("dlg-body"));
    });
    await p.waitForSelector("#mb-form");
    const on = await send();
    await p.evaluate(() => { T.SFX.toggle(); document.getElementById("mb-status").className = "mb-status"; });
    const off = await send();
    assert.ok(on > 2000 && off < 1200, `${on} / ${off}`);
    return p;
  },
  async "vào vườn: chào xong thì nhắc bật tiếng, đúng một lần"(b) {
    const p = await open(b, { w: 360, h: 740 });
    await p.evaluate(() => {
      T.said = [];
      new MutationObserver(() => T.said.push(document.getElementById("toast").textContent)).observe(document.getElementById("toast"), { childList: true });
    });
    await enter(p);
    await p.waitForFunction(() => T.said.some((s) => s.includes("bật tiếng")), null, { timeout: 9000 });
    await p.waitForTimeout(300);
    if (shots) await p.screenshot({ path: `${shots}/sound-tip.png` });
    await p.waitForTimeout(6000);
    const said = await p.evaluate(() => T.said);
    assert.ok(said[0].includes("Bé Na") && said.filter((s) => s.includes("bật tiếng")).length === 1, said.join(" | "));
    return p;
  },
  async "đi hết các góc và phòng: TV rè, không lỗi"(b) {
    const p = await open(b, { w: 1280, h: 800 });
    await enter(p);
    await p.evaluate(async () => {
      T.AMBIENT.stop(); T.BGM.stop();
      T.scene = await import("/src/game/scene.js");
      T.state = await import("/src/game/scene-state.js");
      T.scene.enterNamHouse();
    });
    await p.waitForFunction(() => T.state.currentScene === "room_home" && !T.state.sceneFade.active);
    await p.waitForTimeout(1500);
    const at = async (x, y) => { await p.evaluate(([a, c]) => Object.assign(T.entities.player, { x: a, y: c }), [x, y]); await p.waitForTimeout(900); return loud(p, "", 500); };
    const near = await at(156, 128), far = await at(160, 270);
    console.log("      TV gần/xa:", near.toFixed(4), far.toFixed(4));
    assert.ok(near > far * 2 && near < 0.06);
    await p.evaluate(() => import("/src/game/interactions.js").then((m) => m.interactTv()));
    return p;
  }
};
for (const [w, h, season] of [[360, 740, "winter"], [320, 568, "winter"], [390, 844, "green"]]) CASES[`bảng tiếng nền ${w}×${h} ${season}`] = async (b) => {
  const p = await open(b, { w, h, season });
  await enter(p);
  await p.tap("#btn-ambient");
  await p.waitForTimeout(300);
  const chips = await p.locator(".amb-chip").evaluateAll((all) => all.map((c) => { const r = c.getBoundingClientRect(); return [c.dataset.amb, r.height >= 40, r.bottom <= innerHeight && r.right <= innerWidth && c.scrollWidth <= c.clientWidth]; }));
  assert.equal(chips.length, 6);
  for (const [name, tall, fits] of chips) assert.ok(tall && fits, name);
  for (const key of ["hush", "pines"]) {
    const was = await p.evaluate((k) => T.AMBIENT.layers[k], key);
    await p.tap(`[data-amb="${key}"]`);
    assert.equal(await p.evaluate((k) => T.AMBIENT.layers[k], key), !was);
  }
  if (shots) await p.screenshot({ path: `${shots}/sound-${w}-${season}.png` });
  return p;
};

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
      } catch (e) { failed += 1; console.log("FAIL", job[0], "-", e.message.split("\n").slice(0, 4).join(" ")); }
    }
  }));
  await browser.close();
  process.exitCode = failed ? 1 : 0;
})();
