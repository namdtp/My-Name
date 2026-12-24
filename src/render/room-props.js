// Đồ vật trong nhà Nam. Mỗi món là một hình riêng, cùng nhìn thẳng từ trước, sáng từ trên trái.
// Vị trí và kích thước lấy từ ROOM_LAYOUT / ROOM_DECOR trong data/world.js; ở đây chỉ có nét vẽ.
import { INK_OUTLINE as INK, hash2, makeOffscreen } from "./terrain.js";
import { ROOM_LAYOUT, ROOM_DECOR, ROOM_TANK, ROOM_TOYS, propFloor, propColumn, REDUCED_MOTION } from "../data/world.js";
import { WINTER, WINTER_PALETTE as WP } from "../data/season.js";

const OAK = { hi: "#efc083", main: "#d29a5a", low: "#a86d3a", dark: "#754520" };
const WALNUT = { hi: "#a8704a", main: "#80522f", low: "#5f3a20", dark: "#40250f" };
const SLATE = { hi: "#98a1bb", main: "#747d98", low: "#596079", dark: "#3b4155" };

const wave = (time, speed, phase = 0) => (REDUCED_MOTION ? 0 : Math.sin(time * speed + phase));

// Lưới điểm ảnh nhỏ: vẽ màu trước, gọi outline() để tự viền quanh hình.
class Art {
  constructor(w, h) { this.w = w; this.h = h; this.px = new Array(w * h).fill(null); }
  dot(c, x, y) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.px[y * this.w + x] = c;
    return this;
  }
  rect(c, x, y, w = 1, h = 1) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.dot(c, x + i, y + j);
    return this;
  }
  oval(c, cx, cy, rx, ry) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) this.dot(c, x, y);
      }
    }
    return this;
  }
  line(c, x0, y0, x1, y1, thick = 1) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= n; i++) this.rect(c, Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), thick, thick);
    return this;
  }
  // Chiếc lá cong: gân đi theo đường parabol từ gốc, uốn qua điểm giữa rồi rủ xuống ngọn.
  leaf(x0, y0, mx, my, x1, y1, width, [dark, mid, hi]) {
    for (let i = 0; i <= 26; i++) {
      const t = i / 26, u = 1 - t;
      const x = u * u * x0 + 2 * u * t * mx + t * t * x1, y = u * u * y0 + 2 * u * t * my + t * t * y1;
      const half = Math.max(0, width * Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.12)));
      const top = Math.round(y - half), bottom = Math.round(y + half);
      for (let yy = top; yy <= bottom; yy++) this.dot(yy === top ? hi : yy === bottom && half >= 1 ? dark : mid, x, yy);
    }
    return this;
  }
  map(rows, colors, ox, oy) {
    rows.forEach((row, y) => [...row].forEach((ch, x) => colors[ch] && this.dot(colors[ch], ox + x, oy + y)));
    return this;
  }
  outline(color = INK) {
    if (this.raw) return this; // món tựa tường chéo được viền sau khi ghép đủ các mặt
    const src = this.px.slice(), at = (x, y) => x >= 0 && y >= 0 && x < this.w && y < this.h && src[y * this.w + x];
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w; x++) {
        if (!at(x, y) && (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1))) this.px[y * this.w + x] = color;
      }
    }
    return this;
  }
  canvas() {
    const c = makeOffscreen(this.w, this.h), g = c.getContext("2d");
    this.px.forEach((color, i) => { if (color) { g.fillStyle = color; g.fillRect(i % this.w, Math.floor(i / this.w), 1, 1); } });
    return c;
  }
}

