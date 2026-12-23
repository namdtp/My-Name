// Những hành động được lưu vào lịch sử, dùng chung cho trình duyệt và máy chủ (api/activity.js).
// Tên là sự kiện "garden:…" bỏ tiền tố; hàm lấy phần chi tiết ngắn đi kèm, null là không có chi tiết.
//
// CỐ Ý KHÔNG LƯU: lá Tarot, tâm trạng ở quầy, điều ước và loại hạt đã gieo (chuyện riêng của khách);
// mở hộp thư hay gửi thư, vì so giờ là lần ra ai viết thư ẩn danh.
// Kết quả một lượt máy game: "tetris:1200:lines-12:level-2" hoặc "mole:320:hits-28", thêm ":best" khi phá kỷ lục
const arcadeRound = (e) => [e.game, e.score, ...(e.game === "tetris" ? [`lines-${e.lines ?? 0}`, `level-${e.level ?? 1}`] : [`hits-${e.hits ?? 0}`]), ...(e.isNewBest ? ["best"] : [])].join(":");

export const ACTIVITY = {
  "corner-visit": (e) => (e.id === "mail" ? false : e.id),
  "house-enter": null,
  "secret-collect": (e) => e.secretId,
  "completed-all": null,
  "pet-cat": (e) => e.catId,
  "cat-kiss": null,
  "pond-action": (e) => e.action,
  "fish-feed": null,
  "tv-channel": (e) => e.channel,
  "room-toy": (e) => e.toy,
  "book-read": null,
  "cheer": null,
  "sky-watch": (e) => (e.night ? "night" : "day"),
  "old-box": null,
  "night-thoughts": null,
  // Ván cờ: kết quả tính theo khách, số nước khách đã đi và số lần xin đi lại, ví dụ "chess:win:moves-24:undo-1"
  "boardgame-start": (e) => e.game,
  "boardgame-finish": (e) => `${e.game}:${e.outcome}:moves-${e.moves ?? 0}${e.undos ? `:undo-${e.undos}` : ""}`,
  "boardgame-quit": (e) => `${e.game}:moves-${e.moves}`,
  "arcade-start": (e) => e.game,
  "arcade-score": arcadeRound,
  "arcade-quit": arcadeRound,
  "bar-served": (e) => e.drinkId,
  "seed-sown": null,
  "snowman-complete": null,
  "snowman-restyle": null,
  "farewell-open": null,
  "outbound-click": (e) => e.target
};
