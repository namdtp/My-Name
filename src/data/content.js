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
//   9. Ông già Noel bay ngang và 30 lời chúc (SANTA_COPY)
// ============================================================================

export { christmasRecords, christmasPlaylist } from "./christmas.js";

// ============================================================================
// 1. THÔNG TIN CÁ NHÂN & LIÊN HỆ
// ============================================================================
export const CONTACT = {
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
    title: "Hê ló sốp :v",
    // Hai câu đổi theo mùa; html bên dưới dùng chung.
    now: "Sốp đang đứng trong đó đó :3 Mùa này toi phủ thêm tuyết, nhóm lò sưởi rồi dựng một cây thông.",
    guide: "Đánh cờ trên sofa, chơi máy game, cho cá ăn, đổi kênh tivi, mở tủ sách, ngó bảng việc, hoặc rình xe tuần lộc qua kính thiên văn. Thích gì chạm nấy.",
    // again: khách đã ghé nhà trước đó trong lượt này.
    html: (again) => (again ? `
      <p class="tw">Ò, sốp đây rồi. Hôm nay muốn kể gì cho toi nghe khum? Hay hai đứa ngồi đánh cờ một lát?</p>
    ` : `
      <p class="tw">Toi hay bắt chuyện trước. Để sốp đỡ phải nghĩ câu mở đầu, toi kể trước một chuyện nha.</p>
      <div class="item">
        <h3>🌳 Khu vườn của bà</h3>
        <small>Hồi bé toi thích nhất là khu vườn của bà. Có nhiều cây ơi là cây, một căn nhà nhỏ với một cái ao cá. Muốn tìm toi giờ nào trong ngày cũng ra ao thử được.</small>
      </div>
      <div class="item">
        <h3>🎮 Rồi toi tò mò muốn làm game</h3>
        <small>Toi nghĩ ra chỗ đầu tiên mình muốn dựng lại. ${D.home.now}</small>
      </div>
    `) + `
      <div class="item">
        <h3>🧭 Trong phòng có gì chơi?</h3>
        <small>${D.home.guide}</small>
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
  // Các mốc trên bảng chồng lên nhau một phần, nên dùng khoảng thời gian thay cho năm cụ thể.
  board: {
    name: "Bảng thông báo",
    por: "📋",
    title: "Dạo này Nam làm gì?",
    lead: "Phủi lớp tuyết trên bảng đi sốp. Chuyện đi làm của toi nằm hết ở dưới đó.",
    html: () => `
      <p class="tw">${D.board.lead}</p>
      <div class="item">
        <h3>💬 Bốn năm làm UX/CX</h3>
        <small>Toi từng làm UX/CX Executive ở nhiều công ty, tham gia mấy dự án startup lớn nhỏ.</small>
      </div>
      <div class="item">
        <h3>📚 Ba năm trước, bắt đầu học về dữ liệu</h3>
        <small>Toi bắt đầu học từ lúc vẫn còn làm công việc cũ. Học trước vậy đó, rồi chờ một cơ hội để bắt đầu làm thật.</small>
      </div>
      <div class="item">
        <h3>📊 Bây giờ, chuyển sang phân tích dữ liệu</h3>
        <small>Toi nghỉ vì mệt quá rồi. Với lại, toi cũng không còn yêu thích công việc ấy nữa. Giờ cơ hội toi chờ đã tới, toi vừa chuyển sang làm phân tích dữ liệu.</small>
      </div>
      <p>Còn tan làm thì… sốp thấy cái vườn này rồi đó :v</p>
    `
  },
  mail: {
    name: "Hộp thư",
    por: "📮",
    title: "Hê ló sốp :v",
    lead: "Lội tuyết tới tận đây rồi, sốp nhắn toi một câu nha. Lời chúc Giáng sinh cũng được nè.",
    html: () => `
      <p class="tw">${D.mail.lead}</p>
      <p>Chưa nghĩ ra câu nào thì cứ gửi đúng dòng “Hê ló sốp :v” thôi. Phần kiếm chuyện để nói cứ để toi hehe.</p>
      <p>Có chuyện muộn phiền cũng có thể tìm Nam nhé. Cậu muốn kể tới đâu thì kể. Mình sẽ nghe, khi nào cần mình góp ý thì bảo mình.</p>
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
  home:  "Ghé <strong>Nhà của Nam</strong> ở góc trên bên trái, sưởi ấm bên lò lửa rồi chào Nam một tiếng nhé!",
  shop:  "Rẽ sang <strong>Quầy bar</strong> phía trên giữa vườn. Nam mời một ly nóng và một lá Tarot đó!",
  crops: "Xuống góc dưới bên trái thăm <strong>Vườn đam mê</strong>, tưới mầm sương giá và tự gieo một hạt giống mùa đông nhé!",
  board: "Lên góc trên bên phải xem <strong>Bảng thông báo</strong>, coi dạo này Nam làm gì nhé!",
  mail:  "Xuống góc dưới bên phải mở <strong>Hộp thư</strong>, gửi Nam một lời chúc Giáng sinh nhé!"
};

export const QUEST_CLUE_COPY = {
  lastStopPrefix: "Chặng cuối rồi! ",
  lastStopSuffix: " Ghé xong là mở được <strong>Lá Thư Giáng Sinh</strong> đó!",
  completedAll: (safeName) =>
    `🎉 <strong>Đủ 5 góc rồi, ${safeName} ơi!</strong> Đóng khung này là <strong>Lá Thư Giáng Sinh</strong> của Nam mở ra nhé.`
};

// Nội dung hộp thoại Lá Thư Giáng Sinh (Mini-Ending khi ghé đủ 5/5 góc)
export const ENDING_COPY = {
  por: "💌",
  kicker: "Đủ 5/5 góc · Giáng sinh",
  title: "Lá Thư Giáng Sinh Của Nam",
  closeLabel: "Dạo tiếp ❄️",
  toast: "🎄 Đủ 5 góc rồi. Nam có thư gửi sốp nè!",
  filmBtn: "🎞️ Xem lại chuyến ghé hôm nay",
  intro: (safeName) => `Gửi ${safeName}, người vừa đi một vòng vườn,`,
  body: [
    "Cảm ơn cậu đã ghé qua. Mình mong cậu đã có một khoảng thời gian thật vui ở đây.",
    "Hồi bé mình có thể ra ngồi bên ao của bà bất cứ lúc nào trong ngày. Lúc làm lại khu vườn ấy, mình kê hai chiếc ghế dưới một cái ô. Giờ mình thích nghĩ đến chuyện có người tò mò về mình, ghé qua rồi ngồi ở chiếc ghế bên cạnh.",
    "Nếu hôm nay cậu có điều gì cứ nghĩ mãi, thử ghé quầy bar bốc một lá Tarot hoặc vào nhà mở đại một trang sách. Biết đâu có dòng nào đó giống hệt điều cậu đang nghĩ. Còn nếu cậu muốn kể, mình nghe.",
    "Giáng sinh an lành nha. — Nam"
  ],
  meta: (visitorName) => `Cảm ơn ${visitorName} đã ghé 🎄`,
  secretBonusTitle: "🎁 Tái bút (đủ 3/3 bí mật)",
  secretBonusText:
    `Sốp tìm được hết rồi hả? Vậy hai đứa mình có mật khẩu riêng rồi. Nếu có hôm sốp nhắn <strong>“${CONTACT.secretCodeWord}”</strong> qua Instagram, toi sẽ biết sốp đã đi một vòng kỹ cỡ nào hehe.`,
  secretHint: (remaining) =>
    `💡 Còn <strong>${remaining} món lấp lánh</strong> trong vườn. Hôm nào thích đi tìm thì quay lại nha.`
};

// Nhãn hộp thoại chung, Tủ sách & Bảng Todolist
export const DIALOG_COPY = {
  defaultClose: "Đóng",
  homeKicker: "Nam · Nhà của Nam · Giáng sinh",
  homeGreetingTitle: (visitorName) => `Hê ló, ${visitorName} ơi!`,
  nextStepLabel: "Chặng tiếp theo:",
  walkNextBtn: (name, por) => `Đi tới ${name} ${por} →`,
  metaProgress: (visited, secrets) => `Đã ghé ${visited}/5 góc · 🎁 ${secrets}/3 bí mật`,
  bookshelf: {
    kicker: "Tủ sách của Nam · Bên lò sưởi",
    title: "Mở đại một trang",
    meta: "Lật tiếp để đọc cuốn khác",
    translated: (language) => `dịch từ ${language}`,
    nextBtn: "📖 Lấy cuốn khác"
  },
  todolist: {
    kicker: "Mảnh giấy ghim trên bảng",
    title: "Mấy việc của toi",
    meta: (done, total, pct) => `Xong ${done}/${total} việc (${pct}%)`,
    summary: (done, total) => `Đã xong ${done}/${total}`,
    cheerBtn: "🎅 Cổ vũ Nam",
    cheeredBtn: "💛 Đã cổ vũ",
    cheerToast: "💛 Ò, cảm ơn sốp. Được rồi, toi làm tiếp đây hehe."
  }
};

// Thông báo nhanh (Toast) & phản hồi UI toàn trang (ngắn gọn <= 2 dòng trên mobile)
export const UI_TOASTS = {
  welcomeNew: (name) => `🎄 ${name} ơi, toi ở trong căn nhà nhỏ ấy. Ghé chào toi hay đi ngó nghiêng trước đều được.`,
  welcomeBack: (name) => `❄️ Ò, ${name} về chơi rồi kìa :3`,
  profileUpdated: (name) => `🎅 Xong rồi, ${name} ơi!`,
  enterHouse: "🏡 Vô đây cho ấm. Toi ở đây nè, lại gần nói chuyện với toi nha.",
  exitHouse: "❄️ Ra lại vườn tuyết rồi!",
  roomHint: "🧭 Lại gần một món đồ trong phòng rồi chạm vào nha.",
  outdoorHint: (name) => `🧭 Lại gần chỗ có dấu ! một chút nha. Hay ghé thử ${name}?`,
  progressHint: (visited, left, name, por) => `🧭 Đã ghé ${visited}/5 góc (còn ${left}) · Gợi ý: ${name} ${por}`,
  mucKiss: "💋 Chụt! Sốp vừa quay đi là Mực rón rén lại gần, hôn một cái.",
  secretFound: (icon, name, count, note) => `${icon} Nhặt được ${name} · ${count}/3. ${note}`,
  soundOn: "🔊 Đã bật nhạc Giáng sinh 8-bit & tiếng gió đông!",
  soundOff: "🔇 Đã tắt toàn bộ âm thanh",
  soundTip: "🎧 Sốp bật tiếng lên nha, đi dạo có tiếng mới trọn vẹn!",
  ambientToggle: (on, label) => `${on ? "Đã bật" : "Đã tắt"} ${label}`,
  ambientWoke: (label) => `🔊 Đã bật loa & ${label}`,
  ambientNoteMuted: "🔇 Loa đang tắt — chạm bất kỳ âm thanh nào bên trên để bật ngay!",
  ambientNoteActive: "🔊 Đang phát các lớp đang sáng — chạm để bật/tắt từng âm thanh."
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
  previewAlt: "Ảnh PNG vừa tạo",
  closeBtn: "Đóng",
  failed: "Chưa tạo được ảnh, thử lại nhé."
};