// ---- Từng món ----
const DRAW = {
  tv(a) { // 60 × 52
    a.rect("#20242f", 6, 1, 48, 30).rect("#3c4354", 7, 2, 46, 1).rect("#0d131f", 9, 4, 42, 24);
    a.rect("#6f7a94", 28, 29, 4, 1);
    a.rect("#3c4354", 26, 31, 8, 4).rect("#565f76", 19, 34, 22, 2);
    a.rect(OAK.hi, 1, 36, 58, 2).rect(OAK.main, 1, 38, 58, 11).rect(OAK.low, 1, 47, 58, 2);
    a.rect(WALNUT.dark, 18, 40, 24, 7);
    // Máy chơi game và hai tay cầm trong ngăn giữa
    a.rect("#e9edf5", 21, 43, 9, 4).rect("#9ea8bd", 21, 46, 9).rect("#69d6ff", 28, 44);
    a.rect("#e0565b", 33, 44, 6, 3).rect("#ffffff", 34, 45).rect("#ffd966", 37, 45);
    for (const x of [4, 45]) a.rect(OAK.hi, x, 40, 11, 1).rect(OAK.low, x, 41, 11, 5).rect(OAK.main, x + 1, 41, 9, 4).rect("#ffe08a", x + 5, 43);
    a.rect(OAK.dark, 4, 49, 3, 2).rect(OAK.dark, 53, 49, 3, 2);
    return a.outline();
  },
  desk(a) { // 40 × 46: chỉ thân bàn; đồ trên mặt bàn đặt ở deskTop()
    a.rect(OAK.hi, 0, 22, 40, 1).rect(OAK.main, 0, 23, 40, 4).rect(OAK.low, 0, 26, 40, 1);
    a.rect("#4a2c16", 3, 27, 22, 17).rect(OAK.low, 0, 27, 3, 19).rect(OAK.main, 0, 27, 1, 19);
    a.rect(OAK.main, 25, 27, 15, 19).rect(OAK.low, 38, 27, 2, 19);
    for (const y of [28, 34, 40]) a.rect(OAK.low, 26, y + 5, 12, 1).rect("#ffe08a", 30, y + 2, 4, 1);
    return a.outline();
  },
  chair(a) { // 16 × 21: ghế xoay, thấy lưng ghế
    a.rect("#3d6f78", 1, 2, 14, 11).rect("#5b9aa3", 2, 1, 12, 9).rect("#86c3ca", 3, 2, 9, 1).rect("#2c525a", 1, 13, 14, 2);
    a.rect("#4b5063", 7, 15, 2, 3).rect("#4b5063", 2, 18, 12, 1).rect("#23262f", 1, 19, 2, 1).rect("#23262f", 13, 19, 2, 1).rect("#23262f", 7, 19, 2, 1);
    return a.outline();
  },
  telescope(a) { // 32 × 44
    // Chân ba bắt đầu từ cùng một khớp
    a.line("#8b5a30", 13, 24, 4, 41, 2).line("#8b5a30", 15, 24, 14, 41, 2).line("#8b5a30", 17, 24, 25, 41, 2);
    a.line("#c98d52", 13, 24, 4, 41).line("#c98d52", 17, 24, 25, 41);
    a.line("#6b4322", 9, 33, 21, 33);
    for (const x of [4, 14, 25]) a.rect("#2f3443", x, 41, 2, 2);
    // Ống kính chếch lên phía cửa sổ
    const tube = (from, to, half, colors) => {
      for (let i = from; i <= to; i += 0.4) {
        for (let k = -half; k <= half; k += 0.5) a.dot(colors[k < -half * 0.35 ? 0 : k > half * 0.45 ? 2 : 1], 4 + i * 0.8 + k * 0.6, 25 - i * 0.6 + k * 0.8);
      }
    };
    tube(1, 5, 1.6, ["#6f7a94", "#4b5063", "#333847"]);
    tube(5, 26, 3, ["#ffffff", "#e6ebf4", "#aeb8cb"]);
    tube(9, 11, 3, ["#f07a72", "#cf423c", "#94292a"]);
    tube(26, 32, 4, ["#7e8aa6", "#565f76", "#363c4c"]);
    tube(31.4, 32, 3.2, ["#bfeaff", "#8fd0f2", "#5b9fd0"]);
    a.rect("#565f76", 13, 20, 5, 5).rect("#ffd966", 14, 21, 2, 2);
    return a.outline();
  },
  bookshelf(a) { // 28 × 62
    a.rect(WALNUT.main, 1, 5, 26, 55).rect(WALNUT.hi, 1, 5, 26, 2).rect(WALNUT.hi, 1, 5, 1, 55).rect(WALNUT.low, 25, 7, 2, 53);
    const books = ["#d2564f", "#4e8fc4", "#f0b64a", "#54a36c", "#9a69b8", "#ef8350", "#3f8e88", "#f4e4b8"];
    [9, 22, 35].forEach((top, row) => {
      a.rect("#2f1b10", 3, top, 22, 11).rect(WALNUT.hi, 3, top + 11, 22, 1);
      let x = 3;
      for (let b = 0; x < (row === 1 ? 15 : 23); b++) {
        const wide = 2 + (hash2(b, row + 3) > 0.55), tall = 7 + Math.floor(hash2(b + 5, row) * 4), c = books[(b + row * 3) % 8];
        a.rect(c, x, top + 11 - tall, Math.min(wide, 25 - x), tall).rect("#fff3cf", x, top + 13 - tall, Math.min(wide, 25 - x), 1);
        x += wide;
      }
    });
    // Khung ảnh nhỏ ở ngăn giữa
    a.rect("#e9c46a", 17, 24, 7, 8).rect("#bfe3f2", 18, 25, 5, 6).rect("#5a9e57", 18, 29, 5, 2).rect("#f0885a", 20, 26, 2, 2);
    // Ngăn cánh dưới
    a.rect(WALNUT.low, 3, 48, 22, 11).rect(WALNUT.main, 4, 49, 9, 9).rect(WALNUT.main, 15, 49, 9, 9).rect(WALNUT.hi, 4, 49, 9, 1).rect(WALNUT.hi, 15, 49, 9, 1);
    a.rect("#ffe08a", 11, 53, 1, 2).rect("#ffe08a", 16, 53, 1, 2);
    return a.outline();
  },
  aquarium(a) { // 38 × 54
    a.rect("#2d3442", 1, 1, 36, 4).rect("#56617a", 1, 1, 36, 1).rect("#b9f7ff", 4, 5, 30, 1);
    a.rect("#195a73", 1, 5, 1, 25).rect("#195a73", 36, 5, 1, 25);
    paintTank((c, x, y, w, h) => a.rect(c, 2 + x, 6 + y, w, h), 0, [], 0, 0);
    a.rect("#2d3442", 1, 29, 36, 2);
    a.rect(WALNUT.hi, 1, 31, 36, 2).rect(WALNUT.main, 1, 33, 36, 18).rect(WALNUT.low, 34, 33, 3, 18).rect(WALNUT.dark, 18, 34, 1, 16);
    for (const x of [3, 20]) a.rect(WALNUT.low, x, 35, 14, 14).rect(WALNUT.main, x + 1, 36, 12, 12).rect(WALNUT.hi, x + 1, 36, 12, 1);
    a.rect("#ffe08a", 15, 41, 1, 3).rect("#ffe08a", 21, 41, 1, 3).rect(WALNUT.dark, 2, 51, 4, 2).rect(WALNUT.dark, 32, 51, 4, 2);
    return a.outline();
  },
  arcade(a) { // 28 × 58
    a.rect("#c94048", 1, 1, 26, 55).rect("#f0767a", 1, 1, 2, 55).rect("#8f2934", 25, 1, 2, 55);
    a.rect("#33264a", 4, 1, 20, 55);
    a.rect("#ffe08a", 3, 2, 22, 8).rect("#fff8d9", 3, 2, 22, 1);
    // Chữ PLAY trên bảng hiệu
    a.map(["##..#...#..#.#", "#.#.#..#.#.#.#", "##..#..###..#.", "#...##.#.#..#."], { "#": "#b5303c" }, 7, 4);
    a.rect("#16121f", 4, 11, 20, 20).rect("#4a3a69", 4, 11, 20, 1).rect("#101a33", 6, 13, 16, 15);
    // Bàn điều khiển nhô ra trước
    a.rect("#6c598f", 1, 31, 26, 4).rect("#8d78b5", 1, 31, 26, 1).rect("#4d3c69", 1, 35, 26, 4);
    a.rect("#d9dce6", 7, 30, 1, 3).rect("#ff4d5a", 6, 27, 3, 3).dot("#ffb0b0", 6, 27);
    a.rect("#ffd859", 14, 32, 2, 2).rect("#62eb9d", 18, 31, 2, 2).rect("#6bc7ff", 22, 32, 2, 2);
    // Cửa nhét xu
    a.rect("#231a33", 5, 41, 18, 14).rect("#45375e", 7, 43, 14, 10).rect("#1a1324", 9, 45, 4, 5).rect("#ff5c66", 10, 46, 2, 2).rect("#1a1324", 15, 45, 4, 5).rect("#ffd859", 16, 46, 2, 2);
    a.rect("#17111f", 2, 56, 4, 1).rect("#17111f", 22, 56, 4, 1);
    return a.outline();
  },
  todolist(a) { // 28 × 42
    a.line(OAK.low, 7, 28, 3, 40, 2).line(OAK.low, 19, 28, 23, 40, 2).line(OAK.main, 7, 28, 3, 40).line(OAK.main, 19, 28, 23, 40);
    a.rect(OAK.dark, 13, 30, 2, 8);
    a.rect(OAK.main, 1, 3, 26, 28).rect(OAK.hi, 1, 3, 26, 2).rect(OAK.hi, 1, 3, 1, 28).rect(OAK.low, 25, 5, 2, 26).rect(OAK.low, 1, 29, 26, 2);
    a.rect("#fff9e6", 4, 6, 20, 22).rect("#e4d6b4", 4, 27, 20, 1);
    a.rect("#d94338", 11, 1, 6, 4).rect("#f3847b", 11, 1, 6, 1);
    a.rect(WINTER ? WP.red : "#b07136", 7, 8, 13, 2);
    for (let i = 0; i < 4; i++) {
      const y = 12 + i * 4, done = i < 3;
      a.rect(done ? "#3ea847" : "#c9b48e", 6, y, 3, 3);
      if (!done) a.dot("#fff9e6", 7, y + 1); else a.dot("#d8f5c4", 7, y + 1).dot("#d8f5c4", 8, y);
      a.rect("#7a6855", 11, y + 1, [10, 7, 9, 8][i], 1);
    }
    a.rect(OAK.hi, 0, 31, 28, 2);
    return a.outline();
  },
  sofa(a) { // 64 × 32, nhìn từ phía lưng ghế
    a.rect(WALNUT.dark, 6, 28, 4, 3).rect(WALNUT.dark, 54, 28, 4, 3);
    // Hai chiếc gối ló lên trên lưng ghế
    const [pillow, pillowHi] = WINTER ? [WP.red, "#ee6a70"] : ["#4f9464", "#83c897"];
    a.oval(pillow, 17, 5, 7, 4).rect(pillowHi, 14, 2, 5, 1).oval("#f1ead7", 47, 5, 7, 4).rect("#d8c9a4", 43, 3, 9, 1);
    // Tay ghế bo tròn hai bên
    for (const x of [1, 55]) a.rect(SLATE.low, x, 10, 8, 18).rect(SLATE.main, x + 1, 8, 6, 3).rect(SLATE.hi, x + 1, 8, 5, 1).rect(SLATE.dark, x, 26, 8, 3);
    a.rect(SLATE.main, 7, 6, 50, 22).rect(SLATE.main, 9, 4, 46, 3).rect(SLATE.hi, 10, 4, 43, 2).rect(SLATE.low, 7, 23, 50, 4).rect(SLATE.dark, 7, 26, 50, 3);
    for (const x of [23, 40]) a.rect(SLATE.low, x, 7, 1, 16);
    for (const x of [15, 31, 48]) a.dot(SLATE.dark, x, 13).dot(SLATE.hi, x - 1, 12);
    if (WINTER) { // Chăn len kẻ vắt qua lưng ghế
      for (let y = 3; y < 22; y++) for (let x = 27; x < 45; x++) a.dot((x - 27) % 6 === 2 ? WP.cream : (y - 3) % 6 === 3 ? "#1f7a4d" : (x + y) % 7 ? WP.red : WP.redDark, x, y);
      for (let x = 27; x < 45; x += 2) a.rect(WP.cream, x, 22, 1, 2);
    }
    return a.outline();
  },
  table(a) { // 40 × 26
    a.rect(OAK.low, 3, 18, 3, 7).rect(OAK.low, 34, 18, 3, 7).rect(OAK.dark, 5, 18, 1, 7).rect(OAK.dark, 36, 18, 1, 7);
    a.rect(OAK.main, 1, 2, 38, 15).rect(OAK.hi, 1, 2, 38, 2).rect(OAK.low, 1, 16, 38, 4).rect(OAK.dark, 1, 19, 38, 1);
    // Bàn cờ đang dở ván
    a.rect("#4a2a14", 11, 3, 18, 13);
    for (let y = 0; y < 6; y++) for (let x = 0; x < 8; x++) a.rect((x + y) % 2 ? "#8c542b" : "#f7e5b8", 12 + x * 2, 4 + y * 2, 2, 2);
    for (const [x, y] of [[13, 5], [17, 4], [22, 7], [26, 5]]) a.rect("#241c26", x, y, 1, 2);
    for (const [x, y] of [[13, 12], [18, 10], [21, 13], [25, 12]]) a.rect("#ffffff", x, y, 1, 2);
    // Hai cốc còn ấm
    for (const [x, c, h] of [[4, "#ffffff", "#c9d1de"], [32, "#f0a25e", "#c4743a"]]) a.rect(c, x, 7, 4, 6).rect(h, x + 3, 8, 1, 5).rect("#6b3f22", x + 1, 7, 2, 1).dot(c, x + 4, 9).dot(c, x + 4, 11);
    return a.outline();
  },
  coat(a) { // 22 × 48: cây treo áo, mũ một bên, áo mưa vàng một bên, ô cắm giá
    a.rect(WALNUT.low, 9, 2, 2, 42).rect(WALNUT.hi, 9, 2, 1, 42).oval(OAK.hi, 9.5, 2, 1.6, 1.4).oval(WALNUT.main, 9, 45, 7, 1.6);
    a.line(WALNUT.hi, 3, 7, 9, 10).line(WALNUT.hi, 17, 6, 10, 9);
    // Áo treo bằng móc nên vai xuôi, hai tay áo buông thẳng
    a.map([
      "....yy...",
      "...hyyd..",
      "..hyyyyd.",
      ".hyyyyyyd",
      ".hyybyydd",
      "hhyyyyydd",
      "hyhybyydd",
      "hyhyyyydd",
      "hyhybyydd",
      "hyhyyyydd",
      "hyhybyydd",
      "hyhyyyydd",
      "hhhybyydd",
      "..hyyyyd.",
      "..hybyyd.",
      ".hyyyyyyd",
      ".hyyyyyyd",
      ".dddddddd"
    ], { h: "#ffe57a", y: "#efbf38", d: "#b8821d", b: "#8a5f17" }, 12, 7);
    if (WINTER) a.map(["...rr...", "..rrrr..", ".rrrrrr.", ".rrrrrrr", "wwwwwwrw", "wwwwww.w"], { r: WP.red, w: "#ffffff" }, 1, 5);
    else a.map(["..hhh..", ".hssss.", ".rrrrr.", "sssssss"], { h: "#f6dda4", s: "#e3bd72", r: "#c94f4f" }, 1, 5);
    // Giá cắm ô
    a.line("#8b5a30", 4, 24, 4, 29).dot("#8b5a30", 3, 23).dot("#8b5a30", 2, 24);
    a.rect("#3f78c4", 3, 29, 3, 8).rect("#7cabea", 3, 29, 1, 8);
    a.rect("#6f7a94", 1, 36, 7, 10).rect("#a7b1c8", 1, 36, 2, 10).rect("#4b5063", 1, 45, 7, 1).rect("#a7b1c8", 1, 36, 7, 1);
    return a.outline();
  },
  fern(a) { // 28 × 43: dương xỉ, lá dài rủ hai bên
    const pal = ["#2b6b38", "#4a9e4a", "#8fd56a"];
    for (const [mx, my, x, y, w] of [[8, 6, 1, 19, 1.4], [20, 6, 26, 19, 1.4], [8, 12, 3, 27, 1.4], [20, 12, 25, 27, 1.4], [6, 1, 3, 9, 1.4], [22, 1, 24, 9, 1.4], [13, 2, 10, 2, 1.6], [16, 2, 18, 2, 1.6], [12, 14, 9, 23, 1.3], [16, 14, 19, 23, 1.3]]) a.leaf(14, 28, mx, my, x, y, w, pal);
    return pot(a, 14, 28, "#e8ecf2", "#bcc6d4", "#ffffff").outline();
  },
  ficus(a) { // 28 × 47: trầu bà lá xẻ, lá to hình tim
    a.line("#6b4a2a", 14, 33, 13, 14, 2);
    const leaf = (cx, cy, flip) => a.map(["..mm..mm..", ".mhhmmhhm.", "mhhhmmhhmm", "mhhmmmmmmd", ".mm.mmm.md", ".mmmmmmmd.", "..mm.mmd..", "...mmmd...", "....md...."].map((r) => (flip ? [...r].reverse().join("") : r)), { h: "#7fcf6c", m: "#3f9450", d: "#256238" }, cx - 5, cy - 4);
    leaf(6, 10, false); leaf(21, 8, true); leaf(5, 22, false); leaf(22, 21, true); leaf(13, 5, false); leaf(14, 17, true);
    return pot(a, 14, 32, "#d9764c", "#a9502f", "#f3a57c").outline();
  },
  hearth(a) { // 26 × 50
    a.rect("#9a8f86", 2, 13, 22, 36);
    for (let y = 14; y < 48; y += 5) for (let x = 2 + (y % 2) * 3; x < 24; x += 7) a.rect(hash2(x, y) > 0.5 ? "#b9aea4" : "#857a71", x, y, Math.min(6, 24 - x), 4);
    a.rect("#1c0f0b", 6, 27, 14, 20).rect("#1c0f0b", 8, 25, 10, 2);
    a.rect("#6b4426", 7, 43, 12, 3).rect("#9b6a3e", 8, 42, 9, 1).rect("#6e645c", 1, 47, 24, 2);
    a.rect(WALNUT.main, 0, 9, 26, 4).rect(WALNUT.hi, 0, 9, 26, 1);
    a.rect(WP.pine[1], 1, 7, 24, 3).rect(WP.pine[3], 2, 7, 22, 1);
    for (const x of [6, 12, 19]) a.rect(WP.red, x, 8, 2, 2);
    for (const x of [3, 21]) a.rect(WP.cream, x, 2, 2, 5);
    [["#c62f3a", 3], ["#1f7a4d", 11], ["#c62f3a", 19]].forEach(([c, x]) => a.rect(WP.cream, x, 13, 5, 2).rect(c, x, 15, 4, 5).rect(c, x, 19, 6, 3));
    return a.outline();
  },
  tree(a) { // 34 × 58
    a.rect(WP.trunk, 15, 47, 4, 6);
    for (const [top, bottom, half] of [[25, 48, 15], [14, 33, 11], [5, 20, 7]]) {
      for (let y = top; y <= bottom; y++) {
        const w = Math.max(1, half * (y - top + 1) / (bottom - top + 1) - (y % 3 === 0 ? 1 : 0));
        for (let x = Math.round(17 - w); x < Math.round(17 + w); x++) a.dot(WP.pine[x < 17 - w * 0.3 ? 2 : x > 17 + w * 0.4 ? 0 : 1], x, y);
        if (y % 5 === 2) a.rect(WP.snow[1], 17 - w, y, 3, 1).rect(WP.snow[2], 14 + w, y, 3, 1);
      }
    }
    for (const [y, half] of [[41, 11], [28, 8], [16, 5]]) for (let x = -half; x <= half; x++) a.dot(WP.gold, 17 + x, y + Math.round(2 * Math.cos(x / half * 1.5)));
    for (const [x, y, c] of [[8, 45, WP.red], [24, 38, "#5ab8ff"], [13, 35, WP.gold], [21, 24, WP.red], [12, 22, "#5ab8ff"], [18, 12, WP.red], [27, 46, WP.gold]]) a.rect(c, x, y, 2, 2).dot("#ffffff", x, y);
    a.map(["..g..", ".ggg.", "ggwgg", ".ggg.", ".g.g."], { g: WP.gold, w: "#fffbd0" }, 15, 1);
    // Quà dưới gốc
    const gift = (x, y, w, h, wrap, ribbon) => a.rect(wrap, x, y, w, h).rect(ribbon, x + (w >> 1), y, 2, h).rect(ribbon, x, y + 2, w, 1).rect(ribbon, x + (w >> 1) - 1, y - 1, 4, 1);
    gift(4, 49, 10, 8, WP.red, WP.gold); gift(22, 50, 9, 7, "#3f78c4", WP.cream); gift(14, 52, 8, 5, WP.green, WP.cream);
    return a.outline();
  }
};

