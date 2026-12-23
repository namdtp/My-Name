import { WINTER } from "./season.js";
import { greenContent } from "./content-green.js";

// ============================================================================
// KHU VƯỜN CỦA NAM · BẢN GIÁNG SINH — TRUNG TÂM NỘI DUNG DUY NHẤT (SINGLE SOURCE OF TRUTH)
// ============================================================================
// Toàn bộ chữ, lời thoại, liên kết cá nhân, thực đơn Quầy bar, câu chuyện
// Vườn đam mê, sách/todolist/kênh TV trong phòng khách, ngoại hình nhân vật
// đều tập trung tại file này để Nam chỉnh sửa nhanh chỉ ở một nơi duy nhất.
//
// Mục lục nhanh:
//   1. Thông tin cá nhân & Liên hệ (CONTACT)
//   2. 5 góc khu vườn, hành trình & Lá Thư Giáng Sinh (D, QUEST_ORDER, ENDING_COPY)
//   3. Màn hình tải & Ngoại cảnh (LOADING_STEPS, PET_LINES, POND_QUOTES, POND_COPY, SECRETS)
//   4. Phòng khách của Nam (BOOK_QUOTES, NAM_TODOS, TV_CHANNELS, AQUARIUM_LINES,
//      TELESCOPE_QUOTES, SKY_WISH_LINES, SUNSET_LINES, BOARDGAME_COPY)
//   5. Quầy bar của Nam (BAR_CONTENT, BAR_DRINKS, BAR_MOODS, BAR_CONVERSATIONS, ...)
//   6. Vườn đam mê (GARDEN_CONTENT, GARDEN_PLANTS, GARDEN_DREAMS, GARDEN_WALKS, ...)
//   7. Ngoại hình nhân vật, Nam & Nhãn âm thanh nền (APPEARANCE_OPTIONS, ...)
//   8. Một người bạn mùa đông: nặn người tuyết (SNOWMAN_COPY)
// ============================================================================

export { christmasRecords, christmasPlaylist } from "./christmas.js";

// ============================================================================
// 1. THÔNG TIN CÁ NHÂN & LIÊN HỆ
// ============================================================================
export const CONTACT = {
  ownerName: "Nam",
  siteTitle: "Khu Vườn Của Nam",
  instagram: "https://www.instagram.com/nvon.5/",
  email: "dotranphuongnam@gmail.com",
  secretCodeWord: "Mèo Sữa 3 sao"
};

// ============================================================================
// 2. 5 GÓC KHU VƯỜN, THỨ TỰ HÀNH TRÌNH & LÁ THƯ GIÁNG SINH
// ============================================================================
export const D = {
  home: {
    name: "Nhà của Nam",
    por: "🏡",
    title: "Chào bạn đã ghé nhà Nam mùa tuyết!",
    html: (safeName) => `
      <p class="tw">Giáng sinh vui nhé ${safeName}! Mình là Nam — chủ nhân của khu vườn phủ tuyết này. Lò sưởi đang cháy, cây thông đã giăng đèn, mời ${safeName} vào phòng khách nhỏ của mình cho ấm!</p>
      <div class="item">
        <h3>🎄 Vài dòng nhanh về Nam</h3>
        <small>Sống tại Việt Nam · Mê mùa Giáng sinh, thích đi bộ dưới đèn dây lúc chiều muộn, ngắm sao qua kính thiên văn, nghe nhạc indie &amp; mày mò đồ chơi web dễ thương.</small>
      </div>
      <div class="item">
        <h3>🧭 Trong phòng &amp; ngoài vườn tuyết có gì?</h3>
        <small>Phòng khách đã treo tất, giăng đèn xong rồi đó! Ngồi <strong>sofa chơi Cờ Vua / Cờ Caro cùng Nam 🛋️</strong>, ghé cạnh tivi chơi <strong>máy game thùng (Tetris &amp; Đập chuột) 🕹️</strong>, <strong>cho cá ăn 🐠</strong>, <strong>chuyển kênh Tivi 📺</strong>, đọc <strong>tủ sách 📚</strong>, xem <strong>Todolist Giáng sinh 📋</strong> và ngắm hoàng hôn / trời sao (biết đâu thấy cả xe tuần lộc!) qua <strong>kính thiên văn ngay cửa sổ 🔭</strong>!</small>
      </div>
    `
  },
  shop: {
    name: "Quầy bar",
    por: "🍹",
    title: "Quầy bar mùa đông của Nam"
  },
  crops: {
    name: "Vườn đam mê",
    por: "❄️",
    title: "Những hạt giống Nam ủ qua mùa đông"
  },
  board: {
    name: "Bảng thông báo",
    por: "📋",
    title: "Vài cột mốc nho nhỏ cuối năm",
    html: `
      <p class="tw">Tấm bảng gỗ phủ một lớp tuyết mỏng, ghi lại vài dấu mốc vui vui mà Nam muốn giữ trước khi năm cũ khép lại.</p>
      <div class="item">
        <h3>🎄 2026 — Dựng Khu Vườn Của Nam (bản Giáng sinh)</h3>
        <small>Tự tay dựng một chiếc link-in-bio kiểu pixel art chạy mượt trong trình duyệt Instagram, rồi phủ tuyết, giăng đèn và đặt cả một cây thông giữa vườn.</small>
      </div>
      <div class="item">
        <h3>✈️ 2025 — Chuyến đi tự túc đáng nhớ nhất</h3>
        <small>Xách balo đi ngắm bình minh ở biển và mang về cả trăm tấm ảnh phim.</small>
      </div>
      <div class="item">
        <h3>☕ 2024 — Học pha cà phê tại nhà</h3>
        <small>Từ một đứa chỉ biết uống ngoài tiệm thành người mê mùi pour-over mỗi sáng, nhất là những sáng đông se lạnh.</small>
      </div>
    `
  },
  mail: {
    name: "Hộp thư",
    por: "📮",
    title: "Gửi Nam một tấm thiệp nhé!",
    html: `
      <p class="tw">Cảm ơn bạn đã lội tuyết tới tận chiếc hộp thư đỏ cuối vườn. Muốn gửi lời chúc Giáng sinh hay rủ đi uống cacao nóng thì cứ nhắn Nam nha!</p>
      <div class="row">
        <a class="btn btn-primary" data-outbound="instagram" href="${CONTACT.instagram}" target="_blank" rel="noopener">📸 Instagram</a>
        <a class="btn" data-outbound="email" href="mailto:${CONTACT.email}" target="_blank" rel="noopener">✉️ Gửi Email</a>
      </div>
    `
  }
};

// Thứ tự hành trình gợi ý (người chơi vẫn được tự do đi góc nào trước cũng được)
export const QUEST_ORDER = ["home", "shop", "crops", "board", "mail"];

// Gợi ý chặng tiếp theo khớp động theo góc chưa ghé (không bao giờ lệch với nút bấm)
export const QUEST_CLUES = {
  home:  "Ghé <strong>Nhà của Nam</strong> ở góc trên bên trái, sưởi ấm bên lò lửa rồi chào Nam và chơi cờ nhé!",
  shop:  "Rẽ sang <strong>Quầy bar</strong> phía trên giữa vườn — Nam mời bạn một ly cacao nóng và bốc bài Tarot nhé!",
  crops: "Xuống góc dưới bên trái thăm <strong>Vườn đam mê</strong>, tưới mầm sương giá và tự gieo một hạt giống mùa đông nhé!",
  board: "Lên góc trên bên phải xem <strong>Bảng thông báo</strong> ghi vài cột mốc nho nhỏ cuối năm của Nam nhé!",
  mail:  "Xuống góc dưới bên phải mở <strong>Hộp thư</strong> để gửi Nam một lời chúc Giáng sinh nhé!"
};

export const QUEST_CLUE_COPY = {
  lastStopPrefix: "Chặng cuối rồi! ",
  lastStopSuffix: " Ghé xong là mở khóa <strong>Lá Thư Giáng Sinh</strong> đó!",
  completedAll: (safeName) =>
    `🎉 <strong>Tuyệt vời!</strong> ${safeName} đã ghé đủ cả 5/5 góc trong khu vườn tuyết. Đóng khung này để mở <strong>Lá Thư Giáng Sinh</strong> của Nam nhé!`
};

// Nội dung hộp thoại Lá Thư Giáng Sinh (Mini-Ending khi ghé đủ 5/5 góc)
export const ENDING_COPY = {
  por: "💌",
  kicker: "Hoàn thành hành trình 5/5 · Giáng sinh",
  title: "Lá Thư Giáng Sinh Của Nam",
  closeLabel: "Dạo chơi tiếp ❄️",
  toast: "🎄 Hoàn thành 5/5 góc! Đang mở Lá Thư Giáng Sinh...",
  filmBtn: "🎞️ Xem lại chuyến ghé hôm nay",
  intro: (safeName) =>
    `Giáng sinh an lành ${safeName}! Cảm ơn bạn thật nhiều vì đã lội tuyết qua hết cả 5 góc nhỏ trong khu vườn của Nam. Với Nam, món quà đẹp nhất mùa này chính là có người ghé chơi và ngồi lại một lát bên ánh đèn.`,
  meta: (visitorName) => `Giáng sinh ấm áp nhé ${visitorName}! 🎄`,
  secretBonusTitle: "🎁 Món quà thêm (Đủ 3/3 bí mật!)",
  secretBonusText: (safeName) =>
    `${safeName} tinh mắt ghê — tìm đủ cả Cây kẹo gậy, Ngôi sao Giáng sinh lẫn Chiếc chuông vàng! Nhắn cho Nam chữ <strong>"${CONTACT.secretCodeWord}"</strong> trên Instagram để nhận một lời chúc Giáng sinh riêng nhé 🎅`,
  secretHint: (safeName, remaining) =>
    `💡 <strong>Gợi ý nhỏ:</strong> Quanh vườn tuyết vẫn còn <strong>${remaining} món quà bí mật</strong> đang lấp lánh chờ ${safeName} tìm đó!`
};

// Nhãn hộp thoại chung, Tủ sách & Bảng Todolist
export const DIALOG_COPY = {
  defaultClose: "Đóng",
  homeKicker: "Nam · Nhà của Nam · Giáng sinh",
  homeGreetingTitle: (visitorName) => `Giáng sinh vui nhé ${visitorName}, chào mừng đến nhà Nam!`,
  nextStepLabel: "Chặng tiếp theo:",
  walkNextBtn: (name, por) => `Đi tới ${name} ${por} →`,
  metaProgress: (visited, secrets) => `Đã ghé: ${visited}/5 góc · 🎁 ${secrets}/3 bí mật`,
  bookshelf: {
    kicker: "Tủ sách của Nam · Góc châm ngôn mùa đông",
    title: "Một trang sách tình cờ mở ra bên lò sưởi",
    meta: "Bấm 'Mở trang khác' để đọc thêm câu mới",
    nextBtn: "📖 Mở trang khác"
  },
  todolist: {
    kicker: "Bảng ghim trên tường · Danh sách Giáng sinh",
    title: "Todolist Giáng sinh của Nam",
    meta: (done, total, pct) => `Hoàn thành ${done}/${total} việc (${pct}%)`,
    summary: (done, total) => `Tiến độ của Nam: ${done}/${total}`,
    cheerBtn: "🎅 Cổ vũ Nam!",
    cheeredBtn: "💛 Đã gửi cổ vũ!",
    cheerToast: (visitorName) => `🎄 Nam đã nhận được lời cổ vũ từ ${visitorName}! Cảm ơn nha, ấm cả người!`
  }
};

// Thông báo nhanh (Toast) & phản hồi UI toàn trang (ngắn gọn <= 2 dòng trên mobile)
export const UI_TOASTS = {
  welcomeNew: (name) => `🎄 Giáng sinh vui nhé ${name}! Ghé Nhà của Nam 🏡 sưởi ấm và trò chuyện nhé!`,
  welcomeBack: (name) => `❄️ Chào mừng ${name} quay lại khu vườn tuyết của Nam!`,
  profileUpdated: (name) => `🎅 Đã cập nhật nhân vật của ${name}!`,
  enterHouse: "🏡 Vào phòng khách nhà Nam rồi! Ấm quá, chạm Nam hoặc đồ vật xung quanh nhé 👋",
  exitHouse: "❄️ Ra lại khu vườn tuyết rồi!",
  roomHint: "🧭 Chạm hoặc lại gần đồ vật trong phòng (Sofa, Máy game, TV, Sách, Kính…) nhé!",
  outdoorHint: (name) => `🧭 Chạm công trình có dấu ! hoặc đi tới ${name} nhé!`,
  progressHint: (visited, left, name, por) => `🧭 Đã ghé ${visited}/5 góc (còn ${left}) · Gợi ý: ${name} ${por}`,
  mucKiss: "💋 Mực nhón chân hôn lén bạn một cái, rồi quay đi như chưa có gì.",
  secretFound: (icon, name, count, note) => `${icon} Nhặt được ${name} (${count}/3)! ${note}`,
  soundOn: "🔊 Đã bật nhạc Giáng sinh 8-bit & tiếng gió đông!",
  soundOff: "🔇 Đã tắt toàn bộ âm thanh",
  ambientToggle: (on, label) => `${on ? "Đã bật" : "Đã tắt"} ${label}`,
  ambientWoke: (label) => `🔊 Đã bật loa & ${label}`,
  ambientNoteMuted: "🔇 Loa đang tắt — chạm bất kỳ âm thanh nào bên trên để bật ngay!",
  ambientNoteActive: "🔊 Đang phát các lớp đang sáng — chạm để bật/tắt từng âm thanh.",
  shareFallback: "Máy này chưa chia sẻ trực tiếp được. Chọn Lưu PNG rồi đăng ảnh lên Story nhé."
};

// ============================================================================
// 3. MÀN HÌNH TẢI & NGOẠI CẢNH (3 CHÚ MÈO SỮA · MỰC · HUSKY, AO CÁ, 3 BÍ MẬT)
// ============================================================================
// Lưu ảnh PNG / chia sẻ (src/ui/png.js). Không có đường dẫn nào được điều hướng khỏi trang vì
// trạng thái phiên chỉ nằm trong RAM; khi trình duyệt không cho tải/chia sẻ, mở bản xem ảnh ngay trong trang.
export const PNG_COPY = {
  saved: "✅ Đã yêu cầu lưu ảnh. Chưa thấy ảnh trong máy? Bấm “Xem ảnh” nhé.",
  viewBtn: "Xem ảnh",
  shared: "✅ Đã chia sẻ ảnh.",
  previewOpened: "Ảnh đã mở sẵn — nhấn giữ ảnh để lưu nhé.",
  shareUnsupported: "Máy này chưa chia sẻ trực tiếp được. Nhấn giữ ảnh để lưu, rồi đăng lên Story nhé.",
  previewHint: "Nhấn giữ ảnh để lưu. Nếu máy không cho lưu, hãy chụp màn hình ảnh này nhé.",
  previewAlt: "Ảnh PNG của bạn",
  closeBtn: "Đóng",
  failed: "Chưa tạo được ảnh, bạn thử lại nhé."
};