export const LOADING_STEPS = {
  reduced: [{ pct: 100, msg: "Mở cổng rồi, mời sốp vào!", delay: 90 }],
  normal: [
    { pct: 24,  msg: "Đang quét tuyết trước cổng…", delay: 140 },
    { pct: 58,  msg: "Đang nhóm lò sưởi…",          delay: 360 },
    { pct: 88,  msg: "Đang tìm Sữa…",               delay: 580 },
    { pct: 100, msg: "À, thấy rồi. Mời sốp vào :v", delay: 760 }
  ]
};

// Lời thoại riêng cho 4 chú mèo trong vườn: Sữa (mèo mướp), Mực (mèo đen), Husky (mèo xám), Xám (mèo vằn nâu)
export const PET_DIALOGS = {
  sua: [
    "Sữa: Meo! Bắt được Sữa khum? Khoan, để Sữa sửa lại cái mũ Noel đã 🎅",
    "Sữa: Sữa là bé đầu tiên Nam nuôi đó. Năm tuổi rồi, vẫn khỏe re, vẫn bày trò đều đều.",
    "Sữa: Cắn yêu một cái nè. Rồi, Sữa chạy đây :))",
    "Sữa: Gọi mà Sữa không quay lại hả? Thử gọi lúc cầm đồ ăn xem.",
    "Sữa: Trong vườn có ba thứ lấp lánh. Sữa biết chỗ hết á ✨"
  ],
  muc: [
    "Mực: Mực là bé thứ hai Nam nuôi. Thử lơ Mực một tí xem 🖤",
    "Mực: Tối xuống chỉ thấy đôi mắt vàng của Mực thôi. Đừng giật mình nha ✨",
    "Mực: Quay đi đi. Mực không có rón rén lại gần đâu…",
    "Mực: Để yên tay đó. Mực ghé má nằm thêm chút nữa 🐾"
  ],
  husky: [
    "Husky: Ừ, mèo đó sốp :v Cặp sừng tuần lộc này là Nam đội cho 🦌",
    "Husky: Qua bên này vuốt nha. Husky đang bận nằm dài.",
    "Husky: Dịch sang một chút nè. Chỗ này nhường sốp đó.",
    "Husky: Sốp đi một vòng rồi hả? Husky cũng vừa trở mình. Ai cũng có vận động :))"
  ],
  xam: [
    "Xám: Meo~ Mình là Xám, bé mèo nhà Thanh nè! Mình nặng tròn 6kg rồi nha, tròn như cục bông gòn biết đi 🐾",
    "Xám: Thanh gửi mình sang chơi trong khu vườn của Nam vài hôm đó. Mình ngoan lắm, chỉ nghịch tuyết với đuổi mấy bóng đèn dây thôi à ✨",
    "Xám: Yếm trắng của mình trông như chiếc khăn choàng Giáng sinh vậy đó 🧣 Còn 6kg thì... là 6kg chắc nịch, đừng hỏi thêm nha 😽",
    "Xám: Mình hay lượn ở góc phía nam vườn, gần Ao cá, nơi tuyết rơi êm nhất. Ngắm cá bơi dưới lớp băng mỏng vui lắm đó 🐟",
    "Xám: Vuốt cằm giúp mình với~ Mình sẽ lon ton đi theo sốp một đoạn, đuôi vằn vẫy vẫy luôn 💕"
  ]
};

// Giữ alias PET_LINES trỏ về Sữa để tương thích ngược
export const PET_LINES = PET_DIALOGS.sua;

// Ao cá phủ tuyết · Chiếc ghế bên cạnh
export const POND_QUOTES = {
  morning: "Sương giá còn đọng trên mép băng kìa.",
  day:     "Có hai cái ghế lận. Sốp ngồi đi.",
  sunset:  "Ném thử một viên vào chỗ nắng hồng xem.",
  night:   "Đèn dây ra soi cùng mình rồi."
};

export const POND_COPY = {
  title: "Ao cá",
  hint: "Ném sỏi xuống Ao cá phủ tuyết",
  action: "Ném sỏi",
  feed: "Cho cá ăn",
  stone: "Ném sỏi",
  sit: "Ngồi",
  // Mỗi câu chỉ hiện một lần trong lượt ghé; sau đó để yên cho tiếng nước.
  firstVisit: "Hồi bé, ra ao của bà thì toi có ba việc để làm. Cho cá ăn, câu cá hoặc ném sỏi.",
  firstFeed: "Ê, cả đám kéo tới ăn kìa!",
  firstStone: "Tõm. Coi vòng tròn chạy tới đâu nha."
};

// 3 vật phẩm bí mật (Easter eggs) rải quanh bản đồ
export const SECRETS = [
  { id: "clover", name: "Cây kẹo gậy",        icon: "🍭", x: 76,  y: 332, color: "#ff5a6a", note: "Sốp tìm thấy trước Sữa luôn!" },
  { id: "star",   name: "Ngôi sao Giáng sinh", icon: "⭐", x: 438, y: 344, color: "#ffe26a", note: "Thì ra sao rơi xuống cạnh ao nhà mình." },
  { id: "key",    name: "Chiếc chuông vàng",   icon: "🔔", x: 588, y: 162, color: "#ffc94d", note: "Toi giấu kỹ vậy mà sốp cũng tìm ra :v" }
];

// ============================================================================
// 4. PHÒNG KHÁCH CỦA NAM (TỦ SÁCH, TODOLIST, TV, BỂ CÁ, KÍNH THIÊN VĂN, CỜ)
// ============================================================================