function pot(a, cx, top, main, low, hi) {
  a.rect(main, cx - 6, top + 3, 12, 11).rect(low, cx + 2, top + 3, 4, 11).rect(hi, cx - 5, top + 4, 2, 8).rect(low, cx - 5, top + 13, 10, 1);
  return a.rect(main, cx - 7, top, 14, 4).rect(hi, cx - 7, top, 14, 1).rect(low, cx + 4, top + 1, 3, 3).rect("#5a3820", cx - 5, top, 10, 1);
}

// Đồ phẳng trên sàn và tường, không bao giờ che người.
const FLAT = {
  catBed: [27, 20, (a) => { // giỏ mây có hai tai mèo, đệm kem; cuộn len bên cạnh vẽ riêng vì nó lăn được
    a.map(["o...........o", "oo.........oo", "opo.......opo", "oppooooooooppo"], { o: "#c98a4e", p: "#f3b2b5" }, 5, 1);
    a.oval("#c98a4e", 12, 9, 11, 6).oval("#8a5429", 12, 10, 9, 4.4).oval("#f6ecd6", 12, 11, 8.4, 3.4).oval("#fffaf0", 11, 10.4, 5.6, 1.8);
    for (let x = 1; x < 24; x++) {
      const y = Math.round(11 + 3 * Math.sqrt(Math.max(0, 1 - ((x - 12) / 12) ** 2)));
      for (let k = 0; k < 5; k++) a.dot((x + (k >> 1) * 2) % 4 < 2 ? "#dba163" : "#a96c38", x, Math.min(18, y - 1 + k));
      a.dot("#efc083", x, y - 1);
    }
  }],
  yarn: [7, 7, (a) => a.oval("#d9545c", 3, 3, 2.4, 2.4).dot("#f5a0a4", 2, 2).dot("#a8353f", 4, 4)],
  shoes: [15, 9, (a) => {
    for (const x of [1, 8]) a.map(["..rr..", ".rrrr.", ".wrrr.", ".rrrr.", ".rrrr.", ".wwww."], { r: "#4a7fc0", w: "#ffffff" }, x, 1);
  }],
  cats: [35, 19, (a) => {
    a.rect("#ffe9c9", 2, 2, 31, 15).rect("#f6cf9d", 2, 11, 31, 6);
    frame(a);
    // Bốn bé: Sữa cam, Mực đen, Husky xám, Xám nâu
    [["#efa24f", "#fff0d6", "#3b2413"], ["#2c2933", "#2c2933", "#ffd84a"], ["#8f9cb0", "#ffffff", "#4db2ef"], ["#8c7660", "#ffffff", "#e79a35"]].forEach(([fur, face, eye], i) => {
      a.map(["f...f", "ff.ff", "fffff", "fefef", "fwpwf", ".www."], { f: fur, w: face, e: eye, p: "#f08a94" }, 4 + i * 7, 5 + (i % 2) * 2);
    });
  }],
  garden: [35, 19, (a) => {
    a.rect(WINTER ? "#a9cdec" : "#a9e0f5", 2, 2, 31, 15).rect(WINTER ? "#eef6ff" : "#7cc35c", 2, 12, 31, 5);
    a.oval(WINTER ? "#d3e6f6" : "#5fae52", 6, 13, 6, 4).oval(WINTER ? "#ffffff" : "#8fd069", 28, 13, 7, 4);
    a.map(["....tttt....", "...rrrrrr...", "..rrrrrrrr..", ".rrrrrrrrrr.", "..wwwwwwww..", "..wbbwwddw..", "..wbbwwddw..", "..wwwwwddw.."], { t: WINTER ? "#ffffff" : "#e07a62", r: "#c9503f", w: "#fff0cf", b: "#7cc8f0", d: "#7a4a26" }, 11, 4);
    a.rect(WINTER ? "#b9d2ea" : "#e8cf95", 18, 12, 2, 5);
    for (const [x, y, c] of [[5, 12, "#ff7d9a"], [9, 14, "#ffd247"], [25, 14, "#ff7d9a"], [29, 12, "#b98af0"]]) a.rect(WINTER ? WP.red : c, x, y, 2, 2);
    frame(a);
  }],
  mountain: [35, 19, (a) => {
    a.rect("#f7a873", 2, 2, 31, 15).rect("#ffd79a", 2, 10, 31, 6);
    frame(a);
    a.rect("#ef8565", 3, 3, 29, 3).oval("#fff0b8", 23, 9, 4, 4);
    for (let x = 3; x < 32; x++) {
      const far = Math.round(8 + Math.abs(((x + 4) % 16) - 8) * 0.7), near = Math.round(12 + Math.abs(((x + 9) % 20) - 10) * 0.4);
      a.rect("#8e6d9a", x, far, 1, 16 - far).rect("#584a78", x, near, 1, 16 - near);
      if (far < 10) a.dot("#fff3e4", x, far);
    }
  }]
};
function frame(a) {
  a.rect(OAK.low, 1, 16, 33, 2).rect(OAK.low, 32, 1, 2, 17).rect(OAK.hi, 1, 1, 33, 1).rect(OAK.main, 2, 2, 30, 1).rect(OAK.hi, 1, 1, 1, 17).rect(OAK.main, 2, 2, 1, 15);
}

