// Chơi thật "Một người bạn mùa đông" từ gốc cây tới lúc bạn tuyết đứng trong vườn, ở 6 cỡ màn hình.
//   python3 -m http.server 8765 &   NODE_PATH=$(npm root -g) node tests/e2e/snowman-check.cjs http://localhost:8765/ [thư mục lưu ảnh]
const { chromium } = require("playwright");
const { join } = require("node:path");
const base = process.argv[2] || "http://localhost:8765/";
const shots = process.argv[3];
const VIEWPORTS = [[1280, 800], [390, 844], [390, 680], [375, 667], [360, 740], [320, 568]];
const only = process.argv[4]; // ví dụ 390x680, để chạy riêng một cỡ

(async () => {
  const browser = await chromium.launch();
  const seen = {};
  async function run([width, height], i) {
    const mobile = width < 620, reduced = i === 4, bad = [], errors = [];
    const ok = (name, value) => { if (!value) bad.push(name); };
    const context = await browser.newContext({
      viewport: { width, height }, hasTouch: mobile, isMobile: mobile, acceptDownloads: true, reducedMotion: reduced ? "reduce" : "no-preference",
      ...(mobile ? { userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/22B83 Instagram 360.0.0.30.109" } : {})
    });
    const page = await context.newPage();
    seen[`${width}x${height}`] = { page, bad, errors };
    page.setDefaultTimeout(6000);
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && !/ERR_|Failed to load|fonts/.test(m.text()) && errors.push(m.text()));
    await page.goto(`${base}?season=winter`);
    await page.waitForSelector("#loading-screen.hidden", { state: "attached" });
    await page.waitForTimeout(300);
    await page.fill("#visitor-name-input", "Bé Na");
    await page.locator("#setup-screen .btn-primary").last().click();
    await page.waitForTimeout(500);

    let n = 0;
    const shot = async (name) => { if (shots) await page.screenshot({ path: join(shots, `sm${width}x${height}-${String(++n).padStart(2, "0")}-${name}.png`) }); };
    const look = (fn, arg) => page.evaluate(`(async () => {
      const { snowman } = await import("/src/game/snowman.js"), { yard, spot } = await import("/src/game/snow-yard.js"), S = await import("/src/game/scene-state.js"), { player, pets } = await import("/src/game/entities.js");
      return (${fn})({ snowman, yard, spot, scene: S.currentScene, fade: S.sceneFade, player, pets, SNOW_SPOT: (await import("/src/data/world.js")).SNOW_SPOT }, ${JSON.stringify(arg ?? null)});
    })()`);
    const until = async (name, fn, ms = 8000) => {
      const end = Date.now() + ms;
      while (Date.now() < end) { if (await look(fn)) return true; await page.waitForTimeout(80); }
      throw new Error(`chờ mãi không thấy: ${name}`);
    };
    const press = async () => {
      if (!mobile) return page.keyboard.press("e");
      const r = await page.locator("#btn-action").boundingBox();
      await page.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2);
    };
    // Gạt cần (hoặc giữ phím) theo một hướng cho tới khi điều kiện đạt
    const steer = async (dir, fn, ms = 8000) => {
      const [dx, dy] = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[dir];
      const key = `Arrow${dir[0].toUpperCase()}${dir.slice(1)}`;
      if (mobile) {
        const r = await page.locator("#joy").boundingBox(), x = r.x + r.width / 2, y = r.y + r.height / 2;
        await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + dx * 50, y + dy * 50);
      } else await page.keyboard.down(key);
      await until(`steer ${dir}`, fn, ms);
      if (mobile) await page.mouse.up(); else await page.keyboard.up(key);
      await page.waitForTimeout(60);
    };
    const settled = (scene) => until(`scene ${scene}`, `({ scene, fade }) => scene === "${scene}" && !fade.active`);
    const panel = (text) => page.locator("#memories-panel button", { hasText: text }).first();
    const fits = async (name) => ok(`fits: ${name}`, await page.evaluate(async () => {
      const d = document.getElementById("memories"), p = document.getElementById("memories-panel");
      await Promise.all(d.getAnimations().map((a) => a.finished));
      const r = d.getBoundingClientRect();
      const small = [...d.querySelectorAll("button:not(.memories-spots button)")].filter((b) => b.offsetParent && (b.offsetHeight < 40 || b.offsetWidth < 40));
      return document.documentElement.scrollWidth <= innerWidth && r.left >= 0 && r.right <= innerWidth + 0.5 && r.top >= -0.5 && r.bottom <= innerHeight + 1 && p.scrollWidth <= p.clientWidth && !small.length;
    }));
    const visible = async (name, locator) => ok(`on screen: ${name}`, await locator.evaluate((b) => { const r = b.getBoundingClientRect(), p = b.closest("#memories-panel").getBoundingClientRect(); return r.top >= p.top - 1 && r.bottom <= Math.min(innerHeight, p.bottom) + 1; }));

    // 1. Dưới cây thông: Nam ló ra, khách vẫn đi được, chỉ mở khi bấm
    await look(`({ player, pets, SNOW_SPOT }) => { player.x = SNOW_SPOT.tree.x; player.y = SNOW_SPOT.tree.y; player.target = null; pets[0].x = player.x + 2; pets[0].y = player.y + 2; }`);
    await until("Nam peeks", `({ spot }) => spot.peek === 1`);
    await page.waitForTimeout(500);
    ok("no window opens by itself", !(await page.evaluate(() => document.getElementById("memories").open)));
    await shot("peek");
    await press();
    await panel("Chơi luôn").waitFor();
    await fits("invite");
    await shot("invite");
    await panel("Để lát nữa").click();
    ok("declined keeps no draft", !(await look(`({ snowman }) => snowman.draft`)));
    // Chạm thẳng vào cây cũng mở lời mời
    await page.waitForTimeout(150);
    const at = await page.evaluate(async () => {
      const { camera } = await import("/src/core/layout.js"), r = document.getElementById("game").getBoundingClientRect();
      return { x: r.left + (240 - camera.x) * r.width / camera.w, y: r.top + (70 - camera.y) * r.height / camera.h };
    });
    if (mobile) await page.touchscreen.tap(at.x, at.y); else await page.mouse.click(at.x, at.y);
    await panel("Chơi luôn").click();

    // 2. Màn tuyết có nút Bỏ qua thật
    if (!reduced) {
      await page.waitForTimeout(400);
      ok("skip button", await page.locator("#yard-skip").isVisible());
      await shot("curtain");
      if (i === 0 || i === 1 || i === 5) {
        await until("star in the sky", `({ fade }) => fade.active && fade.phase === "intro" && fade.snow.intro > 0.3`);
        await page.keyboard.press("1");
        ok("intro locks input", !(await page.locator("dialog[open], #scene-exit-btn:visible").count()));
        await shot("star");
        if (i !== 1) {
          await until("ball chooses visitor", `({ fade }) => fade.snow?.intro >= 4.2`);
          ok("Nam speaks", (await page.locator("#yard-line").innerText()).includes("chọn sốp"));
          await shot("chosen");
        }
      }
      if (i === 0) await settled("snow_yard");
      else if (i % 2) await page.locator("#yard-skip").click();
      else await page.keyboard.press("Escape");
      ok("ready to roll", await look(`({ scene, fade, snowman }) => scene === "snow_yard" && !fade.active && snowman.draft.rolled[0] === 0`));
    } else await settled("snow_yard");
    ok("skip gone", await page.locator("#yard-skip").isHidden());
    ok("guide speaks", (await page.locator("#yard-line").textContent()).includes("cành cây"));
    ok("garden HUD off", await page.locator("#btn-avatar").isDisabled());
    await page.keyboard.press("1");
    ok("keys 1-5 do nothing here", !(await page.evaluate(() => document.querySelector("dialog[open]"))));
    ok("yard overlay fits", await page.evaluate(() => {
      const f = document.getElementById("game-frame").getBoundingClientRect(), line = document.getElementById("yard-line").getBoundingClientRect(), exit = document.getElementById("scene-exit-btn").getBoundingClientRect();
      return document.documentElement.scrollWidth <= innerWidth && line.left >= f.left && line.right <= exit.left && line.bottom < f.top + f.height * 0.45;
    }));

    // 3. Lăn thật quả lớn bằng cần gạt hoặc phím: qua phải, vòng ra sau, đẩy về trái
    await steer("right", `({ snowman }) => snowman.draft.rolled[0] > 60`);
    const grown = await look(`({ snowman }) => snowman.draft.rolled[0]`);
    await shot("roll");
    await press();
    ok("cannot bring a small ball", await look(`({ snowman, yard }) => snowman.draft.part === 0 && !yard.carry`));

    // Rời sân giữa chừng rồi quay lại: phần đang nặn còn nguyên
    if (i % 2) await page.locator("#scene-exit-btn").click(); else await page.keyboard.press("Escape");
    await settled("outdoor_farm");
    ok("draft kept", (await look(`({ snowman }) => snowman.draft.rolled[0]`)) >= grown);
    ok("garden HUD back", await page.locator("#btn-avatar").isEnabled());
    await look(`({ player, SNOW_SPOT }) => { player.x = SNOW_SPOT.tree.x; player.y = SNOW_SPOT.tree.y; }`);
    await page.waitForTimeout(120);
    ok("resume label", (await page.locator("#btn-action .btn-sub").first().textContent()).includes("Nặn tiếp"));
    await press();
    await settled("snow_yard");
    const push = async () => { // đẩy qua lại, luôn từ phía sau quả cầu
      for (let turn = 0; turn < 9 && (await look(`({ snowman }) => snowman.draft.rolled[snowman.draft.part]`)) < (await page.evaluate(async () => { const s = await import("/src/game/snowman.js"); return s.SNOW_TUNE.balls[s.snowman.draft.part].roll; })); turn++) {
        await steer("right", `({ snowman, player }) => { const d = snowman.draft, full = [420, 300, 180][d.part]; return d.rolled[d.part] >= full || d.ball.x >= 267; }`, 6000);
        await look(`({ snowman, player }) => { player.x = Math.min(306, snowman.draft.ball.x + 34); player.y = snowman.draft.ball.y; }`);
        await steer("left", `({ snowman }) => { const d = snowman.draft, full = [420, 300, 180][d.part]; return d.rolled[d.part] >= full || d.ball.x <= 53; }`, 6000);
        await look(`({ snowman, player }) => { player.x = Math.max(14, snowman.draft.ball.x - 34); player.y = snowman.draft.ball.y; }`);
      }
    };
    // Hai cỡ màn hình lăn đủ quãng cả ba quả, các cỡ còn lại lăn đoạn cuối để bài chạy nhanh.
    const honest = i < 2;
    for (let part = 0; part < 3; part++) {
      if (!honest) await look(`({ snowman, player }) => { const d = snowman.draft; d.rolled[d.part] = [420, 300, 180][d.part] - 12; player.x = d.ball.x - 34; player.y = d.ball.y; }`);
      if (honest) await push();
      else await steer("right", `({ snowman }) => { const d = snowman.draft; return d.rolled[d.part] >= [420, 300, 180][d.part]; }`);
      ok(`ball ${part} ready`, (await page.locator("#yard-meter-text").textContent()).includes("100%"));
      ok(`action button only without the A button, ball ${part}`, (await page.locator("#yard-act").isVisible()) === !mobile);
      if (part === 1) await shot("ready");
      await press();
      await until(`ball ${part} brought`, `({ snowman, yard }) => !yard.carry && (snowman.draft.step === "stack" || snowman.draft.part === ${part + 1})`);
    }

    // 4. Dựng: trượt hai lần, Nam đỡ giùm; đầu nghiêng thì hỏi giữ dáng
    const aim = (x) => look(`({ yard }, x) => { yard.aim.x = x; yard.aim.t = 0; }`, x);
    const x0 = await look(`({ yard }) => yard.aim.x`);
    await steer(x0 > 0 ? "left" : "right", `({ yard }) => Math.abs(yard.aim.x) < 34`);
    await shot("stack");
    for (let k = 0; k < 2; k++) {
      await aim(30);
      await press();
      await until("slip", `({ snowman, yard }) => snowman.draft.slips[0] === ${k + 1} && !yard.fall`);
    }
    ok("still the same ball", await look(`({ snowman }) => snowman.draft.part === 1`));
    ok("help offered", (await page.locator("#yard-help").textContent()) === "Nam đỡ giùm");
    await page.locator("#yard-help").click();
    await until("helped", `({ snowman, yard }) => snowman.draft.part === 2 && !yard.wait`);
    ok("helped is centred", (await look(`({ snowman }) => snowman.draft.lean[0]`)) === 0);
    await aim(-7.8);
    await press();
    await until("tilted", `({ yard }) => yard.tilt !== null`);
    await shot("tilt");
    await page.locator("#yard-help").click(); // Căn lại
    ok("redo", await look(`({ yard }) => yard.tilt === null`));
    await aim(-7.8);
    await press();
    await until("tilted again", `({ yard }) => yard.tilt !== null`);
    await press(); // Giữ dáng này

    // 5. Trang trí: chạm nền không đóng, hoàn tác, đủ sáu nhóm
    await panel("Chọn đồ").click();
    if (!mobile) await page.mouse.click(5, 5); else await page.touchscreen.tap(width / 2, 4);
    ok("backdrop tap keeps it open", await page.evaluate(() => document.getElementById("memories").open));
    const names = [];
    const pick = ["cone", "sleepy", "button", "blue", "hug", "fish"];
    for (const code of pick) {
      names.push(await page.locator(".snow-nav h3").textContent());
      await page.locator(`.snow-chips [data-key="${code}"]`).click();
      await fits(`decorate ${code}`);
      await visible(`done button at ${code}`, panel("Xong rồi"));
      await page.locator('.snow-nav [data-key="next"]').click();
    }
    ok("six groups", new Set(names).size === 6);
    await shot("decorate");
    ok("look saved", (await look(`({ snowman }) => Object.values(snowman.draft.look).join()`)) === pick.join());
    await panel("Ngẫu nhiên").click();
    if ((await look(`({ snowman }) => Object.values(snowman.draft.look).join()`)) !== pick.join()) await panel("Hoàn tác").click();
    ok("undo", (await look(`({ snowman }) => Object.values(snowman.draft.look).join()`)) === pick.join());
    // Đóng bằng Esc giữa lúc trang trí rồi quay lại đúng bước
    if (i === 3) {
      await page.keyboard.press("Escape");
      await settled("outdoor_farm");
      await look(`({ player, SNOW_SPOT }) => { player.x = SNOW_SPOT.tree.x; player.y = SNOW_SPOT.tree.y; }`);
      await page.waitForTimeout(120);
      await press();
      await panel("Chọn đồ").click();
      ok("look kept after leaving", (await look(`({ snowman }) => snowman.draft.look.hat`)) === "cone");
    }
    await panel("Xong rồi").click();

    // 6. Tên: dán dài thì cắt ở 24 ký tự, thẻ HTML chỉ là chữ
    await page.fill("#snow-name-input", "é".repeat(60));
    ok("24 characters", (await page.inputValue("#snow-name-input")).length === 24);
    await fits("name");
    await visible("name button", panel("Chọn tên này"));
    await shot("name");
    if (mobile) { // bàn phím ảo che nửa dưới: ô nhập và nút chọn vẫn phải nằm trong phần còn thấy
      const seenHeight = Math.round(height * 0.55);
      const inView = await page.evaluate(async (h) => {
        Object.defineProperty(visualViewport, "height", { configurable: true, get: () => h });
        visualViewport.dispatchEvent(new Event("resize"));
        await new Promise((done) => setTimeout(done, 100));
        const button = document.querySelector(".snow-name .primary");
        button.scrollIntoView({ block: "nearest" });
        const ends = [document.getElementById("snow-name-input"), button].map((el) => el.getBoundingClientRect());
        return ends.every((r) => r.top >= 0 && r.bottom <= h + 1);
      }, seenHeight);
      ok("name step fits above the keyboard", inView);
      await shot("keyboard");
      await page.evaluate(() => { delete visualViewport.height; visualViewport.dispatchEvent(new Event("resize")); });
    }
    await page.fill("#snow-name-input", "<b>Bông</b>");
    await page.keyboard.press("Enter");

    // 7. Trao tim: thả tay thì dừng, giữ tiếp thì đầy; một cỡ dùng Chạm một lần
    const hold = page.locator(".snow-hold");
    await hold.waitFor();
    await fits("heart");
    if (i === 2) await panel("Chạm một lần").click();
    else {
      const grab = async () => {
        if (i % 2) { const r = await hold.boundingBox(); await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await page.mouse.down(); }
        else { await hold.focus(); await page.keyboard.down(" "); }
      };
      const drop = async () => { if (i % 2) await page.mouse.up(); else await page.keyboard.up(" "); };
      await grab(); await page.waitForTimeout(500); await drop(); await page.waitForTimeout(80);
      const level = await look(`({ snowman }) => snowman.draft?.heart`);
      await page.waitForTimeout(300);
      ok("letting go pauses", level > 0.1 && level < 1 && (await look(`({ snowman }) => snowman.draft?.heart`)) === level);
      await shot("heart");
      await grab();
      await until("awake", `({ snowman }) => snowman.done`);
      await drop();
    }
    ok("name is plain text", (await page.locator("#memories-panel h3").textContent()) === "<b>Bông</b>" && !(await page.locator("#memories-panel h3 b").count()));

    // 8. Chuyện kể, khoảng lặng, ảnh
    if (i % 2) { await panel("Tiếp").click(); await panel("Tiếp").click(); await panel("Bỏ qua").click(); }
    else {
      for (let k = 0; k < 5; k++) { await panel("Tiếp").click(); await fits(`story ${k}`); }
      await page.locator(".snow-quiet").waitFor();
      if (i === 0) await page.waitForTimeout(3150); else await page.locator(".snow-quiet").click();
      ok("silence broken", (await page.locator("#memories-panel p").first().textContent()) === "Nam ơi.");
      for (let k = 0; k < 5; k++) await panel("Tiếp").click();
    }
    const image = page.locator(".snow-photo canvas");
    await image.waitFor();
    await fits("photo");
    const label = () => image.getAttribute("aria-label");
    ok("guest name hidden, friend shown", !(await label()).includes("Bé Na") && (await label()).includes("Bông"));
    const looks = new Set([await image.evaluate((c) => c.toDataURL())]);
    await panel("Hiện tên của sốp").click(); looks.add(await image.evaluate((c) => c.toDataURL()));
    ok("guest name on", (await label()).includes("Bé Na"));
    await panel("Hiện tên người tuyết").click(); looks.add(await image.evaluate((c) => c.toDataURL()));
    await panel("Hiện tên của sốp").click(); looks.add(await image.evaluate((c) => c.toDataURL()));
    ok("four name choices, four pictures", looks.size === 4);
    ok("1080 × 1920", await image.evaluate((c) => c.width === 1080 && c.height === 1920));
    await shot("photo");
    const saved = page.waitForEvent("download").catch(() => null);
    await panel("Lưu ảnh").click();
    const file = mobile ? null : await saved;
    if (mobile) await page.locator(".png-preview-close").click(); // trong Instagram: xem ảnh để nhấn giữ mà lưu
    else ok("photo saved", file?.suggestedFilename?.() === "nguoi-tuyet.png");

    // 9. Về vườn
    await panel("Về vườn").click();
    await settled("outdoor_farm");
    ok("Nam walks home", await look(`({ spot }) => Boolean(spot.nam)`));
    ok("snowman says goodbye", await look(`({ spot }) => spot.bubble?.text.includes("trông cây thông")`));
    await page.waitForTimeout(250);
    await shot("garden");
    if (i % 2) { // vào nhà lúc Nam còn đang đi: ngoài vườn không còn Nam thứ hai
      await page.evaluate(async () => (await import("/src/game/scene.js")).enterNamHouse());
      await settled("room_home");
      ok("no second Nam", await look(`({ spot }) => !spot.nam`));
      await page.evaluate(async () => (await import("/src/game/scene.js")).exitHouseToGarden());
      await settled("outdoor_farm");
      ok("still nobody after coming back", await look(`({ spot }) => !spot.nam`));
    } else await until("Nam got home", `({ spot }) => !spot.nam`, 9000);

    // 10. Trò chuyện, dù Sữa đứng sát hơn
    await look(`({ player, pets, SNOW_SPOT }) => { player.x = SNOW_SPOT.friend.standX; player.y = SNOW_SPOT.friend.standY; player.target = null; pets[0].x = player.x; pets[0].y = player.y + 2; }`);
    await page.waitForTimeout(150);
    await shot("near");
    await press();
    await panel("Nói thêm câu nữa").waitFor();
    await fits("talk");
    const said = [];
    for (let k = 0; k < 6; k++) { said.push(await page.locator("#memories-panel p").first().textContent()); await panel("Nói thêm câu nữa").click(); }
    ok("starts with the fish line", said[0].includes("bạn mèo"));
    ok("six different lines", new Set(said).size === 6);
    await shot("talk");
    await panel("Xem lại ảnh").click();
    await image.waitFor();
    ok("photo choices reset", !(await label()).includes("Bé Na") && (await label()).includes("Bông"));
    await panel("Đi dạo tiếp").click();
    ok("closed", !(await page.evaluate(() => document.getElementById("memories").open)));

    // 11. Chơi tiếp: ném tuyết, đổi đồ, nặn bạn mới rồi bỏ dở mà bạn cũ vẫn còn
    const say = () => page.locator("#memories-panel p").first().textContent();
    await page.waitForTimeout(150);
    await press();
    await panel("Chơi tiếp").click();
    await fits("play");
    await visible("play menu", panel("Quay lại"));
    await shot("play");
    await panel("Ném tuyết").click();
    await panel("Ném tuyết").click();
    if (!reduced) { await page.waitForTimeout(260); await shot("toss"); }
    await panel("Ném quả nữa").waitFor();
    const first = await say();
    await page.waitForTimeout(120);
    await shot("hit");
    const middle = await page.locator("#memories .memories-view").boundingBox(); // chạm thẳng vào bạn tuyết
    await page.mouse.click(middle.x + middle.width * 0.52, middle.y + middle.height * 0.5);
    await page.waitForTimeout(reduced ? 100 : 900);
    ok("another line per throw", (await say()) !== first);
    await fits("toss");
    await panel("Quay lại").click();
    await panel("Đổi đồ").click();
    await page.locator('.snow-chips [data-key="crown"]').click();
    ok("new hat at once", (await look(`({ snowman }) => snowman.done.look.hat`)) === "crown");
    await panel("Hoàn tác").click();
    ok("undo the new hat", (await look(`({ snowman }) => snowman.done.look.hat`)) === "cone");
    await page.locator('.snow-chips [data-key="crown"]').click();
    await fits("restyle");
    await visible("restyle done", panel("Xong rồi"));
    await shot("restyle");
    await panel("Xong rồi").click();
    await panel("Đi dạo tiếp").click();
    ok("film follows the new hat", await page.evaluate(async () => (await import("/src/core/journey.js")).getJourney().moments.find((m) => m.id === "snowman").look.hat === "crown"));
    await page.waitForTimeout(150);
    await press();
    await panel("Chơi tiếp").click();
    await panel("Nặn bạn mới").click();
    ok("asks first", (await say()).includes("vẫn đứng đây") && !(await look(`({ snowman }) => snowman.draft`)));
    await fits("rebuild");
    await shot("rebuild");
    await panel("Nặn bạn mới").click();
    if (!reduced) { await page.waitForTimeout(400); await page.locator("#yard-skip").click(); }
    await settled("snow_yard");
    await page.keyboard.press("Escape");
    await settled("outdoor_farm");
    ok("old friend still there", await look(`({ snowman }) => snowman.done.name === "<b>Bông</b>" && snowman.done.look.hat === "crown" && snowman.draft.step === "roll"`));
    await shot("old-friend");
    // Nhảy tới bước trao tim của bạn mới
    await look(`({ snowman, player, SNOW_SPOT }) => { Object.assign(snowman.draft, { step: "heart", name: "Cục Tròn" }); player.x = SNOW_SPOT.friend.standX; player.y = SNOW_SPOT.friend.standY; }`);
    await page.waitForTimeout(150);
    await press();
    await panel("Chơi tiếp").click();
    await panel("Nặn tiếp bạn mới").click();
    await panel("Chạm một lần").click();
    ok("new friend speaks", (await page.locator("#memories-panel h3").textContent()) === "Cục Tròn");
    await panel("Tiếp").click(); await panel("Tiếp").click(); await panel("Bỏ qua").click();
    await panel("Về vườn").click();
    await settled("outdoor_farm");
    ok("new friend took the place", await look(`({ snowman }) => snowman.done.name === "Cục Tròn" && !snowman.draft`));

    // 12. Mèo ghé chơi, vẫn vuốt được
    await look(`async ({ pets, player, spot }) => { const v = await import("/src/game/cat-visit.js"); spot.bubble = null; spot.nam = null; v.endVisit(); v.visit.rest = 0; pets[1].followTimer = 0; pets[1].x = 330; pets[1].y = 160; player.x = 310; player.y = 158; v.inviteCat(pets[1], 0); }`);
    await until("Mực comes over", `async () => (await import("/src/game/cat-visit.js")).visit.there`);
    await page.waitForTimeout(400);
    await shot("cat");
    await look(`({ player }) => { player.x = 304; player.y = 142; }`);
    await page.waitForTimeout(120);
    await press();
    ok("visiting cat can be petted", await look(`({ pets }) => pets[1].followTimer > 0`));

    ok("nothing stored", !/Bông|Cục Tròn|snowman/i.test(await page.evaluate(() => JSON.stringify(localStorage))));

    console.log(`${width}x${height}${reduced ? " reduced" : ""}: ${bad.length ? "FAIL " + bad.join("; ") : "ok"}${errors.length ? " | errors: " + errors.join(" | ") : ""}`);
    await context.close();
    return !bad.length && !errors.length;
  }

  // Mùa thường: không có dấu vết nào
  async function green() {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } }), errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(`${base}?season=green`);
    await page.waitForSelector("#loading-screen.hidden", { state: "attached" });
    await page.waitForTimeout(300);
    await page.fill("#visitor-name-input", "Bé Na");
    await page.locator("#setup-screen .btn-primary").last().click();
    await page.waitForTimeout(500);
    const clean = await page.evaluate(async () => {
      const { player } = await import("/src/game/entities.js"), { findNearestInteractive } = await import("/src/game/collision.js");
      player.x = 240; player.y = 122;
      const kind = findNearestInteractive()?.kind;
      return !["snowtree", "snowman"].includes(kind) && !document.getElementById("yard-hud").innerText.trim() && document.getElementById("yard-hud").hidden;
    });
    console.log(`green: ${clean && !errors.length ? "ok" : "FAIL " + errors.join(" | ")}`);
    await page.close();
    return clean && !errors.length;
  }

  // Chiếc hộp đồ cũ được kích hoạt lúc khách ở sân tuyết: chờ về vườn mới hiện, không kẹt, không lỗi
  async function box() {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } }), errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.addInitScript(() => { Math.random = () => 0.5; }); // việc kích hoạt: cho cá ăn
    await page.goto(`${base}?season=winter`);
    await page.waitForSelector("#loading-screen.hidden", { state: "attached" });
    await page.waitForTimeout(300);
    await page.fill("#visitor-name-input", "Bé Na");
    await page.locator("#setup-screen .btn-primary").last().click();
    const seenIn = (scene) => page.evaluate(async (to) => {
      const { setCurrentScene } = await import("/src/game/scene-state.js"), { oldBox } = await import("/src/game/old-box.js");
      if (to === "snow_yard") { (await import("/src/game/snowman.js")).startDraft().ball = { x: 150, y: 226 }; (await import("/src/core/hooks.js")).emitGardenEvent("garden:fish-feed"); }
      setCurrentScene(to);
      await new Promise((done) => setTimeout(done, 2100));
      return oldBox.spot?.scene ?? null;
    }, scene);
    const good = (await seenIn("snow_yard")) === null && (await seenIn("outdoor_farm")) === "outdoor_farm" && !errors.length;
    console.log(`old box: ${good ? "ok" : "FAIL " + errors.join(" | ")}`);
    await page.close();
    return good;
  }

  // Máy tính bảng và máy tính không có nút A: lăn và dựng trọn vẹn chỉ bằng chuột hoặc ngón tay, không đụng bàn phím
  async function pointerOnly(width, height, touch) {
    const name = `pointer ${width}x${height}`, bad = [], errors = [];
    const ok = (what, value) => { if (!value) bad.push(what); };
    const page = await (await browser.newContext({ viewport: { width, height }, hasTouch: touch })).newPage();
    seen[name] = { page, bad, errors };
    page.setDefaultTimeout(6000);
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(`${base}?season=winter`);
    await page.waitForSelector("#loading-screen.hidden", { state: "attached" });
    await page.waitForTimeout(300);
    await page.fill("#visitor-name-input", "Bé Na");
    await page.locator("#setup-screen .btn-primary").last().click();
    await page.evaluate(async () => (await import("/src/game/snow-yard.js")).enterYard());
    const act = page.locator("#yard-act"), hit = (el) => (touch ? el.tap() : el.click());
    const look = (fn) => page.evaluate(`Promise.all([import("/src/game/snowman.js"), import("/src/game/snow-yard.js"), import("/src/game/entities.js")]).then(([{ snowman }, { yard }, { player }]) => (${fn})({ snowman, yard, player }))`);
    const until = async (what, fn, ms = 8000) => { for (const end = Date.now() + ms; Date.now() < end; await page.waitForTimeout(60)) if (await look(fn)) return; throw new Error(`chờ mãi không thấy: ${what}`); };
    const tapGame = async (x, y) => { // tọa độ trong sân 320 × 320
      const at = await page.evaluate(async ([px, py]) => { const { camera } = await import("/src/core/layout.js"), r = document.getElementById("game").getBoundingClientRect(); return [r.left + (px + (camera.w - 320) / 2) * r.width / camera.w, r.top + (py + (camera.h - 320) / 2) * r.height / camera.h]; }, [x, y]);
      if (touch) await page.touchscreen.tap(...at); else await page.mouse.click(...at);
    };
    const clear = async (what) => { // nút nằm trong khung, đủ to, không đè lên chữ, nút khác hay người tuyết đang dựng
      if (shots) await page.screenshot({ path: join(shots, `act${width}x${height}-${what}.png`) });
      ok(`layout: ${what}`, await page.evaluate((stacking) => {
        const box = (id) => document.getElementById(id), r = box("yard-act").getBoundingClientRect(), f = box("game-frame").getBoundingClientRect();
        const apart = ["yard-line", "yard-meter", "yard-help", "scene-exit-btn"].every((id) => { const o = box(id).getBoundingClientRect(); return !o.width || o.right <= r.left || o.left >= r.right || o.bottom <= r.top || o.top >= r.bottom; });
        return r.height >= 44 && r.left >= f.left && r.right <= f.right && r.bottom <= f.bottom && apart && (!stacking || r.left > f.left + f.width * 0.7);
      }, what !== "bring"));
    };
    await until("intro", `({ snowman }) => snowman.draft`);
    ok("hidden during the curtain", await act.isHidden());
    await hit(page.locator("#yard-skip"));
    ok("no A button here", await page.locator("#btn-action").isHidden());

    for (let part = 0; part < 3; part++) {
      ok(`hidden at the start of ball ${part}`, await act.isHidden());
      if (part) await look(`({ snowman }) => { const d = snowman.draft; d.rolled[d.part] = [420, 300, 180][d.part] - 40; }`); // quả đầu lăn đủ quãng
      for (let turn = 0; turn < 12 && !(await act.isVisible()); turn++) {
        const right = turn % 2 === 0;
        await look(`({ snowman, player }) => { player.x = snowman.draft.ball.x ${right ? "-" : "+"} 34; player.y = snowman.draft.ball.y; player.target = null; }`);
        await tapGame(right ? 304 : 16, await look(`({ snowman }) => snowman.draft.ball.y`));
        await until("push ends", `({ snowman, player }) => !player.target || snowman.draft.rolled[snowman.draft.part] >= [420, 300, 180][snowman.draft.part]`);
        const full = await look(`({ snowman }) => snowman.draft.rolled[snowman.draft.part] >= [420, 300, 180][snowman.draft.part]`);
        await page.waitForTimeout(80);
        ok(`shown only at 100%, ball ${part}`, (await act.isVisible()) === full);
      }
      ok(`bring label ${part}`, (await act.textContent()) === "Đưa về giữa sân");
      if (part === 0) await clear("bring");
      await hit(act);
      await until("carrying", `({ yard }) => yard.carry`);
      await page.waitForTimeout(80);
      ok(`hidden while Nam pushes, ball ${part}`, await act.isHidden());
      await until(`ball ${part} brought`, `({ snowman, yard }) => !yard.carry && (snowman.draft.step === "stack" || snowman.draft.part === ${part + 1})`);
      await page.waitForTimeout(80);
    }
    ok("drop label", (await act.textContent()) === "Đặt xuống" && await act.isVisible());
    await look(`({ yard, snowman }) => { yard.aim.x = 60; snowman.draft.slips[0] = 1; }`);
    await hit(act);
    await until("slipped", `({ snowman, yard }) => snowman.draft.slips[0] === 2 && !yard.fall`);
    await page.locator("#yard-help").waitFor();
    await clear("drop");
    await look(`({ yard }) => { yard.aim.x = 0; yard.aim.t = 0; }`);
    await hit(act);
    await until("belly placed", `({ snowman, yard }) => snowman.draft.part === 2 && !yard.wait && !yard.fall`);
    await look(`({ yard }) => { yard.aim.x = -7.8; yard.aim.t = 0; }`);
    await hit(act);
    await until("tilted", `({ yard }) => yard.tilt !== null`);
    await page.waitForTimeout(80);
    ok("keep label", (await act.textContent()) === "Giữ dáng này");
    await clear("keep");
    await hit(act);
    await page.locator("#memories-panel button", { hasText: "Chọn đồ" }).waitFor();
    console.log(`${name}: ${bad.length ? "FAIL " + bad.join("; ") : "ok"}${errors.length ? " | errors: " + errors.join(" | ") : ""}`);
    await page.context().close();
    return !bad.length && !errors.length;
  }

  const crash = (name) => async (e) => {
    const { page, bad = [], errors = [] } = seen[name] ?? {};
    if (shots) await page?.screenshot({ path: join(shots, `crash-${name}.png`) }).catch(() => {});
    console.log(`${name}: CRASH ${e.message.split("\n").slice(0, 4).join(" ")} | ${[...bad, ...errors].join("; ")}`);
    return false;
  };
  const results = await Promise.all([...VIEWPORTS.map((v, i) => (only && only !== v.join("x") ? true : run(v, i).catch(crash(v.join("x"))))), green().catch(crash("green")), box().catch(crash("old box"))]);
  // Chạy sau, để các lượt lăn đủ quãng ở trên không bị quá tải mà hết giờ
  results.push(...await Promise.all([[1280, 800, false], [820, 1180, true]].map(([w, h, touch]) => (only && only !== `${w}x${h}` ? true : pointerOnly(w, h, touch).catch(crash(`pointer ${w}x${h}`))))));
  await browser.close();
  process.exit(results.every(Boolean) ? 0 : 1);
})();