export const LOADING_STEPS = {
  reduced: [{ pct: 100, msg: "Sẵn sàng rồi!", delay: 90 }],
  normal: [
    { pct: 24,  msg: "Đang quét tuyết và giăng đèn dây...", delay: 140 },
    { pct: 58,  msg: "Đang nhóm lò sưởi nhà Nam...",        delay: 360 },
    { pct: 88,  msg: "Đang gọi Sữa, Mực và Husky đội mũ Noel...", delay: 580 },
    { pct: 100, msg: "Giáng sinh vui nhé, vào vườn thôi!",  delay: 760 }
  ]
};

// Lời thoại riêng cho 4 chú mèo trong vườn: Sữa (mèo mướp), Mực (mèo đen), Husky (mèo xám), Xám (mèo vằn nâu)
export const PET_DIALOGS = {
  sua: [
    "Sữa: Meo~ Cảm ơn bạn đã vuốt ve mình! Mèo mướp Sữa đội mũ Noel đi theo bạn một đoạn nha 🎅",
    "Sữa: Meo meo~ Nam đang ngồi bên lò sưởi trong nhà đó, bạn ghé vào chào Nam thử xem!",
    "Sữa: Hình như quanh vườn tuyết có 3 món quà lấp lánh bị giấu đó, bạn tinh mắt tìm thử xem 🎁",
    "Sữa: Trời đổi màu theo giờ thật ngoài đời luôn đó, tối nhớ quay lại xem đèn dây sáng nha!",
    "Sữa: Gừ gừ... đi hết 5 góc là có Lá Thư Giáng Sinh của Nam hiện ra đó 💌"
  ],
  muc: [
    "Mực: Meo... mình là Mực, mèo đen mắt vàng canh Quầy bar cho Nam, đêm Giáng sinh càng phải canh kỹ 🖤",
    "Mực: Gừ gừ~ Tối xuống đừng giật mình khi chỉ thấy đôi mắt vàng của mình lấp lánh giữa tuyết nhé ✨",
    "Mực: Nam có giấu một bộ bài Tarot ngay trên quầy gỗ đó, ghé thử xem vận may đêm đông này đi!",
    "Mực: Vuốt cằm êm tay ghê... thôi để Mực đi tuần quanh vườn cùng bạn, để lại một hàng dấu chân trên tuyết 🐾"
  ],
  husky: [
    "Husky: Meo gâu~ Mình là mèo xám tên Husky! Mắt xanh băng giá cực ngầu, đội sừng tuần lộc hơi ngáo tí thôi 🦌",
    "Husky: Mình thích nằm cạnh hàng đèn dây và ngắm cá bơi dưới lớp băng mỏng của Ao cá!",
    "Husky: Chạy đi chạy đi! Bạn đi đâu là Husky lon ton chạy theo tới đó, kéo xe tuần lộc luôn 🛷",
    "Husky: Gừ rừ~ Sữa hiền nhất vườn, Mực ngầu nhất vườn, còn Husky là chú tuần lộc năng động nhất!"
  ],
  xam: [
    "Xám: Meo~ Mình là Xám, bé mèo nhà Thanh nè! Mình nặng tròn 6kg rồi nha, tròn như cục bông gòn biết đi 🐾",
    "Xám: Thanh gửi mình sang chơi trong khu vườn của Nam vài hôm đó. Mình ngoan lắm, chỉ nghịch tuyết với đuổi mấy bóng đèn dây thôi à ✨",
    "Xám: Yếm trắng của mình trông như chiếc khăn choàng Giáng sinh vậy đó 🧣 Còn 6kg thì... là 6kg chắc nịch, đừng hỏi thêm nha 😽",
    "Xám: Mình hay lượn ở góc phía nam vườn, gần Ao cá, nơi tuyết rơi êm nhất. Ngắm cá bơi dưới lớp băng mỏng vui lắm đó 🐟",
    "Xám: Vuốt cằm giúp mình với~ Mình sẽ lon ton đi theo bạn một đoạn, đuôi vằn vẫy vẫy luôn. Nam hay chia mình cá khô, Thanh mà biết là ghen đó nha 💕"
  ],
};

// Giữ alias PET_LINES trỏ về Sữa để tương thích ngược
export const PET_LINES = PET_DIALOGS.sua;

// Ao cá phủ tuyết · Chiếc ghế bên cạnh
export const POND_QUOTES = {
  morning: "Sương giá còn đọng trên mép băng mỏng.",
  day:     "Bông tuyết rơi nhẹ trên mặt nước lấp lánh.",
  sunset:  "Vệt nắng cuối ngày nhuộm hồng lớp băng mỏng.",
  night:   "Đèn dây phản chiếu lung linh trên mặt ao."
};

export const POND_COPY = {
  title: "Ao cá",
  hint: "Ném sỏi xuống Ao cá phủ tuyết",
  petHint: name => `Chạm ${name} để vuốt ve 🐱`,
  action: "Ném sỏi",
  feed: "Cho cá ăn",
  stone: "Ném sỏi"
};

// 3 vật phẩm bí mật (Easter eggs) rải quanh bản đồ
export const SECRETS = [
  { id: "clover", name: "Cây kẹo gậy",        icon: "🍭", x: 76,  y: 332, color: "#ff5a6a", note: "Ngọt ngào như kẹo gậy, chúc bạn một mùa đông toàn chuyện dễ thương!" },
  { id: "star",   name: "Ngôi sao Giáng sinh", icon: "⭐", x: 438, y: 344, color: "#ffe26a", note: "Ngôi sao nhỏ rơi xuống bên bờ ao cá, đợi đặt lên đỉnh cây thông." },
  { id: "key",    name: "Chiếc chuông vàng",   icon: "🔔", x: 588, y: 162, color: "#ffc94d", note: "Chiếc chuông vàng của xe tuần lộc, giấu sau bảng thông báo!" }
];

// ============================================================================
// 4. PHÒNG KHÁCH CỦA NAM (TỦ SÁCH, TODOLIST, TV, BỂ CÁ, KÍNH THIÊN VĂN, CỜ)
// ============================================================================

// Tủ sách của Nam — mỗi lần tương tác rút ngẫu nhiên 1 câu châm ngôn
export const BOOK_QUOTES = [
  { text: "Mùa đông dạy mình rằng ngồi yên bên một ngọn lửa nhỏ cũng là một cách tiến về phía trước.", author: "Sổ tay góc bàn của Nam" },
  { text: "Giữa một thế giới ồn ào, giữ được một khu vườn phủ tuyết yên tĩnh trong lòng đã là một loại siêu năng lực.", author: "Ghi chú bên tách cacao" },
  { text: "Mọi rừng thông xanh đều bắt đầu từ một hạt giống nhỏ ngủ ngoan dưới lớp tuyết suốt cả mùa đông.", author: "Sách cũ trên kệ 2" },
  { text: "Có những ngày chẳng cần làm điều gì vĩ đại — chỉ cần thở ra làn hơi trắng, ngắm tuyết rơi và dịu dàng với chính mình.", author: "Trang đánh dấu bằng cành thông khô" },
  { text: "Đừng so sánh chương 1 của mình với chương 20 của người khác; mỗi hành trình có một mùa tuyết và một mùa nở hoa riêng.", author: "Tập sách bìa xanh" },
  { text: "Món quà nhỏ gói bằng thật nhiều thương yêu sẽ ấm hơn mọi món quà đắt tiền gói bằng sự qua loa.", author: "Bút chì ghi bên lề" },
  { text: "Khi thấy mỏi mệt, hãy tạm khép màn hình lại, ngẩng lên nhìn ngôi sao trên đỉnh cây thông một chút rồi đi tiếp.", author: "Nhật ký ngắm sao" },
  { text: "Hạnh phúc đôi khi chỉ là mùi quế và gừng nướng, một bản nhạc Giáng sinh khe khẽ và một người bạn ghé chơi.", author: "Sách mỏng cạnh cốc sứ" },
  { text: "Tò mò giữ cho tâm hồn luôn trẻ, còn tử tế giữ cho mọi đêm đông luôn ấm áp.", author: "Ghi chép Giáng sinh 2026" },
  { text: "Cứ gieo những hạt mầm tử tế mỗi ngày — rồi sẽ có ngày khu vườn tự nở hoa ngay cả khi tuyết còn chưa tan.", author: "Khu Vườn Của Nam" }
];

// Tấm bảng Todolist Giáng sinh của Nam treo tường trong phòng khách
export const NAM_TODOS = [
  { done: true,  text: "Dựng Khu Vườn Của Nam phiên bản pixel 16-bit phủ đầy tuyết ❄️" },
  { done: true,  text: "Dựng cây thông, giăng đèn dây và treo tất lên lò sưởi 🎄" },
  { done: true,  text: "Đặt kính thiên văn ngay cửa sổ để rình xe tuần lộc của ông già Noel 🔭" },
  { done: false, text: "Nướng xong mẻ bánh quy gừng đầu tiên cho khách ghé chơi 🍪" },
  { done: false, text: "Gói hết quà cho bạn bè trước đêm Giáng sinh 🎁" },
  { done: false, text: "Thắng thêm một ván Cờ Vua hoặc Cờ Caro trên sofa bên lò sưởi ♟️" }
];

// 3 kênh TV trong phòng khách của Nam
export const TV_CHANNELS = [
  {
    id: "t1",
    name: "Kênh 1 · Đếm ngược Giáng sinh trực tiếp",
    desc: "Quảng trường sáng đèn, đồng hồ đếm ngược chỉ còn vài giờ nữa là tới đêm Noel — mọi người nín thở chờ cây thông lớn bật sáng! 🎄⏳",
    glowRgb: "235, 92, 108"
  },
  {
    id: "bears",
    name: "Kênh 2 · Ba chú gấu đón Giáng sinh",
    desc: "Ba anh em Grizz, Panda và Ice Bear xếp chồng lên nhau để đặt ngôi sao lên đỉnh cây thông, rồi cùng nhau trang trí nhà bằng ca cao nóng 🐻🐼🐻‍❄️",
    glowRgb: "126, 212, 245"
  },
  {
    id: "sesame",
    name: "Kênh 3 · Vlog: Nướng bánh quy gừng cho đêm Noel",
    desc: "Tập hôm nay: Vừa nướng bánh quy hình người tuyết thơm lừng vừa gói quà — liệu kịp giao hết trước khi ông già Noel ghé qua không đây?! 🎬🍪",
    glowRgb: "255, 206, 102"
  }
];

// Câu tương tác cho cá ăn ở bể cá thủy sinh
export const AQUARIUM_LINES = [
  "🐠 Bạn rắc một nhúm thức ăn xuống bể — ba chú cá bơi ùa lên mặt nước đớp mồi, dưới ánh đèn dây lấp lánh!",
  "🫧 Đã cho cá ăn thêm một ít hạt cám! Chú cá cam vẫy đuôi tít mù tạo cả chùm bọt khí như bông tuyết nhỏ.",
  "🐟 Ba chú cá ăn no căng bụng rồi bơi lượn quanh quả châu Giáng sinh trong bể như đang cảm ơn bạn!"
];

// Kính thiên văn trong nhà Nam (ban ngày ngắm góc hoàng hôn tuyết phủ, ban đêm ngắm sao và rình xe tuần lộc)
export const TELESCOPE_QUOTES = {
  morning: "❄️ Qua ống kính của Nam buổi sáng: dãy núi xa phủ tuyết ửng hồng, hồ băng lấp lánh — chạm trời để gọi đàn chim nhé.",
  day:     "🏔️ Qua ống kính ngay cửa sổ: nắng đông dịu dàng phủ khắp thung lũng tuyết, bông tuyết nhỏ rơi nhẹ trên mặt hồ băng.",
  sunset:  "🌨️ Khoảnh khắc đẹp nhất ngày đông — vầng nắng hồng nhạt chạm rặng núi tuyết, khói ấm bay lên từ mái nhà gỗ phủ trắng!",
  night:   "🔭 Ngắm bầu trời đêm đông qua kính thiên văn: trăng sáng cùng hàng chục ngôi sao nhấp nháy, biết đâu thấy cả xe tuần lộc bay ngang ✨"
};

export const TELESCOPE_COPY = {
  daySub: "Ban ngày · Hoàng hôn mùa đông trên núi tuyết",
  nightSub: "Ban đêm · Ngắm sao đêm đông & chờ xe tuần lộc",
  dayHint: "❄️ Chạm trời gọi đàn chim chiều",
  nightHint: "✨ Chạm trời gửi điều ước Giáng sinh",
  dayBtn: "🕊️ Đàn chim",
  nightBtn: "🌠 Sao băng"
};

export const SKY_WISH_LINES = [
  "✨ Một ngôi sao băng vừa lướt qua! Chúc bạn một mùa Giáng sinh ngập tràn điều dễ thương.",
  "🌠 Bạn vừa gọi thêm một vệt sao băng trên bầu trời đêm đông nhà Nam!",
  "🎅 Kìa, hình như có bóng xe tuần lộc của ông già Noel vừa lướt qua vầng trăng... Điều ước đã được gửi đi rồi đó!",
  "🌙 Ngắm sao cùng tiếng chuông xe tuần lộc xa xa thật yên bình phải không?"
];

export const SUNSET_LINES = [
  "🕊️ Từng đàn chim chiều sải cánh bay ngang rặng núi tuyết, để lại những bông tuyết khẽ rung theo cánh...",
  "🧡 Nắng cuối ngày nhuộm hồng mặt hồ băng và những đỉnh núi trắng, nhìn qua kính thiên văn thật dịu mắt.",
  "🏠 Khói bếp từ căn nhà gỗ nhỏ cuối thung lũng bay lên giữa trời tuyết, chắc ai đó đang pha cacao nóng rồi.",
  "🛷 Ngắm hoàng hôn xong nhớ quay lại buổi tối để rình xe tuần lộc bay ngang qua chiếc kính này nha!"
];