// Tủ sách của Nam: câu trích từ sách có thật. Thêm câu mới thì chỉ thêm câu đã đối chiếu được nguồn.
// text: câu trích, xuống dòng bằng \n · book, author: sách và tác giả · at: chỗ trong sách, người nói.
// from: có khi câu do tụi mình tự dịch từ bản tiếng nước ngoài, nên có thể khác chữ với sách tiếng Việt đã in.
export const BOOK_QUOTES = [
  { text: "Chỉ những kẻ thực sự dám thì mới có thể bay.", book: "Chuyện con mèo dạy hải âu bay", author: "Luis Sepúlveda" },
  { text: "Thật dễ dàng để chấp nhận và yêu thương một kẻ nào đó giống mình, nhưng để yêu thương ai đó khác mình thực sự rất khó khăn…", book: "Chuyện con mèo dạy hải âu bay", author: "Luis Sepúlveda" },
  { text: "Người ta chỉ nhìn rõ bằng trái tim. Điều cốt yếu thì mắt không thấy được.", book: "Hoàng tử bé", author: "Antoine de Saint-Exupéry", at: "lời con cáo", from: "tiếng Pháp" },
  { text: "Điều làm sa mạc đẹp là nó giấu một cái giếng ở đâu đó…", book: "Hoàng tử bé", author: "Antoine de Saint-Exupéry", at: "lời hoàng tử bé", from: "tiếng Pháp" },
  { text: "Quay về ngày hôm qua cũng chẳng ích gì, vì lúc đó mình là một người khác rồi.", book: "Alice ở xứ sở thần tiên", author: "Lewis Carroll", at: "chương 10, lời Alice", from: "tiếng Anh" },
  { text: "Hãy bắt đầu từ chỗ bắt đầu, rồi đi tiếp cho tới khi hết. Tới đó thì dừng.", book: "Alice ở xứ sở thần tiên", author: "Lewis Carroll", at: "lời Vua Cơ", from: "tiếng Anh" },
  { text: "“Pooh này, sáng ngủ dậy câu đầu tiên cậu tự hỏi mình là gì?”\n“Sáng nay ăn gì?” Pooh nói. “Còn cậu, Piglet?”\n“Mình thì hỏi: hôm nay sẽ có chuyện gì hay ho đây?”\nPooh gật gù. “Thì cũng như nhau mà.”", book: "Winnie-the-Pooh", author: "A. A. Milne", from: "tiếng Anh" },
  { text: "Cháu mừng vì được sống trong một thế giới có những tháng Mười.", book: "Anne tóc đỏ dưới chái nhà xanh", author: "L. M. Montgomery", at: "chương 16, lời Anne", from: "tiếng Anh" },
  { text: "Nghĩ tới ngày mai là một ngày mới tinh, chưa có lỗi lầm nào trong đó, chẳng phải thích lắm sao?", book: "Anne tóc đỏ dưới chái nhà xanh", author: "L. M. Montgomery", at: "lời Anne", from: "tiếng Anh" },
  { text: "Chẳng có gì, tuyệt đối chẳng có gì, đáng làm bằng một nửa việc cứ thế loay hoay chơi với mấy con thuyền.", book: "Gió qua rặng liễu", author: "Kenneth Grahame", at: "chương 1, lời Chuột Nước", from: "tiếng Anh" },
  { text: "Nơi cháu chăm một đóa hồng, cháu ơi,\nthì cây gai chẳng mọc lên được.", book: "Khu vườn bí mật", author: "Frances Hodgson Burnett", at: "chương 27", from: "tiếng Anh" },
  { text: "Chẳng nơi nào bằng nhà mình.", book: "Phù thủy xứ Oz", author: "L. Frank Baum", at: "chương 4, lời Dorothy", from: "tiếng Anh" },
  { text: "Cậu đã là bạn của tớ. Riêng điều đó thôi đã là một điều lớn lao rồi.", book: "Charlotte và Wilbur", author: "E. B. White", at: "chương 21, lời Charlotte", from: "tiếng Anh" },
  { text: "Em thật là một cô bé ngoan.", book: "Totto-chan bên cửa sổ", author: "Kuroyanagi Tetsuko", at: "lời thầy hiệu trưởng Kobayashi" },
  { text: "Ở đời mà có thói hung hăng bậy bạ, có óc mà không biết nghĩ, sớm muộn rồi cũng mang vạ vào mình đấy!", book: "Dế Mèn phiêu lưu ký", author: "Tô Hoài", at: "lời Dế Choắt" },
  { text: "Có hai con mèo ngồi bên cửa sổ\nMột con ngồi yên, một con đổi chỗ…", book: "Có hai con mèo ngồi bên cửa sổ", author: "Nguyễn Nhật Ánh" },
  { text: "Tôi viết cuốn sách này không dành cho trẻ em. Tôi viết cho những ai từng là trẻ em.", book: "Cho tôi xin một vé đi tuổi thơ", author: "Nguyễn Nhật Ánh", at: "bìa sau" },
  { text: "Chính thời gian cậu đã bỏ ra cho bông hồng của cậu làm cho nó quan trọng đến thế.", book: "Hoàng tử bé", author: "Antoine de Saint-Exupéry", at: "chương 21, lời con cáo", from: "tiếng Pháp" },
  { text: "Cậu mãi mãi có trách nhiệm với những gì cậu đã thuần hóa.", book: "Hoàng tử bé", author: "Antoine de Saint-Exupéry", at: "chương 21, lời con cáo", from: "tiếng Pháp" },
  { text: "Nếu cậu đến lúc bốn giờ chiều chẳng hạn, thì từ ba giờ mình đã bắt đầu thấy vui rồi.", book: "Hoàng tử bé", author: "Antoine de Saint-Exupéry", at: "chương 21, lời con cáo", from: "tiếng Pháp" },
  { text: "Người lớn nào lúc đầu cũng từng là trẻ con. Nhưng ít ai trong số họ còn nhớ điều đó.", book: "Hoàng tử bé", author: "Antoine de Saint-Exupéry", at: "lời đề tặng", from: "tiếng Pháp" },
  { text: "Riêng chú, chú sẽ có những ngôi sao biết cười.", book: "Hoàng tử bé", author: "Antoine de Saint-Exupéry", at: "chương 26, lời hoàng tử bé", from: "tiếng Pháp" },
  { text: "Tôi là một đứa trẻ người ta nhặt được.", book: "Không gia đình", author: "Hector Malot", at: "câu mở đầu" },
  { text: "Chao ôi! Đối với những người ở quanh ta, nếu ta không cố tìm mà hiểu họ, thì ta chỉ thấy họ gàn dở, ngu ngốc, bần tiện, xấu xa, bỉ ổi…", book: "Lão Hạc", author: "Nam Cao", at: "lời ông giáo" },
  { text: "Con đường này tôi đã quen đi lại lắm lần, nhưng lần này tự nhiên thấy lạ.", book: "Quê mẹ", author: "Thanh Tịnh", at: "truyện Tôi đi học" },
  { text: "Thiện căn ở tại lòng ta\nChữ tâm kia mới bằng ba chữ tài.", book: "Truyện Kiều", author: "Nguyễn Du", at: "câu 3251–3252" },
  { text: "Góc sân nho nhỏ mới xây\nChiều chiều em đứng nơi này em trông", book: "Góc sân và khoảng trời", author: "Trần Đăng Khoa" },
  { text: "Mỗi bông hoa là một món quà nhỏ, một vườn hoa là một món quà lớn.", book: "Vừa nhắm mắt vừa mở cửa sổ", author: "Nguyễn Ngọc Thuần" },
  { text: "Sách là vũ khí của con, lớp học là đội quân của con, chiến trường là cả trái đất.", book: "Những tấm lòng cao cả", author: "Edmondo De Amicis", at: "thư của bố", from: "tiếng Ý" },
  { text: "Đừng mải đắm trong những giấc mơ mà quên mất phải sống.", book: "Harry Potter và Hòn đá Phù thủy", author: "J. K. Rowling", at: "chương 12, lời cụ Dumbledore", from: "tiếng Anh" },
  { text: "Đứng lên chống lại kẻ thù cần rất nhiều can đảm, nhưng đứng lên trước bạn bè mình cũng cần can đảm chẳng kém.", book: "Harry Potter và Hòn đá Phù thủy", author: "J. K. Rowling", at: "chương 17, lời cụ Dumbledore", from: "tiếng Anh" },
  { text: "Chính những lựa chọn cho thấy ta thật sự là ai, Harry à, hơn hẳn những gì ta có thể làm.", book: "Harry Potter và Phòng chứa Bí mật", author: "J. K. Rowling", at: "chương 18, lời cụ Dumbledore", from: "tiếng Anh" },
  { text: "Người ta sinh ra là gì không quan trọng, quan trọng là họ lớn lên thành người thế nào.", book: "Harry Potter và Chiếc cốc lửa", author: "J. K. Rowling", at: "chương 36, lời cụ Dumbledore", from: "tiếng Anh" },
  { text: "Dĩ nhiên là nó đang diễn ra trong đầu con, Harry à, nhưng cớ gì điều đó lại có nghĩa là nó không thật?", book: "Harry Potter và Bảo bối Tử thần", author: "J. K. Rowling", at: "chương 35, lời cụ Dumbledore", from: "tiếng Anh" },
  { text: "Mọi đứa trẻ, trừ một đứa, đều lớn lên.", book: "Peter Pan", author: "J. M. Barrie", at: "câu mở đầu", from: "tiếng Anh" },
  { text: "Nếu nhiều người trong chúng ta quý miếng ăn, niềm vui và tiếng hát hơn vàng cất trong kho, thế giới này hẳn đã vui hơn.", book: "Anh chàng Hobbit", author: "J. R. R. Tolkien", at: "chương 18, lời Thorin", from: "tiếng Anh" },
  { text: "Không phải ai lang thang cũng là kẻ lạc đường.", book: "Chúa tể những chiếc nhẫn", author: "J. R. R. Tolkien", at: "quyển 1, chương 10", from: "tiếng Anh" },
  { text: "Điều duy nhất ta phải quyết định là làm gì với quãng thời gian được trao cho mình.", book: "Chúa tể những chiếc nhẫn", author: "J. R. R. Tolkien", at: "quyển 1, chương 2, lời Gandalf", from: "tiếng Anh" },
  { text: "Nhưng rồi một ngày con sẽ đủ lớn để lại bắt đầu đọc truyện cổ tích.", book: "Sư tử, Phù thủy và Tủ quần áo", author: "C. S. Lewis", at: "lời đề tặng", from: "tiếng Anh" },
  { text: "Mình là ai hay trông ra sao cũng chẳng quan trọng, miễn là có người thương mình.", book: "Phù thủy, phù thủy", author: "Roald Dahl", at: "lời cậu bé", from: "tiếng Anh" },
  { text: "Con không sợ bão, vì con đang học cách lái con thuyền của mình.", book: "Những người phụ nữ nhỏ bé", author: "Louisa May Alcott", at: "chương 44, lời Amy", from: "tiếng Anh" },
  { text: "Công việc là bất cứ thứ gì ta buộc phải làm, còn trò chơi là bất cứ thứ gì ta không buộc phải làm.", book: "Những cuộc phiêu lưu của Tom Sawyer", author: "Mark Twain", at: "chương 2", from: "tiếng Anh" },
  { text: "Con người có thể bị hủy diệt, nhưng không thể bị đánh bại.", book: "Ông già và biển cả", author: "Ernest Hemingway", at: "lời ông lão Santiago", from: "tiếng Anh" },
  { text: "Con sẽ chẳng bao giờ thật sự hiểu một người cho tới khi con nhìn mọi chuyện từ phía người đó.", book: "Giết con chim nhại", author: "Harper Lee", at: "chương 3, lời bố Atticus", from: "tiếng Anh" },
  { text: "Sinh ra trong ổ vịt cũng chẳng sao, miễn là nở ra từ một quả trứng thiên nga.", book: "Vịt con xấu xí", author: "Hans Christian Andersen", from: "bản tiếng Anh" },
  { text: "Sức mạnh của Bầy là con Sói, và sức mạnh của Sói là cả Bầy.", book: "Chuyện rừng xanh, tập hai", author: "Rudyard Kipling", at: "bài Luật Rừng", from: "tiếng Anh" },
  { text: "Biển là tất cả! Nó phủ bảy phần mười địa cầu.", book: "Hai vạn dặm dưới biển", author: "Jules Verne", at: "lời thuyền trưởng Nemo", from: "tiếng Pháp" },
  { text: "Nếu mình là công chúa trong bộ đồ rách rưới, thì mình vẫn có thể là công chúa ở bên trong.", book: "Công chúa nhỏ", author: "Frances Hodgson Burnett", at: "chương 11, lời Sara", from: "tiếng Anh" },
  { text: "Hồi còn là con rối, mình buồn cười thật! Và giờ mình vui biết bao, vì đã thành một cậu bé thật sự!", book: "Pinocchio", author: "Carlo Collodi", at: "chương 36", from: "bản tiếng Anh" },
  { text: "Em không phải là chim, và chẳng tấm lưới nào giăng bẫy được em.", book: "Jane Eyre", author: "Charlotte Brontë", at: "chương 23, lời Jane", from: "tiếng Anh" },
  { text: "Trong mọi chiến binh, mạnh nhất là hai vị này: Thời gian và Kiên nhẫn.", book: "Chiến tranh và hòa bình", author: "Lev Tolstoy", at: "lời Kutuzov", from: "bản tiếng Anh" },
  { text: "Khi cậu muốn một điều gì, cả vũ trụ sẽ hợp sức giúp cậu đạt được nó.", book: "Nhà giả kim", author: "Paulo Coelho", from: "bản tiếng Anh" }
];

// Tấm bảng Todolist Giáng sinh của Nam treo tường trong phòng khách
export const NAM_TODOS = [
  { done: true,  text: "Dựng lại khu vườn của bà bằng pixel." },
  { done: true,  text: "Kê hai chiếc ghế cách ao một khoảng vừa đủ." },
  { done: true,  text: "Dọn chỗ cho người thứ hai ngồi đánh cờ." },
  { done: false, text: "Học thêm một trò hay ho để đưa vào vườn." },
  { done: false, text: "Đi tiếp cho đầy bản đồ Việt Nam." },
  { done: false, text: "Tập viết ra những chuyện lâu nay chỉ nghĩ trong đầu." }
];
if (WINTER) NAM_TODOS.splice(3, 0, { done: true, text: "Phủ tuyết, nhóm lò sưởi, dựng cây thông cho Giáng sinh 🎄" });

// 3 kênh TV trong phòng khách của Nam
export const TV_CHANNELS = [
  {
    id: "t1",
    name: "Kênh 1 · Đếm ngược Giáng sinh",
    desc: "Khoan đổi kênh sốp ơi, cây thông lớn sắp bật đèn rồi mà!",
    glowRgb: "235, 92, 108"
  },
  {
    id: "bears",
    name: "Kênh 2 · Ba chú gấu đón Giáng sinh",
    desc: "Ba anh em đi đâu cũng đi chung, đặt ngôi sao lên cây cũng phải đứng chồng lên nhau. Coi thêm tập nữa nha?",
    glowRgb: "126, 212, 245"
  },
  {
    id: "sesame",
    name: "Kênh 3 · Nướng bánh quy gừng cho đêm Noel",
    desc: "Toi định coi thử một phút. Giờ toi cũng muốn biết mẻ bánh này có kịp Noel khum :v",
    glowRgb: "255, 206, 102"
  }
];

// Câu tương tác cho cá ăn ở bể cá thủy sinh
export const AQUARIUM_LINES = [
  "🐠 Ê, con ở xa nhất cũng bơi lại rồi!",
  "🫧 Sốp thấy cái miệng bé xíu kia khum?",
  "🐟 Có con cứ bơi vòng quanh quả châu hoài. Chắc tưởng có bạn mới :v"
];