// Món tựa tường chéo: xếp từng cột của hình phẳng theo độ dốc của tường, thêm mặt trên và mặt hông.
// `lid` là hàng bắt đầu của thân tủ (phía trên hàng đó để trống).
const BODY = { desk: [22, OAK.main, OAK.dark], bookshelf: [5, WALNUT.hi, WALNUT.dark], aquarium: [1, "#56617a", WALNUT.dark] };
const DESK_BACK = [-8, -6]; // màn hình lùi về phía tường chừng này so với mép bàn
function lean(kind, p) {
  const front = new Art(p.x1 - p.x0, p.h);
  front.raw = true;
  DRAW[kind](front);
  const [l, t, right, b] = p.box, a = new Art(right - l + 2, b - t + 2), [lid, topColor, sideColor] = BODY[kind], [dx, dy] = p.depth;
  const toWall = p.side === "left" ? -1 : 1, end = p.side === "left" ? p.x0 : p.x1 - 1;
  const at = (x) => propFloor(p, x) - p.h - t + 1;
  for (let k = dx; k > 0; k--) {
    const up = Math.round(k * dy / dx);
    for (let x = p.x0; x < p.x1; x++) a.rect(topColor, x + toWall * k - l + 1, at(x) + lid - up, 1, 3);
    a.rect(sideColor, end + toWall * k - l + 1, at(end) + lid - up, 1, p.h - lid);
    if (kind === "aquarium") a.rect("#2a93ab", end + toWall * k - l + 1, at(end) + 5 - up, 1, 24).rect("#2d3442", end + toWall * k - l + 1, at(end) + 1 - up, 1, 4);
  }
  for (let x = 0; x < front.w; x++) for (let y = 0; y < front.h; y++) {
    const color = front.px[y * front.w + x];
    if (color) a.dot(color, x + p.x0 - l + 1, at(x + p.x0) + y);
  }
  if (kind === "desk") deskTop(a, (x, y) => [x + p.x0 - l + 1, at(x + p.x0) + y]);
  return a.outline().canvas();
}
// Màn hình và bàn phím song song với tường; đèn và cốc đứng thẳng. at(cột, hàng) đổi từ mặt trước của bàn.
function deskTop(a, at) {
  const [bx, by] = DESK_BACK;
  const slab = (c, x0, y0, w, h, dx = bx, dy = by) => { for (let x = x0; x < x0 + w; x++) { const [px, py] = at(x, y0); a.rect(c, px + dx, py + dy, 1, h); } };
  slab("#454c60", 12, 21, 12, 2); slab("#363c4c", 16, 17, 4, 4);
  slab(INK, 6, 0, 24, 18); slab("#3c4354", 7, 1, 22, 16); slab("#14283a", 8, 3, 20, 12);
  slab(OAK.low, 9, 21, 15, 4, -3, -2); slab("#f4efe2", 9, 21, 14, 3, -3, -3); slab("#b9b1a0", 9, 23, 14, 1, -3, -3);
  let [x, y] = at(3, 21); // cốc
  a.rect(INK, x - 6, y - 7, 6, 7).rect("#d9545c", x - 5, y - 6, 4, 5).rect("#f08a8f", x - 5, y - 6, 1, 5).rect("#6b3f22", x - 4, y - 6, 2, 1);
  [x, y] = at(36, 21); // đèn cổ gập
  a.rect(INK, x - 9, y - 5, 9, 4).rect("#e3a642", x - 8, y - 4, 7, 2).line(INK, x - 5, y - 5, x - 2, y - 12, 3).line(INK, x - 2, y - 12, x - 6, y - 18, 3);
  a.line("#e3a642", x - 4, y - 5, x - 1, y - 12).line("#e3a642", x - 1, y - 12, x - 5, y - 17);
  a.rect(INK, x - 13, y - 21, 10, 6).rect("#e3a642", x - 12, y - 20, 8, 3).rect("#f7cf73", x - 11, y - 20, 5, 1).rect("#fff3b0", x - 12, y - 17, 8, 1);
}

