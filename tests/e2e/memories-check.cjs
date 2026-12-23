// Đi thật qua Chiếc hộp đồ cũ, Cuộn phim và Căn phòng của những suy nghĩ ở 5 cỡ màn hình, cả hai mùa.
//   python3 -m http.server 8765 &   NODE_PATH=$(npm root -g) node tests/e2e/memories-check.cjs http://localhost:8765/ [thư mục lưu ảnh]
const { chromium } = require("playwright");
const { join } = require("node:path");
const base = process.argv[2] || "http://localhost:8765/";
const shots = process.argv[3];
const VIEWPORTS = [[1280, 800], [390, 844], [390, 680], [375, 667], [360, 740]];
const TRIGGERS = ["muc", "book", "fish", "stone", "cheer"];

(async () => {
  const browser = await chromium.launch();
  async function run([width, height], i) {
    const season = i % 2 ? "green" : "winter", mobile = width < 620, trigger = TRIGGERS[i], bad = [], errors = [];
    const ok = (name, value) => { if (!value) bad.push(name); };
    const context = await browser.newContext({
      viewport: { width, height }, hasTouch: mobile, isMobile: mobile, deviceScaleFactor: 2, acceptDownloads: true, reducedMotion: i === 4 ? "reduce" : "no-preference",
      ...(mobile ? { userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/22B83 Instagram 360.0.0.30.109" } : {})
    });
    const page = await context.newPage();
    page.setDefaultTimeout(6000);
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && !/ERR_|Failed to load|fonts/.test(m.text()) && errors.push(m.text()));
    // Math.random cố định để chọn đúng việc kích hoạt chiếc hộp; đồng hồ do bài kiểm thử vặn.
    await page.addInitScript((r) => {
      Math.random = () => r;
      const Real = Date;
      window.__hour = 10;
      window.Date = class extends Real {
        constructor(...a) { super(...(a.length ? a : [window.Date.now()])); }
        static now() { const d = new Real(); return Real.now() + (window.__hour - d.getHours()) * 3600e3; }
      };
    }, (i + 0.5) / 5);
    await page.goto(`${base}?season=${season}`);
    await page.waitForSelector("#loading-screen.hidden", { state: "attached" });
    await page.waitForTimeout(300);
    await page.fill("#visitor-name-input", "Bé Na");
    await page.locator("#setup-screen .btn-primary").last().click();
    await page.waitForTimeout(700);
    const open = () => page.evaluate(() => document.getElementById("memories").open);
    const shot = async (name) => { if (shots) await page.screenshot({ path: join(shots, `m${width}x${height}-${name}.png`) }); };
    const fits = () => page.evaluate(async () => {
      await Promise.all(document.getElementById("memories").getAnimations().map((a) => a.finished)); // chờ khung nảy mở xong
      const d = document.getElementById("memories").getBoundingClientRect(), p = document.getElementById("memories-panel");
      return document.documentElement.scrollWidth <= innerWidth && d.left >= 0 && d.right <= innerWidth && d.top >= 0 && d.bottom <= innerHeight + 1 && p.scrollWidth <= p.clientWidth;
    });
    const act = (kind, extra = {}) => page.evaluate(async ([k, e]) => {
      const { interactNearby } = await import("/src/game/interactions.js"), { pets } = await import("/src/game/entities.js");
      interactNearby({ kind: k, ...e, pet: pets.find((p) => p.id === e.pet) });
    }, [kind, extra]);
    const place = (scene, x, y) => page.evaluate(async ([s, px, py]) => {
      (await import("/src/game/scene-state.js")).setCurrentScene(s);
      const { player } = await import("/src/game/entities.js");
      player.x = px; player.y = py; player.target = null;
    }, [scene, x, y]);
    const press = async () => { await page.waitForTimeout(150); if (mobile) { const r = await page.locator("#btn-action").boundingBox(); await page.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2); } else await page.keyboard.press("e"); await page.waitForTimeout(350); };
    const spot = () => page.evaluate(async () => (await import("/src/game/old-box.js")).oldBox.spot);

    // 1. Chiếc hộp chỉ hiện sau đúng việc của lượt này
    ok("box hidden at start", !(await spot()));
    const room = ["book", "fish", "cheer"].includes(trigger);
    await place(room ? "room_home" : "outdoor_farm", room ? 160 : 300, room ? 140 : 200);
    if (trigger === "muc") await act("pet", { pet: "sua" });
    await page.waitForTimeout(1100);
    ok("box waits for its trigger", !(await spot()));
    if (trigger === "muc") await act("pet", { pet: "muc" });
    if (trigger === "book") { await act("bookshelf"); ok("no box behind a dialog", !(await spot())); await page.waitForTimeout(1200); ok("still waiting", !(await spot())); await page.keyboard.press("Escape"); }
    if (trigger === "fish") await act("aquarium");
    if (trigger === "stone") { await place("outdoor_farm", 448, 190); await act("pond", { action: "stone" }); }
    if (trigger === "cheer") { await act("todolist"); await page.locator("#btn-cheer-nam").click(); await page.keyboard.press("Escape"); }
    await page.waitForTimeout(1900);
    const box = await spot();
    ok("box appears after " + trigger, box);
    if (box) {
      await shot("box-found");
      await place(box.scene, box.x + 10, box.y + 6);
      await press();
      ok("box opens", await open());
      await page.waitForTimeout(250);
      await shot("box");
      ok("box fits", await fits());
      const items = page.locator(".memories-spots button");
      ok("six keepsakes", await items.count() === 6);
      for (let n = 0; n < 6; n++) {
        await items.nth(n).click();
        const text = await page.textContent("#memories-panel");
        ok("keepsake " + n, text.length > 20 && !/undefined/.test(text));
        if (n === 0) { await page.waitForTimeout(100); await shot("box-item"); }
        await page.locator("#memories-panel button").click();
      }
      await page.keyboard.press("Escape");
      ok("Escape closes the box", !(await open()));
    }

    // 2. Bàn làm việc: ban ngày hẹn lại, ban đêm mở phòng
    await place("room_home", 84, 164);
    await press();
    ok("desk stays shut by day", !(await open()));
    await page.evaluate(() => { window.__hour = 22; });
    await page.waitForTimeout(1300);
    await press();
    ok("desk opens at night", await open());
    await page.waitForTimeout(500);
    await shot("thoughts");
    ok("thoughts fit", await fits());
    const labels = await page.evaluate(() => [...document.querySelectorAll(".thought")].map((b) => [b.textContent, b.scrollWidth <= b.clientWidth + 1 && b.scrollHeight <= b.clientHeight + 1, b.offsetHeight]));
    ok("six thoughts", labels.length === 6);
    for (const [t, fit, h] of labels) { ok("label cut: " + t, fit); ok("small target " + t + " " + h, h >= 36); }
    for (let n = 0; n < 6; n++) {
      const b = page.locator(".thought:not([disabled])").first();
      await b.focus();
      await page.keyboard.press("Enter");
      await page.waitForTimeout(80);
    }
    await page.waitForTimeout(700);
    await shot("thoughts-fading");
    await page.waitForTimeout(1600);
    ok("thoughts dissolve", await page.locator(".thought").count() === 0);
    await page.locator("#memories-panel button").click();
    await page.locator("#memories-panel button").click();
    ok("room closes", !(await open()));

    // 3. Cuộn phim chỉ kể đúng những việc đã làm
    await page.evaluate(() => { window.__hour = 10; });
    await page.evaluate(async () => { (await import("/src/core/journey.js")).keepPrivate("wish", "một năm bình yên"); });
    const gate = await page.evaluate(async () => (await import("/src/data/world.js")).GATE);
    await place("outdoor_farm", gate.doorX + 14, gate.doorY - 30);
    await page.waitForTimeout(400);
    const at = await page.evaluate(async ([x, y]) => {
      const { camera } = await import("/src/core/layout.js"), r = document.getElementById("game").getBoundingClientRect();
      return [r.left + (x - camera.x) / camera.w * r.width, r.top + (y - camera.y) / camera.h * r.height];
    }, [gate.x, gate.y - 14]);
    if (mobile) await page.touchscreen.tap(...at); else await page.mouse.click(...at);
    await page.waitForFunction(() => document.getElementById("memories").open, null, { timeout: 4000 }).catch(() => {});
    ok("tapping the gate opens the film", await open());
    const moments = await page.evaluate(async () => (await import("/src/core/journey.js")).getJourney().moments.map((m) => m.id));
    const wanted = { muc: ["pet", "kiss"], book: ["book"], fish: ["fish"], stone: ["pond"], cheer: ["cheer"] }[trigger].concat("oldbox", "thoughts");
    ok("journey " + moments, JSON.stringify(moments) === JSON.stringify(wanted));
    if (i !== 4) {
      const lines = [];
      for (let n = 0; n < moments.length; n++) {
        await page.waitForTimeout(250);
        lines.push(await page.textContent("#memories-panel p"));
        if (n === 0) { await shot("film"); ok("film fits", await fits()); }
        await page.locator(".film-next").click();
      }
      ok("one line per moment " + lines.join("|"), new Set(lines).size === moments.length);
    }
    await page.waitForTimeout(400);
    ok("album", await page.locator(".memories-photo canvas").count() === 1);
    ok("album fits", await fits());
    await shot("album");
    const ink = () => page.evaluate(() => document.querySelector(".memories-photo canvas").toDataURL().length);
    ok("private things are off", await page.locator('.memories-choices [aria-pressed="true"]').count() === 0 && await page.locator(".memories-choices button").count() === 2);
    const before = await ink();
    await page.locator(".memories-choices button").last().click();
    ok("wish shows only after a tap", (await ink()) !== before);
    await page.locator(".memories-choices button").last().click();
    ok("and goes away again", (await ink()) === before);
    const save = page.locator("#memories-panel .primary");
    if (mobile) {
      await save.click();
      await page.waitForSelector(".png-preview-img");
      ok("9:16 preview in Instagram", await page.evaluate(() => { const im = document.querySelector(".png-preview-img"); return im.decode().then(() => im.naturalWidth === 1080 && im.naturalHeight === 1920); }));
      await page.waitForTimeout(150);
      await shot("preview");
      await page.keyboard.press("Escape");
      await page.waitForTimeout(150);
      ok("Escape keeps the album", await open());
    } else {
      const [file] = await Promise.all([page.waitForEvent("download"), save.click()]);
      ok("download", file.suggestedFilename() === "khu-vuon-cua-nam.png");
    }
    await page.keyboard.press("Escape");
    ok("closed", !(await open()));

    // 4. Lá thư cuối dẫn tới cuộn phim
    await page.evaluate(async () => (await import("/src/ui/dialogs.js")).openEndingDialog());
    await page.locator("#btn-farewell-film").click();
    ok("letter opens the film", await open());
    await page.keyboard.press("Escape");

    // 5. Quầy bar: chạm bốn món là thấy cận cảnh, quay lại thì về cảnh quầy
    await page.evaluate(async () => (await import("/src/ui/bar.js")).openBar(() => {}, null));
    const view = page.locator("#room_shop .bar-view"), drawn = () => view.locator("canvas").evaluate((c) => { const d = c.getContext("2d").getImageData(0, 0, 640, 320).data; let n = 0; for (let k = 0; k < d.length; k += 404) n = (n * 31 + d[k]) % 1e9; return n; });
    const looks = new Set();
    for (const kind of ["photo", "journal", "window", "radio"]) {
      await view.locator(`[data-object="${kind}"]`).click();
      await page.waitForTimeout(500);
      ok(kind + " close-up", await view.evaluate((v) => v.classList.contains("closeup")));
      looks.add(await drawn());
      await shot("bar-" + kind);
      await page.locator("#bar-panel button").click();
      ok(kind + " goes back", !(await view.evaluate((v) => v.classList.contains("closeup"))) && await view.locator('[data-object="nam"]').isVisible());
    }
    ok("four different pictures", looks.size === 4);
    await page.locator("#bar-exit").click();

    // 6. Vườn đam mê: chụp, chụp lại, khung ngắm vẫn phải chạy theo tay
    await page.evaluate(async () => (await import("/src/ui/garden.js")).openGarden(() => {}, null));
    await page.locator('dialog[open] [data-bed="0"]').first().evaluate((el) => el.click());
    await page.getByRole("button", { name: "Tưới cây" }).click();
    await page.getByRole("button", { name: "máy ảnh" }).click();
    const aimMoves = () => page.locator('canvas[aria-label="Khung ngắm"]').evaluate(async (c) => {
      // Khung sáng nằm ở chỗ khác sau khi lia: so độ sáng góc trái với chính nó, tránh nhầm với hoạt ảnh nền.
      const frame = () => { const d = c.getContext("2d").getImageData(0, 60, 240, 1).data; for (let x = 0; x < 240; x++) if (d[x * 4] > 250 && d[x * 4 + 1] > 240 && d[x * 4 + 2] > 200 && d[x * 4 + 2] < 230) return x; return -1; };
      const wait = () => new Promise((r) => setTimeout(r, 250));
      await wait(); const a = frame();
      for (let n = 0; n < 5; n++) c.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight" }));
      await wait(); return frame() - a;
    });
    ok("viewfinder follows", await aimMoves() === 30);
    await page.getByRole("button", { name: "Chụp ảnh" }).click();
    await page.getByRole("button", { name: "Chụp lại" }).click();
    ok("viewfinder follows after a retake", await aimMoves() === 30);
    console.log(season, `${width}x${height}`, trigger, bad.length ? "FAIL " + bad.join(" ; ") : "ok", "errors", errors.join(" | ") || 0);
    await context.close();
    return bad.length + errors.length;
  }
  const results = await Promise.all(VIEWPORTS.map((v, i) => run(v, i).catch((e) => { console.log(v.join("x"), "CRASH", e.message.slice(0, 400)); return 1; })));
  await browser.close();
  process.exit(results.some(Boolean) ? 1 : 0);
})();