// Lời thoại Nam khi chơi Cờ Vua & Cờ Caro trên sofa
export const BOARDGAME_COPY = {
  pieceNames: {
    p: "Tốt",
    n: "Mã",
    b: "Tượng",
    r: "Xe",
    q: "Hậu",
    k: "Vua"
  },
  chessReplies: [
    "Tới lượt bạn rồi đó, đi cẩn thận nha!",
    "Nước vừa rồi thú vị ghê, để Nam đáp lễ chút~",
    "Ngồi sofa đánh cờ chill thật ha, lượt bạn nè!",
    "Để xem bạn định giăng bẫy gì tiếp theo nào 😄"
  ],
  caroReplies: [
    "Nam đặt một quân O ở đây nha, tới lượt X của bạn!",
    "Suýt nữa thì quên chặn nước đó luôn 😄 lượt bạn!",
    "Bàn cờ bắt đầu căng rồi đó nha~ tới bạn!",
    "Đánh caro trên sofa vui ghê, tới bạn đi tiếp nào!"
  ],
  chess: {
    openNew: (name) => `Ngồi sofa làm ván Cờ Vua với Nam nha ${name}! Bạn cầm Trắng đi trước ♟️`,
    openResume: "Tiếp tục ván Cờ Vua đang dở trên sofa nha ♟️",
    switchTo: (name) => `Chơi Cờ Vua nha ${name}! Bạn cầm quân Trắng đi trước ♟️`,
    playerWin: (name) => `Đỉnh quá ${name} ơi! Bạn chiếu bí Nam rồi 🎉 Làm ván phục thù không?`,
    namWin: "Ván này Nam chiếu bí rồi nha 😄 Bấm 'Ván mới' phục thù đi!",
    drawPlayer: "Ván này cân tài cân sức quá — hòa cờ đẹp mắt luôn 🤝",
    drawNam: "Hòa cờ rồi! Cả hai bên giữ thế trận chặt ghê 🤝",
    playerChecksNam: "Ái chà, chiếu vua mình luôn rồi! Để Nam đỡ nha...",
    namThinking: "Hmm, để Nam tính nước đi tiếp theo chút...",
    namChecksPlayer: "Chiếu vua rồi nha! Bạn cẩn thận giữ Vua nhé ⚡",
    namCaptures: (pieceName) => `Nam ăn quân ${pieceName} này nhé 😄 Tới lượt bạn!`,
    undo: "Để bạn đi lại nước vừa rồi nhé 😉",
    reset: "Xếp bàn Cờ Vua mới rồi! Mời bạn đi trước ♟️",
    statusWin: "🎉 Bạn thắng (Chiếu bí!)",
    statusLose: "🏆 Nam thắng (Chiếu bí)",
    statusDraw: "🤝 Hòa cờ",
    statusWait: "🤔 Nam đang nghĩ...",
    statusCheckPlayer: "⚠️ Bạn đang bị chiếu!",
    statusCheckNam: "⚡ Chiếu vua Nam!",
    statusTurnPlayer: "⬜ Lượt bạn (Trắng)",
    statusTurnNam: "⬛ Lượt Nam (Đen)"
  },
  caro: {
    openNew: (name) => `Làm ván Cờ Caro 5 quân với Nam nha ${name}! Bạn đi X trước ✕`,
    openResume: "Tiếp tục ván Cờ Caro đang dở nha ✕",
    switchTo: (name) => `Đổi qua Cờ Caro (5 quân liên tiếp) nha ${name}! Bạn đi X trước ✕`,
    playerWin: (name) => `Hay quá ${name} ơi! Xếp đủ 5 quân X cực mượt luôn 🎉`,
    namWin: "Haha, 5 quân O thẳng hàng rồi! Ván sau bạn phục thù nha 😄",
    drawPlayer: "Bàn cờ kín mít luôn rồi, hòa ván này nha 🤝",
    drawNam: "Kín bàn rồi — hai đứa hòa đẹp nha 🤝",
    namThinking: "Để Nam xem nước này chặn ở đâu cho chắc...",
    undo: "Rút lại nước cờ vừa rồi nhé 😉",
    reset: "Làm ván Cờ Caro mới nha! Mời bạn đặt quân X đầu tiên ✕",
    statusWin: "🎉 Bạn thắng 5 liên tiếp!",
    statusLose: "🏆 Nam thắng 5 liên tiếp",
    statusDraw: "🤝 Bàn cờ đầy — Hòa!",
    statusWait: "🤔 Nam đang nhìn bàn...",
    statusTurnPlayer: "✕ Lượt bạn (X) · 5 quân thắng"
  }
};

// Nội dung máy chơi game thùng (Tetris & Đập chuột) ở góc dưới trái phòng Nam
export const ARCADE_COPY = {
  kicker: "🕹️ Góc Game",
  title: "Máy game thùng",
  overlay: {
    tetrisIdleTitle: "🧱 TETRIS",
    tetrisIdleDesc: "Xếp kín hàng ngang để ghi điểm!",
    moleIdleTitle: "🐹 ĐẬP CHUỘT",
    moleIdleDesc: (sec) => `Phản xạ ${sec}s · Né bom đỏ!`,
    pausedTitle: "⏸ TẠM DỪNG",
    pausedDesc: "Nghỉ tay một nhịp rồi chơi tiếp nhé!",
    tetrisOverTitle: "HẾT CHỖ RỒI!",
    moleOverTitle: "HẾT GIỜ!",
    playBtn: "▶ Bắt đầu",
    resumeBtn: "▶ Tiếp tục",
    replayBtn: "🔄 Chơi lại",
    pauseBtn: "⏸ Dừng",
    resumeShortBtn: "▶ Tiếp"
  },
  tetris: {
    tabLabel: "🧱 Tetris",
    intro: (name) => `Xếp gạch cổ điển nào ${name}! Xếp kín hàng ngang để ghi điểm & lên cấp nhé 🧱`,
    playing: "Phím mũi tên / WASD xoay & di chuyển · Space thả nhanh · Hoặc vuốt trực tiếp trên màn hình!",
    paused: "Đã tạm dừng ván Tetris — nghỉ tay một nhịp rồi chơi tiếp nhé!",
    over: (score, best) =>
      score > 0 && score >= best
        ? `🎉 Kỷ lục mới ${score} điểm! Tay bạn nhanh phết đấy!`
        : `Hết chỗ xếp rồi! Bạn ghi được ${score} điểm (Kỷ lục: ${best}) — làm ván nữa nha!`
  },
  mole: {
    tabLabel: "🐹 Đập chuột",
    intro: (name) => `Thử phản xạ 30 giây nào ${name}! Chạm chuột nâu (+10), chuột vàng (+30) và né bom (-15) 🐹`,
    playing: "Đập trúng liên tiếp để bật Combo ×2, ×3! Cẩn thận đừng đập nhầm bom đỏ nha!",
    paused: "Đã tạm dừng — bấm Tiếp tục để đập chuột tiếp nhé!",
    over: (score, best, hits) =>
      score > 0 && score >= best
        ? `🏆 Kỷ lục mới ${score} điểm (${hits} cú trúng)! Phản xạ siêu đỉnh luôn!`
        : `Hết giờ! Bạn đạt ${score} điểm với ${hits} cú trúng (Kỷ lục: ${best}) — chơi lại chứ?`
  }
};

// ============================================================================
// 5. QUẦY BAR CỦA NAM (THỰC ĐƠN, TÂM TRẠNG, CHUYỆN TRÒ, ĐỒ VẬT, HÓA ĐƠN 0Đ)
// ============================================================================
export const BAR_DRINKS = [
  {
    id: "ca-cao-nong",
    brew: "milk", // kiểu âm thanh pha chế
    name: "Cacao nóng marshmallow",
    title: "Buổi sáng tuyết đầu mùa",
    color: "#692f27",
    glass: "mug",
    recipe: "Hâm sữa, khuấy cacao thật mịn rồi thả vài viên marshmallow…",
    story: "Sáng nay tuyết rơi lần đầu, Nam thích nhất lúc marshmallow tan dần thành một lớp bọt ngọt trên mặt cốc. Còn bạn, sáng trời lạnh thế này làm gì trước?",
    answers: [
      ["Trùm chăn thêm chút nữa", "Thế thì Nam hâm cacao thêm lần nữa cho bạn. Chăn ấm lúc trời đông đúng là lực hút khó cưỡng."],
      ["Mở cửa sổ ngắm tuyết", "Nam cũng vậy. Hơi thở trắng bay ra trong gió đông là thứ báo mùa Giáng sinh sớm nhất."]
    ],
    note: "Chúc bạn có một buổi sáng đủ thong thả để uống hết cốc cacao còn nóng."
  },
  {
    id: "matcha-bac-ha",
    brew: "milk", // kiểu âm thanh pha chế
    name: "Latte matcha bạc hà",
    title: "Một chút bình yên giữa tuyết",
    color: "#74a245",
    glass: "round",
    recipe: "Đánh matcha cho nổi bọt rồi rót nhẹ lên sữa ấm và si-rô bạc hà…",
    story: "Có bữa Nam đi bộ chỉ để nhìn tuyết phủ dần lên cây thông cuối phố. Màu xanh của ly này làm mình nhớ cành thông xanh nổi bật trên nền trắng. Gặp cảnh đẹp, bạn thường làm gì?",
    answers: [
      ["Chụp một tấm", "Nam cũng vậy. Mình hay chụp cùng một góc phố nhiều lần, đến khi xem lại mới thấy tuyết đã dày thêm."],
      ["Đứng nhìn thêm chút", "Ừ, có khi cất máy đi mới nghe được tiếng tuyết rơi khẽ. Bạn ngồi đây nhìn vườn với mình nhé."]
    ],
    note: "Mong bạn tìm được một khoảng xanh yên bình giữa mùa lễ hội bận rộn."
  },
  {
    id: "soda-nam-viet-quat",
    brew: "shake", // kiểu âm thanh pha chế
    name: "Soda nam việt quất",
    title: "Tiếng chuông leng keng",
    color: "#c0304a",
    glass: "tall",
    recipe: "Ép nam việt quất, thả đá, châm soda sủi bọt…",
    story: "Tiếng bật nắp chai làm Nam nhớ mấy chiều Giáng sinh chia nhau một tay cầm game. Một đứa giữ phím chạy, một đứa canh nhảy. Nếu chơi cùng Nam, bạn chọn vai nào?",
    answers: [
      ["Mình lái cho", "Thế Nam lo phần nhảy. Qua màn rồi mình nghỉ đi ăn bánh quy gừng nhé!"],
      ["Để mình canh nhảy", "Nhớ hô một tiếng nha. Hồi đó Nam toàn chạy quá đà, hai đứa rơi xuống hố tuyết mà cười mãi."]
    ],
    note: "Chúc bạn luôn có người cùng cười khi chơi lại từ đầu."
  },
  {
    id: "eggnog",
    brew: "shake", // kiểu âm thanh pha chế
    name: "Eggnog sữa trứng quế",
    title: "Đêm Giáng sinh bên lò sưởi",
    color: "#e8c97a",
    glass: "mug",
    recipe: "Đánh sữa trứng ấm với vani, rắc bột quế và nhục đậu khấu…",
    story: "Những hôm trời trở lạnh, Nam thích có ai đó ngồi cạnh bên lò sưởi, mỗi người làm một việc. Nếu hôm nay bạn mệt, mình có thể làm gì cho bạn?",
    answers: [
      ["Kể chuyện đi", "Sữa từng ngủ gục lên chiếc tất treo lò sưởi đúng lúc Nam đang gói quà. Cả chồng giấy gói dính đầy lông mèo."],
      ["Cứ ngồi đây thôi", "Ừ. Nam để ly ở đây, lúc nào nguội mình hâm lại. Bạn cứ ngồi bao lâu tùy thích."]
    ],
    note: "Có những hôm chỉ cần một chỗ ngồi ấm bên lò sưởi là đủ."
  },
  {
    id: "vang-nong-tao-que",
    brew: "tea", // kiểu âm thanh pha chế
    name: "Vang nóng táo quế",
    title: "Đêm dài nhiều suy nghĩ",
    color: "#8a2a3c",
    glass: "stem",
    recipe: "Đun nước ép nho đỏ với táo, quế, đinh hương và vỏ cam (không cồn)…",
    story: "Đôi khi Nam sợ mình cứ mải sửa một chi tiết nhỏ, đến lúc xong thì chẳng còn ai muốn xem. Như cái quầy này, Nam đã đổi màu đèn dây bao lần. Bạn sẽ làm gì?",
    answers: [
      ["Mở cửa thử xem", "Mình cũng nghĩ thế. Nếu đợi đến lúc vừa ý hết, chắc hôm nay hai đứa chưa gặp nhau."],
      ["Thử thêm một màu", "Vậy tối nay để đèn màu mật ong nhé. Lần tới Nam sẽ thử màu đỏ rượu như ly bạn đang cầm."]
    ],
    note: "Cảm ơn bạn đã ghé khi mọi thứ vẫn còn đang thành hình."
  },
  {
    id: "secret-slot",
    name: "Ô bí mật",
    title: "Nam pha theo tâm trạng",
    color: "#8f67d6",
    glass: "stem",
    secretSlot: true,
    surprise: true
  }
];

export const BAR_MOODS = [
  ["Hôm nay vui lắm",  "Mừng cho bạn! Thử một ly có bọt sủi tí tách như tiếng chuông xe tuần lộc nhé?", 2, "happy"],
  ["Hơi mệt một chút", "Ngồi nghỉ bên lò sưởi đã. Mình gợi ý một ly ấm để ôm trong tay.", 3, "tired"],
  ["Đang nghĩ ngợi",   "Bạn cứ thong thả. Nam có một món hợp với những đêm đông nhiều suy nghĩ.", 4, "thoughtful"],
  ["Ghé xem thôi",     "Cứ tự nhiên nha. Matcha bạc hà là món Nam hay uống lúc ngắm tuyết rơi ngoài vườn.", 1, "curious"]
];

export const BAR_MOOD_TWISTS = {
  happy:      "Nam lắc thêm đá bi mát lạnh và rắc chút vụn kẹo gậy lấp lánh để giữ trọn năng lượng vui hôm nay.",
  tired:      "Nam giảm ngọt, hâm thật ấm và đánh lớp bọt thật êm để uống một ngụm là thấy nhẹ người ngay.",
  thoughtful: "Nam thả thanh quế và viên đá lớn tan chậm để hương vị dịu dần theo nhịp câu chuyện của bạn.",
  curious:    "Nam điểm thêm chút topping lạ miệng ngoài thực đơn để lần ghé tình cờ này thật đáng nhớ."
};