const sprites = {};
for (const [kind, p] of Object.entries({ ...ROOM_LAYOUT, ...ROOM_DECOR })) {
  if (p.side) sprites[kind] = lean(kind, p);
  else if (DRAW[kind]) sprites[kind] = DRAW[kind](new Art(p.box[2] - p.box[0], p.box[3] - p.box[1])).canvas();
}
for (const [kind, [w, h, paint]] of Object.entries(FLAT)) {
  const a = new Art(w, h);
  paint(a);
  sprites[kind] = a.outline().canvas();
}

export const propAt = (kind) => ROOM_LAYOUT[kind] || ROOM_DECOR[kind] || ROOM_TOYS[kind];
export const drawFlat = (g, kind, x, y) => g.drawImage(sprites[kind], x, y);
export function drawProp(g, kind) {
  const p = propAt(kind);
  const edge = p?.side ? 1 : 0; // hình nằm chéo chừa thêm một điểm cho nét viền
  if (p && sprites[kind]) g.drawImage(sprites[kind], p.box[0] - edge, p.box[1] - edge);
}

// ---- Món nhỏ để nghịch (ROOM_TOYS) ----
// age: số giây từ lần chạm gần nhất (Infinity khi chưa chạm). Độ mạnh giảm dần về 0.
const fade = (age, dur) => (age >= 0 && age < dur ? 1 - age / dur : 0);

// Khung tranh lắc nhẹ: xê từng dải dọc 5 điểm ảnh, nên nét vẫn vuông.
export function drawPicture(g, kind, age) {
  const { sprite, pic: [x, y] } = ROOM_TOYS[kind], power = REDUCED_MOTION ? 0 : fade(age, 1.8);
  if (!power) return;
  const lean = Math.sin(age * 11) * power * 2.6;
  for (let i = 0; i < 35; i += 5) g.drawImage(sprites[sprite], i, 0, 5, 19, x + i, y + Math.round(lean * (i - 15) / 17), 5, 19);
}

// Cuộn len lăn ra giữa sàn rồi tự lăn về, kéo theo một sợi dài.
export function drawYarn(g, age) {
  const [bx, by] = ROOM_TOYS.catBed.at, home = [bx - 2, by - 6], dur = 2;
  const out = REDUCED_MOTION || !(age < dur) ? 0 : Math.sin(Math.PI * age / dur);
  const x = Math.round(home[0] - out * 44), y = Math.round(home[1] - out * 8 - Math.abs(Math.sin(age * 9) * out * 2 || 0));
  g.fillStyle = "#d9545c";
  for (let px = x + 6; px < home[0]; px++) g.fillRect(px, Math.round(home[1] + 5 + (y - home[1]) * (home[0] - px) / 44 + Math.sin(px * 0.5)), 1, 1);
  g.drawImage(sprites.yarn, x, y);
}

// Mỗi hộp mở lần lượt: nắp bật lên, rơi xuống sàn trước cây; trong hộp có giấy lót và ánh vàng.
const LID_FLIGHT = 0.75;
function drawOpenGifts(g, l, t, age) {
  const r = (c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(l + Math.round(x), t + Math.round(y), w, h); };
  // [x, y, rộng, màu giấy, ruy băng, chỗ nắp rơi x, y]
  const boxes = [[4, 49, 10, WP.red, WP.gold, 0, 61], [22, 50, 9, "#3f78c4", WP.cream, 23, 61], [14, 52, 8, WP.green, WP.cream, 12, 65]];
  boxes.forEach(([x, y, w, wrap, ribbon], i) => {
    if (age < i * 0.16) return;
    r(INK, x - 1, y - 2, w + 2, 1); r("#fff6dc", x, y - 1, w, 2); r("#4a2413", x + 1, y + 1, w - 2, 1); r(WP.gold, x + 2, y, 2); r("#ffffff", x + w - 3, y - 1, 2);
    r(ribbon, x + (w >> 1), y + 3, 2, 1); r(wrap, x, y + 2, w, 1);
  });
  boxes.forEach(([x, y, w, wrap, ribbon, toX, toY], i) => {
    const k = Math.min(1, (age - i * 0.16) / LID_FLIGHT);
    if (k < 0) return;
    const lx = x + (toX - x) * k, ly = y - 1 + (toY - y + 1) * k - Math.sin(k * Math.PI) * 26;
    r(INK, lx - 1, ly - 1, w + 2, 5); r(wrap, lx, ly, w, 3); r(ribbon, lx + (w >> 1), ly, 2, 3); r(INK, lx + (w >> 1) - 2, ly - 3, 6, 3); r(ribbon, lx + (w >> 1) - 1, ly - 2, 4, 2);
  });
}