// Kính thiên văn trong nhà Nam (ban ngày ngắm góc hoàng hôn tuyết phủ, ban đêm ngắm sao và rình xe tuần lộc)
export const TELESCOPE_QUOTES = {
  morning: "Giờ mà có ly đen đá ít ngọt rồi ra phơi nắng thì hết ý.",
  day:     "Nằm nhìn mây một hồi, toi quên mất lúc đầu định tìm hình gì.",
  sunset:  "Khoan đi. Chỗ màu cam kia đang đổi sang hồng kìa.",
  night:   "Toi rình xe tuần lộc nãy giờ. Sốp nhìn phụ toi chỗ mặt trăng xíu."
};

export const TELESCOPE_COPY = {
  daySub: "Ban ngày · Hoàng hôn trên núi tuyết",
  nightSub: "Ban đêm · Ngắm sao và rình xe tuần lộc",
  dayHint: "Chạm vào bầu trời để gọi đàn chim",
  nightHint: "Chạm vào bầu trời để ước một điều",
  dayBtn: "🕊️ Đàn chim",
  nightBtn: "🌠 Sao băng"
};

// Mùa đông, câu ở vị trí này đi cùng cảnh xe tuần lộc bay ngang trăng (src/ui/telescope.js).
export const SLEIGH_LINE = 2;
export const SKY_WISH_LINES = [
  "Nhanh nhanh, ước đi! Toi quay mặt chỗ khác cho :3",
  "Ơ, kịp ước chưa? Còn một ngôi nữa nè.",
  "Ê ê, xe tuần lộc kìa! Sốp có thấy nó bay ngang mặt trăng khum?",
  "Nhìn lâu chút mới thấy trời nhiều sao ghê."
];

export const SUNSET_LINES = [
  "Ơ, nãy sốp có thấy nó bay ngang khum?",
  "Đàn này bay về phía mặt trời kìa.",
  "Con bay sau cùng sắp đuổi kịp rồi.",
  "Tối ghé lại nha, nhìn từ đây thấy cả xe tuần lộc."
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
  score: (win, lose) => `Sốp ${win}–${lose} Nam`,
  chessReplies: [
    "Tới sốp nè.",
    "Toi đi rồi. Sốp tính sao?",
    "Ò, giờ sốp sẽ đi đâu ta?",
    "Sốp cứ nghĩ thong thả nha."
  ],
  caroReplies: [
    "Tới X nè.",
    "Toi đánh O ở đây. Tới sốp.",
    "Sốp đang nhắm hàng nào đấy?",
    "Tới sốp. Toi ngồi canh :v"
  ],
  chess: {
    openNew: "Hôm nay có sốp ngồi bên kia rồi. Để coi toi đánh một bên có khá hơn khum :)) Sốp cầm Trắng, đi trước nha.",
    openResume: "Ván này hai đứa còn dở nè. Đi tiếp nha.",
    switchTo: "Một ván cờ vua với toi khum? Sốp cầm Trắng, đi trước nha.",
    playerWin: "Chiếu hết! Hồi bé kiểu gì toi cũng thắng. Nay thua thiệt rồi :))",
    namWin: "Chiếu hết. Hehe, lần này thắng người khác rồi!",
    drawPlayer: "Hòa. Hai đứa mình ngang cơ. Ván nữa khum?",
    drawNam: "Hòa. Hai đứa mình ngang cơ. Ván nữa khum?",
    playerChecksNam: "Ơ, chiếu toi luôn. Từ từ, để toi tính…",
    namThinking: "Từ từ, để toi tính…",
    namChecksPlayer: "Chiếu! Sốp coi chừng Vua nha.",
    namCaptures: (pieceName) => `Toi ăn quân ${pieceName} này nha. Tới sốp.`,
    undo: "Rồi, sốp đi lại nước vừa rồi nha.",
    reset: "Bàn mới rồi nè. Sốp cầm Trắng, đi trước nha.",
    // Bí mật nhỏ: Nam kể sau khi hai người đánh xong ván cờ vua thứ `taleAfter`
    taleAfter: 2,
    tale: [
      "Hai ván rồi, kể sốp nghe cái này nha. Thật ra toi nghỉ chơi cờ lâu lắm rồi.",
      "Nhưng vì thích một cô gái, toi dành hẳn một tháng học chơi lại từ đầu :))",
      "Khai cuộc toi thích thì thường đi Mã bên trái trước."
    ],
    taleAgain: "Ván nữa nha",
    statusWin: "🎉 Sốp thắng (Chiếu hết)",
    statusLose: "🏆 Nam thắng (Chiếu hết)",
    statusDraw: "🤝 Hòa cờ",
    statusWait: "🤔 Nam đang tính…",
    statusCheckPlayer: "⚠️ Sốp đang bị chiếu!",
    statusCheckNam: "⚡ Nam đang bị chiếu!",
    statusTurnPlayer: "⬜ Tới lượt sốp (Trắng)",
    statusTurnNam: "⬛ Tới lượt Nam (Đen)"
  },
  caro: {
    openNew: "Một ván caro với toi khum? Đủ 5 quân liền nhau là thắng. Sốp đánh X, toi đánh O.",
    openResume: "Ván caro này hai đứa còn dở nè. Đánh tiếp nha.",
    switchTo: "Đổi qua caro nha. Đủ 5 quân liền nhau là thắng. Sốp đánh X, toi đánh O.",
    playerWin: "Ủa, nguyên một hàng từ bao giờ vậy sốp?",
    namWin: "Toi nối được rồi nè hehe.",
    drawPlayer: "Hết ô rồi. Hòa nha sốp.",
    drawNam: "Hết ô rồi. Hòa nha sốp.",
    namThinking: "Để toi ngó đường chéo cái…",
    undo: "Rồi, sốp đánh lại nước vừa rồi nha.",
    reset: "Bàn mới rồi nè. Sốp đánh X trước nha.",
    statusWin: "🎉 Sốp thắng, 5 quân liền!",
    statusLose: "🏆 Nam thắng, 5 quân liền",
    statusDraw: "🤝 Hết ô, hòa",
    statusWait: "🤔 Nam đang ngó bàn…",
    statusTurnPlayer: "✕ Tới lượt sốp (X)"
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
    intro: "Hôm nay toi rảnh. Mà đã đặt lịch chơi game thì toi cũng tập trung hết sức nhá nhá nhá :v Xoay và xếp khối cho kín hàng để ghi điểm nha.",
    playing: "Bấm nút bên dưới hoặc vuốt trên bàn chơi để di chuyển và xoay khối nha.",
    paused: "Đang tạm dừng. Nghỉ tay một nhịp rồi chơi tiếp nhé.",
    over: (score, best) =>
      score > 0 && score >= best
        ? `🎉 Kỷ lục mới! ${score} điểm. Sốp cũng tập trung dữ ha :))`
        : `Hết chỗ rồi! Sốp được ${score} điểm (Kỷ lục: ${best}).`
  },
  mole: {
    intro: "Chuột ló đầu ở ô nào, chạm ngay ô đó. 30 giây thôi: chuột nâu +10, chuột vàng +30, bom -15 🐹",
    playing: "Đập trúng liên tiếp để bật Combo ×2, ×3. Coi chừng bom đỏ!",
    paused: "Đang tạm dừng. Bấm Tiếp tục để đập chuột tiếp nhé.",
    over: (score, best, hits) =>
      score > 0 && score >= best
        ? `🏆 Kỷ lục mới! ${score} điểm (${hits} cú trúng). Sốp cũng tập trung dữ ha :))`
        : `Hết giờ! Sốp được ${score} điểm với ${hits} cú trúng (Kỷ lục: ${best}).`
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
    title: "Hai ly khác nhau",
    color: "#692f27",
    glass: "mug",
    recipe: "Hâm sữa, khuấy cacao thật mịn rồi thả vài viên marshmallow…",
    story: "Ly cacao này là của sốp. Còn ly đen đá ít ngọt kế bên là của toi. Sốp biết một ngày thiệt là đã của toi bắt đầu thế nào khum?",
    answers: [
      ["Bằng ly cà phê đó?", "Suýt đúng. Phải ngủ một giấc thiệt ngon đã. Dậy ăn món gì ngon, uống ly này, xong đi phơi nắng. Rồi, hạnh phúc :3"],
      ["Cho toi ngủ tiếp đi", "Okila. Vậy là sốp đang làm rất tốt phần đầu tiên rồi đó. zzz"]
    ],
    note: "Ly bên trái của sốp. Ly ít ngọt của toi."
  },
  {
    id: "matcha-bac-ha",
    brew: "milk", // kiểu âm thanh pha chế
    name: "Latte matcha bạc hà",
    title: "Một ngày rất bận",
    color: "#74a245",
    glass: "round",
    recipe: "Đánh tan matcha, rót lên sữa ấm rồi thêm si-rô bạc hà…",
    story: "Có hôm toi rảnh nguyên ngày mà vẫn tập trung cao độ từ đầu tới cuối. Sốp đoán hôm đó toi làm gì?",
    answers: [
      ["Nghiên cứu gì đấy?", "Cũng có hôm vậy. Đang chơi lại tò mò người ta làm game kiểu gì. Rồi ngồi mò luôn. Cái vườn này là một phần câu trả lời đó."],
      ["Chơi game chứ gì :v", "Ủa, ai khai? :)) Toi nghĩ đã dành hẳn một ngày để chơi thì phải chơi cho đã chứ."]
    ],
    note: "Hôm nay có hẹn với một ngày rảnh."
  },
  {
    id: "soda-nam-viet-quat",
    brew: "shake", // kiểu âm thanh pha chế
    name: "Soda nam việt quất",
    title: "Ai ghi điểm cuối?",
    color: "#c0304a",
    glass: "tall",
    recipe: "Nam việt quất, đá, rồi tới soda. Coi chừng bọt trào!",
    story: "Hồi toi chơi bóng rổ, có lúc cả sân như nín thở chờ đúng một người ném. Mà hỏi toi trận đội mình thắng, ai ghi điểm cuối thì… toi chịu :))",
    answers: [
      ["Vậy Nam nhớ gì?", "Nhớ tụi toi đã cố hết sức. Từng đứa một. Rồi cả đội thắng. Kể lại tới khúc “tụi toi thắng” vẫn thấy vui ghê."],
      ["Sao lại mê bóng rổ?", "Được chạy nhảy thoải mái nè. Có lúc cả đội trông vào quyết định của toi. Rồi có lúc điều hay nhất toi làm được là chuyền cho đứa bên cạnh."]
    ],
    note: "Cụng ly một cái cho cả đội!"
  },
  {
    // Ý "thân rồi thì im re" đã kể trong sân tuyết, nên ly này mở bằng câu khác.
    id: "eggnog",
    brew: "shake", // kiểu âm thanh pha chế
    name: "Eggnog sữa trứng quế",
    title: "Ngồi cạnh thôi",
    color: "#e8c97a",
    glass: "mug",
    recipe: "Đánh sữa trứng ấm với vani, rắc bột quế. Nóng đấy, cầm quai nha…",
    story: "Ly này cầm cho ấm tay cái đã. Hôm nay sốp muốn nói chuyện, hay mình cứ ngồi cạnh nhau vậy thôi?",
    answers: [
      ["Nói chuyện đi", "Toi tò mò muốn biết hôm nay sốp đi đâu, gặp ai, có gì hay ho. Kể đi, toi hóng hehe."],
      ["Ngồi yên vậy nha", "Ừ, mình ngồi vậy ha. Lúc nào cậu muốn kể thì mình nghe. Cần mình góp ý, cậu cứ nói nhé."]
    ],
    note: "Cứ ngồi cho tới khi ly vừa ấm tay."
  },
  {
    id: "vang-nong-tao-que",
    brew: "tea", // kiểu âm thanh pha chế
    name: "Vang nóng táo quế",
    title: "Tối nay nghe gì?",
    color: "#8a2a3c",
    glass: "stem",
    recipe: "Đun nước ép nho đỏ với táo, quế, đinh hương và vỏ cam (không cồn)…",
    story: "Toi nghe đủ thứ nhạc. Nhưng mấy hôm trong đầu có nhiều chuyện chạy qua chạy lại, toi hay tìm jazz.",
    answers: [
      ["Nam nghĩ gì thế?", "Ò… nếu kể hết chắc sốp phải phụ toi dọn quầy luôn :)) Có khi toi cũng chưa biết bắt đầu từ chuyện nào."],
      ["Vậy cứ nghe nhạc thôi", "Ừ. Mình thích có người chịu ngồi nghe cùng."]
    ],
    note: "Để dành một khoảng lặng giữa hai bài."
  },
  {
    id: "secret-slot",
    name: "Ô bí mật",
    title: "Nam chọn giúp",
    color: "#8f67d6",
    glass: "stem",
    secretSlot: true,
    surprise: true
  }
];

