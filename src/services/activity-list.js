// Những hành động được lưu vào lịch sử, dùng chung cho trình duyệt và máy chủ (api/activity.js).
// Tên là sự kiện "garden:…" bỏ tiền tố; hàm lấy phần chi tiết ngắn đi kèm, null là không có chi tiết.
//
// CỐ Ý KHÔNG LƯU NỘI DUNG RIÊNG: có ghi là khách đã trả lời Nam hay gieo hạt, nhưng không ghi
// tâm trạng, câu trả lời, điều ước hay loại hạt. Máy chủ từ chối chi tiết đi kèm các mục null.
// Việc gửi thư kèm mã thư để biết thư thuộc phiên nào. Chỉ ghi khi khách đã được báo (PRIVACY_COPY).
// Kết quả một lượt máy game: "tetris:1200:lines-12:level-2" hoặc "mole:320:hits-28", thêm ":best" khi phá kỷ lục
const arcadeRound = (e) => [e.game, e.score, ...(e.game === "tetris" ? [`lines-${e.lines ?? 0}`, `level-${e.level ?? 1}`] : [`hits-${e.hits ?? 0}`]), ...(e.isNewBest ? ["best"] : [])].join(":");

export const ACTIVITY = {
  "corner-visit": (e) => e.id,
  "mail-sent": (e) => e.messageId,
  "house-enter": null,
  "secret-collect": (e) => e.secretId,
  "completed-all": null,
  "pet-cat": (e) => e.catId,
  "cat-kiss": null,
  "pond-action": (e) => e.action,
  "fish-feed": null,
  "tv-channel": (e) => e.channel,
  "room-toy": (e) => e.toy,
  "tree-gift": null,
  "book-read": null,
  "cheer": null,
  "sky-watch": (e) => (e.night ? "night" : "day"),
  "old-box": null,
  "old-box-item": (e) => e.item,
  "night-thoughts": (e) => e.group,
  "todolist-open": null,
  // Ván cờ: kết quả tính theo khách, số nước khách đã đi và số lần xin đi lại, ví dụ "chess:win:moves-24:undo-1"
  "boardgame-start": (e) => e.game,
  "boardgame-finish": (e) => `${e.game}:${e.outcome}:moves-${e.moves ?? 0}${e.undos ? `:undo-${e.undos}` : ""}`,
  "boardgame-quit": (e) => `${e.game}:moves-${e.moves}`,
  "arcade-start": (e) => e.game,
  "arcade-score": arcadeRound,
  "arcade-quit": arcadeRound,
  // Quầy bar
  "bar-sit": null,
  "bar-mood": null,
  "bar-served": (e) => e.drinkId,
  "bar-story": (e) => e.topic,
  "bar-object": (e) => e.object,
  "bar-record": (e) => e.record,
  "tarot-draw": (e) => e.card,
  "bar-bill": null,
  // Vườn đam mê: luống, nụ và chỗ dạo ghi theo số thứ tự trong content.js
  "garden-plant": (e) => e.plant,
  "garden-water": (e) => e.plant,
  "garden-photo": null,
  "garden-drawing": null,
  "garden-walk": (e) => e.walk,
  "garden-tidy": null,
  "garden-bud": (e) => e.bud,
  "garden-find": (e) => e.find,
  "seed-sown": null,
  "seed-removed": null,
  "image-save": (e) => e.image,
  "image-share": (e) => e.image,
  "setup-submit": (e) => (e.isEdit ? "" : false),
  "snowman-complete": null,
  "snowman-restyle": null,
  "snowman-talk": null,
  "snowman-toss": null,
  "farewell-open": null,
  "outbound-click": (e) => e.target
};