// Hộp quà dưới cây thông lắc qua lắc lại: vẽ lại riêng phần chân hình, lệch một điểm ảnh.
// opened: số giây từ lúc mở nắp (âm vô cùng khi chưa mở, vô cùng khi đã mở sẵn).
export function drawTreeLive(g, age, opened = -Infinity) {
  const { box: [l, t, r, b] } = ROOM_DECOR.tree, cut = 49, power = REDUCED_MOTION ? 0 : fade(age, 1.2);
  const dx = Math.round(Math.sin(age * 34) * power * 1.6);
  const w = r - l;
  g.drawImage(sprites.tree, 0, 0, w, cut, l, t, w, cut);
  g.drawImage(sprites.tree, 0, cut, w, b - t - cut, l + (dx || 0), t + cut, w, b - t - cut);
  if (opened >= 0) drawOpenGifts(g, l, t, REDUCED_MOTION ? Infinity : opened);
}
export function drawPropShadow(g, kind) {
  const p = propAt(kind), [l, , r, b] = p.box;
  g.fillStyle = "rgba(38, 20, 10, 0.26)";
  if (p.side) {
    for (let x = p.x0; x < p.x1; x++) g.fillRect(x + (p.side === "left" ? 2 : -2), propFloor(p, x), 1, 5);
    return;
  }
  g.fillRect(l + 1, b - 3, r - l + 1, 5);
  g.fillRect(l + 3, b + 2, r - l - 3, 1);
}

// ---- Phần chuyển động ----

// Nước, cây và cá, tọa độ tính trong lòng kính (34 × 23).
function paintTank(r, time, pellets, swimTime, feeding) {
  const { w, h } = ROOM_TANK;
  r("#43bccd", 0, 0, w, 4); r("#2ea3ba", 0, 4, w, 7); r("#1f8199", 0, 11, w, 8);
  r("#c9a66b", 0, 19, w, h - 19); r("#e6cb95", 0, 19, w, 1);
  if (WINTER) { // quả châu thả dây xuống bể
    r("#e8dcb8", 14, 0, 1, 6); r(WP.gold, 13, 5, 3, 1);
    r(WP.red, 13, 6, 3, 5); r(WP.red, 12, 7, 5, 3); r(WP.redDark, 15, 9, 1, 2); r("#ffb3b8", 13, 7, 1, 1);
  }
  for (const [x, c] of [[7, "#e58d62"], [18, "#f4e4b8"], [29, "#9a69b8"]]) r(c, x, 20, 2, 1);
  // Tảng đá và lâu đài nhỏ
  r("#8d8494", 20, 14, 7, 5); r("#aaa1b1", 20, 14, 7, 1); r("#8d8494", 21, 12, 1, 2); r("#8d8494", 25, 12, 1, 2); r("#1b5a6d", 23, 16, 2, 3);
  [[3, 11, 0], [6, 7, 1.4], [30, 12, 2.6]].forEach(([x, tall, phase]) => {
    for (let i = 0; i < tall; i++) r(i % 3 ? "#37a261" : "#7ddf83", x + Math.round(wave(time, 1.8, phase + i * 0.5) * i / tall * 1.6), 18 - i, 2, 1);
  });
  for (const p of pellets) r("#ffe478", Math.round(p.x - ROOM_TANK.x), Math.round(p.y - ROOM_TANK.y), 1, 1);
  [["#ff8c42", "#ffd966", 0.72, 0.4, 5], ["#ffe159", "#ff9e5e", 0.58, 2.8, 11], ["#f7f3ff", "#ff5c7a", 0.9, 5.1, 8]].forEach(([body, fin, v, phase, y]) => {
    const t = REDUCED_MOTION ? phase : swimTime * v + phase;
    const right = Math.cos(t) >= 0, x = Math.round(4 + (Math.sin(t) * 0.5 + 0.5) * (w - 13));
    const yy = Math.max(1, Math.round(y - 3 * feeding + wave(time, 2.6, phase)));
    r(body, x + 1, yy, 4, 1); r(body, x, yy + 1, 6, 1); r(body, x + 1, yy + 2, 4, 1);
    const tail = right ? x - 2 : x + 6;
    r(fin, tail, yy, 1, 1); r(fin, right ? tail + 1 : tail, yy + 1, 1, 1); r(fin, tail, yy + 2, 1, 1);
    r(INK, right ? x + 4 : x + 1, yy + 1, 1, 1);
  });
  for (let i = 0; i < 3; i++) r("rgba(230, 252, 255, 0.85)", 10 + i * 8, Math.round(17 - (REDUCED_MOTION ? i * 0.3 : (time * 0.45 + i * 0.33) % 1) * 15), 1, 1);
  r("rgba(255, 255, 255, 0.3)", 2, 1, 1, 7); r("rgba(255, 255, 255, 0.3)", 4, 1, 1, 4);
}
const from = (g, ox, oy) => (c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(ox + x, oy + y, w, h); };

// Vẽ phần động lên tấm phẳng rồi xếp từng cột theo tường chéo.
const panel = makeOffscreen(48, 32);
function onWall(g, kind, x, y, w, h, paint, [dx, dy] = [0, 0]) {
  const p = ROOM_LAYOUT[kind];
  paint(from(panel.getContext("2d"), 0, 0));
  for (let i = 0; i < w; i++) {
    const col = p.x0 + x + i;
    g.drawImage(panel, i, 0, 1, h, col + dx, propFloor(p, col) - p.h + y + dy, 1, h);
  }
}
export function drawTankLive(g, time, pellets, swimTime, feeding) {
  const { x, y, w, h } = ROOM_TANK;
  onWall(g, "aquarium", x, y, w, h, (r) => paintTank(r, time, pellets, swimTime, feeding));
}

export function drawArcadeLive(g, time) {
  const [l, t] = ROOM_LAYOUT.arcade.box, r = from(g, l + 6, t + 13);
  r("#101a33", 0, 0, 16, 15);
  const step = REDUCED_MOTION ? 3 : Math.floor((time * 3) % 9), piece = REDUCED_MOTION ? 0 : Math.floor(time / 3) % 4;
  const c = ["#6bc7ff", "#ff8a4c", "#ffd859", "#b87aff"][piece];
  r(c, 6, step, 6, 2); r(c, 8, step + 2, 2, 2);
  [["#5ee0b0", 0, 13, 6], ["#ffd859", 6, 13, 2], ["#ff5c77", 10, 13, 6], ["#b87aff", 0, 11, 4], ["#6bc7ff", 12, 11, 4]].forEach(([k, x, y, w]) => r(k, x, y, w, 2));
  r("rgba(255, 255, 255, 0.2)", 1, 1, 1, 5); r("rgba(255, 255, 255, 0.2)", 3, 1, 1, 3);
}

export function drawDeskLive(g, time, night) {
  onWall(g, "desk", 8, 3, 20, 12, (r) => paintDeskScreen(r, time, night), DESK_BACK);
}
function paintDeskScreen(r, time, night) {
  if (night) { // Đêm: màn hình là bầu trời sao, lối vào Căn phòng của những suy nghĩ
    r("#1b1f47", 0, 0, 20, 12); r("#2e3572", 0, 7, 20, 5); r("#fff3c4", 14, 2, 3, 3); r("#1b1f47", 15, 1, 2, 2);
    for (const [x, y, p] of [[3, 2, 0], [8, 4, 2], [11, 1, 4], [5, 7, 1], [17, 7, 3]]) if (wave(time, 2.4, p) > -0.6) r("#ffe9b0", x, y);
    return;
  }
  r("#14283a", 0, 0, 20, 12); r("#24506a", 0, 0, 20, 2); r("#ff7d7d", 1, 0); r("#ffd966", 3, 0); r("#7ddf83", 5, 0);
  r("#62e6bd", 2, 4, 7, 1); r("#ffe278", 4, 6, 9, 1); r("#8fc7ff", 4, 8, 6, 1);
  if (REDUCED_MOTION || Math.floor(time * 2) % 2) r("#ffffff", 11, 8, 2, 1);
}