export const BAR_MOODS = [
  ["Vui lắm!",         "Ò, thế phải có tiếng cụng ly rồi. Một, hai, ba…", 2, "happy"],
  ["Hơi mệt",          "Sốp ngồi nghỉ đi. Để toi pha cái gì ấm ấm cho cầm.", 3, "tired"],
  ["Nghĩ hơi nhiều",   "Toi biết cảm giác ấy. Muốn ngồi đây một lát khum?", 4, "thoughtful"],
  ["Ghé ngó thôi",     "Ngó thoải mái hehe. Ưng món nào thì chỉ toi nha.", 1, "curious"]
];

export const BAR_MOOD_TWISTS = {
  happy:      "Thêm đá bi mát lạnh và chút vụn kẹo gậy lấp lánh cho hợp một ngày vui.",
  tired:      "Giảm ngọt, hâm thật ấm và đánh lớp bọt thật êm cho dễ uống.",
  thoughtful: "Thêm thanh quế và viên đá lớn tan chậm, để vị dịu dần khi ngồi lâu.",
  curious:    "Thêm chút topping lạ miệng ngoài thực đơn cho khách ghé ngó."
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
    craft: "Pha espresso với cacao đậm, nhỏ vài giọt si-rô bạc hà, phủ kem bông thật dày rồi rắc vụn kẹo gậy.",
    recipe: "Rót espresso vào cacao nóng, thêm si-rô bạc hà rồi phủ kem bông và vụn kẹo gậy…",
    story: "Ly này toi để dành cho người đang có chuyện vui. Hôm nay sốp vui vì chuyện gì thế?",
    answers: [
      ["Chuyện nhỏ thôi mà vui", "Chuyện vui bé xíu cũng tính chứ. Cụng ly cái đã!"],
      ["Vừa xong việc lớn", "Đỉnh! Thế thì ngồi đây nghỉ xả hơi một lát rồi đi tiếp nha."]
    ],
    note: "Mong niềm vui hôm nay ở lại suốt mùa Giáng sinh."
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
    craft: "Dầm dâu chín vừa đủ ngọt rồi rót soda lạnh thật dứt khoát, nâng ly lên là nghe tiếng bọt tí tách.",
    recipe: "Dầm nhẹ dâu chín, thả lá bạc hà vỗ thơm rồi châm soda mát lạnh…",
    story: "Giờ mà được cầm ly này đi dạo một vòng thì sốp chọn đi đâu?",
    answers: [
      ["Ra khu chợ Noel", "Quá chuẩn bài! Vừa đi chậm vừa ngó đèn, chẳng cần nói gì nhiều."],
      ["Lượn quanh phố cổ", "Rẽ đại một con hẻm nha. Biết đâu gặp nhà nào giăng đèn xinh."]
    ],
    note: "Đi chậm thôi, còn ngắm đèn nữa."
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
    craft: "Giảm bớt cà phê cho đỡ gắt, hòa si-rô bánh gừng với sữa tươi hâm êm rồi thả marshmallow.",
    recipe: "Rót sữa ấm, thêm một chút cà phê phin, si-rô gừng quế rồi thả marshmallow…",
    story: "Ly này nhiều sữa, ít cà phê thôi. Toi pha cho sốp uống từ từ.",
    answers: [
      ["Đúng thứ mình đang cần", "Vậy nhấp một ngụm rồi tựa lưng xuống đi. Ở đây không có gì phải vội."],
      ["Tối nay mình ngủ sớm", "Hoan hô! Tắt màn hình sớm một bữa, mai dậy ăn món gì ngon nha."]
    ],
    note: "Hôm nay cậu cố gắng nhiều rồi. Nghỉ một nhịp nha."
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
    craft: "Ủ trà nóng chậm hơn một nhịp với táo và thanh quế nhỏ, thêm thìa mật ong dịu cổ.",
    recipe: "Hãm trà táo với thanh quế thơm, rưới mật ong rồi thả hai viên marshmallow…",
    story: "Sốp ngửi thấy mùi quế chưa? Lúc mệt, sốp hay nạp lại pin kiểu gì?",
    answers: [
      ["Trùm chăn xem phim Giáng sinh", "Nhất là phim cũ đã thuộc lời thoại ha. Đoạn nào cũng biết trước mà vẫn coi."],
      ["Tắt thông báo một lúc", "Ừ, có góc riêng ngồi một mình một lát cũng đã lắm."]
    ],
    note: "Mang chút ấm này về tới tận cửa nhà nha."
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
    craft: "Rót nước hoa đậu biếc chậm qua đá lớn rồi nhỏ ba giọt chanh cho ly chuyển từ xanh đêm sang tím.",
    recipe: "Hãm hoa đậu biếc xanh thẫm, rót nhẹ qua đá rồi nhỏ vài giọt chanh tươi…",
    story: "Sốp nhìn kìa, nhỏ có ba giọt chanh mà cả ly đổi màu. Đợi nó loang hết rồi hãy uống nha.",
    answers: [
      ["Chờ thêm chút cũng tốt", "Ừ. Có chuyện để qua một giấc ngủ rồi đọc lại, tự nhiên thấy khác."],
      ["Mình hay suy nghĩ nhiều", "Toi cũng vậy nè. Hai đứa ngồi nghĩ chung cho đỡ ồn."]
    ],
    note: "Mong tối nay đầu óc cậu nhẹ đi một chút."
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
    craft: "Ủ lạnh 14 tiếng cho vị mượt không chát, vặn nhẹ vỏ cam lên miệng ly rồi cắm thanh quế cho thơm.",
    recipe: "Rót cà phê ủ lạnh qua viên đá lớn, xoắn nhẹ lát vỏ cam lên vành ly rồi thêm thanh quế…",
    story: "Ly này uống nhanh là phí lắm. Từ từ mới thấy mùi cam. Tối nay sốp có vội đi đâu khum?",
    answers: [
      ["Không, cứ từ từ", "Okila, vậy ngồi. Đá lớn lâu tan lắm."],
      ["Đang nghĩ dở một chuyện", "Lấy giấy viết ra thử xem. Toi cũng đang tập vậy đó."]
    ],
    note: "Chuyện đang nghĩ dở, mai nghĩ tiếp cũng được."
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
    craft: "Ủ trà đen thơm, pha sữa vừa ngậy, múc thêm muỗng trân châu đường đen rồi rưới caramel và rắc chút quế.",
    recipe: "Múc trân châu đường đen vào đáy ly, rót trà sữa rồi phủ bọt caramel và bột quế…",
    story: "Toi giấu món này sau quầy, biết kiểu gì cũng có người tò mò bấm trúng. Đi tới giờ, sốp thấy trong vườn có gì vui nhất?",
    answers: [
      ["Mấy bé mèo ngoài vườn", "Bốn đứa nó nghe vậy là sướng rơn luôn đó! Lát ra vườn nhớ vuốt thêm mấy cái nha."],
      ["Mấy góc nhỏ giấu kỹ", "Chịu ngó kỹ ghê. Ngoài kia có ba món lấp lánh, còn thiếu thì kiếm tiếp đi sốp."]
    ],
    note: "Tò mò đúng chỗ rồi đó."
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
    craft: "Đánh bọt sữa thật bông trên nền cacao trắng và si-rô vani, trông như một người tuyết nhỏ ngồi trong ly.",
    recipe: "Rót cacao trắng ấm cùng chút vani, phủ lớp bọt bông rồi rắc đường kết tinh…",
    story: "Mỗi khách ghé là một ly khác nhau, toi lỡ hứa vậy rồi. Giờ nghĩ tên món mới mệt nè :v",
    answers: [
      ["Cho mình làm khách quen", "Chốt kèo luôn! Ghế giữa này của sốp, lần sau ghé cứ ngồi xuống."],
      ["Đặt tên giùm Nam nha", "Đặt đi, đặt đi. Toi ghi vô sổ liền."]
    ],
    note: "Ly này chỉ có một, vì toi quên công thức rồi."
  }
];

export const BAR_CONVERSATIONS = [
  {
    title: "Đi đâu cũng thích",
    story: "Đố sốp, tới một nơi lạ thì toi làm gì?",
    answers: [
      ["Đi ăn trước chứ gì", "Đi bộ, kiếm gì ăn, ngồi nhìn mọi người mở hàng, chạy xe, đi làm. Nhìn một nơi cứ thế vận hành, còn mình thì tan vào đó."],
      ["Lên lịch kín cả ngày", "Chắc mỗi nơi phải chừa ra một buổi chẳng lên kế hoạch gì, để còn đi lang thang hehe."]
    ]
  },
  {
    title: "Nam của bây giờ",
    story: "Có một thời gian toi cứ nghĩ mãi về chuyện người khác nhìn mình thế nào.",
    answers: [
      ["Giờ còn nghĩ khum?", "Lâu lâu vẫn nghĩ, hơi đần đần :v Mà so với toi hồi trước thì tiến bộ nhiều rồi đó."],
      ["Toi thấy Nam ổn mà", "Ò, cảm ơn sốp hehe. Có vài điều toi muốn người ta nhận ra qua những việc toi làm thôi."]
    ]
  },
  {
    title: "Đi “vượt sướng”",
    story: "Toi hay đùa là mình đi “vượt sướng”. Lớn lên được thương, được lo, nhiều lựa chọn có người sắp sẵn.",
    answers: [
      ["Sướng quá còn gì", "Sướng thiệt mà :)) Cho tới lúc toi phải tự chọn đường đi. Hồi đi xa, toi học được khá nhiều điều."],
      ["Giờ tự lo được chưa?", "Được chứ. Sốp coi, ly này toi tự pha nè :v"]
    ]
  }
];

