// Xe tuần lộc nhìn từ xa qua kính thiên văn. (x, y) là giữa đoàn xe; vẽ bóng tối để nổi trên mặt trăng,
// thêm vài điểm sáng để vẫn nhận ra trên nền trời đêm.
const DARK = "#0a1024", RIM = "#8ea6d8";
const DEER = [
  "......a.a.",
  "......aaa.",
  "t......dd.",
  ".ddddddddr",
  ".dddddddd.",
  ".d.d..d.d.",
  "d...d.d..d"
];
const SLED = [
  "...h.......",
  "..hhh......",
  ".bbb...s...",
  "sssb..sss..",
  "sssssssss..",
  ".sssssss..g",
  "g..g..g..g.",
  ".gggggggg.."
];
const COLORS = { a: RIM, d: DARK, t: RIM, r: "#ff5a5f", h: "#c62f3a", b: "#7a4a30", s: "#c62f3a", g: "#ffd247" };

function stamp(g, rows, x, y) {
  rows.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      const color = COLORS[row[i]];
      if (color) { g.fillStyle = color; g.fillRect(x + i, y + j, 1, 1); }
    }
  });
}

export function drawSleigh(g, x, y, timeSec = 0) {
  x = Math.round(x); y = Math.round(y);
  const trot = Math.floor(timeSec * 6) % 2;
  g.fillStyle = RIM; // ánh trăng viền trên lưng, để thấy hình trên nền trời tối
  for (const dx of [-3, 11]) g.fillRect(x + dx + 1, y - 1 - (dx > 0 ? trot : 0), 8, 1);
  g.fillStyle = "#d8b25a"; // dây cương
  for (let i = 0; i < 16; i++) g.fillRect(x - 12 + i, y + (i >> 3), 1, 1);
  stamp(g, SLED, x - 21, y - 3);
  stamp(g, DEER, x - 3, y - 4 + trot);
  stamp(g, DEER, x + 11, y - 5 - trot);
  // Bụi vàng rơi phía sau
  g.fillStyle = "#ffe9a0";
  for (let i = 0; i < 9; i++) {
    const glow = (1 - i / 9) * (0.5 + 0.5 * Math.sin(timeSec * 7 + i * 2));
    g.globalAlpha = glow;
    if (glow > 0.12) g.fillRect(x - 25 - i * 4, y + 4 + ((i * 5) % 7) - 2, 1, 1);
  }
  g.globalAlpha = 1;
}
