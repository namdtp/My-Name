// Chơi thật trong phòng lục giác: chạm từng món, rồi đi tới từng món chỉ bằng cần gạt + nút A (máy tính: WASD + E).
//   python3 -m http.server 8765 &   NODE_PATH=$(npm root -g) node tests/e2e/room-check.cjs http://localhost:8765/ [thư mục lưu ảnh] [winter|green]
const { chromium } = require("playwright");
const { join } = require("node:path");
const base = process.argv[2] || "http://localhost:8765/", shots = process.argv[3];
const VIEWPORTS = [[1280, 800], [390, 844], [390, 680], [375, 667], [360, 740]];
const KINDS = ["tv", "desk", "telescope", "bookshelf", "aquarium", "arcade", "todolist", "sofa", "exit"];

(async () => {
  const browser = await chromium.launch();
  async function run([width, height], season) {
    const mobile = width < 620, bad = [], errors = [];
    const ok = (name, value) => { if (!value) bad.push(name); };
    const context = await browser.newContext({ viewport: { width, height }, hasTouch: mobile, isMobile: mobile, deviceScaleFactor: 2 });
    const page = await context.newPage(), cdp = await context.newCDPSession(page);
    page.setDefaultTimeout(8000);
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && !/ERR_|Failed to load|fonts/.test(m.text()) && errors.push(m.text()));
    await page.goto(`${base}?season=${season}`);
    await page.waitForSelector("#loading-screen.hidden", { state: "attached" });
    await page.waitForTimeout(300);
    await page.fill("#visitor-name-input", "Bé Na");
    await page.locator("#setup-screen .btn-primary").last().click();
    await page.waitForTimeout(500);
    await page.evaluate(async () => {
      const all = await Promise.all(["game/entities", "game/collision", "game/navigation", "game/scene-state", "game/scene", "core/layout", "render/interior", "data/world", "ui/telescope", "ui/arcade", "ui/board-games", "core/canvas"].map((p) => import(`/src/${p}.js`)));
      window.__m = Object.assign({}, ...all.map((m) => Object.fromEntries(Object.keys(m).map((k) => [k, () => m[k]]))));
    });
    const enter = async () => {
      await page.waitForFunction(() => !__m.sceneFade().active); // chờ màn chuyển cảnh trước xong hẳn
      await page.evaluate(() => __m.enterNamHouse()());
      await page.waitForFunction(() => __m.currentScene() === "room_home").catch(() => {});
      await page.waitForFunction(() => !__m.sceneFade().active); // game chưa nhận chạm khi màn chuyển cảnh còn chạy
      await page.waitForTimeout(200);
    };
    const state = () => page.evaluate(() => {
      const r = __m.roomState();
      return { tv: r.tvChannel, aquarium: r.aquariumFeedCount, telescope: __m.telescopeOpen(), arcade: __m.arcadeOpen(), sofa: __m.boardGameOpen(), exit: __m.currentScene() !== "room_home",
        dialog: [...document.querySelectorAll("dialog[open], .overlay.open")].map((d) => d.textContent).join(" "), toast: document.querySelector("#toast, .toast")?.textContent || "" };
    });
    const done = (kind, a, b) => (kind === "tv" || kind === "aquarium" ? a[kind] !== b[kind]
      : kind === "desk" ? b.toast !== a.toast && /tối|đêm/i.test(b.toast) || /suy nghĩ/i.test(b.dialog)
      : kind === "bookshelf" ? /châm ngôn|sách/i.test(b.dialog) && !a.dialog : kind === "todolist" ? /việc của toi/i.test(b.dialog) && !a.dialog : b[kind] && !a[kind]);
    const waitDone = async (kind, before, ms) => {
      for (let t = 0; t < ms; t += 100) { if (done(kind, before, await state())) return true; await page.waitForTimeout(100); }
      return false;
    };
    const settle = async () => {
      for (let i = 0; i < 2; i++) { await page.keyboard.press("Escape"); await page.waitForTimeout(150); }
      if (await page.evaluate(() => __m.currentScene() !== "room_home")) await enter();
      ok("player is on free floor", await page.evaluate(() => !__m.isBlocked()(__m.player().x, __m.player().y)));
      ok("Nam is on free floor", await page.evaluate(() => !__m.isBlocked()(__m.namNpc().x, __m.namNpc().y)));
      await page.evaluate(() => { const t = document.querySelector("#toast, .toast"); if (t) t.textContent = ""; });
    };
    const screenPoint = (kind) => page.evaluate((k) => {
      const [l, t, r, b] = __m.ROOM_LAYOUT()[k].box, c = __m.gameCanvas().getBoundingClientRect(), cam = __m.camera(), o = __m.getRoomDrawOffset()();
      return [c.left + (o.ox + (l + r) / 2) * c.width / cam.w, c.top + (o.oy + (t + b) / 2) * c.height / cam.h, c.width / cam.w];
    }, kind);

    await enter();
    if (shots) await page.screenshot({ path: join(shots, `room-${season}-${width}x${height}.png`) });

    // 1. Chạm thẳng vào từng món
    for (const kind of KINDS) {
      const before = await state(), [x, y, scale] = await screenPoint(kind);
      ok(`${kind} target ${(44 * scale).toFixed(0)}px`, !mobile || 44 * scale >= 44);
      if (mobile) await page.touchscreen.tap(x, y); else await page.mouse.click(x, y);
      ok(`tap ${kind}`, await waitDone(kind, before, 6000));
      if (kind === "sofa" && shots) await page.screenshot({ path: join(shots, `sofa-${season}-${width}x${height}.png`) });
      await settle();
    }

    // Món nhỏ để nghịch: chạm là hình cử động và Nam nói một câu
    for (const kind of await page.evaluate(() => Object.keys(__m.ROOM_TOYS()))) {
      const [x, y] = await page.evaluate((k) => {
        const [l, t, r, b] = __m.ROOM_TOYS()[k].box, c = __m.gameCanvas().getBoundingClientRect(), cam = __m.camera(), o = __m.getRoomDrawOffset()();
        return [c.left + (o.ox + (l + r) / 2) * c.width / cam.w, c.top + (o.oy + (t + b) / 2) * c.height / cam.h];
      }, kind);
      if (mobile) await page.touchscreen.tap(x, y); else await page.mouse.click(x, y);
      ok(`toy ${kind}`, await page.waitForFunction((k) => __m.roomState().toys[k]?.count === 1 && __m.namNpc().speech, kind, { timeout: 6000 }).then(() => true, () => false));
      await settle();
    }

    // 2. Chỉ dùng cần gạt và nút A
    const j = await page.locator(".joystick").boundingBox().catch(() => null), a = await page.locator("#btn-action").boundingBox().catch(() => null);
    const touch = (type, x, y) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y, id: 1 }] });
    let held = [];
    const steer = async (dx, dy, first) => {
      if (mobile) {
        const cx = j.x + j.width / 2, cy = j.y + j.height / 2;
        if (first) await touch("touchStart", cx, cy);
        await touch("touchMove", cx + dx * 40, cy + dy * 40);
        return;
      }
      const want = [dx < -0.3 && "a", dx > 0.3 && "d", dy < -0.3 && "w", dy > 0.3 && "s"].filter(Boolean);
      for (const k of held) if (!want.includes(k)) await page.keyboard.up(k);
      for (const k of want) if (!held.includes(k)) await page.keyboard.down(k);
      held = want;
    };
    const release = async () => { if (mobile) await touch("touchEnd"); else { for (const k of held) await page.keyboard.up(k); held = []; } };
    for (const kind of KINDS) {
      let first = true, near = null;
      // Tính đường một lần rồi lái theo, như người chơi đã nhìn thấy lối đi.
      await page.evaluate((k) => { const p = __m.player(), t = __m.ROOM_ACTORS()[k]; window.__path = __m.buildRoomWaypoints()(p.x, p.y, t.standX, t.standY); }, kind);
      const stop = Date.now() + 9000;
      while (Date.now() < stop) {
        const step = await page.evaluate((k) => {
          const p = __m.player(), t = __m.ROOM_ACTORS()[k], n = __m.findNearestInteractive()()?.kind;
          while (__path.length > 1 && (Math.hypot(__path[0].x - p.x, __path[0].y - p.y) < 8 || __m.isSegmentClear()(p.x, p.y, __path[1].x, __path[1].y, 60))) __path.shift();
          const next = __path[0];
          return { n, d: Math.hypot(p.x - t.standX, p.y - t.standY), angle: Math.atan2(next.y - p.y, next.x - p.x) };
        }, kind);
        near = step.n;
        if (near === kind && step.d < 16) break;
        // Bàn phím chỉ có 8 hướng; cần gạt nhận mọi góc nhưng ngón tay rung chừng 10 độ.
        const aim = mobile ? step.angle + (Math.random() - 0.5) * 0.35 : Math.round(step.angle / (Math.PI / 4)) * Math.PI / 4;
        await steer(Math.cos(aim), Math.sin(aim), first);
        first = false;
        await page.waitForTimeout(35);
      }
      await release();
      await page.waitForTimeout(120);
      const label = await page.evaluate(() => document.getElementById("btn-action-sub")?.textContent), before = await state();
      if (mobile) await page.touchscreen.tap(a.x + a.width / 2, a.y + a.height / 2); else await page.keyboard.press("e");
      const at = await page.evaluate(() => [__m.player().x, __m.player().y, __m.namNpc().x, __m.namNpc().y].map(Math.round).join(","));
      ok(`stick+A ${kind} (near ${near}, label ${label}, player+Nam at ${at})`, await waitDone(kind, before, 1800));
      await settle();
    }
    ok("no overflow", await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    console.log(bad.length || errors.length ? "FAIL" : "OK", season, `${width}x${height}`, bad.join(" | "), errors.join(" | "));
    await context.close();
    return !bad.length && !errors.length;
  }
    const jobs = VIEWPORTS.map((v) => [v, (process.argv[4] || "winter,green").split(",")]).flatMap(([v, s]) => s.map((season) => [v, season]));
  const pass = (await Promise.all(jobs.map(([v, season]) => run(v, season).catch((e) => { console.log("FAIL", season, v.join("x"), e.message.split("\n")[0]); return false; })))).every(Boolean);
  await browser.close();
  process.exit(pass ? 0 : 1);
})();
