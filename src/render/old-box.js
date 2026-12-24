import { INK_OUTLINE as INK } from "./terrain.js";

const brush = (g, ox, oy) => (color, x, y, w = 1, h = 1) => { g.fillStyle = color; g.fillRect(ox + x, oy + y, w, h); };

// Chiếc hộp nhỏ nằm ngoài vườn / trong phòng, (x, y) là giữa đáy.
export function drawOldBox(g, x, y, time, near) {
  const r = brush(g, Math.round(x), Math.round(y));
  r("rgba(18, 24, 36, 0.32)", -11, -1, 23, 4);
  r(INK, -10, -12, 20, 13);
  r("#b9824f", -9, -11, 18, 11);
  r("#d7a46b", -9, -11, 18, 2);
  r("#8f5f36", -9, -2, 18, 2);
  r("#ead9ae", -2, -11, 4, 11);
  r(INK, -13, -15, 11, 4);
  r("#d7a46b", -12, -14, 9, 2);
  r(INK, 2, -15, 11, 4);
  r("#d7a46b", 3, -14, 9, 2);
  if (near) {
    const bob = time ? Math.round(Math.sin(time * 5) * 2) : 0;
    r(INK, -5, -30 + bob, 11, 11);
    r("#fff7d6", -4, -29 + bob, 9, 9);
    r("#8f5f36", 0, -27 + bob, 2, 4);
    r("#8f5f36", 0, -22 + bob, 2, 1);
  }
}

const KNIGHT = [
  "......##..........",
  ".....#oo#.#.......",
  "....#ooo##o#......",
  "...#oooooooo#.....",
  "..#oo#oooooss#....",
  ".#oooooooooss#....",
  "#ooooooooooos#....",
  "#oo##oooooooss#...",
  ".##..#ooooooss#...",
  "....#oooooooss#...",
  "....#ooooooos#....",
  "....#oooooosss#...",
  "...#hooooooosss#..",
  "...#hoooooossss#..",
  "....##########....",
  "...#hooooooosss#..",
  "..#hoooooooossss#.",
  "..################"
];

const ITEMS = {
  chess(r) { // quân mã gỗ đã mẻ
    const colors = { "#": INK, o: "#e8cf9f", s: "#b98d55", h: "#fff3d1" };
    KNIGHT.forEach((row, y) => [...row].forEach((c, x) => colors[c] && r(colors[c], x - 9, y - 9)));
  },
  ball(r) { // quả bóng rổ sờn
    for (const [y, w] of [[-12, 9], [-10, 15], [-8, 19], [-5, 23], [5, 19], [8, 15], [10, 9]]) r(INK, -(w >> 1), y, w, y === -5 ? 10 : 3);
    for (const [y, w] of [[-11, 7], [-9, 13], [-7, 17], [-4, 21], [4, 17], [7, 13], [9, 7]]) r("#c9713a", -(w >> 1), y, w, y === -4 ? 8 : 3);
    r("#e39b62", -6, -8, 6, 3); r("#e39b62", -8, -5, 3, 4);
    r("#6b3520", 0, -11, 1, 23); r("#6b3520", -10, 0, 21, 1);
    for (const s of [-1, 1]) { r("#6b3520", s * 6, -8, 1, 4); r("#6b3520", s * 5, -4, 1, 8); r("#6b3520", s * 6, 4, 1, 4); }
    r("#b58a6c", 3, 3, 4, 2); r("#b58a6c", -6, 5, 3, 1);
  },
  ticket(r) { // chiếc vé
    r(INK, -14, -7, 29, 15); r("#f4e3b8", -13, -6, 27, 13); r("#d9b978", -13, 5, 27, 2);
    r("#c74a3c", -13, -6, 27, 3);
    for (let y = -2; y < 6; y += 2) r("#a98a54", 5, y);
    r("#6f86a8", -10, -1, 11, 2); r("#8d7a55", -10, 2, 8); r("#8d7a55", 8, -1, 4); r("#8d7a55", 8, 2, 4);
    r(INK, -14, -1, 2, 3); r(INK, 13, -1, 2, 3);
  },
  badge(r) { // thẻ nhân viên
    r("#3e67a3", -5, -14, 2, 8); r("#3e67a3", 4, -14, 2, 8); r("#3e67a3", -3, -8, 7, 2);
    r(INK, -9, -6, 19, 20); r("#f7f2e4", -8, -5, 17, 18); r("#3e67a3", -8, -5, 17, 4);
    r("#d9a273", -5, 2, 5, 5); r("#5d3a24", -5, 1, 5, 2); r("#4c7a5a", -6, 7, 7, 4);
    r("#8790a2", 3, 2, 5); r("#8790a2", 3, 5, 4); r("#8790a2", 3, 8, 5);
  },
  book(r) { // cuốn sách cũ
    r(INK, -11, -11, 23, 24); r("#7e3b32", -10, -10, 21, 22); r("#5d2a25", -10, -10, 4, 22);
    r("#e9dcb8", -8, 9, 19, 3); r("#c5b388", -8, 10, 19); r("#d8b25a", -3, -6, 11, 1); r("#d8b25a", -3, -4, 8, 1);
    r("#a35a4b", 7, -10, 4, 2); r("#d8b25a", 1, 1, 3, 3); r("#4d7a8a", 5, 11, 2, 5);
  },
  muc(r) { // túi vải in dấu chân của Mực
    r(INK, -9, -6, 19, 19); r("#34374c", -8, -5, 17, 17); r("#4b5070", -8, -5, 3, 17);
    r(INK, -5, -11, 11, 6); r("#4b5070", -4, -10, 9, 4); r("#ffd64d", -5, -6, 11, 2);
    r("#ffe9b0", -1, 4, 4, 4); r("#ffe9b0", -3, 1, 2, 2); r("#ffe9b0", 0, 0, 2, 2); r("#ffe9b0", 3, 1, 2, 2);
  }
};

