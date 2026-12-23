// Mùa thường (data-season="green"). Chạy: node --test tests/season.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// season.js đọc <html data-season>, nên phải có trước khi import. File test này chạy ở tiến trình riêng.
globalThis.document = { documentElement: { dataset: { season: "green" } } };
globalThis.location = { search: "" };
globalThis.window ??= globalThis;
const { WINTER } = await import("../src/data/season.js");
const content = await import("../src/data/content.js");
const { greenContent, GREEN_PAGE } = await import("../src/data/content-green.js");
const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
// Có sẵn trong bản mùa thường gốc: kệ đĩa Giáng sinh khách tự chọn, và phim We Bare Bears.
const ALLOWED = /recordsXmasTitle|recordsToXmas|(TV_CHANNELS|tvChannels)\.1\.desc/;
// Tên một cuốn sách có thật trong tủ, không phải ông già Noel.
const BOOK_TITLE = /^Ông già và biển cả$/;
const WINTRY = /noel|giáng sinh|tuyết|mùa đông|tầm gửi|trạng nguyên|ông già|tuần lộc|🎄|🎅|❄|⛄/i;

function* strings(value, path) {
  if (typeof value === "string") yield [path, value];
  else if (typeof value === "function") yield [path, String(value)];
  else if (value && typeof value === "object") for (const [k, v] of Object.entries(value)) yield* strings(v, `${path}.${k}`);
}

test("green season reaches every text the visitor can read", () => {
  assert.equal(WINTER, false);
  const left = [];
  for (const [name, value] of Object.entries(content)) for (const [path, text] of strings(value, name)) if (WINTRY.test(text) && !ALLOWED.test(path) && !BOOK_TITLE.test(text)) left.push(`${path}: ${text.slice(0, 90)}`);
  assert.deepEqual(left, []);
  for (const [selector, , text] of GREEN_PAGE) assert.doesNotMatch(text, WINTRY, selector);
});

test("green overlay leaves no holes in the shared content", () => {
  for (const [name, patch] of Object.entries(greenContent())) {
    for (const [path, text] of strings(content[name], name)) assert.ok(text.length > 0, path);
    const walk = (target, part, path) => {
      if (Array.isArray(target)) assert.equal(Object.keys(target).length, target.length, `${path} has holes`);
      for (const [k, v] of Object.entries(part)) if (v && typeof v === "object") walk(target[k], v, `${path}.${k}`);
    };
    walk(content[name], patch, name);
  }
  const { hats, outfits } = content.APPEARANCE_OPTIONS;
  assert.ok(hats.includes(content.DEFAULT_APPEARANCE.hat) && hats.includes(content.NAM_APPEARANCE.hat));
  assert.ok(!hats.includes("santa") && !outfits.some(({ id }) => id === "noel"));
});

// Nam xưng "toi", gọi khách là "sốp"; lời tâm sự dùng "mình – cậu". Lá Tarot giữ bộ chữ riêng.
test("Nam never slips back to calling the visitor \"bạn\"", async () => {
  // Những chữ "bạn" này chỉ người khác hoặc là tên gọi, không gọi khách.
  const other = /[Bb]ạn (mới|tuyết|ấy|mèo|đứng trông|này|gọi toi|mùa đông)|Bạn Tuyết/g;
  const source = readFileSync(new URL("../src/data/content.js", import.meta.url), "utf8").replace(/export const (?:BOOK_QUOTES|BAR_TAROT_CARDS) = [\s\S]*?\n\];/g, "");
  const green = readFileSync(new URL("../src/data/content-green.js", import.meta.url), "utf8");
  const mailErrors = readFileSync(new URL("../api/messages.js", import.meta.url), "utf8");
  const slips = `${source}\n${green}\n${mailErrors}\n${html}`.split("\n").filter((line) => !line.trim().startsWith("//") && /\b[Bb]ạn(?=[\s,.!?"<])/.test(line.replace(other, "")));
  assert.deepEqual(slips.map((line) => line.trim().slice(0, 120)), []);
});

test("page texts and share images match index.html", () => {
  for (const [selector] of GREEN_PAGE) {
    const key = selector.split(" ")[0].replace(/^[.#]|^\[data-amb="|"\]$/g, "");
    assert.ok(html.includes(key), `${selector} is missing from index.html`);
  }
  const image = html.match(/property="og:image" content="https:\/\/[^/]+\/([^"]+)"/)?.[1];
  for (const file of [image, "src/share/winter.png", "src/share/green.png"]) {
    const png = readFileSync(new URL(`../${file}`, import.meta.url));
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630], file);
  }
});