// 8 món bí mật trong Ô bí mật — 2 món riêng cho mỗi tâm trạng kèm topping & cách điều chế
export const BAR_SECRET_DRINKS = [
  {
    id: "peppermint-mocha",
    brew: "latte", // kiểu âm thanh pha chế
    secret: true,
    surprise: true,
    mood: "happy",
    name: "Peppermint mocha",
    title: "Kẹo gậy tan trong cacao",
    color: "#7a3a30",
    topColor: "#fff0f0",
    glass: "mug",
    topping: "cream",
    toppingName: "Kem tươi đánh bông, vụn kẹo gậy đỏ trắng & bụi cacao",
    craft: "Pha espresso với cacao đậm rồi nhỏ vài giọt si-rô bạc hà, phủ lớp kem bông thật dày và rắc vụn kẹo gậy lấp lánh để giữ trọn nhịp vui hôm nay.",
    recipe: "Rót espresso vào cacao nóng, thêm si-rô bạc hà rồi phủ kem bông và vụn kẹo gậy…",
    story: "Mỗi lần làm xong một tính năng nhỏ mà chạy mượt không lỗi, Nam hay tự thưởng ly này. Hôm nay có chuyện gì làm bạn vui thế?",
    answers: [
      ["Chuyện nhỏ thôi mà vui", "Mấy niềm vui nhỏ mới giữ được lâu nhất đấy. Nam nâng ly chúc bạn thêm nhiều ngày nhẹ nhàng như vậy nhé!"],
      ["Vừa hoàn thành việc lớn", "Đỉnh quá! Thế thì xứng đáng ngồi ở quầy này nghỉ xả hơi một lát rồi đi tiếp nha."]
    ],
    note: "Mong năng lượng rực rỡ hôm nay ở lại với bạn suốt cả mùa Giáng sinh."
  },
  {
    id: "soda-dau-keo-gay",
    brew: "shake", // kiểu âm thanh pha chế
    secret: true,
    surprise: true,
    mood: "happy",
    name: "Soda dâu kẹo gậy",
    title: "Bọt gas tí tách",
    color: "#d94664",
    topColor: "#ff9cb5",
    glass: "round",
    topping: "berry",
    toppingName: "Dâu tươi dầm nhuyễn, lá bạc hà & bọt gas lấp lánh",
    craft: "Dầm dâu chín vừa đủ ngọt rồi rót soda lạnh thật dứt khoát — nâng ly lên là nghe tiếng bọt vui rộn ràng như tiếng chuông leng keng.",
    recipe: "Dầm nhẹ dâu chín, thả lá bạc hà vỗ thơm rồi châm soda mát lạnh…",
    story: "Ly này Nam hay pha cho những buổi chiều có đèn dây vừa bật và nhạc Giáng sinh hơi to một chút. Nếu được rủ ai đó đi dạo lúc này, bạn chọn đi đâu?",
    answers: [
      ["Ra khu chợ Noel", "Quá chuẩn bài! Vừa đi chậm vừa cầm ly nước mát, ngắm đèn lấp lánh, chẳng cần nói gì nhiều cũng thấy dễ chịu."],
      ["Lượn quanh phố cổ", "Nam mê nhất mấy con hẻm nhỏ lúc chiều muộn, rẽ đại một góc lại thấy một ngôi nhà giăng đèn xinh bất ngờ."]
    ],
    note: "Chúc bạn luôn giữ được sự hồn nhiên trong những ngày lễ đẹp trời."
  },
  {
    id: "latte-banh-gung",
    brew: "latte", // kiểu âm thanh pha chế
    secret: true,
    surprise: true,
    mood: "tired",
    name: "Latte bánh gừng",
    title: "Ngụm béo dịu vai",
    color: "#b0702f",
    topColor: "#f6e2bf",
    glass: "mug",
    topping: "marshmallow",
    toppingName: "Si-rô gừng mật ong, bọt sữa ấm & viên marshmallow",
    craft: "Giảm bớt cà phê cho đỡ gắt, hòa si-rô bánh gừng với sữa tươi hâm êm rồi thả marshmallow — uống chậm từng ngụm để thở phào nhẹ nhõm.",
    recipe: "Rót sữa ấm, thêm một chút cà phê phin, si-rô gừng quế rồi thả marshmallow…",
    story: "Những tối chạy nước rút cuối năm, Nam không dám uống cà phê đậm nữa — chỉ pha một ly thật nhiều sữa và chút si-rô bánh gừng để tự dỗ mình.",
    answers: [
      ["Đúng thứ mình đang cần", "Bạn cứ nhấp một ngụm nhỏ rồi tựa lưng xuống nhé. Không có gì phải vội ở trong khu vườn này cả."],
      ["Tối nay mình ngủ sớm", "Hoan hô! Tắt màn hình sớm một bữa, sáng mai dậy thấy mọi chuyện nhẹ đi một nửa liền."]
    ],
    note: "Hôm nay bạn đã cố gắng nhiều rồi, nghỉ một nhịp cũng chẳng sao đâu."
  },
  {
    id: "tra-tao-que-mat-ong",
    brew: "tea", // kiểu âm thanh pha chế
    secret: true,
    surprise: true,
    mood: "tired",
    name: "Trà táo quế mật ong",
    title: "Ôm trọn hơi ấm",
    color: "#be6228",
    topColor: "#e6a449",
    glass: "mug",
    topping: "marshmallow",
    toppingName: "Táo lát ngâm mật ong, thanh quế ấm & viên marshmallow",
    craft: "Ủ trà nóng chậm hơn một nhịp với táo và thanh quế nhỏ, thêm thìa mật ong dịu cổ để xua bớt cảm giác mỏi mệt ngày đông.",
    recipe: "Hãm trà táo với thanh quế thơm, rưới mật ong rồi thả hai viên marshmallow…",
    story: "Mùi quế với táo nóng làm cả quầy gỗ ấm hẳn lên giữa mùa tuyết. Lúc mệt nhất, bạn thường nạp lại pin bằng cách nào?",
    answers: [
      ["Trùm chăn xem phim Giáng sinh", "Nhất là mấy bộ phim cũ đã thuộc lời thoại mà xem lại vẫn thấy ấm bụng, đúng không?"],
      ["Tắt thông báo một lúc", "Nam cũng hay làm vậy. Trả lại cho mình nửa tiếng yên tĩnh rồi muốn tính gì tính tiếp."]
    ],
    note: "Gửi bạn một chút ấm áp để mang theo về đến tận cửa nhà."
  },
  {
    id: "tra-xanh-dem-sao",
    brew: "tea", // kiểu âm thanh pha chế
    secret: true,
    surprise: true,
    mood: "thoughtful",
    name: "Trà đậu biếc đêm sao",
    title: "Đổi màu giữa đêm đông",
    color: "#384da8",
    topColor: "#9366d8",
    glass: "stem",
    topping: "star",
    toppingName: "Giọt chanh chuyển sắc tím & hạt đường ánh sao",
    craft: "Rót nước hoa đậu biếc chậm qua đá lớn rồi nhỏ ba giọt chanh cho ly chuyển từ xanh đêm sang tím — vừa ngắm vừa gỡ rối suy nghĩ như ngắm sao Giáng sinh.",
    recipe: "Hãm hoa đậu biếc xanh thẫm, rót nhẹ qua đá rồi nhỏ vài giọt chanh tươi…",
    story: "Nam thích nhìn màu nước đổi từ từ trên quầy, giống như bầu trời đêm đông đổi sắc. Nhiều chuyện mình cứ tưởng rối tung, nhưng để nó lắng thêm chút lại thấy rõ đường đi.",
    answers: [
      ["Chờ thêm chút cũng tốt", "Ừ, đôi khi câu trả lời không biến mất đâu, nó chỉ cần mình bớt sốt ruột một nhịp thôi."],
      ["Mình hay suy nghĩ nhiều", "Người hay nghĩ kỹ thường cũng rất để tâm tới mọi thứ quanh mình. Nhớ dịu dàng với bản thân nữa nha."]
    ],
    note: "Mong mọi nút thắt trong lòng bạn sớm hóa thành một khoảng trời đầy sao."
  },
  {
    id: "ca-phe-cam-que",
    brew: "espresso", // kiểu âm thanh pha chế
    secret: true,
    surprise: true,
    mood: "thoughtful",
    name: "Cà phê cam quế",
    title: "Tỉnh táo mà êm",
    color: "#472217",
    topColor: "#8f4925",
    glass: "tall",
    topping: "citrus",
    toppingName: "Viên đá lớn tan chậm, vỏ cam xoắn & thanh quế nhỏ",
    craft: "Ủ lạnh 14 tiếng cho vị mượt không chát, vặn nhẹ vỏ cam lên miệng ly và cắm thanh quế để mùi thơm Giáng sinh thoảng qua giúp đầu óc thoáng hơn một chút.",
    recipe: "Rót cà phê ủ lạnh qua viên đá lớn, xoắn nhẹ lát vỏ cam lên vành ly rồi thêm thanh quế…",
    story: "Có những đêm đông Nam ngồi viết code rất chậm, chẳng cần xong ngay, chỉ cần nghe tiếng đồng hồ tích tắc và mùi cam quế thoảng bên cạnh.",
    answers: [
      ["Mình thích nhịp chậm này", "Chậm một chút mới kịp nghe xem mình thật sự muốn gì. Bạn cứ nhâm nhi thoải mái nhé."],
      ["Lúc ấy dễ nảy ý tưởng", "Chuẩn luôn! Bao nhiêu góc nhỏ trong khu vườn này đều ra đời từ mấy buổi tối yên ắng như thế."]
    ],
    note: "Chúc những điều bạn đang ấp ủ sớm tìm được hình hài đẹp nhất."
  },
  {
    id: "tra-sua-tran-chau-caramel",
    brew: "shake", // kiểu âm thanh pha chế
    secret: true,
    surprise: true,
    mood: "curious",
    name: "Trà sữa trân châu caramel quế",
    title: "Bất ngờ quen mà lạ",
    color: "#e6c79a",
    topColor: "#c99c63",
    glass: "tall",
    topping: "boba",
    toppingName: "Trân châu đường đen dẻo & bọt sữa caramel rắc quế",
    craft: "Ủ trà đen thơm, pha sữa vừa ngậy, múc thêm muỗng trân châu đường đen rồi rưới caramel và rắc chút quế — món ngoài thực đơn cho khách thích tò mò.",
    recipe: "Múc trân châu đường đen vào đáy ly, rót trà sữa rồi phủ bọt caramel và bột quế…",
    story: "Nam giấu món này sau quầy vì biết kiểu gì cũng có khách ghé xem chơi rồi tò mò bấm trúng Ô bí mật. Bạn thấy khu vườn tuyết tới giờ có gì vui nhất?",
    answers: [
      ["Mấy bé mèo ngoài vườn", "Sữa, Mực với Husky nghe vậy là sướng rơn luôn đó! Lát ra vườn nhớ vuốt thêm mấy cái nha."],
      ["Mấy góc nhỏ giấu kỹ", "Thế thì bạn hợp với khu vườn này rồi! Quanh đây vẫn còn vài món quà bí mật chờ bạn tìm đấy."]
    ],
    note: "Cảm ơn sự tò mò dễ thương đã dẫn bạn tới đúng chiếc ghế này."
  },
  {
    id: "cacao-trang-nguoi-tuyet",
    brew: "milk", // kiểu âm thanh pha chế
    secret: true,
    surprise: true,
    mood: "curious",
    name: "Cacao trắng người tuyết",
    title: "Mây tuyết cuối quầy",
    color: "#ece0d2",
    topColor: "#ffffff",
    glass: "round",
    topping: "foam",
    toppingName: "Bọt sữa mịn như tuyết & vài viên đường kết tinh lấp lánh",
    craft: "Đánh bọt sữa thật bông trên nền cacao trắng và si-rô vani dịu nhẹ — pha một ly lạ mắt như một người tuyết nhỏ để chuyến ghé chơi tình cờ hóa thành kỷ niệm riêng.",
    recipe: "Rót cacao trắng ấm cùng chút vani, phủ lớp bọt bông rồi rắc đường kết tinh…",
    story: "Nếu bước vào một thế giới pixel bất kỳ tối nay, Nam muốn mở một tiệm cacao nhỏ nơi mỗi vị khách đều có một ly chẳng giống ai.",
    answers: [
      ["Cho mình làm khách quen", "Chốt kèo luôn! Chiếc ghế giữa này Nam để dành sẵn, lần sau ghé cứ ngồi xuống ngay nhé."],
      ["Nghe ấm áp thật đấy", "Ừ, chỉ cần một quầy gỗ nhỏ, vài bản nhạc Giáng sinh êm và một người bạn ghé trò chuyện là đủ vui cả tối."]
    ],
    note: "Mong những chuyến rẽ ngang bất ngờ luôn mang tới cho bạn niềm vui nhỏ."
  }
];

export const BAR_CONVERSATIONS = [
  {
    title: "Chuyện Nam thích",
    story: "Trong Stardew Valley, có hôm Nam bỏ hết việc đồng áng chỉ để ngắm Lễ hội Mùa đông và nghe nhạc lúc tuyết rơi. Bạn mê phần nào nhất trong một trò chơi?",
    answers: [
      ["Khám phá thế giới", "Nam có thể đi lạc cả tối trong Eastward, chỉ để nhìn bảng hiệu và những ô cửa sổ sáng đèn trong tuyết."],
      ["Chơi cùng bạn bè", "Nam cũng hay rủ bạn chơi co-op. Chơi xong thường chẳng nhớ thắng thua, chỉ nhớ mấy lần cứu nhau hụt."]
    ]
  },
  {
    title: "Điều Nam hay nghĩ",
    story: "Nếu mai không cần đặt báo thức, Nam muốn ngủ nướng, ăn bánh quy gừng rồi lang thang chụp ảnh đèn Giáng sinh. Bạn sẽ dành ngày đó cho ai?",
    answers: [
      ["Cho riêng mình", "Thỉnh thoảng Nam cũng cần một ngày không lên lịch. Lúc ấy mới nảy ra mấy ý tưởng làm web vui vui."],
      ["Gặp người mình nhớ", "Hay là nhắn người đó một câu ngay hôm nay? Một lời chúc Giáng sinh sớm cũng đủ rồi."]
    ]
  },
  {
    title: "Chuyện ít khi kể",
    story: "Nam từng nghĩ rất lâu xem nên viết gì trong phần giới thiệu mình. Rồi mình vẽ một khu vườn phủ tuyết. Bạn thấy chỗ nào giống Nam nhất?",
    answers: [
      ["Quầy bar này", "Chắc vì ở đây mình có thể vừa làm gì đó bằng tay vừa nói chuyện. Thế thì dễ mở lời hơn."],
      ["Căn phòng", "Trong phòng có bao nhiêu thứ Nam định làm tiếp, kể cả cái bảng việc cứ mãi dở dang. Bạn tinh mắt thật."]
    ]
  }
];

export const BAR_KEEPSAKES = {
  photo: [
    "Ảnh cuối phố",
    "Vệt đèn dây trên tường, một chiếc xe đạp phủ tuyết và bóng người vừa ra khỏi khung. Nam thích chụp phố lúc chiều muộn vì ánh sáng thay đổi nhanh hơn cả người qua đường."
  ],
  journal: [
    "Trang sổ gấp góc",
    "Việc cho ngày mai: nướng bánh quy gừng khi lò còn nóng. Gói nốt quà cho bạn bè. Gọi một người bạn rủ chơi co-op đêm Giáng sinh."
  ],
  cat: [
    "Sữa",
    "Mèo mướp Sữa đội mũ Noel hé một mắt, dụi đầu vào tay bạn rồi cuộn tròn ngủ tiếp bên cạnh ly cacao."
  ]
};