export function drawKeepsake(g, id, x, y, zoom = 1) {
  g.save();
  g.translate(x, y);
  g.scale(zoom, zoom);
  ITEMS[id]?.(brush(g, 0, 0));
  g.restore();
}

// Bên trong hộp, cảnh 240 × 150. picked: món đang cầm lên xem.
export const BOX_PLACES = { chess: [52, 58], ball: [120, 52], ticket: [188, 58], badge: [54, 106], book: [120, 106], muc: [186, 106] };

export function drawBoxInside(g, time, picked) {
  const r = brush(g, 0, 0);
  r("#4a3024", 0, 0, 240, 150);
  for (let y = 0; y < 150; y += 25) { r("#3b251c", 0, y, 240, 2); r("#58392a", (y * 3) % 200, y + 8, 34); }
  r(INK, 12, 14, 216, 126);
  r("#c18c58", 14, 16, 212, 122);
  r("#8a5a35", 24, 26, 192, 104);
  r("#6d4529", 24, 26, 192, 6);
  r("#6d4529", 24, 26, 6, 104);
  r("#dcae76", 14, 16, 212, 3);
  for (let x = 28; x < 212; x += 8) r("#7d5030", x, 34, 1, 94);
  for (const [id, [x, y]] of Object.entries(BOX_PLACES)) {
    if (id === picked) continue;
    r("rgba(30, 16, 10, 0.4)", x - 13, y + 11, 27, 5);
    drawKeepsake(g, id, x, y + (time && !picked ? Math.round(Math.sin(time * 1.6 + x) * 0.6) : 0), 1.25);
  }
  if (picked) {
    r("rgba(16, 10, 14, 0.72)", 0, 0, 240, 150);
    const grad = g.createRadialGradient(120, 75, 6, 120, 75, 78);
    grad.addColorStop(0, "rgba(255, 220, 140, 0.55)");
    grad.addColorStop(1, "rgba(255, 220, 140, 0)");
    g.fillStyle = grad;
    g.fillRect(40, 0, 160, 150);
    drawKeepsake(g, picked, 120, 75, 4);
  }
}