export const BAR_KEEPSAKES = {
  photo: [
    "Ảnh cuối phố",
    "Toi thích cái bóng vừa ra khỏi khung hình kia. Sốp đoán người ta đang đi đâu?"
  ],
  journal: [
    "Trang sổ gấp góc",
    "Ghi cho ngày mai. Nếu có chuyện còn đang nói dở, nhớ quay lại nói cho xong."
  ]
};

export const BAR_WISHES = [
  "Mong tối nay sốp ngủ một giấc thiệt ngon.",
  "Chúc sốp mai thức dậy có món mình thích để ăn.",
  "Chúc sốp kiếm được một góc nắng vừa ý."
];

export const BAR_THOUGHTS = [
  "Toi thích có một góc riêng. Thân mấy thì thỉnh thoảng toi vẫn muốn ngồi ở đó một mình.",
  "Vặn trúng tần số của Nam rồi nè. Mà toi quên mất định nói gì :v",
  "Nếu hôm nay sốp có chuyện vui bé xíu mà chưa biết khoe với ai, toi hóng."
];

export const BAR_WINDOW_QUOTES = {
  morning: "Kéo ghế qua đây sốp, nắng vừa tới chân nè.",
  day:     "Ngoài kia tuyết rơi hoài. Đá trong ly khỏi lo tan :v",
  sunset:  "Giờ này đi bộ rồi tạt vào đâu ăn chút gì là đẹp.",
  night:   "Từ đây nhìn ra, sốp thấy đèn ở căn nhà nhỏ khum?"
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
    keepsake: ["Sữa", "Sữa hé một mắt. Thấy tay sốp rồi. Cẩn thận nha :v"]
  },
  {
    id: "muc", name: "Mực", pitch: 0.85,
    objectLabel: "Vuốt Mực",
    keepsake: ["Mực", "Mực ghé má vào tay sốp, nằm yên cho vuốt thêm chút nữa."]
  },
  {
    id: "husky", name: "Husky", pitch: 1.16,
    objectLabel: "Vuốt Husky",
    keepsake: ["Husky", "Bé này trầm hơn hai đứa kia. Cứ nằm sát bên mình, nhẹ nhàng vậy thôi."]
  },
  {
    id: "xam", name: "Xám", pitch: 0.97,
    objectLabel: "Vuốt Xám",
    keepsake: ["Xám", "Bé Xám nhà Thanh, 6kg, sang vườn Nam chơi vài hôm. Nằm ườn một cái là hết nửa quầy gỗ."]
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
  welcome: "A, có khách! Kéo ghế lại đây sốp ơi. Hôm nay toi mời một ly, tiện thể kể sốp nghe chút chuyện của toi.",
  sitBtn: "Ngồi xuống",
  sitPrompt: "Hôm nay sốp thấy trong người thế nào?",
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
  moreBtn: "Nghe chuyện khác",
  tarotBtn: "🔮 Bốc bài Tarot",
  tarotReopenBtn: "🔮 Xem / bốc Tarot",
  tarotBeforeLeaveBtn: "🔮 Bốc bài Tarot trước khi về",
  tarotViewBtn: "🔮 Xem lá Tarot",
  topicsTitle: "Ngồi thêm chút ha",
  topicsPrompt: "Sốp muốn nghe chuyện nào? Dấu ✓ là chuyện toi đã kể.",
  exploreTitle: "Ngó quanh quầy",
  explorePrompt: "Sốp chạm thử một món trên quầy đi. Cái radio với cuốn sổ đều có chuyện riêng đấy.",
  viewLabel: "Nam đứng sau quầy gỗ trong ánh đèn vàng",
  journalHeading: "Cho ngày mai",
  radioTitle: "Radio · Tần số của Nam",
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
  recordsPrompt: "Sốp chọn nhạc đi, để toi lo phần nước.",
  recordsToXmas: "🎄 Giáng sinh 8-bit",
  recordsToClassic: "💿 Đĩa khác",
  stopMusicBtn: "⏹ Dừng nhạc",
  nowPlaying: (title) => `Đang phát · ${title}`,
  audioUnsupported: "Trình duyệt này chưa phát được nhạc. Sốp vẫn ngồi nghe toi kể chuyện được nha."
};

// Bộ bài Tarot 22 lá Ẩn Chính (Major Arcana) — mỗi lượt xáo 3 lá riêng biệt cho Lá I / II / III
// kèm 1 thông điệp ngẫu nhiên trong danh sách `messages` của lá đó.
export const BAR_TAROT_COPY = {
  introTitle: "🔮 Bốc một lá Tarot trước khi về",
  introPrompt: (visitor) =>
    `Trước khi rời quầy, Nam có bộ Tarot nhỏ đặt ngay trên quầy gỗ. Giờ ${visitor} hít một hơi thật sâu, nghĩ về điều đang băn khoăn rồi chạm chọn 1 trong 3 lá úp nhé ✨`,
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
    title: "Giữ lại một khoảnh khắc",
    action: "Cầm máy ảnh",
    intro: "Cùng một góc vườn, sáng với chiều trông khác nhau ghê.",
    story: "Toi muốn ghi lại cuộc sống của mình. Có hôm viết được mấy dòng. Có hôm chỉ muốn giữ đúng cái màu nắng lúc ấy thôi. Sốp chọn giúp toi một góc đi."
  },
  {
    name: "Hoa tuyết",
    title: "Một ô màu",
    action: "Vẽ cùng Nam",
    intro: "Sốp đoán coi cần mấy ô màu để vẽ một bông hoa tuyết?",
    story: "Cái vườn này cũng bắt đầu bằng mấy ô màu thôi đó. Giờ sốp vào được rồi, vẽ thêm gì ở đây khum?"
  },
  {
    name: "Cây tầm gửi",
    title: "Đi dạo với toi",
    action: "Đi dạo",
    intro: "Sốp hay làm gì đầu tiên khi tới một nơi lạ?",
    story: "Toi thích đi bộ. Đói thì ghé ăn, mỏi chân kiếm chỗ ngồi, ngó xem một ngày ở đây người ta sống thế nào."
  },
  {
    name: "Cây trạng nguyên",
    title: "Việc còn dở",
    action: "Dựng cây lên",
    intro: "Hình như cây này nghiêng thêm một chút rồi.",
    story: "Toi không thích để chuyện gì dở giữa chừng. Có lúc phải dừng một tí để nghĩ cho ra. Như giờ nè, đỡ cây chỗ nào để khỏi rụng lá ta?",
    ending: "Ò, thẳng rồi! Cảm ơn sốp. Vậy là xong một việc."
  },
  {
    name: "Mầm sương giá",
    title: "Ba nụ, ba điều mong",
    action: "Xem ba nụ",
    intro: "Dưới lớp sương này có ba cái nụ. Toi gửi mỗi nụ một điều mình mong.",
    story: "Có chuyện toi tính bằng năm. Có chuyện nghĩ tới nghĩ lui, chỉ thấy một bữa cơm tối."
  }
];

export const GARDEN_DREAMS = [
  ["Đi",         "Nếu có dịp quay lại một nơi, toi muốn thử đi ngang con đường cũ vào một giờ khác. Chắc sẽ gặp một phiên bản khác của nơi ấy."],
  ["Đồng hành",  "Hai đứa đi dạo qua một góc quen, ngồi đánh ván cờ, nghe nhạc, nói đủ thứ chuyện."],
  ["Lưu giữ",    "Mình muốn âm thầm ghi lại những chuyện của mình. Có người biết đến cũng vui, không ai biết thì mình vẫn muốn làm. Vì có mấy điều ở trong đầu lâu lắm, tới lúc thử kể ra mình mới biết là khó. Cậu đi tới tận cái cây này rồi. Chắc là mình kể được một chút ha."]
];

export const GARDEN_WALKS = [
  ["Ghé quán",    "Bàn gần cửa",      "Cho toi một đen đá ít ngọt. Còn sốp cứ coi menu đi, toi giữ chỗ này nhìn ra đường được nè."],
  ["Qua con hẻm", "Hai bên mái nhà",  "Sợi đèn dây vắt từ nhà này sang tận nhà bên kia. Đố sốp nó cắm điện nhà nào?"],
  ["Ngắm chiều",  "Bên bờ sông băng", "Ngồi thêm xíu nha. Toi muốn nhìn cho tới lúc vệt nắng cuối cùng trên mặt băng biến mất."]
];

export const GARDEN_SEEDS = [
  ["Dũng cảm",   "#ffcb45", "Nếu còn run, cậu thử viết ra câu đầu tiên mình muốn nói xem."],
  ["Yêu mình",   "#ff91ac", "Mai gọi đúng món cậu thích ăn nhé."],
  ["Sáng tạo",   "#c29aff", "Cái vườn này cũng từng chỉ là một ý nghĩ hơi nghịch một chút."],
  ["Bình yên",   "#91e2ad", "Mong cậu có một góc riêng và đủ thời gian ngồi ở đó."],
  ["Nhiệt huyết","#ff6653", "Chúc cậu có một buổi mải mê đến độ quên nhìn đồng hồ."],
  ["Khởi đầu",   "#fffdeb", "Vậy là hôm nay đã có một dòng để sau này đọc lại rồi."]
];

export const GARDEN_INKS = ["#263c40", "#fc7855", "#ffc742", "#65bd68", "#529dc5", "#bc89db", "#fff7d8"];
export const GARDEN_INK_LABELS = ["Mực", "Đỏ", "Vàng", "Xanh lá", "Xanh biển", "Tím", "Kem", "Tẩy"];

export const GARDEN_DISCOVERIES = {
  tree: {
    title: "Dưới tán thông",
    day: "Ngồi đây trốn gió một lát. Có nắng sớm thì nhường toi một chỗ với.",
    night: "Sốp đứng yên tí coi. Mấy bóng đèn dây giữa luống cây sáng lên rồi kìa."
  },
  mushroom: {
    title: "Dưới tán nấm",
    text: "Tìm ra chỗ trú tuyết của ong rồi. Thử ngó bên nhà kính xem ong đâu nha."
  },
  bee: {
    title: "Ong",
    text: "Lạnh vậy mà ong vẫn bay ra ngó cây trạng nguyên. Mê hoa giống toi."
  },
  cat: {
    title: "Sữa",
    text: "Sữa rướn lên đón tay sốp. Khoan rút tay… à thôi, rút lẹ đi :))"
  },
  butterfly: {
    title: "Bướm tím",
    text: "Ê, có một chấm tím vừa bay ra khỏi bảng màu của sốp kìa."
  }
};