// Hình trên tivi, 42 × 24. Thứ tự khớp TV_CHANNELS trong data/content.js và content-green.js.
const CHANNELS = [
  (r, time) => {
    if (WINTER) { // Đếm ngược Giáng sinh ở quảng trường
      r("#141c46", 0, 0, 42, 24); r("#2b3672", 0, 12, 42, 12); r("#e8f1ff", 0, 20, 42, 4);
      for (let i = 0; i < 9; i++) r("#ffffff", (i * 11 + 3) % 42, Math.floor((i * 7 + (REDUCED_MOTION ? 0 : time * 5)) % 20), 1, 1);
      for (let i = 0; i < 5; i++) r("#2f9a5c", 9 - i, 6 + i * 3, i * 2 + 1, 3);
      r("#ffd247", 8, 3, 3, 3); r("#ff5a5f", 7, 13); r("#ffd247", 11, 16); r("#5ab8ff", 8, 18);
      r("#0b1030", 20, 6, 19, 10); r("#ff5a5f", 20, 5, 19, 1);
      const digit = ["###..###", "..#....#", "###..###", "#......#", "###..###"];
      digit.forEach((row, y) => [...row].forEach((c, x) => c === "#" && r("#ffd247", 25 + x + (x > 4 ? 1 : 0), 8 + y)));
      if (REDUCED_MOTION || Math.floor(time * 2) % 2) { r("#ffd247", 29, 9); r("#ffd247", 29, 11); }
      return;
    }
    // Chung kết: hai đội, cúp vàng ở giữa
    r("#1a2f7a", 0, 0, 21, 24); r("#8f1f33", 21, 0, 21, 24); r("#2f4fb0", 0, 15, 21, 9); r("#c23a4c", 21, 15, 21, 9);
    r("#ffd247", 17, 4, 8, 6); r("#ffd247", 15, 5, 12, 2); r("#fff0a8", 18, 5, 1, 4); r("#ffd247", 20, 10, 2, 3); r("#e0a22f", 17, 13, 8, 2);
    const jump = REDUCED_MOTION ? 0 : Math.floor(time * 3) % 2;
    for (let i = 0; i < 4; i++) { r("#0e1b4c", 1 + i * 5, 18 + ((i + jump) % 2), 3, 5); r("#5a0f20", 24 + i * 5, 18 + ((i + jump + 1) % 2), 3, 5); }
    r("#ffffff", 3, 3, 7, 1); r("#ffffff", 32, 3, 7, 1); r("#ffffff", 3, 5, 9, 2); r("#ffffff", 32, 5, 3, 2);
  },
  (r, time) => { // Ba chú gấu xếp chồng
    r("#8fd8f2", 0, 0, 42, 24); r(WINTER ? "#ffffff" : "#7cc35c", 0, 19, 42, 5);
    const sway = Math.round(wave(time, 1.6));
    const bear = (x, y, fur, ear, dark) => {
      r(ear, x, y, 3, 3); r(ear, x + 9, y, 3, 3); r(fur, x + 1, y + 1, 10, 7); r("rgba(40, 60, 90, 0.35)", x + 1, y + 7, 10, 1);
      r(dark, x + 3, y + 3, 2, 2); r(dark, x + 7, y + 3, 2, 2); r("#241a1a", x + 5, y + 5, 2, 1);
    };
    bear(15, 16, "#9a6238", "#7a4a26", "#241a1a"); bear(15 + sway, 9, "#ffffff", "#2a2730", "#2a2730"); bear(15 + sway * 2, 2, "#f4f8ff", "#d5e0ee", "#241a1a");
    if (WINTER) { r("#1f7a4d", 33, 8, 5, 12); r("#1f7a4d", 31, 13, 9, 7); r("#ffd247", 34, 5, 3, 3); }
    else { r("#ffffff", 2, 3, 9, 3); r("#ffffff", 32, 5, 7, 3); r("#e58d62", 32, 14, 6, 6); r("#6b3f22", 33, 17, 1, 1); r("#6b3f22", 35, 18, 1, 1); r("#ff7d9a", 35, 11, 1, 3); }
  },
  (r, time) => {
    const steam = REDUCED_MOTION ? 0 : Math.floor(time * 3) % 3;
    if (WINTER) { // Bánh quy gừng
      r("#7a3b2c", 0, 0, 42, 24); r("#5c2a20", 0, 17, 42, 7); r("#c7d0dd", 4, 18, 34, 2);
      for (const x of [7, 25]) {
        r("#d18a4a", x + 2, 3, 6, 6); r("#d18a4a", x, 9, 10, 3); r("#d18a4a", x + 2, 11, 6, 3); r("#d18a4a", x + 1, 14, 3, 3); r("#d18a4a", x + 6, 14, 3, 3);
        r("#4a2414", x + 3, 5); r("#4a2414", x + 6, 5); r("#ffffff", x + 4, 7, 2, 1); r("#ff5a5f", x + 4, 10, 2, 1); r("#4fd18b", x + 4, 12, 2, 1);
      }
      r("#ffffff", 20, 14 - steam * 2, 1, 2); r("#ffffff", 22, 11 - steam * 2, 1, 2);
      return;
    }
    // Rang mè đếm đơn
    r("#f4d79a", 0, 0, 42, 24); r("#d99a4a", 0, 18, 42, 6); r("#2f3443", 4, 13, 18, 5); r("#565f76", 4, 13, 18, 1); r("#8b5a30", 22, 14, 6, 2);
    for (let i = 0; i < 8; i++) r("#fff6dc", 6 + i * 2, 11 - ((i + steam) % 3) * 2, 1, 1);
    r("#c94f4f", 30, 6, 9, 12); r("#fff3cf", 31, 9, 7, 5); r("#5a3820", 33, 11, 3, 1); r("#e98080", 30, 6, 9, 1);
    r("#54a36c", 3, 3, 13, 4); r("#ffffff", 4, 4, 2, 2); for (const x of [7, 10, 13]) r("#ffffff", x, 4, 2, 2);
  }
];
export function drawTvLive(g, channel, time) {
  const [l, t] = ROOM_LAYOUT.tv.box, r = from(g, l + 9, t + 4);
  g.save();
  g.beginPath();
  g.rect(l + 9, t + 4, 42, 24);
  g.clip();
  CHANNELS[channel % CHANNELS.length](r, time);
  g.restore();
  r("rgba(255, 255, 255, 0.14)", 1, 1, 8, 1); r("rgba(255, 255, 255, 0.14)", 1, 2, 4, 1);
}

export function drawHearthLive(g, time, age = Infinity) {
  const [l, t] = ROOM_DECOR.hearth.box, r = from(g, l, t), flare = Math.round(fade(age, 1.8) * 5);
  [[8, 7, 9, 0], [12, 11, 11, 1.7], [16, 6, 7.3, 3.1]].forEach(([x, h, v, p]) => {
    const tall = Math.min(16, h + flare + Math.round(wave(time, v, p) * 2));
    r("#e0451f", x - 1, 43 - tall, 4, tall); r("#ff9a2e", x, 45 - tall, 2, tall - 2); r("#ffe27a", x, 43 - (tall >> 1), 2, tall >> 1);
  });
  const lift = REDUCED_MOTION ? 0 : Math.floor(time * 6) % 2;
  for (const x of [3, 21]) { r("#ff9a2e", x, 0 - lift, 2, 2 + lift); r("#ffe27a", x, 1, 1, 1); }
}

