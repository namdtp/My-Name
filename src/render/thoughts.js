// Cảnh bàn làm việc ban đêm: 240 × 200, chỉ có ánh màn hình và đèn bàn.
const px = (g, color, x, y, w = 1, h = 1) => { g.fillStyle = color; g.fillRect(x, y, w, h); };

function glow(g, x, y, r, color, alpha) {
  const grad = g.createRadialGradient(x, y, 1, x, y, r);
  grad.addColorStop(0, `rgba(${color}, ${alpha})`);
  grad.addColorStop(1, `rgba(${color}, 0)`);
  g.fillStyle = grad;
  g.fillRect(x - r, y - r, r * 2, r * 2);
}

export function drawThoughtRoom(g, time, motes) {
  px(g, "#0d1024", 0, 0, 240, 200);
  px(g, "#12162f", 0, 60, 240, 90);
  px(g, "#171b38", 0, 110, 240, 48);
  for (let i = 0; i < 34; i++) {
    const blink = time ? 0.35 + 0.35 * Math.sin(time * 0.8 + i * 1.9) : 0.5;
    px(g, `rgba(190, 205, 255, ${blink.toFixed(2)})`, (i * 67 + 13) % 240, (i * 37 + 7) % 142);
  }
  glow(g, 98, 146, 78, "104, 196, 224", 0.3);
  glow(g, 168, 142, 58, "255, 196, 104", 0.42);

  // Mặt bàn
  px(g, "#0a0b18", 0, 172, 240, 28);
  px(g, "#4d3123", 0, 170, 240, 22);
  px(g, "#754d32", 0, 170, 240, 3);
  px(g, "#33201a", 0, 189, 240, 11);
  for (const x of [22, 88, 190]) px(g, "#3f281e", x, 178, 34);

  // Màn hình với vài dòng mã
  px(g, "#090a14", 70, 126, 58, 40);
  px(g, "#2f3650", 71, 127, 56, 38);
  px(g, "#10303c", 74, 130, 50, 31);
  const lines = [18, 30, 24, 12, 34, 20];
  lines.forEach((w, i) => px(g, ["#7ce0d3", "#ffd47c", "#9fb6ff"][i % 3], 77 + (i % 3) * 3, 133 + i * 4, w, 2));
  if (!time || time % 1.1 < 0.6) px(g, "#ffffff", 113, 153, 2, 3);
  px(g, "#1d2236", 95, 166, 8, 4);
  px(g, "#1d2236", 87, 169, 24, 2);
  px(g, "#c9cede", 78, 175, 42, 6);
  for (let x = 80; x < 118; x += 4) px(g, "#6d7590", x, 177, 3, 2);

  // Đèn bàn
  px(g, "#0a0b18", 163, 139, 22, 10);
  px(g, "#e3a642", 164, 140, 20, 7);
  px(g, "#fff1a8", 167, 147, 14, 2);
  px(g, "#8a6a34", 185, 144, 2, 24);
  px(g, "#8a6a34", 178, 168, 14, 3);

  // Cốc còn bốc khói, chồng giấy nháp và con mèo ngủ
  px(g, "#d7dcec", 134, 163, 9, 8);
  px(g, "#d7dcec", 143, 165, 3, 4);
  px(g, "#6a3f2a", 135, 163, 7, 2);
  for (let i = 0; i < 3; i++) {
    const rise = time ? (time * 5 + i * 5) % 15 : i * 5;
    px(g, `rgba(220, 230, 255, ${(0.45 * (1 - rise / 15)).toFixed(2)})`, Math.round(138 + Math.sin(rise * 0.7 + i) * 2), Math.round(160 - rise), 1, 2);
  }
  px(g, "#cbbf9f", 24, 167, 28, 4);
  px(g, "#efe6cb", 26, 164, 26, 3);
  px(g, "#a89c7f", 29, 165, 16);
  const breath = time ? Math.round(Math.sin(time * 1.6) * 0.5 + 0.5) : 0;
  px(g, "#1e2030", 200, 161 - breath, 26, 11 + breath);
  px(g, "#1e2030", 197, 158, 11, 10);
  px(g, "#1e2030", 197, 155, 3, 4);
  px(g, "#1e2030", 204, 155, 3, 4);
  px(g, "#3b3f58", 208, 162 - breath, 14);
  px(g, "#ffd64d", 199, 163, 2);
  px(g, "#ffd64d", 204, 163, 2);

  for (let i = motes.length - 1; i >= 0; i--) {
    const m = motes[i];
    const age = time - m.born;
    if (age > m.life) { motes.splice(i, 1); continue; }
    if (age < 0) continue;
    px(g, `rgba(255, 233, 176, ${(1 - age / m.life).toFixed(2)})`, Math.round(m.x + m.vx * age), Math.round(m.y + m.vy * age), 2, 2);
  }
}
