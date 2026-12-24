// Đổi lịch sử hành động (bộ sưu tập `activities`, ghi từ nhánh feat/activity) thành câu đọc được.
// Tên món, tên luống… lấy từ content.js. Mã lạ thì hiện nguyên mã, không đoán.
import {
  D, SECRETS, TV_CHANNELS, OLD_BOX_ITEMS, THOUGHT_GROUPS, christmasRecords,
  BAR_DRINKS, BAR_SECRET_DRINKS, BAR_CONVERSATIONS, BAR_CLASSIC_RECORDS, BAR_CATS, BAR_OBJECTS, BAR_TAROT_CARDS,
  GARDEN_PLANTS, GARDEN_DREAMS, GARDEN_WALKS, GARDEN_DISCOVERIES
} from "../src/data/content.js";

const GAMES = { chess: "cờ vua", caro: "caro", tetris: "Tetris", mole: "Đập chuột" };
const OUTCOMES = { win: "khách thắng Nam", lose: "khách thua Nam", draw: "hòa" };
const TOYS = { picCats: "tranh bốn mèo", picGarden: "tranh khu vườn", picMountain: "tranh núi", catBed: "ổ mèo", hearth: "lò sưởi", tree: "cây thông trong phòng" };
const CATS = { sua: "Sữa", muc: "Mực", husky: "Husky", xam: "Xám", ...Object.fromEntries(BAR_CATS.map((cat) => [cat.id, cat.name])) };
const LINKS = { instagram: "Instagram", email: "Email" };
const IMAGES = {
  "tarot-quay-bar-cua-nam": "ảnh lá Tarot", "quay-bar-cua-nam": "hóa đơn quầy bar", "khoanh-khac": "ảnh chụp trong vườn",
  "tranh-pixel": "tranh pixel tự vẽ", "hat-giong": "thẻ hạt giống", "nguoi-tuyet": "ảnh người tuyết", "khu-vuon-cua-nam": "ảnh kỷ niệm lúc ra về"
};
const drinks = [...BAR_DRINKS, ...BAR_SECRET_DRINKS];
const byId = (list, id) => list.find((item) => item.id === id)?.name ?? id;
const drink = (id) => byId(drinks, id);
const part = (detail, name) => detail.split(":").find((piece) => piece.startsWith(`${name}-`))?.slice(name.length + 1);

function round(detail) {
  const [game, score] = detail.split(":");
  const more = game === "tetris" ? `${part(detail, "lines") ?? 0} hàng, cấp ${part(detail, "level") ?? 1}` : `trúng ${part(detail, "hits") ?? 0} lần`;
  return `${GAMES[game] ?? game}: ${score} điểm (${more})`;
}

function record(detail) {
  const [shelf, index] = detail.split("-");
  return (shelf === "classic" ? BAR_CLASSIC_RECORDS[index]?.[0] : christmasRecords[index]?.title) ?? detail;
}

