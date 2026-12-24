// Công tắc mùa: <html data-season="winter"> trong index.html. Đổi thành "green" để về giao diện mùa
// thường (vườn xanh, không nhạc Noel). CSS đọc thẳng thuộc tính đó, JS đọc qua cờ WINTER bên dưới.
// Xem thử không cần sửa file: thêm ?season=green hoặc ?season=winter vào đường dẫn.
const root = typeof document === "undefined" ? null : document.documentElement;
const preview = root && new URLSearchParams(location.search).get("season");
if (preview === "green" || preview === "winter") root.dataset.season = preview;

export const WINTER = root?.dataset.season !== "green";

// Bảng màu mùa đông, mọi module vẽ dùng chung.
export const WINTER_PALETTE = {
  // Tuyết, từ sáng đến tối (hue-shift về xanh lạnh ở vùng bóng)
  snow: ["#ffffff", "#f4f9ff", "#e1eefa", "#c6dbee", "#a3bfdc"],
  snowShadow: "#8fa9cc",
  ice: ["#e8f7ff", "#bfe6f7", "#8fcbe8", "#6aa9d0"],
  // Mặt đất mùa đông: lối đi băng giá và cỏ phủ sương
  frostGrass: ["#7fa18d", "#8fb09b", "#a2c0ac", "#b9d2c0"],
  path: ["#d9cfc2", "#c7b9a6", "#b09f8b"],
  // Cây thông
  pine: ["#173f2c", "#1f5438", "#2a6b47", "#3a835a"],
  trunk: "#5a3a22",
  // Màu Giáng sinh
  red: "#c62f3a",
  redDark: "#8f1d2a",
  green: "#1f7a4d",
  gold: "#ffd247",
  goldWarm: "#ffb347",
  cream: "#fff3d6",
  ink: "#23140b",
  // Đèn dây xoay vòng
  lights: ["#ff5a5f", "#ffd247", "#4fd18b", "#5ab8ff", "#ff8fd0"]
};

// Đèn dây nhấp nháy: trả màu theo chỉ số bóng và thời gian.
export function lightColor(i, timeSec, reduced = false) {
  const n = WINTER_PALETTE.lights.length;
  const shift = reduced ? 0 : Math.floor(timeSec * 1.6);
  return WINTER_PALETTE.lights[(i + shift) % n];
}

// Bầu trời mùa đông (giờ -> màu), dùng bởi sky.js.
export const WINTER_SKY = {
  dayTop: [150, 184, 222], dayMid: [196, 218, 238], dayBot: [232, 240, 248],
  nightTop: [10, 18, 46], nightMid: [24, 40, 82], nightBot: [52, 74, 120]
};