export const GARDEN_COPY = {
  personalBedLabel: "Của sốp",
  homeTitle: (wateredCount) => `❄️ Nam · Đã tưới ${wateredCount}/5 cây`,
  sowBtn: "🌱 Gieo hạt",
  cardBtn: "🌸 Thẻ của sốp",
  journalBtn: "📖 Nhật ký",
  nextStopBtn: (name) => `Đi tới ${name} →`,
  backMapBtn: "Về bản đồ",
  waterBtn: "💧 Tưới cây",
  waterNowBtn: "💧 Tưới nước",
  backBtn: "Trở lại",
  otherBudBtn: "Xem nụ khác",
  cancelBtn: "Hủy",
  rechooseBtn: "Chọn lại",
  greetingEmpty: "Sốp tưới thử một cây đi, toi kể vì sao toi trồng nó. À, cái chậu cuối là của sốp đó.",
  greetingBloom: "Cây của sốp nở rồi kìa! Chạm chậu cuối để xem lại lời mình viết nha.",
  storageBlocked: "Dữ liệu vườn chỉ giữ trong lượt chơi này. Lưu ảnh PNG nếu muốn giữ lại thẻ nhé.",
  storageWarnInline: " Nhớ lưu PNG trước khi đóng trang nhé.",
  journalTitle: "Nhật ký của Nam",
  journalPrompt: "Mỗi cây giữ một chuyện toi thích làm hoặc đang tập làm. Sốp muốn đọc chuyện nào trước?",
  wateringTitle: "Đang tưới…",
  wateringText: "Chút nước cho cây nè…",
  blossomTitle: "Ba nụ sương giá",
  blossomPrompt: "Sốp muốn nghe điều nào?",
  seedPromptTitle: "Chậu cuối · Của sốp",
  seedPromptText: "Sốp muốn chăm điều gì trong thời gian tới?",
  seedComposeHint: "Ghi một điều sốp muốn làm, tối đa 80 ký tự. Lời này chỉ giữ trong lượt chơi này, muốn giữ lâu thì lưu ảnh PNG nhé.",
  seedEmptyError: "Viết vài chữ cho hạt giống của sốp nhé.",
  seedPlaceholder: "Mình muốn…",
  seedInputAria: "Điều muốn làm",
  sownTitle: "Hạt nằm trong đất rồi",
  sproutTitle: (name) => `Mầm của ${name}`,
  getCardBtn: "Nhận thẻ",
  cardTitle: "Thẻ hạt giống",
  deleteSeedBtn: "Xóa hạt",
  deleteConfirmTitle: "Xóa hạt giống?",
  deleteConfirmText: "Thẻ và lời nhắn sẽ mất khỏi vườn. Ảnh đã lưu về máy vẫn còn.",
  keepBtn: "Giữ lại",
  confirmDeleteBtn: "Xác nhận xóa",
  deleteFailTitle: "Chưa xóa được",
  deleteFailText: "Trình duyệt đang chặn thay đổi dữ liệu.",
  savePngBtn: "💾 Lưu PNG",
  shareBtn: "📤 Chia sẻ",
  backBedsBtn: "Về luống cây",
  cameraTitle: "Khung ngắm",
  cameraDesc: "Kéo khung ngắm hoặc dùng phím mũi tên.",
  snapBtn: "📸 Chụp ảnh",
  photoTitle: "Một góc vườn",
  retakeBtn: "Chụp lại",
  painterTitle: "Tấm biển cho nhà kính",
  painterDesc: "Chọn màu rồi chạm hoặc kéo để tô. Chọn × để tẩy.",
  hangBtn: "Treo tranh",
  drawingTitle: "Tranh của sốp",
  keepDrawingBtn: "Vẽ tiếp",
  strollTitle: "Đi dạo",
  strollDesc: "Hôm nay sốp dẫn đường nha.",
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
  cat:      "⛪ Chuông nhà thờ xa",
  pines:    "🌲 Gió qua hàng thông",
  hush:     "🌙 Tiếng ù êm"
};

// Lời nhắc cạnh nút A khi khách đứng gần một món trong phòng: [câu nhắc, chữ trên nút].
export const ROOM_HINTS = {
  sofa:      ["Đánh cờ trên sofa với Nam 🛋️", "Chơi"],
  todolist:  ["Ngó mấy việc của Nam 📋", "Xem"],
  telescope: ["Ngắm trời chiều qua kính thiên văn 🌇", "Ngắm"],
  telescopeNight: ["Rình xe tuần lộc qua kính thiên văn 🔭", "Ngắm"],
  bookshelf: ["Mở đại một trang sách 📚", "Đọc"],
  aquarium:  ["Cho cá trong bể ăn 🐠", "Cho ăn"],
  arcade:    ["Chơi Tetris hoặc Đập chuột 🕹️", "Chơi"],
  tv:        ["Đổi kênh tivi 📺", "Kênh"],
  exit:      ["Ra vườn tuyết ❄️", "Ra"],
  nam:       ["Nói chuyện với Nam 👋", "Chào"],
  catBed:    ["Lăn cuộn len 🧶", "Lăn"],
  ...(WINTER ? {
    hearth:  ["Hơ tay bên lò sưởi 🔥", "Hơ"],
    tree:    ["Ngó hộp quà dưới cây thông 🎁", "Ngó"]
  } : {})
};
export const OUTDOOR_HINTS = {
  secret: (name) => [`Nhặt ${name}`, "Nhặt"],
  pet: (name) => [`Vuốt ${name} 🐱`, "Vuốt"],
  enter: (name) => [`Vào ${name}`, "Vào"]
};

export const NAM_ROOM_REACTIONS = {
  sofa: "Ngồi bên kia đi sốp!",
  arcade: "Phá kỷ lục thử khum?",
  aquarium: "Chúng nó thấy đồ ăn rồi :))",
  tv: "Để toi kiếm kênh.",
  bookshelf: "Mở đại một trang đi.",
  telescope: "Sốp nhìn lên chút nè.",
  todolist: "Ò, có người cổ vũ kìa!",
  arcadeRecord: "Kỷ lục mới luôn! 🏆",
  boardWin: "Nay thua thiệt rồi :))",
  boardLose: "Hehe, toi thắng nha.",
  boardDraw: "Hai đứa mình ngang cơ."
};

// ============================================================================
// KỶ NIỆM: CHIẾC HỘP ĐỒ CŨ · CUỘN PHIM RA VỀ · CĂN PHÒNG CỦA NHỮNG SUY NGHĨ
// ============================================================================
// Câu Nam nói khi khách nghịch món nhỏ trong phòng (ROOM_TOYS). Bong bóng thoại chứa chừng 34 ký tự.
export const ROOM_TOY_LINES = {
  picCats:     ["Để bốn đứa ngồi yên khó lắm đó.", "Đố sốp đứa nào là Mực."],
  picGarden:   ["Cái vườn ngoài kia đó.", "Hình như treo hơi nghiêng :))"],
  picMountain: ["Nhìn cái là muốn xách balo đi.", "Đứng xem lâu là muốn đi thiệt á."],
  catBed:      ["Lăn đi đâu đó? À, nó tự về.", "Để yên là Sữa tới liền đó.", "Ổ này nằm theo lượt :v"],
  ...(WINTER ? {
    hearth:    ["Hơ tay đi sốp, ấm lắm.", "Đứng xa chút, coi chừng tia lửa.", "Ngồi đây là khỏi muốn đứng dậy."],
    tree:      ["Khoan, 23 giờ đêm 24/12 mới mở nha!", "Lắc nghe thử thôi nha :))", "Đố sốp hộp nào rỗng."]
  } : {})
};

// Mở quà dưới cây thông, từ 23:00 ngày 24/12 tới 22:00 ngày 26/12 (giftPhase trong game/santa-wishes.js).
export const TREE_GIFT_COPY = !WINTER ? null : {
  openHint: ["Mở quà dưới cây thông 🎁", "Mở quà"],
  againHint: ["Xin Nam thêm một cái ôm 🤗", "Ôm"],
  come: "Lại đây toi ôm cái nào.",
  again: "Ôm thêm cái nữa hả? Được luôn.",
  hug: "Giáng sinh vui vẻ nha sốp!",
  after: "Quà mở hết rồi, hẹn sốp năm sau nha."
};

export const MEMORY_COPY = {
  exitBtn: "Ra vườn"
};

export const OLD_BOX_ITEMS = [
  { id: "chess",  name: "Quân cờ vua cũ",               memory: "Hồi bé toi hay ngồi chơi cờ vua một mình. Đi quân trắng xong lại nghĩ cách cho quân đen thắng. Toi cố gắng suy nghĩ theo 2 chiều, mà hình như lần nào quân đen cũng thắng." },
  { id: "ball",   name: "Quả bóng rổ đã sờn",           memory: "Toi đã rất thích chơi bóng rổ. Sau giờ học, sốp có thể tìm toi ở sân bóng mỗi ngày. Có hôm toi còn trốn học đi chơi bóng." },
  { id: "ticket", name: "Chiếc vé của một chuyến đi",   memory: "Có đợt toi dừng hết công việc một thời gian, đi đây đi đó xem thế giới ngoài kia thế nào. Hỏi toi thích nơi nào nhất hơi khó. Chỗ nào tới toi cũng thích." },
  { id: "badge",  name: "Tấm thẻ nhân viên đầu tiên",   memory: "Toi thích nhất là được góp tay từ hồi cả nhóm mới có một ý tưởng, rồi nhìn nó dần đến được với nhiều người." },
  { id: "book",   name: "Cuốn sách mua ở tiệm sách cũ", memory: "Có cuốn toi nhấc lên vì cái bìa. Có cuốn thì mở đại một trang, đọc được vài dòng, thế là đem về luôn." },
  { id: "muc",    name: "Một món đồ của Mực",           memory: "Mực là bé thứ hai toi nuôi. Tình cảm lắm. Có những chuyện nhỏ xíu mà toi muốn giữ mãi. Như cái hôn lén của bé ấy." }
];

export const OLD_BOX_COPY = {
  title: "Chiếc hộp đồ cũ",
  sceneLabel: "Bên trong hộp carton có sáu món đồ cũ",
  hint: "Mở chiếc hộp đồ cũ 📦",
  action: "Mở",
  introTitle: "Trong hộp có gì đó…",
  introText: "Chạm vào từng món để nghe chuyện của nó.",
  allSeen: "Hết đồ trong hộp rồi đó. Sốp cứ xem lại món nào mình thích nha.",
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
    book: () => ["📖", "Đọc một trang sách trong tủ của Nam."],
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
  { group: "work",     text: "Giờ toi biết chọn việc gì cần làm, việc gì có thể thôi." },
  { group: "love",     text: "Toi muốn có người đi cùng mình lâu lâu một chút. Rồi một đứa hỏi “Tối nay ăn gì?” Thế là đi chợ, về nhà nấu cơm." },
  { group: "undone",   text: "Toi muốn đi cho hết bản đồ Việt Nam trong 5 năm tới. Tới lúc đó có người đi cùng thì tuyệt vời lắmm" },
  { group: "question", text: "Đến lúc phải tự quyết, toi mới thấy có bao nhiêu điều về cuộc sống mà mình chưa biết." },
  { group: "game",     text: "Hồi tò mò về làm game, toi cứ nghĩ tới chuyện làm sao để người khác bước vào được khu vườn của mình." },
  { group: "silly",    text: "Có ai chơi cờ một mình mà cũng muốn giấu chiến thuật như toi khum?" }
];

