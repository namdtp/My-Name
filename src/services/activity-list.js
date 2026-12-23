// Những hành động được lưu vào lịch sử, dùng chung cho trình duyệt và máy chủ (api/activity.js).
// Tên là sự kiện "garden:…" bỏ tiền tố; hàm lấy phần chi tiết ngắn đi kèm, null là không có chi tiết.
//
// CỐ Ý KHÔNG LƯU: lá Tarot, tâm trạng ở quầy, điều ước và loại hạt đã gieo (chuyện riêng của khách);
// mở hộp thư hay gửi thư, vì so giờ là lần ra ai viết thư ẩn danh.
export const ACTIVITY = {
  "corner-visit": (e) => (e.id === "mail" ? false : e.id),
  "house-enter": null,
  "secret-collect": (e) => e.secretId,
  "completed-all": null,
  "pet-cat": (e) => e.catId,
  "pond-action": (e) => e.action,
  "fish-feed": null,
  "tv-channel": (e) => e.channel,
  "room-toy": (e) => e.toy,
  "book-read": null,
  "cheer": null,
  "sky-watch": (e) => (e.night ? "night" : "day"),
  "old-box": null,
  "night-thoughts": null,
  "boardgame-finish": (e) => `${e.game}:${e.outcome}`,
  "arcade-score": (e) => `${e.game}:${e.score}`,
  "bar-served": (e) => e.drinkId,
  "seed-sown": null,
  "snowman-complete": null,
  "farewell-open": null,
  "outbound-click": (e) => e.target
};