export const BAR_WISHES = [
  "Chúc bạn gặp một điều dễ thương dưới ánh đèn Giáng sinh trên đường về.",
  "Ghé lại lúc nào cũng được, Nam để dành chiếc ghế sát lò sưởi này cho bạn.",
  "Mong ngày mai bạn có thêm một chuyện vui để kể bên cây thông."
];

export const BAR_THOUGHTS = [
  "Nếu chưa biết bắt đầu từ đâu, thử vẽ một ô gạch đầu tiên.",
  "Đôi lúc Nam mở nhạc Giáng sinh lofi chỉ để nghe lại đúng một câu.",
  "Một cốc cacao nóng sau buổi chiều lạnh có thể cứu cả một ngày dài."
];

export const BAR_WINDOW_QUOTES = {
  morning: "Sương giá vừa tan trên bậc cửa. Cứ bắt đầu ngày mới theo nhịp của bạn.",
  day:     "Tuyết đang rơi chậm lại. Nghỉ tay, uống một ngụm nước ấm nhé.",
  sunset:  "Còn kịp nhìn một vệt nắng hồng cuối ngày phủ trên tuyết đấy.",
  night:   "Đèn dây bên kia vườn còn sáng. Hôm nay bạn đã làm đủ rồi."
};

export const BAR_CLASSIC_RECORDS = [
  ["Lofi bên cửa sổ", [261, 329, 392, 493, 440, 392, 329, 293], 530],
  ["Indie chiều muộn", [392, 440, 523, 659, 587, 523, 440, 329], 395],
  ["Vườn pixel",       [523, 659, 784, 659, 880, 784, 587, 392], 270]
];

export const BAR_OBJECTS = {
  vinyl:   "Đĩa nhạc",
  radio:   "Radio",
  photo:   "Ảnh kỷ niệm",
  journal: "Sổ tay",
  window:  "Cửa sổ",
  cat:     "Vuốt Sữa",
  tarot:   "🔮 Bài Tarot"
};

// Mỗi lần mở Quầy bar, một bé mèo luân phiên nằm trên quầy (thứ tự xoay vòng).
// pitch khớp với giọng meo ngoài vườn (entities.js).
export const BAR_CATS = [
  {
    id: "sua", name: "Sữa", pitch: 1.05,
    objectLabel: "Vuốt Sữa",
    keepsake: ["Sữa", "Mèo mướp Sữa đội mũ Noel hé một mắt, dụi đầu vào tay bạn rồi cuộn tròn ngủ tiếp bên cạnh ly cacao."]
  },
  {
    id: "muc", name: "Mực", pitch: 0.85,
    objectLabel: "Vuốt Mực",
    keepsake: ["Mực", "Mèo đen Mực hé đôi mắt vàng, gừ gừ khe khẽ rồi gác cằm lên tay bạn. Cái đuôi đen vắt qua cạnh ly cacao như đang canh quầy giúp Nam."]
  },
  {
    id: "husky", name: "Husky", pitch: 1.16,
    objectLabel: "Vuốt Husky",
    keepsake: ["Husky", "Husky vểnh đôi tai xám, chớp đôi mắt xanh băng rồi cuộn mình thành chiếc bánh tròn trên quầy gỗ. Đuôi trắng phe phẩy quét rơi vài hạt đường lấp lánh."]
  },
  {
    id: "xam", name: "Xám", pitch: 0.97,
    objectLabel: "Vuốt Xám",
    keepsake: ["Xám", "Bé Xám, mèo nhà Thanh nặng 6kg, đang được gửi sang chơi ở vườn Nam, chễm chệ nằm ườn chiếm nửa quầy gỗ. Xám dụi cằm vào tay bạn, kêu rừ rừ như chiếc lò sưởi nhỏ rồi ngủ tiếp."]
  }
];

export const BAR_RECEIPT_COPY = {
  header: "QUẦY BAR CỦA NAM · NOEL",
  items: ["Một ly nước ấm", "Vài câu chuyện", "Một chút thời gian", "TỔNG CỘNG"],
  price: "0 đ",
  footer: "♥  Giáng sinh an lành  ♥",
  fileName: "quay-bar-cua-nam.png"
};

export const BAR_COPY = {
  welcome: (visitor) =>
    `Chào ${visitor}! Ghế giữa còn trống đấy. Hôm nay Nam mời bạn một ly, ngồi chơi chút nhé?`,
  sitBtn: "Ngồi xuống",
  sitPrompt: "Hôm nay bạn thế nào?",
  menuTitle: "Thực đơn · Nam mời",
  recommendedBadge: "★ Nam gợi ý",
  secretSlotSub: (opened, total) =>
    opened > 0 ? `Món bí mật · Đã mở ${opened}/${total}` : "Nam pha theo tâm trạng",
  secretMixingTitle: (drinkName) => `✨ Ô bí mật · ${drinkName}`,
  secretBadge: (opened, total) => `✨ MÓN BÍ MẬT · ${opened}/${total}`,
  secretMoodTag: (moodLabel) => `Hợp: ${moodLabel}`,
  secretToppingLabel: "Topping",
  secretCraftLabel: "Điều chế",
  secretAnotherBtn: "✨ Thử ly bí mật khác",
  receiptSecretBadge: "★ MÓN BÍ MẬT",
  receiptSecretTag: (toppingName) => `+ ${toppingName}`,
  serveNowBtn: "Nhận ly ngay",
  moreBtn: "Kể thêm đi",
  tarotBtn: "🔮 Bốc bài Tarot",
  tarotReopenBtn: "🔮 Xem / bốc Tarot",
  tarotBeforeLeaveBtn: "🔮 Bốc bài Tarot trước khi về",
  tarotViewBtn: "🔮 Xem lá Tarot",
  topicsTitle: "Ngồi thêm một lát",
  topicsPrompt: "Bạn còn muốn nghe chuyện gì, hay bốc một lá Tarot trước khi về?",
  exploreTitle: "Khám phá quầy",
  explorePrompt: "Bạn cũng có thể chạm trực tiếp vào đồ vật trong quán.",
  radioTitle: "Radio · Lời nhắn ngẫu nhiên",
  windowTitle: "Ngoài cửa sổ",
  savePngBtn: "💾 Lưu PNG",
  shareBtn: "📤 Chia sẻ",
  billBtn: "🧾 Hóa đơn 0đ",
  stayBtn: "Ngồi thêm",
  backBtn: "Quay lại",
  nextStopBtn: (name) => `Đi tới ${name} →`,
  billTitle: (visitor) => `Hóa đơn của ${visitor}`,
  billSub: (drinkName, price) => `${drinkName} · Tổng cộng ${price}`,
  recordsClassicTitle: "Máy phát đĩa",
  recordsXmasTitle: "Giáng sinh 8-bit",
  recordsToXmas: "🎄 Giáng sinh 8-bit",
  recordsToClassic: "💿 Đĩa khác",
  stopMusicBtn: "⏹ Dừng nhạc",
  nowPlaying: (title) => `Đang phát · ${title}`,
  audioUnsupported: "Trình duyệt này chưa hỗ trợ phát nhạc."
};

// Bộ bài Tarot 22 lá Ẩn Chính (Major Arcana) — mỗi lượt xáo 3 lá riêng biệt cho Lá I / II / III
// kèm 1 thông điệp ngẫu nhiên trong danh sách `messages` của lá đó.
export const BAR_TAROT_COPY = {
  introTitle: "🔮 Bốc một lá Tarot trước khi về",
  introPrompt: (visitor) =>
    `Trước khi rời quầy, Nam có bộ Tarot nhỏ đặt ngay trên quầy gỗ. ${visitor} hít một hơi thật sâu, nghĩ về điều đang băn khoăn rồi chạm chọn 1 trong 3 lá úp nhé ✨`,
  slots: ["Lá I", "Lá II", "Lá III"],
  viewLastBtn: "✨ Xem lá vừa bốc",
  drawAgainBtn: "🔮 Bốc lá khác",
  noteForVisitor: (visitor) => `— Dành riêng cho ${visitor} trước khi rời quầy`,
  cardHeader: "TAROT · QUẦY BAR CỦA NAM",
  cardFooter: "♥  Thông điệp từ quầy gỗ nhỏ  ♥",
  fileName: "tarot-quay-bar-cua-nam.png"
};