const TEXT = {
  "corner-visit": (d) => `Mở ${D[d]?.name ?? d}`,
  "house-enter": () => "Vào nhà Nam",
  "secret-collect": (d) => `Nhặt bí mật: ${byId(SECRETS, d)}`,
  "completed-all": () => "Ghé đủ 5 góc",
  "pet-cat": (d) => `Vuốt ${CATS[d] ?? d}`,
  "cat-kiss": () => "Được Mực hôn",
  "pond-action": (d) => (d === "feed" ? "Cho cá ngoài ao ăn" : "Ném sỏi xuống ao"),
  "fish-feed": () => "Cho cá trong bể ăn",
  "tv-channel": (d) => `Xem TV: ${TV_CHANNELS[d - 1]?.name ?? d}`,
  "room-toy": (d) => `Chạm ${TOYS[d] ?? d}`,
  "tree-gift": () => "Mở quà, được Nam ôm",
  "book-read": () => "Đọc một trang sách",
  "todolist-open": () => "Xem Todolist",
  cheer: () => "Cổ vũ Nam",
  "sky-watch": (d) => `Ngắm trời ${d === "night" ? "đêm" : "ban ngày"}`,
  "old-box": () => "Mở chiếc hộp đồ cũ",
  "old-box-item": (d) => `Xem trong hộp: ${byId(OLD_BOX_ITEMS, d)}`,
  "night-thoughts": (d) => (d ? `Đọc suy nghĩ của Nam: ${THOUGHT_GROUPS[d]?.name ?? d}` : "Đọc suy nghĩ của Nam"),
  "boardgame-start": (d) => `Bắt đầu ván ${GAMES[d] ?? d}`,
  "boardgame-finish": (d) => {
    const [game, outcome] = d.split(":"), undo = part(d, "undo");
    return `Xong ván ${GAMES[game] ?? game}: ${OUTCOMES[outcome] ?? outcome}, khách đi ${part(d, "moves") ?? "?"} nước${undo ? `, xin đi lại ${undo} lần` : ""}`;
  },
  "boardgame-quit": (d) => `Bỏ dở ván ${GAMES[d.split(":")[0]] ?? d} sau ${part(d, "moves") ?? "?"} nước`,
  "arcade-start": (d) => `Bắt đầu chơi ${GAMES[d] ?? d}`,
  "arcade-score": (d) => `Xong ${round(d)}${d.endsWith(":best") ? ", kỷ lục của phiên" : ""}`,
  "arcade-quit": (d) => `Bỏ dở ${round(d)}`,
  "bar-sit": () => "Ngồi xuống quầy bar",
  "bar-mood": () => "Trả lời Nam hỏi tâm trạng (không lưu câu trả lời)",
  "bar-served": (d) => `Uống ${drink(d)}`,
  "bar-story": (d) => `Nghe Nam kể: ${BAR_CONVERSATIONS[d.match(/^talk-(\d+)$/)?.[1]]?.title ?? drinks.find((item) => item.id === d)?.title ?? d}`,
  "bar-object": (d) => (d.startsWith("cat-") ? `Vuốt ${CATS[d.slice(4)] ?? d} ở quầy bar` : `Xem ở quầy bar: ${BAR_OBJECTS[d] ?? d}`),
  "bar-record": (d) => `Mở đĩa nhạc: ${record(d)}`,
  "tarot-draw": (d) => (d ? `Rút lá Tarot: ${BAR_TAROT_CARDS.find((card) => card.art === d)?.name ?? d}` : "Rút một lá Tarot (lúc đó chưa lưu tên lá)"),
  "bar-bill": () => "Lấy hóa đơn quầy bar",
  "garden-plant": (d) => `Ghé luống ${GARDEN_PLANTS[d]?.name ?? d}`,
  "garden-water": (d) => `Tưới ${GARDEN_PLANTS[d]?.name ?? d}`,
  "garden-photo": () => "Chụp ảnh trong vườn",
  "garden-drawing": () => "Vẽ và treo tranh pixel",
  "garden-walk": (d) => `Đi dạo: ${GARDEN_WALKS[d]?.[0] ?? d}`,
  "garden-tidy": () => "Dựng lại cây cho Nam",
  "garden-bud": (d) => `Xem nụ: ${GARDEN_DREAMS[d]?.[0] ?? d}`,
  "garden-find": (d) => `Khám phá trong vườn: ${GARDEN_DISCOVERIES[d]?.title ?? d}`,
  "seed-sown": () => "Gieo hạt kèm điều ước (không lưu nội dung)",
  "seed-removed": () => "Bỏ hạt đã gieo",
  "image-save": (d) => `Lưu ${IMAGES[d] ?? d}`,
  "image-share": (d) => `Chia sẻ ${IMAGES[d] ?? d}`,
  "setup-submit": () => "Đổi tên hoặc ngoại hình",
  "snowman-complete": () => "Nặn xong người tuyết",
  "snowman-restyle": () => "Đổi đồ cho người tuyết",
  "snowman-talk": () => "Trò chuyện với người tuyết",
  "snowman-toss": () => "Ném tuyết với người tuyết",
  "farewell-open": () => "Ra cổng, xem cuộn phim",
  "outbound-click": (d) => `Bấm liên kết ${LINKS[d] ?? d}`,
  "mail-sent": () => "Gửi thư cho Nam"
};

export const KNOWN_ACTIONS = Object.keys(TEXT);

export function describeAction(action, detail = "") {
  return Object.hasOwn(TEXT, action) ? TEXT[action](String(detail)) : [action, detail].filter(Boolean).join(": ");
}