// Biểu tượng nổi trên món sắp mở, (x, y) là giữa đáy khung.
const ICONS = {
  tv: (r) => { r("#3c4354", 2, 2, 10, 6); r("#7ed4f5", 3, 3, 8, 4); },
  desk: (r) => { for (const x of [3, 6, 9]) r("#5c4a7a", x, 4, 2, 2); },
  telescope: (r, night) => { r(night ? "#4d7ec4" : "#eb8542", 5, 3, 4, 4); r(night ? "#4d7ec4" : "#eb8542", 6, 2, 2, 6); r(night ? "#4d7ec4" : "#eb8542", 4, 4, 6, 2); },
  bookshelf: (r) => { r("#c94b4b", 3, 2, 3, 6); r("#4c84b8", 6, 3, 2, 5); r("#e0a943", 8, 2, 3, 6); },
  aquarium: (r) => { r("#ff8c42", 3, 3, 5, 4); r("#ff8c42", 8, 4, 2, 2); r("#ff8c42", 10, 3, 1, 4); r(INK, 4, 4); },
  arcade: (r) => { r("#35284a", 3, 4, 5, 2); r("#35284a", 5, 2, 1, 6); r("#e84a5f", 9, 5, 2, 2); r("#4fa844", 11, 3, 1, 2); },
  todolist: (r) => { for (const y of [3, 6]) { r("#3ea847", 3, y, 2, 2); r("#6e472d", 6, y, 5, 1); } },
  sofa: (r) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2) r("#8c542b", 3 + i * 2, 2 + j * 2, 2, 2); },
  hearth: (r) => { r("#e0451f", 5, 3, 4, 5); r("#ff9a2e", 6, 2, 2, 5); r("#ffe27a", 6, 5, 2, 3); },
  tree: (r) => { r("#c62f3a", 3, 3, 8, 5); r("#ffd247", 6, 2, 2, 6); r("#ffd247", 3, 4, 8, 1); },
  catBed: (r) => { r("#d9545c", 4, 2, 5, 6); r("#d9545c", 3, 3, 7, 4); r("#f5a0a4", 5, 3, 1, 2); r("#d9545c", 10, 7, 2, 1); },
  exit: (r) => { r("#4fa844", 6, 2, 2, 4); r("#4fa844", 4, 5, 6, 1); r("#4fa844", 5, 6, 4, 1); r("#4fa844", 6, 7, 2, 1); }
};
export function drawBadge(g, kind, time, night) {
  const p = propAt(kind), [l, , right] = p.box, mid = p.side ? Math.floor((p.x0 + p.x1) / 2) : (l + right) / 2;
  const t = propColumn(p, Math.floor(mid))[0], bob = Math.round(wave(time, 5) * 2);
  const r = from(g, Math.round(mid) - 7, t - 15 + bob);
  r(INK, 0, 0, 14, 11); r(INK, 5, 11, 4, 2); r("#fff7d6", 1, 1, 12, 9); r("#fff7d6", 6, 10, 2, 2);
  ICONS[kind](r, night);
}

// ---- Cửa sổ trên tường chéo ----
const WIN_W = 34, WIN_H = 42;
const flat = makeOffscreen(WIN_W, WIN_H);
function paintWindow(ts, time) {
  const r = from(flat.getContext("2d"), 0, 0), night = ts.nightFactor > 0.55, sunset = ts.period === "sunset";
  r(INK, 0, 0, WIN_W, WIN_H); r(OAK.main, 1, 1, WIN_W - 2, WIN_H - 2); r(OAK.hi, 1, 1, WIN_W - 2, 1); r(OAK.hi, 1, 1, 1, WIN_H - 2);
  const [top, low] = night ? (WINTER ? ["#10193a", "#22315f"] : ["#172042", "#2b3a6b"])
    : sunset ? (WINTER ? ["#b8a3c4", "#f0c4b0"] : ["#f29d57", "#ffd178"])
    : (WINTER ? ["#a9c6e4", "#dcebf7"] : ["#7cc8f0", "#d4f2ff"]);
  r(top, 4, 4, 26, 15); r(low, 4, 19, 26, 16);
  if (night) {
    r("#fff5c2", 20, 7, 5, 5); r(top, 23, 6, 3, 4);
    for (const [x, y, p] of [[7, 8, 0], [13, 13, 2], [10, 20, 4], [17, 18, 1]]) if (wave(time, 2.6, p) > -0.7) r("#fffad2", x, y);
  } else {
    const drift = REDUCED_MOTION ? 4 : Math.floor(time * 1.2) % 16;
    r("#ffffff", 5 + drift, 9, 8, 3); r("#ffffff", 7 + drift, 8, 4, 1);
  }
  const hill = WINTER ? (night ? "#8fa9cc" : "#f4f9ff") : (night ? "#1f5a3d" : "#79c257");
  const back = WINTER ? (night ? "#6d86ad" : "#d5e5f4") : (night ? "#1a4a38" : "#a9d97b");
  for (let x = 4; x < 30; x++) {
    const a = Math.round(26 + Math.sin(x * 0.32) * 2), b = Math.round(30 - Math.sin(x * 0.22 + 1) * 2);
    r(back, x, a, 1, 35 - a); r(hill, x, b, 1, 35 - b);
  }
  // Một cái cây ngoài vườn
  if (WINTER) for (let i = 0; i < 12; i++) r(i % 4 ? (night ? "#1d4538" : "#2a6b47") : "#ffffff", 10 - (i >> 1), 20 + i, (i >> 1) * 2 + 1, 1);
  else {
    const sway = Math.round(wave(time, 1.4));
    r("#6b4a2a", 10, 27, 2, 6);
    for (const [y, w] of [[18, 5], [19, 9], [20, 11], [21, 12], [22, 12], [23, 12], [24, 11], [25, 9], [26, 5]]) r(night ? "#2c6b48" : "#3f9a48", 11 - (w >> 1) + (y < 22 ? sway : 0), y, w, 1);
    r(night ? "#438c5f" : "#8fdc62", 8 + sway, 20, 4, 2);
  }
  if (WINTER) for (let i = 0; i < 9; i++) r("#ffffff", 5 + ((i * 11 + Math.round(wave(time, 1.2, i))) % 24), 4 + Math.floor((i * 7 + (REDUCED_MOTION ? 0 : time * (5 + i % 3 * 2))) % 30), 1, 1);
  // Thanh ngang dọc, rèm và bậu cửa
  r(OAK.low, 16, 4, 2, 31); r(OAK.low, 4, 19, 26, 1);
  for (const x of [4, 26]) { r("#fbf4e2", x, 4, 4, 31); r("#dccfae", x === 4 ? 7 : 26, 4, 1, 31); r(WINTER ? WP.red : "#d99d4e", x, 24, 4, 2); }
  r(OAK.hi, 1, 36, WIN_W - 2, 2); r(OAK.low, 1, 39, WIN_W - 2, 2);
  if (WINTER) {
    r("#ffffff", 2, 35, WIN_W - 4, 1); r("#e1eefa", 5, 36, 9, 1); r("#e1eefa", 20, 36, 8, 1);
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; r(i % 2 ? "#2a6b47" : "#3a835a", Math.round(16 + Math.cos(a) * 4), Math.round(16 + Math.sin(a) * 4), 2, 2); }
    r(WP.red, 14, 20, 6, 2); r(WP.redDark, 16, 20, 2, 3); r(WP.gold, 13, 13); r(WP.red, 20, 14);
  }
}
// Mảng tường chéo: mỗi cột điểm ảnh lùi xuống theo độ dốc của tường, nên cửa sổ nằm đúng trên tường.
const slope = Math.round((WIN_W - 1) * 96 / 74);
const windows = makeOffscreen(WIN_W * 2, WIN_H + slope);
let windowKey;
export function drawRoomWindows(g, ts, time) {
  // Cảnh xa sau cửa kính chỉ trôi tối đa 9 điểm/giây. Ghép cột trên lớp nhỏ.
  const key = [ts.nightFactor > 0.55, ts.period, REDUCED_MOTION ? 0 : Math.floor(time * 15)].join("|");
  if (key !== windowKey) {
    paintWindow(ts, time);
    const layer = windows.getContext("2d");
    for (let i = 0; i < WIN_W; i++) {
      const lift = Math.round(i * 96 / 74);
      layer.drawImage(flat, i, 0, 1, WIN_H, i, slope - lift, 1, WIN_H);
      layer.drawImage(flat, i, 0, 1, WIN_H, WIN_W + i, lift, 1, WIN_H);
    }
    windowKey = key;
  }
  g.drawImage(windows, 0, 0, WIN_W, windows.height, 48, 83 - slope, WIN_W, windows.height);
  g.drawImage(windows, WIN_W, 0, WIN_W, windows.height, 238, 39, WIN_W, windows.height);
}