export const BAR_TAROT_CARDS = [
  {
    numeral: "0",
    name: "The Fool · Kẻ Khờ",
    art: "fool",
    palette: ["#263b5e", "#4e7a96", "#ffd966", "#fff5c4"],
    messages: [
      "Không cần bản đồ hoàn hảo mới được cất bước — điều thú vị nhất đôi khi bắt đầu từ một lần thử ngẫu hứng.",
      "Cứ cho phép mình làm 'người mới' một chút hôm nay. Sự ngây ngô đôi khi mở ra cánh cửa mà tính toán quá kỹ lại bỏ lỡ.",
      "Đằng trước có một đoạn đường sáng lắm, nhẹ ba lô lại và bước qua thử xem nhé!"
    ]
  },
  {
    numeral: "I",
    name: "The Magician · Pháp Sư",
    art: "magician",
    palette: ["#4a1e38", "#8c354c", "#ffcf56", "#ffeaa6"],
    messages: [
      "Bạn đã có sẵn gần đủ mọi mảnh ghép trong tay rồi — chỉ còn thiếu một cái gật đầu để bắt tay làm thôi.",
      "Ý tưởng nhỏ bạn vừa nghĩ tới mấy hôm nay xứng đáng được thử ngay tuần này đó.",
      "Tập trung năng lượng vào đúng một việc bạn thấy hứng thú nhất, phép màu sẽ đến từ sự tỉ mỉ."
    ]
  },
  {
    numeral: "II",
    name: "The High Priestess · Nữ Tư Tế",
    art: "priestess",
    palette: ["#18244a", "#324a7d", "#b5d6ff", "#f3f7ff"],
    messages: [
      "Câu trả lời bạn tìm không ồn ào đâu — thử tắt bớt thông báo một tối, lòng bạn sẽ tự biết điều gì nên chọn.",
      "Hãy tin vào cảm giác đầu tiên khi bạn nghĩ về việc đó. Trực giác của bạn đang rất tinh tường đấy.",
      "Chưa cần phải quyết định vội ngay hôm nay; để mọi thứ lắng xuống một đêm sẽ thấy rõ hơn nhiều."
    ]
  },
  {
    numeral: "III",
    name: "The Empress · Nữ Hoàng",
    art: "empress",
    palette: ["#1e4a3b", "#457d58", "#ffbe6b", "#fff2be"],
    messages: [
      "Chăm sóc bản thân cũng là một việc rất quan trọng: ăn một bữa thật ngon, uống đủ nước và dịu dàng với mình hơn nhé.",
      "Những hạt mầm bạn âm thầm chăm chút thời gian qua đang bắt đầu đâm chồi rồi đó.",
      "Hôm nay hãy cho mình tận hưởng một chút cái đẹp — một ly nước ngon, một bản nhạc êm hay nắng chiều qua cửa sổ."
    ]
  },
  {
    numeral: "IV",
    name: "The Emperor · Hoàng Đế",
    art: "emperor",
    palette: ["#542022", "#8f3a2e", "#ffb84d", "#ffe7b0"],
    messages: [
      "Lập một danh sách ngắn 3 việc quan trọng nhất rồi làm gọn từng việc — bạn sẽ thấy mọi thứ nhẹ tênh.",
      "Bạn mạnh mẽ và bản lĩnh hơn bạn nghĩ nhiều; đừng ngại đặt ra ranh giới lành mạnh cho riêng mình.",
      "Khi nền móng vững rồi thì gió ngoài kia có thổi mạnh chút cũng không làm bạn lung lay được."
    ]
  },
  {
    numeral: "V",
    name: "The Hierophant · Giáo Hoàng",
    art: "hierophant",
    palette: ["#3d294a", "#6e4c75", "#f5ca64", "#fff0be"],
    messages: [
      "Một cuộc trò chuyện ngắn với người bạn tin tưởng có thể gỡ giúp bạn nút thắt nghĩ mãi cả tuần.",
      "Những thói quen nhỏ đều đặn mỗi ngày đang âm thầm đưa bạn đi xa hơn bạn tưởng đấy.",
      "Đôi khi quay lại những điều cơ bản nhất lại là con đường nhanh nhất để tiến bộ."
    ]
  },
  {
    numeral: "VI",
    name: "The Lovers · Tình Nhân",
    art: "lovers",
    palette: ["#592647", "#a84a69", "#ff9db5", "#ffe8b3"],
    messages: [
      "Hãy chọn điều khiến tim bạn thấy chân thành và nhẹ nhõm, thay vì chọn điều chỉ để làm vừa lòng số đông.",
      "Sắp tới có một sự kết nối rất dễ thương — có thể là một người bạn hợp cạ hoặc một cơ hội hợp gu bất ngờ.",
      "Nếu nhớ ai đó, đừng ngại gửi họ một lời hỏi thăm ngắn hôm nay nhé!"
    ]
  },
  {
    numeral: "VII",
    name: "The Chariot · Cỗ Xe",
    art: "chariot",
    palette: ["#1b3252", "#35618a", "#ffd15c", "#d6f2ff"],
    messages: [
      "Đèn xanh bật rồi đó! Đừng do dự thêm nữa, giữ chắc tay lái và tiến thẳng về mục tiêu bạn đã chọn.",
      "Đoạn đường sắp tới hơi bận rộn một chút nhưng cảm giác cán đích sẽ cực kỳ xứng đáng.",
      "Dù hai luồng suy nghĩ hơi trái ngược, bạn vẫn hoàn toàn đủ khéo léo để dung hòa cả hai."
    ]
  },
  {
    numeral: "VIII",
    name: "Strength · Sức Mạnh",
    art: "strength",
    palette: ["#5c301b", "#9e592b", "#ffd466", "#fff4c9"],
    messages: [
      "Sức mạnh thật sự không phải lúc nào cũng gồng lên — đôi khi là bình tĩnh mỉm cười đi qua một ngày hơi khó chịu.",
      "Bạn đã đi qua bao nhiêu đoạn dốc trước đó rồi, chuyện lần này cũng sẽ ổn theo cách rất êm thôi.",
      "Dịu dàng với nỗi lo của chính mình một chút, nó sẽ nhỏ lại ngay."
    ]
  },
  {
    numeral: "IX",
    name: "The Hermit · Ẩn Sĩ",
    art: "hermit",
    palette: ["#1a2236", "#31425e", "#ffe382", "#fff7d1"],
    messages: [
      "Cho mình một buổi tối thật yên: pha đồ uống ấm, đi dạo một mình hoặc tắt màn hình sớm để sạc lại năng lượng.",
      "Không cần phải vội chạy theo nhịp của người khác; ngọn đèn nhỏ trong tay bạn đủ sáng cho bước kế tiếp rồi.",
      "Một khoảng nghỉ ngắn hôm nay sẽ giúp tuần sau của bạn sáng suốt hơn rất nhiều."
    ]
  },
  {
    numeral: "X",
    name: "Wheel of Fortune · Bánh Xe Vận Mệnh",
    art: "wheel",
    palette: ["#2a2352", "#59438c", "#ffcf52", "#d9c9ff"],
    messages: [
      "Gió sắp đổi chiều theo hướng có lợi cho bạn rồi! Giữ tâm thế cởi mở để đón một bất ngờ nho nhỏ nhé.",
      "Nếu dạo này có chút chững lại thì đừng lo — bánh xe đang chuẩn bị xoay sang chương mới sáng hơn đó.",
      "Một sự tình cờ vui vui trong vài ngày tới có thể mang lại cho bạn nụ cười bất ngờ."
    ]
  },
  {
    numeral: "XI",
    name: "Justice · Công Lý",
    art: "justice",
    palette: ["#203b45", "#3f6e78", "#f7cc68", "#e8f8f5"],
    messages: [
      "Mọi công sức bạn bỏ ra một cách tử tế sẽ đều quay lại với bạn đúng lúc, không mất đi đâu cả.",
      "Hãy cân lại giữa việc cần làm và thời gian nghỉ ngơi — hai đĩa cân đều nhau thì bạn mới đi bền được.",
      "Sự thẳng thắn nhưng nhẹ nhàng sẽ giúp câu chuyện bạn đang nghĩ được giải quyết gọn gàng nhất."
    ]
  },
  {
    numeral: "XII",
    name: "The Hanged Man · Người Treo Ngược",
    art: "hanged",
    palette: ["#1e384a", "#3d6975", "#9be3d8", "#ffe799"],
    messages: [
      "Thử nghiêng đầu nhìn vấn đề theo một góc hoàn toàn khác xem — biết đâu chỗ tưởng bế tắc lại là lối tắt.",
      "Chậm lại một nhịp không phải là tụt hậu; đó là lúc bạn quan sát được những chi tiết quý giá nhất.",
      "Buông bớt một chuyện không thuộc quyền kiểm soát của mình, tâm trí bạn sẽ rộng ra ngay."
    ]
  },
  {
    numeral: "XIII",
    name: "Death · Chuyển Hóa",
    art: "death",
    palette: ["#211c33", "#4a3b61", "#ff9e8a", "#fff1d1"],
    messages: [
      "Đừng ngại tên lá bài này nhé! Nó chỉ nhắc rằng một thói quen hay nỗi lo cũ đã đến lúc khép lại để nhường chỗ cho điều mới mẻ hơn.",
      "Sau mỗi mùa lá rụng đều là một mùa chồi non. Điều bạn sắp bước vào sẽ hợp với con người hiện tại của bạn hơn nhiều.",
      "Dọn gọn một góc bàn hoặc buông một điều đã cũ — bạn sẽ thấy luồng gió mới ùa vào liền."
    ]
  },
  {
    numeral: "XIV",
    name: "Temperance · Chừng Mực",
    art: "temperance",
    palette: ["#20454a", "#4b8580", "#ffd580", "#d4f7f0"],
    messages: [
      "Pha một chút chăm chỉ với một chút thong thả — công thức hoàn hảo cho những ngày sắp tới của bạn đó.",
      "Không cần vội hoàn hảo trong một đêm; mọi thứ đang hòa quyện với nhau rất vừa vặn rồi.",
      "Sự bình tĩnh của bạn hôm nay chính là liều thuốc dịu nhất cho cả bạn lẫn những người xung quanh."
    ]
  },
  {
    numeral: "XV",
    name: "The Devil · Cám Dỗ",
    art: "devil",
    palette: ["#331926", "#692a3d", "#ff825c", "#ffd685"],
    messages: [
      "Nhìn kỹ xem sợi dây đang giữ chân bạn có thật sự bị khóa không — hay chỉ cần bạn tự bước ra là xong?",
      "Tối nay nhớ ngủ sớm hơn chút và đừng lướt điện thoại quá khuya nha, tự thưởng cho mắt được nghỉ đi!",
      "Đừng để nỗi sợ 'chưa đủ giỏi' giữ bạn lại. Bạn đã sẵn sàng hơn cảm giác lo lắng đó nhiều."
    ]
  },
  {
    numeral: "XVI",
    name: "The Tower · Tòa Tháp",
    art: "tower",
    palette: ["#291c38", "#5c365c", "#ffcb47", "#ff8d70"],
    messages: [
      "Một thay đổi đột ngột đôi khi chỉ đang dọn sạch những gì đã chật chội để bạn xây thứ tốt hơn nhiều.",
      "Khoảnh khắc 'à ha!' sắp gõ cửa — một hiểu lầm hay băn khoăn cũ sẽ được bật đèn sáng rõ.",
      "Khi kế hoạch đổi bất ngờ, hít sâu một cái: đôi khi phương án B lại dẫn tới cảnh đẹp nhất."
    ]
  },
  {
    numeral: "XVII",
    name: "The Star · Ngôi Sao",
    art: "star",
    palette: ["#14274e", "#2d548a", "#ffe875", "#b8e6ff"],
    messages: [
      "Một lá bài cực kỳ dịu dàng! Mọi mệt mỏi vừa qua đang dần tan, phía trước là một khoảng trời rất sáng dành cho bạn.",
      "Cứ giữ niềm tin vào điều tốt đẹp bạn đang mơ ước — bạn đang đi đúng hướng hơn bạn nghĩ nhiều.",
      "Ánh sáng nhỏ của bạn đang âm thầm làm ấm ngày của một ai đó mà có khi bạn chưa hay biết đâu ✨"
    ]
  },
  {
    numeral: "XVIII",
    name: "The Moon · Mặt Trăng",
    art: "moon",
    palette: ["#191f45", "#3b427a", "#f7e09c", "#cdd9ff"],
    messages: [
      "Ban đêm mọi suy nghĩ hay phóng đại hơn thực tế một chút — ngủ một giấc thật sâu rồi sáng mai nhìn lại nhé.",
      "Trí tưởng tượng của bạn đang dồi dào lắm, thử ghi chú hoặc vẽ vài dòng cảm hứng trước khi quên!",
      "Không cần thấy hết cả con đường mới đi tiếp; ánh trăng soi tới đâu, ta bước nhẹ tới đó."
    ]
  },
  {
    numeral: "XIX",
    name: "The Sun · Mặt Trời",
    art: "sun",
    palette: ["#70351e", "#c96a2b", "#ffe35c", "#fff8cc"],
    messages: [
      "Nắng đẹp chiếu thẳng vào lá bài của bạn rồi! Một tin vui nhỏ hoặc một khoảnh khắc cực ấm lòng sắp ghé qua.",
      "Cứ thoải mái tự hào về những gì bạn đã làm được — hôm nay là ngày để mỉm cười thật tươi đó ☀️",
      "Năng lượng tích cực của bạn dễ lan tỏa lắm, cứ sống đúng chất rạng rỡ của mình nha!"
    ]
  },
  {
    numeral: "XX",
    name: "Judgement · Tiếng Gọi",
    art: "judgement",
    palette: ["#282854", "#55508c", "#ffda75", "#e8e3ff"],
    messages: [
      "Hãy tha thứ cho những vụng về của phiên bản cũ — nhờ chúng mà bạn mới trưởng thành và sâu sắc như hôm nay.",
      "Có một lời gọi bên trong mà bạn đã nghe thoáng qua mấy lần rồi; lần này thử lắng nghe kỹ xem nhé.",
      "Một cơ hội làm lại theo cách chín chắn hơn đang mở ra ngay trước mắt bạn."
    ]
  },
  {
    numeral: "XXI",
    name: "The World · Thế Giới",
    art: "world",
    palette: ["#17423c", "#2d7564", "#ffd966", "#d1ffeb"],
    messages: [
      "Một hành trình đẹp sắp khép lại thật tròn trịa — nhớ dành vài phút tự khen mình một câu thật lớn nha!",
      "Bạn thuộc về một thế giới rộng lớn và đầy điều hay ho đang chờ khám phá. Cứ tự tin bước ra ngoài ánh sáng!",
      "Mọi mảnh ghép rồi sẽ vào đúng vị trí. Chúc bạn một chương mới thật rực rỡ và an yên 🌿"
    ]
  }
];

export const BAR_CONTENT = {
  drinks: BAR_DRINKS,
  secretDrinks: BAR_SECRET_DRINKS,
  moods: BAR_MOODS,
  moodTwists: BAR_MOOD_TWISTS,
  conversations: BAR_CONVERSATIONS,
  keepsakes: BAR_KEEPSAKES,
  wishes: BAR_WISHES,
  thoughts: BAR_THOUGHTS,
  windowQuotes: BAR_WINDOW_QUOTES,
  classicRecords: BAR_CLASSIC_RECORDS,
  objects: BAR_OBJECTS,
  receipt: BAR_RECEIPT_COPY,
  copy: BAR_COPY,
  tarotCards: BAR_TAROT_CARDS,
  tarotCopy: BAR_TAROT_COPY
};

// ============================================================================
// 6. VƯỜN ĐAM MÊ (5 CÂY, 3 DỰ ĐỊNH, 3 CHUYẾN ĐI, 6 HẠT GIỐNG, THẺ PNG)
// ============================================================================
export const GARDEN_PLANTS = [
  {
    name: "Cây thông con",
    title: "Chụp ảnh đèn đường phố Giáng sinh",
    action: "Cầm máy ảnh",
    intro: "Thông cứ xanh qua mùa tuyết, còn mình hay đi tìm vệt đèn dây cuối ngày trên cửa kính quán cũ.",
    story: "Chờ mãi mới có một cái bóng đi ngang qua dãy đèn lấp lánh. Mình bấm máy. Bạn thử giữ lại một khoảnh khắc Giáng sinh ở đây nhé?"
  },
  {
    name: "Hoa tuyết",
    title: "Thiết kế & làm đồ chơi web",
    action: "Vẽ cùng Nam",
    intro: "Mọi thứ ở đây, kể cả bông hoa tuyết này, đều bắt đầu từ vài ô màu.",
    story: "Điều mình thích nhất khi làm web là lúc thấy ai đó chạm thử vào thứ mình vừa vẽ. Bạn vẽ một tấm biển đón Giáng sinh cho nhà kính nhé?"
  },
  {
    name: "Cây tầm gửi",
    title: "Một buổi chiều đi lạc dưới tuyết",
    action: "Đi dạo",
    intro: "Mùa đông mình thích rẽ vào một con hẻm lạ, nhất là khi thấy cây xanh phủ tuyết và nhà nào cũng giăng đèn.",
    story: "Có hôm đi tìm một quán cà phê, mình lại ngồi cả chiều bên bờ sông đóng băng gần đó. Nếu bạn đi cùng, mình rẽ hướng nào nhỉ?"
  },
  {
    name: "Cây trạng nguyên",
    title: "Ngày cây nghiêng vì gió đông",
    action: "Dựng cây",
    intro: "Đêm qua gió đông mạnh quá. Phủi bớt tuyết trên lá rồi mình cùng dựng cây nhé.",
    story: "Có lần mình làm lại cả một trang web, cuối cùng vẫn thích bản đầu hơn. Mình đã định bỏ dở.",
    ending: "Mình giữ lại đúng một góc mình thích rồi làm tiếp từ đó. Cây cũng vậy, có khi chỉ cần một chiếc cọc nhỏ để đứng vững qua mùa đông."
  },
  {
    name: "Mầm sương giá",
    title: "Ba điều đang ủ dưới tuyết",
    action: "Chạm nụ hoa",
    intro: "Mỗi nụ nhỏ phủ sương trên cành giữ một dự định mà mình chưa kể.",
    story: "Có những chuyện chưa biết bao giờ mới làm được. Mình cứ ghi lại trước, như ủ một hạt giống dưới tuyết chờ xuân."
  }
];

export const GARDEN_DREAMS = [
  ["Một chuyến đi", "Mình muốn mang theo máy ảnh lên chuyến tàu sớm tới một thị trấn phủ tuyết, xuống ở một ga nhỏ và đi bộ đến khi đèn Giáng sinh bật sáng."],
  ["Một kỹ năng",   "Mình muốn tự chơi được một bản nhạc Giáng sinh đủ dịu để lồng vào tiếng gió đông của khu vườn này."],
  ["Một dự án",     "Mình muốn một ngày mở vườn ra và thấy hoa tuyết của những người từng ghé thăm nở cạnh nhau."]
];

export const GARDEN_WALKS = [
  ["Ghé quán",    "Mùi cacao sau tuyết", "Mình chọn ghế sát cửa sổ. Đợi cacao bốc khói, mình vẽ thử mấy bông tuyết lên lớp hơi nước đọng trên kính."],
  ["Qua con hẻm", "Một lối về khác",      "Cuối hẻm có sợi đèn dây vắt qua hai mái nhà. Lần sau mình sẽ mang máy ảnh theo."],
  ["Ngắm chiều",  "Bên kia bờ sông băng", "Có một đoạn rất ngắn trước khi tắt nắng, cả mặt sông băng chuyển màu hồng cam. Mình thích ngồi yên chờ đúng lúc ấy."]
];

export const GARDEN_SEEDS = [
  ["Dũng cảm",   "#ffcb45", "Hôm nay bạn đã thử bước đầu tiên rồi."],
  ["Yêu mình",   "#ff91ac", "Nhớ dành cho mình một chút dịu dàng nhé."],
  ["Sáng tạo",   "#c29aff", "Cứ vẽ nét đầu, phần còn lại để mai tính."],
  ["Bình yên",   "#91e2ad", "Bạn có thể lớn lên theo nhịp của riêng mình."],
  ["Nhiệt huyết","#ff6653", "Mong điều bạn yêu luôn đủ sức giữ bạn ấm giữa mùa đông."],
  ["Khởi đầu",   "#fffdeb", "Sau đêm Giáng sinh, ngày mai mình lại bắt đầu từ một mầm xanh."]
];

export const GARDEN_INKS = ["#263c40", "#fc7855", "#ffc742", "#65bd68", "#529dc5", "#bc89db", "#fff7d8"];
export const GARDEN_INK_LABELS = ["Mực", "Đỏ", "Vàng", "Xanh lá", "Xanh biển", "Tím", "Kem", "Tẩy"];

export const GARDEN_DISCOVERIES = {
  tree: {
    title: "Dưới tán thông",
    day: "Có khi mình ra đây chỉ để ngồi nghe gió đông lùa qua tán thông phủ tuyết.",
    night: "Ngồi đây một lát, đèn dây sẽ sáng lên giữa những luống hoa tuyết."
  },
  mushroom: {
    title: "Bí mật dưới tán nấm",
    text: "Bạn tìm ra chỗ trú tuyết của ong rồi! Thử chạm vào chú ong cạnh nhà kính nhé."
  },
  bee: {
    title: "Ong tìm mật",
    text: "Mùa đông ong ngủ đông trong tổ ấm, nhưng nghe đâu vẫn thích nhất luống cây trạng nguyên."
  },
  cat: {
    title: "Sữa",
    text: "Mèo mướp Sữa đội mũ Noel rướn người đón tay bạn rồi lim dim ngủ."
  },
  butterfly: {
    title: "Đôi cánh tím",
    text: "Chú bướm đêm ghé tay Nam một lát rồi lại bay về vườn."
  }
};