export const THOUGHTS_COPY = {
  title: "Căn phòng của những suy nghĩ",
  sceneLabel: "Bàn làm việc của Nam trong đêm, vài suy nghĩ đang trôi",
  nightHint: "Ngồi vào bàn làm việc của Nam 💭",
  dayHint: "Nhìn bàn làm việc của Nam 💻",
  action: "Bàn",
  daySpeech: "Tối quay lại đây nha 🌙",
  dayToast: "💻 Ban ngày bàn này chỉ có việc thôi. Tối ghé lại, toi cho xem thứ khác.",
  introTitle: "Khuya rồi mà đầu vẫn chưa chịu ngủ",
  introText: "Chạm vào một suy nghĩ để đọc. Đọc xong thì nó tan đi.",
  endBtn: "Ngồi yên một chút",
  endTitle: "Yên rồi",
  endText: "Cảm ơn cậu đã ngồi nghe. Trong đầu mình nhẹ hơn một chút.",
  leaveBtn: "Tắt đèn bàn, ra ngoài"
};

// Chỗ DUY NHẤT báo cho khách biết khu vườn lưu gì (màn tạo nhân vật, ngay trên nút OK).
// Lưu thêm thứ gì mới thì sửa câu này và tăng CONSENT_VERSION để khách quen cũng thấy.
export const PRIVACY_COPY = {
  setupNote: "Bấm OK là khu vườn nhớ thông tin, những việc sốp làm và thư sốp gửi để lần sau quay lại. Nam xem được nha.",
  returningNote: "Khu vườn nhớ thông tin, những việc sốp làm và thư sốp gửi để lần sau quay lại. Nam xem được nha.",
  saveFailedToast: "Chưa lưu được tên của sốp, lần sau có thể phải điền lại nha."
};

export const MAILBOX_COPY = {
  heading: "💌 Viết thư riêng gửi Nam",
  subtitle: "Thư chỉ Nam đọc được.",
  aliasLabel: "Tên hoặc biệt danh",
  aliasPlaceholder: "Tên gì cũng được, miễn sốp thích",
  aliasErr: "Sốp để lại một cái tên hay biệt danh nha, để toi biết gọi là gì.",
  bodyLabel: "Lời nhắn (1–500 ký tự)",
  bodyPlaceholder: "Chào Nam, mình vừa ghé khu vườn...",
  submitBtn: "📨 Gửi thư riêng",
  sendingBtn: "⏳ Đang gửi...",
  sentTitle: "✅ Đã gửi thư tới hộp thư riêng của Nam!",
  sentNote: "Cảm ơn sốp đã để lại lời nhắn.",
  emptyErr: "Sốp viết vài chữ (tối đa 500 ký tự) rồi hẵng gửi nha.",
  offlineErr: "Chưa kết nối được hộp thư lúc này. Lời nhắn vẫn còn nguyên, sốp thử lại sau hoặc nhắn qua Instagram ở trên nha."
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
  ambientLabels: AMBIENT_LABELS,
  privacy: PRIVACY_COPY,
  mailbox: MAILBOX_COPY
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
  // Chơi tiếp với bạn tuyết đã nặn xong
  back: "Quay lại",
  playAction: "Chơi tiếp",
  playAsk: "Mình rảnh hết mùa đông luôn. Sốp muốn chơi gì nè?",
  tossAction: "Ném tuyết",
  tossReady: "Mình đứng im cho nè. Sốp nhắm kỹ nha.",
  tossFlying: "Vèo…",
  tossAgain: "Ném quả nữa",
  tossHit: [
    "Ơ, tuyết mà cũng bị ném tuyết hả sốp? :v",
    "Mát ghê. Thêm quả nữa đi sốp.",
    "Mình có né mà. Tại mình né hơi chậm.",
    "Quả này tròn ghê. Để dành làm đầu cho bạn mới được đó.",
    "Nam ơi, sốp ném mình kìa! Ủa, Nam trốn đâu rồi?"
  ],
  tossHat: "Khoan khoan, lệch mũ mình rồi.",
  tossBare: "Trúng đỉnh đầu luôn. Vậy là mình có mũ tuyết rồi nè!",
  restyleAction: "Đổi đồ",
  restyled: "Mình xoay một vòng cho sốp coi nha. …Ủa, mình xoay hông được.",
  rebuildAction: "Nặn bạn mới",
  rebuildResume: "Nặn tiếp bạn mới",
  rebuildAsk: (name) => `Nặn xong bạn mới thì ${name} sẽ nhường chỗ dưới cây thông. Từ giờ tới lúc đó bạn ấy vẫn đứng đây.\nSốp muốn giữ ảnh ${name} thì lưu trước nha.`,
  rebuildNo: "Để lúc khác",
  keepRebuild: (name) => `Toi giữ bạn mới đang nặn dở cho sốp rồi. Ghé ${name}, chọn Chơi tiếp là nặn tiếp được nha.`,
  // Bạn tuyết nói khi có mèo ghé chơi
  cats: {
    sua: "Ê Sữa, khăn của mình mà!",
    fish: "Cá này của mình nha Sữa…",
    muc: "Mực dụi mình hoài. Nhột ghê.",
    husky: "Suỵt, Husky ngủ rồi.",
    xam: "Xám nhìn mình nãy giờ. Mặt mình dính gì hả ta?"
  },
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

// ============================================================================
// ÔNG GIÀ NOEL BAY NGANG 🎅 (src/game/santa.js, chỉ có trong mùa đông)
// ============================================================================
// Lời chúc chỉ hiện từ 22:00 ngày 24/12 tới 22:00 ngày 26/12. Ông xưng "ông", gọi khách là "sốp".
export const SANTA_COPY = !WINTER ? null : {
  title: "🎅 Ông già Noel gửi sốp",
  // Ba câu dẫn theo chuyến bay: nghe tiếng từ xa, thấy xe, rồi xe bay khuất
  coming: "🔔 Hình như có gì đó đang tới…",
  seen: "🦌 Ông già Noel kìa! Sốp ngước lên mau!",
  gone: "✨ Ông bay mất rồi. Toi còn chưa kịp vẫy tay :v",
  wishes: [
    "Giáng sinh an lành nha sốp. Tối nay ngủ một giấc thật ngon nghen.",
    "Chúc sốp có nhiều hôm được về nhà sớm, ăn cơm còn nóng.",
    "Chúc sốp lúc mệt luôn có người hỏi: “Ăn gì chưa?”",
    "Chúc sốp tìm lại được món đồ tưởng đã mất, ngay trong túi áo cũ.",
    "Quà của sốp là một ngày không ai hối. Mở ra lúc nào cũng được.",
    "Chúc sốp đủ can đảm để bắt đầu, và đủ dịu dàng để nghỉ giữa chừng.",
    "Chúc người sốp đang nhớ cũng đang nhớ sốp.",
    "Chúc tay sốp ấm, ly trà sốp nóng, lòng sốp nhẹ.",
    "Ông coi sổ rồi. Năm nay sốp ngoan, chỉ hơi thức khuya thôi.",
    "Chúc sốp đi đâu cũng gặp đèn xanh. Lỡ gặp đèn đỏ thì có bài hát hay.",
    "Chúc sốp bớt lo chuyện chưa tới. Mấy chuyện đó để ông chở đi cho.",
    "Chúc sốp cười nhiều tới mức chụp hình phải chụp lại vì nhòe.",
    "Chúc cả nhà sốp mạnh khỏe, bữa cơm nào cũng đủ người.",
    "Chúc sốp được ôm một cái thật lâu. Chưa có ai thì ôm đỡ con mèo.",
    "Điều sốp mong cả năm nay, ông ghi vào sổ rồi. Ráng đợi chút nha.",
    "Chúc sốp được làm việc mình thích mà vẫn đủ tiền uống trà sữa.",
    "Chúc sốp gặp một người nói chuyện hợp tới quên giờ về.",
    "Năm qua sốp cố gắng nhiều rồi. Ông thấy hết đó.",
    "Chúc sốp ngủ đủ giấc, cuối tuần dậy khỏi cần báo thức.",
    "Chúc những ngày buồn của sốp ngắn thôi, ngắn như ngày mùa đông.",
    "Chúc sốp có một chuyến đi xa, và có người đợi lúc về.",
    "Quà ông để dưới gốc thông rồi: một năm mới nhẹ hơn năm cũ.",
    "Chúc sốp nói được câu muốn nói, với đúng người muốn nghe.",
    "Chúc tin nhắn sốp chờ tới trước khi điện thoại hết pin.",
    "Chúc sốp luôn nhớ đường về những nơi làm lòng mình yên.",
    "Chúc sốp tha được cho mình vài chuyện cũ. Tuyết phủ lên hết rồi.",
    "Chúc sốp bền bỉ như tuần lộc nhà ông. Bay cả đêm mà vẫn còn tếu.",
    "Chúc sốp gặp may vào đúng hôm quên mang dù.",
    "Nếu hôm nay sốp đang một mình, ông bay chậm lại một chút đây.",
    "Merry Christmas sốp! Cười một cái rồi ông bay tiếp nha."
  ]
};

// Mùa thường: đè những câu khác mùa đông lên chính các đối tượng ở trên (xem content-green.js).
function overlay(target, patch) {
  for (const [key, value] of Object.entries(patch)) {
    if (value && typeof value === "object" && target[key] && typeof target[key] === "object") overlay(target[key], value);
    else target[key] = value;
  }
}
if (!WINTER) {
  overlay({
    AMBIENT_LABELS, AQUARIUM_LINES, BAR_DRINKS, BAR_MOOD_TWISTS, BAR_RECEIPT_COPY,
    BAR_SECRET_DRINKS, BAR_WINDOW_QUOTES, D, DEFAULT_APPEARANCE, DIALOG_COPY, ENDING_COPY,
    GARDEN_COPY, GARDEN_DISCOVERIES, GARDEN_PLANTS, GARDEN_WALKS, LOADING_STEPS, NAM_APPEARANCE,
    PET_DIALOGS, POND_COPY, POND_QUOTES, QUEST_CLUES, QUEST_CLUE_COPY, ROOM_HINTS, SECRETS,
    SKY_WISH_LINES, SUNSET_LINES, TELESCOPE_COPY, TELESCOPE_QUOTES, TV_CHANNELS, UI_TOASTS
  }, greenContent());
  // Đồ Giáng sinh chỉ có trong tủ đồ mùa đông.
  APPEARANCE_OPTIONS.hats = APPEARANCE_OPTIONS.hats.filter((hat) => hat !== "santa" && hat !== "reindeer");
  APPEARANCE_OPTIONS.outfits = APPEARANCE_OPTIONS.outfits.filter(({ id }) => id !== "noel" && id !== "scarf");
}
