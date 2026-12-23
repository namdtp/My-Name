// Vẽ lại ảnh hiện ra khi chia sẻ đường dẫn (og:image, 1200×630) từ chính hình của game.
//   python3 -m http.server 8765 &   NODE_PATH=$(npm root -g) node tests/e2e/share-image.mjs [http://localhost:8765]
// Ghi ra src/share/winter.png và src/share/green.png. Chạy lại sau khi đổi hình bản đồ hoặc nhân vật.
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";

const { chromium } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] ?? "http://localhost:8765";
const browser = await chromium.launch();

async function draw(season) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  await page.addInitScript(() => {
    // Một buổi sáng cố định, không chạy vòng lặp game, để lần nào vẽ cũng ra cùng một ảnh.
    let seed = 11;
    Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const RealDate = Date, now = new RealDate(2026, 11, 20, 10, 30).getTime();
    window.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [now])); } static now() { return now; } };
    window.requestAnimationFrame = () => 0;
  });
  await page.goto(`${base}/?season=${season}`);
  await page.evaluate(() => Promise.all([document.fonts.load("700 60px 'IBM Plex Mono'", "Vườn"), document.fonts.ready]));
  const url = await page.evaluate(async (winter) => {
    const [{ ctx }, { renderGame }, { getTimeState }, { drawCharacterSprite }, { camera }, { NAM_APPEARANCE }, entities] = await Promise.all([
      import("/src/core/canvas.js"), import("/src/render/render.js"), import("/src/render/sky.js"), import("/src/render/character.js"),
      import("/src/core/layout.js"), import("/src/data/content.js"), import("/src/game/entities.js")
    ]);
    entities.player.x = -200;
    renderGame(getTimeState(), 3.3);
    const out = document.createElement("canvas");
    out.width = 1200; out.height = 630;
    const g = out.getContext("2d");
    g.imageSmoothingEnabled = false;
    const k = ctx.canvas.width / 640;
    g.drawImage(ctx.canvas, 20 * k, 30 * k, 600 * k, 315 * k, 0, 0, 1200, 630);
    const box = (color, x, y, w, h) => { g.fillStyle = color; g.fillRect(x, y, w, h); };
    const dark = winter ? "#12213d" : "#2b180c", rim = winter ? "#ffd247" : "#c28547";
    box(dark, 142, 196, 916, 238); box(rim, 148, 202, 904, 226); box(dark, 154, 208, 892, 214); box("#fff3d6", 160, 214, 880, 202);
    const face = document.createElement("canvas");
    face.width = 32; face.height = 44;
    drawCharacterSprite(face.getContext("2d"), 16, 40, { dir: "down", appearance: NAM_APPEARANCE });
    g.drawImage(face, 180, 218, 140, 192.5);
    g.textBaseline = "alphabetic";
    g.fillStyle = dark; g.font = "700 60px 'IBM Plex Mono', monospace";
    g.fillText("Khu Vườn Của Nam", 340, 312, 670);
    g.fillStyle = winter ? "#a3283a" : "#2f6b3a"; g.font = "600 32px 'IBM Plex Mono', monospace";
    g.fillText(winter ? "Ghé vườn tuyết chơi với mình nha!" : "Ghé vườn chơi với mình nha!", 342, 366, 670);
    return out.toDataURL("image/png");
  }, season === "winter");
  writeFileSync(new URL(`../../src/share/${season}.png`, import.meta.url), Buffer.from(url.split(",")[1], "base64"));
  await page.close();
}

await Promise.all(["winter", "green"].map(draw));
await browser.close();