export const GARDEN_COPY = {
  personalBedLabel: "Của bạn",
  homeTitle: (wateredCount) => `❄️ Nam · ${wateredCount}/5 cây đã tưới`,
  sowBtn: "🌱 Gieo hạt",
  cardBtn: "🌸 Thẻ của bạn",
  journalBtn: "📖 Nhật ký",
  nextStopBtn: (name) => `Đi tới ${name} →`,
  backMapBtn: "Về bản đồ",
  waterBtn: "💧 Tưới cây",
  waterNowBtn: "💧 Tưới nước",
  backBtn: "Trở lại",
  otherBudBtn: "Nụ khác",
  cancelBtn: "Hủy",
  rechooseBtn: "Chọn lại",
  greetingEmpty: "Chạm một luống cây phủ sương để cùng mình chăm nhé. Chậu cuối dành cho bạn đấy!",
  greetingBloom: "Hoa của bạn đã nở xuyên qua tuyết rồi! Chạm vào chậu cuối để xem lại thẻ hạt giống nhé.",
  storageBlocked: "Dữ liệu vườn chỉ giữ trong phiên chơi hiện tại. Tải ảnh PNG nếu muốn giữ lại thẻ nhé.",
  storageWarnInline: " Hãy lưu PNG trước khi đóng trang nhé.",
  journalTitle: "Nhật ký của Nam",
  journalPrompt: "Mỗi cây là một điều mình dành thời gian cho mỗi tuần, kể cả những tuần tuyết rơi.",
  wateringTitle: "Đang tưới…",
  wateringText: "Một chút nước cho mầm xanh.",
  blossomTitle: "Ba nụ sương giá",
  blossomPrompt: "Bạn muốn nghe mình kể điều nào?",
  seedPromptTitle: "Hạt giống của bạn",
  seedPromptText: "Bạn muốn nuôi dưỡng điều gì?",
  seedComposeHint: "Ghi một điều bạn muốn bắt đầu (tối đa 80 ký tự). Tải ảnh PNG nếu muốn giữ lại thẻ sau khi đóng trang nhé.",
  seedEmptyError: "Hãy viết một điều bạn muốn thử nhé.",
  seedPlaceholder: "Mình muốn…",
  seedInputAria: "Điều muốn bắt đầu",
  sownTitle: "Hạt đã nằm trong đất",
  sproutTitle: (name) => `Mầm của ${name}`,
  getCardBtn: "Nhận thẻ",
  cardTitle: "Thẻ hạt giống",
  deleteSeedBtn: "Xóa hạt",
  deleteConfirmTitle: "Xóa hạt giống?",
  deleteConfirmText: "Thẻ và lời nhắn sẽ bị xóa khỏi khu vườn trên máy này.",
  keepBtn: "Giữ lại",
  confirmDeleteBtn: "Xác nhận xóa",
  deleteFailTitle: "Không thể xóa",
  deleteFailText: "Trình duyệt chặn ghi dữ liệu.",
  savePngBtn: "💾 Lưu PNG",
  shareBtn: "📤 Chia sẻ",
  backBedsBtn: "Về luống cây",
  cameraTitle: "Qua ống kính của bạn",
  cameraDesc: "Kéo khung ngắm hoặc dùng phím mũi tên.",
  snapBtn: "📸 Chụp ảnh",
  photoTitle: "Một góc vườn",
  retakeBtn: "Chụp lại",
  painterTitle: "Biển nhỏ cho nhà kính",
  painterDesc: "Chọn màu rồi chạm hoặc kéo để vẽ.",
  hangBtn: "Treo tranh",
  drawingTitle: "Tranh của bạn",
  keepDrawingBtn: "Vẽ tiếp",
  strollTitle: "Chiều nay đi đâu?",
  strollDesc: "Bạn chọn đường, mình đi cùng.",
  strollOtherBtn: "Đi nơi khác",
  cardHeader: "KHU VƯỜN CỦA NAM",
  cardSignature: "♥  Nam",
  photoCaptionPrefix: "Vườn đam mê"
};

export const GARDEN_CONTENT = {
  plants: GARDEN_PLANTS,
  dreams: GARDEN_DREAMS,
  walks: GARDEN_WALKS,
  seeds: GARDEN_SEEDS,
  inks: GARDEN_INKS,
  inkLabels: GARDEN_INK_LABELS,
  discoveries: GARDEN_DISCOVERIES,
  copy: GARDEN_COPY
};

// ============================================================================
// 7. NGOẠI HÌNH NHÂN VẬT, NAM & NHÃN ÂM THANH NỀN
// ============================================================================
export const APPEARANCE_OPTIONS = {
  hats: ["straw", "beanie", "headband", "none", "santa", "reindeer"],
  hairs: [
    { id: "chestnut", label: "Nâu hạt dẻ",    main: "#6e3b1f", hi: "#945530" },
    { id: "raven",    label: "Đen tuyền",     main: "#26222e", hi: "#4a4357" },
    { id: "caramel",  label: "Vàng mật",      main: "#b86b28", hi: "#e09548" },
    { id: "blossom",  label: "Hồng đào",      main: "#c45476", hi: "#e8809e" },
    { id: "mint",     label: "Xanh bạc hà",   main: "#337d63", hi: "#57b08e" },
    { id: "lavender", label: "Tím oải hương", main: "#6c529e", hi: "#957bc7" }
  ],
  skins: [
    { id: "fair",  label: "Sáng ấm",  main: "#f9cca4", shade: "#e6ab80" },
    { id: "peach", label: "Hồng hào", main: "#f3b88b", shade: "#d99768" },
    { id: "warm",  label: "Mật ong",  main: "#d69767", shade: "#b8794c" },
    { id: "deep",  label: "Nâu khỏe", main: "#a66a42", shade: "#854f2d" }
  ],
  outfits: [
    { id: "denim",      label: "Yếm xanh denim",   main: "#315b99", hi: "#4d7ec4", strap: "#3c6cb0", shirt: "#fff1cc", btn: "#ffd65c" },
    { id: "forest",     label: "Xanh khu vườn",    main: "#2f6e44", hi: "#47965d", strap: "#38824e", shirt: "#f7f3d4", btn: "#f5c85b" },
    { id: "berry",      label: "Đỏ dâu ấm",        main: "#a83844", hi: "#cf5360", strap: "#ba4350", shirt: "#fff2dc", btn: "#ffe078" },
    { id: "mustard",    label: "Vàng hướng dương", main: "#b87a1d", hi: "#db9b35", strap: "#c98924", shirt: "#fff8e0", btn: "#ffffff" },
    { id: "plum",       label: "Tím mận",          main: "#623d8a", hi: "#8258b0", strap: "#70489c", shirt: "#fceef7", btn: "#ffd270" },
    { id: "terracotta", label: "Cam đất",          main: "#b35432", hi: "#d4704a", strap: "#c25f3b", shirt: "#fff3d6", btn: "#ffe075" },
    { id: "noel",       label: "Đỏ xanh Noel",     main: "#b02a36", hi: "#d4454f", strap: "#1f7a4d", shirt: "#f3fbf2", btn: "#ffd247" },
    { id: "scarf",      label: "Áo len khăn len",  main: "#3f6f9c", hi: "#6a9bc7", strap: "#c62f3a", shirt: "#fff6e4", btn: "#f4f9ff" }
  ]
};

export const DEFAULT_APPEARANCE = {
  hat: "santa",
  hair: "chestnut",
  skin: "fair",
  outfit: "denim"
};

// Ngoại hình thống nhất của Nam trong Phòng khách, Quầy bar & Vườn đam mê
export const NAM_APPEARANCE = {
  hat: "santa",
  hair: "caramel",
  skin: "fair",
  outfit: "forest"
};

export const AMBIENT_LABELS = {
  leaves:   "❄️ Gió tuyết",
  crickets: "🔔 Chuông xe tuyết",
  frogs:    "🔥 Lửa lách tách",
  cat:      "⛪ Chuông nhà thờ xa"
};

export const NAM_ROOM_REACTIONS = {
  sofa: "Ngồi bên lò sưởi làm ván cờ nhé? ♟️",
  arcade: "Thử phá kỷ lục xem! 🕹️",
  aquarium: "Mấy bé cá mừng Giáng sinh quá 🐠",
  tv: "Đổi kênh xem chương trình Noel nào 📺",
  bookshelf: "Trang này ấm lòng lắm 📖",
  telescope: "Rình xe tuần lộc thôi 🔭",
  todolist: "Cảm ơn bạn cổ vũ! 🎅",
  arcadeRecord: "Kỷ lục mới đỉnh quá! 🏆",
  boardWin: "Bạn đánh hay thật! 👏",
  boardLose: "Hehe Nam ăn may nhờ phép màu Giáng sinh 😉",
  boardDraw: "Cân tài cân sức nha 🤝"
};

// ============================================================================
// KỶ NIỆM: CHIẾC HỘP ĐỒ CŨ · CUỘN PHIM RA VỀ · CĂN PHÒNG CỦA NHỮNG SUY NGHĨ
// ============================================================================
// Chỗ nào còn `draft: true` là chữ tạm: Nam viết câu thật vào rồi xóa `draft: true` đi.
export const MEMORY_COPY = {
  exitBtn: "Ra vườn",
  draftItem: "✏️ Chữ tạm: Nam chưa kể chuyện của món đồ này.",
  draftThought: "✏️ Chữ tạm: Nam chưa viết suy nghĩ này ra."
};

export const OLD_BOX_ITEMS = [
  { id: "chess",  name: "Quân cờ vua cũ",                memory: "", draft: true },
  { id: "ball",   name: "Quả bóng rổ đã sờn",            memory: "", draft: true },
  { id: "ticket", name: "Chiếc vé của một chuyến đi",    memory: "", draft: true },
  { id: "badge",  name: "Tấm thẻ nhân viên đầu tiên",    memory: "", draft: true },
  { id: "book",   name: "Cuốn sách mua ở tiệm sách cũ",  memory: "", draft: true },
  { id: "muc",    name: "Một món đồ của Mực",            memory: "", draft: true }
];

export const OLD_BOX_COPY = {
  title: "Chiếc hộp đồ cũ",
  sceneLabel: "Bên trong hộp carton có sáu món đồ cũ",
  hint: "Mở chiếc hộp đồ cũ 📦",
  action: "Mở",
  introTitle: "Trong hộp có gì đó…",
  introText: "Chạm vào từng món để nghe chuyện của nó.",
  allSeen: "Bạn đã xem hết đồ trong hộp rồi. Cứ xem lại món nào bạn thích nhé.",
  putBackBtn: "Đặt lại vào hộp",
  appear: (place) => `📦 Sột soạt… Hình như có gì đó vừa hiện ra ${place}.`,
  places: {
    crops: "bên trái Vườn đam mê",
    board: "bên phải tấm bảng gỗ",
    pond: "ở bờ dưới Ao cá",
    sofa: "bên trái ghế sofa",
    scope: "gần kính thiên văn",
    coat: "gần cây treo áo khoác"
  }
};

export const FAREWELL_COPY = {
  gateSign: "Ra về",
  gateHint: "Ra về và xem lại chuyến ghé 🎞️",
  gateAction: "Ra về",
  title: "Cuộn phim hôm nay",
  filmLabel: "Cuộn phim pixel kể lại chuyến ghé thăm",
  lead: "Hôm nay, sốp đã…",
  nextLabel: "Sang cảnh tiếp theo",
  skipBtn: "Xem ảnh luôn →",
  quietVisit: "Ghé ngang vườn và đứng yên một lát.",
  albumTitle: "Ảnh kỷ niệm của mình nè!",
  albumText: "Ảnh khổ 9:16, vừa khít Instagram Story.",
  privacyNote: "Muốn thêm gì lên ảnh thì bật nhé. Mặc định là không hiện.",
  choices: { name: "Tên của mình", tarot: "Lá Tarot", wish: "Điều ước đã gieo" },
  saveBtn: "💾 Lưu ảnh",
  shareBtn: "📤 Chia sẻ",
  instagramBtn: "📸 Instagram của Nam",
  stayBtn: "Ở lại chơi tiếp",
  photoTitle: "Khu Vườn Của Nam",
  photoLead: (name) => `Hôm nay, ${name} đã…`,
  seeYou: "Hẹn gặp lại nha!",
  photoFooter: "namthugian.vercel.app",
  photoLabel: (list) => `Ảnh kỷ niệm chuyến ghé thăm. ${list}`,
  tarotLine: (card) => `🔮 ${card}`,
  wishLine: (wish) => `“${wish}”`,
  // Mỗi việc khách đã làm: [biểu tượng, câu kể]. `m` là dữ liệu của việc đó (src/core/journey.js).
  moments: {
    drink: (m) => ["☕", `Uống một ly ${m.name}.`],
    pet: (m) => ["🐈", `Vuốt ve ${m.names.join(", ")}.`],
    kiss: () => ["💋", "Được Mực hôn lén."],
    boardgame: (m) => ["♟️", `${{ win: "Thắng Nam", draw: "Hòa Nam", lose: "Nhường Nam" }[m.outcome]} một ván ${m.game === "chess" ? "cờ vua" : "caro"}.`],
    arcade: (m) => ["🕹️", `Ghi ${m.score} điểm ${m.game === "tetris" ? "xếp gạch" : "đập chuột"}.`],
    seed: (m) => ["🌱", `Gieo một hạt ${m.name}.`],
    sky: (m) => (m.night ? ["🌙", "Ngắm bầu trời đêm."] : ["🌇", "Ngắm mặt trời lặn."]),
    pond: (m) => ["🐟", m.feed ? "Cho cá trong ao ăn." : "Ném sỏi xuống ao."],
    tarot: () => ["🔮", "Bốc một lá Tarot."],
    secret: (m) => ["✨", `Nhặt được ${m.count} món bí mật.`],
    fish: () => ["🐠", "Cho cá trong bể ăn."],
    book: () => ["📖", "Đọc một trang sách cũ."],
    cheer: () => ["💛", "Cổ vũ Nam một câu."],
    oldbox: () => ["📦", "Mở chiếc hộp đồ cũ."],
    thoughts: (m) => ["💭", `Đọc ${m.count} suy nghĩ của Nam.`],
    corners: (m) => ["🏡", `Dạo qua ${m.count} góc vườn.`]
  }
};

export const THOUGHT_GROUPS = {
  work:     { icon: "💼", name: "Công việc" },
  love:     { icon: "💗", name: "Tình cảm" },
  undone:   { icon: "🌫️", name: "Chưa làm được" },
  question: { icon: "❔", name: "Chưa lời giải" },
  game:     { icon: "🎮", name: "Ý tưởng game" },
  silly:    { icon: "🤪", name: "Đần đần :v" }
};

// Mỗi nhóm viết bao nhiêu câu cũng được; trong phòng luôn có tối đa sáu suy nghĩ trôi cùng lúc.
export const NIGHT_THOUGHTS = [
  { group: "work",     text: "", draft: true },
  { group: "love",     text: "", draft: true },
  { group: "undone",   text: "", draft: true },
  { group: "question", text: "", draft: true },
  { group: "game",     text: "", draft: true },
  { group: "silly",    text: "", draft: true }
];

export const THOUGHTS_COPY = {
  title: "Căn phòng của những suy nghĩ",
  sceneLabel: "Bàn làm việc của Nam trong đêm, vài suy nghĩ đang trôi",
  nightHint: "Ngồi vào bàn làm việc của Nam 💭",
  dayHint: "Nhìn bàn làm việc của Nam 💻",
  action: "Bàn",
  daySpeech: "Tối quay lại đây nha 🌙",
  dayToast: "💻 Ban ngày bàn này chỉ có việc thôi. Tối ghé lại, Nam cho xem thứ khác.",
  introTitle: "Khuya rồi mà đầu vẫn chưa chịu ngủ",
  introText: "Chạm vào một suy nghĩ để đọc. Đọc xong thì nó tan đi.",
  endBtn: "Ngồi yên một chút",
  endTitle: "Yên rồi",
  endText: "Cảm ơn bạn đã ngồi nghe. Trong đầu Nam nhẹ hơn một chút.",
  leaveBtn: "Tắt đèn bàn, ra ngoài"
};

// Gom nhóm toàn bộ nội dung thành 1 object tổng cho ai muốn tra cứu trực quan
export const CONTENT = {
  contact: CONTACT,
  buildings: D,
  questOrder: QUEST_ORDER,
  questClues: QUEST_CLUES,
  dialogs: DIALOG_COPY,
  toasts: UI_TOASTS,
  ending: ENDING_COPY,
  loadingSteps: LOADING_STEPS,
  outdoor: {
    petLines: PET_LINES,
    petDialogs: PET_DIALOGS,
    pondQuotes: POND_QUOTES,
    pond: POND_COPY,
    secrets: SECRETS
  },
  room: {
    bookQuotes: BOOK_QUOTES,
    todos: NAM_TODOS,
    tvChannels: TV_CHANNELS,
    aquariumLines: AQUARIUM_LINES,
    telescopeQuotes: TELESCOPE_QUOTES,
    telescopeCopy: TELESCOPE_COPY,
    skyWishLines: SKY_WISH_LINES,
    sunsetLines: SUNSET_LINES,
    boardGames: BOARDGAME_COPY,
    arcade: ARCADE_COPY,
    namReactions: NAM_ROOM_REACTIONS
  },
  bar: BAR_CONTENT,
  garden: GARDEN_CONTENT,
  appearance: {
    options: APPEARANCE_OPTIONS,
    defaultPlayer: DEFAULT_APPEARANCE,
    nam: NAM_APPEARANCE
  },
  ambientLabels: AMBIENT_LABELS
};

// ============================================================================
// MỘT NGƯỜI BẠN MÙA ĐÔNG ⛄ (nặn người tuyết cùng Nam, chỉ có trong mùa đông)
// ============================================================================
// Kịch bản: docs/nguoi-tuyet.md. Mùa thường SNOWMAN_COPY là null nên không chữ nào lọt ra.
export const SNOWMAN_COPY = !WINTER ? null : {
  title: "Một người bạn mùa đông",
  guide: "Nam",
  next: "Tiếp",
  skip: "Bỏ qua",
  // Dưới cây thông
  peek: ["Sốp ơi, né xíu!", "…", "Ò, trúng toi :v"],
  hint: "Nặn tuyết cùng Nam ⛄",
  action: "Nặn tuyết",
  resumeAction: "Nặn tiếp",
  inviteLabel: "Nam đứng cạnh cây thông, tay cầm một cục tuyết",
  invite: "Toi tính nặn một bạn đứng trông cây thông.\nSốp làm chung với toi khum?",
  inviteYes: "Chơi luôn",
  inviteNo: "Để lát nữa",
  yes: "Okila, đi theo toi nhá.",
  no: "Ò, toi để cục này ở đây.",
  resume: "Toi giữ phần của sốp đây nè.",
  // Lăn tuyết
  exit: "Về vườn",
  chosen: "Ơ, nó chọn sốp rồi :v",
  yardIntro: "Toi lo phần kiếm cành cây. Sốp lăn phụ toi cục này một đoạn nhá nhá nhá.",
  parts: ["Quả lớn làm đế", "Quả vừa làm thân", "Quả nhỏ làm đầu"],
  ready: ["Ê ê ê, phanh lại sốp ơi :))", "Tay trái dài hơn tay phải xíu. Chắc khum ai để ý đâu.", "Cục này nhẹ mà. Để toi… ờ, sốp đỡ bên kia với."],
  rollHint: "Đẩy quả cầu chạy thêm một đoạn nha.",
  rollAction: "Lăn",
  bring: "Đưa về giữa sân",
  bringAction: "Đưa về",
  resetBall: "Đặt lại vị trí",
  progress: (part, percent) => `${part} · ${percent}%`,
  // Dựng người tuyết
  aim: ["", "Canh cái bụng cho ngay giữa rồi thả xuống nha.", "Còn cái đầu nữa. Từ từ thôi."],
  drop: "Đặt xuống",
  balanced: "Cân ghê! Sốp mát tay thiệt.",
  tilted: "Khoan, để toi đỡ. Nghiêng vậy cũng có dáng mà ha?",
  keep: "Giữ dáng này",
  redo: "Căn lại",
  slipped: ["", "Ê, cái bụng tính đi chơi trước tụi mình kìa :))", "Tìm thấy cái đầu rồi… Ủa khoan, cái này đầu toi :v"],
  help: "Nam đỡ giùm",
  helped: "Toi giữ rồi đó. Sốp thả tay ra đi.",
  // Trang trí
  sceneLabel: "Người tuyết giữa sân, Nam và khách đứng hai bên",
  decorateIntro: "Sốp thấy bạn này hợp đội mũ gì?\nToi đội thử cái nào cũng bị chê hết trơn.",
  decorateStart: "Chọn đồ",
  prevGroup: "Nhóm trước",
  nextGroup: "Nhóm sau",
  random: "Ngẫu nhiên",
  undo: "Hoàn tác",
  done: "Xong rồi",
  groups: [
    { id: "hat", name: "Mũ", items: [["santa", "Noel"], ["cone", "Mũ chóp"], ["cap", "Bóng rổ"], ["crown", "Vương miện"], ["none", "Đầu trần"]] },
    { id: "eyes", name: "Mắt", items: [["happy", "Vui vẻ"], ["sleepy", "Buồn ngủ"], ["dazed", "Ngơ ngác"], ["closed", "Nhắm mắt"]] },
    { id: "nose", name: "Mũi", items: [["carrot", "Cà rốt"], ["pebble", "Viên sỏi"], ["button", "Nút áo"]] },
    { id: "scarf", name: "Khăn", items: [["red", "Đỏ"], ["green", "Xanh lá"], ["yellow", "Vàng"], ["blue", "Xanh biển"]] },
    { id: "arms", name: "Tay", items: [["twigs", "Hai cành cây"], ["wave", "Vẫy chào"], ["hug", "Ôm tim"]] },
    { id: "held", name: "Đồ cầm tay", items: [["coffee", "Ly cà phê"], ["book", "Quyển sách"], ["ball", "Bóng rổ"], ["fish", "Cá nhỏ"], ["none", "Tay trống"]] }
  ],
  // Đặt tên
  nameIntro: "Giờ mà toi gọi “ê người tuyết” thì hơi kỳ.\nSốp đặt tên cho bạn ấy đi.",
  nameLabel: "Tên người tuyết",
  nameCount: (n, max) => `${n}/${max}`,
  nameOk: "Chọn tên này",
  nameDefault: "Bạn Tuyết",
  useDefault: "Dùng tên Bạn Tuyết",
  suggest: "Nam đặt giùm đi",
  suggestions: ["Cục Lạnh", "Bông", "Anh Ba Đá", "Cục Tròn"],
  // Trao trái tim
  heartIntro: "Hình như còn thiếu một thứ.\nSốp thử đặt cái này vào xem.",
  heartHold: "Giữ để trao trái tim",
  heartHolding: "Giữ nguyên nha…",
  heartTap: "Chạm một lần",
  hello: "…\nHê ló sốp :v",
  helloReply: "Ủa, ai dạy bạn ấy nói câu đó vậy?",
  // Khoảng lặng dưới tuyết
  story: [
    "Sốp để ý khum, nãy giờ toi nói suốt.\nMới quen ai toi cũng vậy, lo kiếm chuyện để nói trước.",
    "Mà thân rồi thì toi im re à.\nNgồi cạnh nhau hết cả bài nhạc, chẳng ai nói câu nào, toi vẫn thấy vui.",
    "Nên giờ toi im một xíu nhá."
  ],
  silence: "…",
  silenceLabel: "Tuyết đang rơi. Chạm để nghe tiếp.",
  afterSilence: [["friend", "Nam ơi."], ["nam", "Hửm?"], ["friend", "Im được có ba giây à :v"], ["nam", "Tại bạn gọi toi mà!"]],
  thanks: "Nãy giờ sốp lo lăn tuyết, toi lo kiếm hai cái tay.\nCó người làm cùng thích ghê. Cảm ơn sốp nhá.",
  // Ảnh
  photoTitle: "Ảnh của tụi mình nè!",
  photoNote: "Tải lại trang là bạn tuyết sẽ tan mất. Sốp lưu một tấm trước nhá.",
  showGuest: "Hiện tên của sốp",
  showFriend: "Hiện tên người tuyết",
  save: "Lưu ảnh",
  share: "Chia sẻ",
  toGarden: "Về vườn",
  photoFooter: "Khu vườn của Nam",
  photoLabel: (friend, guest) => `Ảnh ${guest || "khách"}, Nam và ${friend || "người tuyết"} trong sân tuyết.`,
  // Về vườn
  farewell: "Sốp cứ đi dạo đi.\nMình ở đây trông cây thông cho.",
  keepDraft: "Nam giữ phần đang nặn dở cho sốp rồi. Lúc nào rảnh ra cây thông nặn tiếp nha.",
  talkHint: (name) => `Trò chuyện với ${name} ⛄`,
  talkAction: "Trò chuyện",
  talkMore: "Nói thêm câu nữa",
  seePhoto: "Xem lại ảnh",
  stroll: "Đi dạo tiếp",
  // Mỗi người tuyết có 8 câu chung, một câu theo đồ cầm, thêm câu theo mắt và tay nếu có.
  shared: [
    "Sốp thử đứng im một tí coi. Nghe tiếng tuyết rơi khum?",
    "Mình đếm đèn trên cây tới mười hai rồi. Xong mấy cái đèn đổi màu. Đếm lại từ đâu ta?",
    "Mình vừa nghĩ ra một câu chào hay lắm. Sốp tới cái mình quên mất tiêu :v",
    "Lúc lăn mình đi, sốp có bị chóng mặt khum? Mình có.",
    "Sốp cứ kể đi. Mình nghe được cả mấy chuyện chưa biết kể từ đâu.",
    "Hình như mình cao thêm xíu rồi. Tuyết cứ rơi lên đầu mình hoài.",
    "Ở đây gần quán ghê. Mà sốp đoán xem, người tuyết uống được cacao nóng khum?",
    "Chỗ bên cạnh mình còn trống nè. Sốp đứng bao lâu cũng được."
  ],
  own: {
    held: {
      coffee: "Nam dặn đen đá ít ngọt. Mình đứng cạnh ly vậy đủ đá chưa sốp?",
      book: "Mình đang đọc tới đoạn hay thì gió lật mất trang rồi.",
      ball: "Mình muốn úp rổ nhưng hình như mình thiếu chân.",
      fish: "Có một bạn mèo cứ nhìn mình từ nãy đến giờ…",
      none: "Sốp đứng qua bên này xíu đi. Mình muốn nhìn tuyết rơi cùng sốp."
    },
    eyes: { sleepy: "zzz… Ơ sốp vẫn ở đây à?" },
    arms: {
      wave: "Mình vẫy từ nãy tới giờ. Cuối cùng sốp cũng thấy.",
      hug: "Sốp đưa mình có một trái tim thôi. Mình ôm bằng cả hai tay luôn."
    }
  }
};
if (WINTER) FAREWELL_COPY.moments.snowman = () => ["⛄", "Nặn người tuyết cùng Nam."];

// Mùa thường: đè những câu khác mùa đông lên chính các đối tượng ở trên (xem content-green.js).
function overlay(target, patch) {
  for (const [key, value] of Object.entries(patch)) {
    if (value && typeof value === "object" && target[key] && typeof target[key] === "object") overlay(target[key], value);
    else target[key] = value;
  }
}
if (!WINTER) {
  overlay({
    AMBIENT_LABELS, AQUARIUM_LINES, BAR_CATS, BAR_CONVERSATIONS, BAR_DRINKS, BAR_KEEPSAKES,
    BAR_MOODS, BAR_MOOD_TWISTS, BAR_RECEIPT_COPY, BAR_SECRET_DRINKS, BAR_THOUGHTS,
    BAR_WINDOW_QUOTES, BAR_WISHES, BOOK_QUOTES, D, DEFAULT_APPEARANCE, DIALOG_COPY, ENDING_COPY,
    GARDEN_COPY, GARDEN_DISCOVERIES, GARDEN_DREAMS, GARDEN_PLANTS, GARDEN_SEEDS, GARDEN_WALKS,
    LOADING_STEPS, NAM_APPEARANCE, NAM_ROOM_REACTIONS, NAM_TODOS, PET_DIALOGS, POND_COPY,
    POND_QUOTES, QUEST_CLUES, QUEST_CLUE_COPY, SECRETS, SKY_WISH_LINES, SUNSET_LINES,
    TELESCOPE_COPY, TELESCOPE_QUOTES, TV_CHANNELS, UI_TOASTS
  }, greenContent(CONTACT));
  // Đồ Giáng sinh chỉ có trong tủ đồ mùa đông.
  APPEARANCE_OPTIONS.hats = APPEARANCE_OPTIONS.hats.filter((hat) => hat !== "santa" && hat !== "reindeer");
  APPEARANCE_OPTIONS.outfits = APPEARANCE_OPTIONS.outfits.filter(({ id }) => id !== "noel" && id !== "scarf");
}
