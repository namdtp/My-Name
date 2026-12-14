// ============================================================================
// KHU VƯỜN CỦA NAM — TRUNG TÂM NỘI DUNG DUY NHẤT (SINGLE SOURCE OF TRUTH)
// ============================================================================
// Toàn bộ chữ, lời thoại (Bản thoại 01 · Có người ngồi bên kia rồi), liên kết,
// thực đơn Quầy bar, 22 lá Tarot, câu chuyện Vườn đam mê, phòng khách và ngoại
// hình nhân vật đều tập trung tại file này để Nam chỉnh sửa ở một nơi duy nhất.
//
// Mục lục nhanh:
//   1. Thông tin cá nhân & Liên hệ (CONTACT, SETUP_COPY)
//   2. 5 góc khu vườn, hành trình & Lá Thư Cuối (D, QUEST_ORDER, ENDING_COPY)
//   3. Màn hình tải & Ngoại cảnh (LOADING_STEPS, PET_DIALOGS, POND_*, SECRETS)
//   4. Phòng khách của Nam (BOOK_QUOTES, NAM_TODOS, TV_CHANNELS, AQUARIUM_LINES,
//      TELESCOPE_QUOTES, SKY_WISH_LINES, SUNSET_LINES, BOARDGAME_COPY, ARCADE_COPY)
//   5. Quầy bar của Nam (BAR_CONTENT, BAR_DRINKS, BAR_MOODS, BAR_CONVERSATIONS, ...)
//   6. Vườn đam mê (GARDEN_CONTENT, GARDEN_PLANTS, GARDEN_DREAMS, GARDEN_WALKS, ...)
//   7. Ngoại hình nhân vật, Nam & Nhãn âm thanh nền (APPEARANCE_OPTIONS, ...)
// ============================================================================

export { christmasRecords } from "./christmas.js";

// ============================================================================
// 1. THÔNG TIN CÁ NHÂN & LIÊN HỆ
// ============================================================================
export const CONTACT = {
  ownerName: "Nam",
  siteTitle: "Khu Vườn Của Nam",
  instagram: "https://instagram.com/",
  tiktok: "https://www.tiktok.com/",
  email: "hello@example.com",
  secretCodeWord: "Mèo Sữa 3 sao"
};

export const SETUP_COPY = {
  defaultGuestName: "sốp",
  createTitle: "Hê ló sốp :v",
  createDesc: "Toi là Nam. Sốp tò mò về toi mà chưa biết nhắn gì hả? Vào đây chơi trước cũng được.",
  createSubmit: "Vào vườn ▶",
  editTitle: "Sốp muốn đổi gì nè?",
  editDesc: "Chỉnh lại tên hoặc đổi đồ mới cho nhân vật của sốp nha.",
  editSubmit: "Lưu thay đổi",
  savedEditToast: (name) => `✨ Xong rồi, ${name} ơi!`,
  firstGateToast: () => "🌿 Toi ở trong căn nhà nhỏ ấy. Sốp ghé chào toi hay đi ngó nghiêng trước đều được.",
  returningToast: (name) => `🌿 Ò, ${name} về chơi rồi kìa :3`
};

// ============================================================================
// 2. 5 GÓC KHU VƯỜN, THỨ TỰ HÀNH TRÌNH & LÁ THƯ CUỐI
// ============================================================================
export const D = {
  home: {
    name: "Nhà của Nam",
    por: "🏡",
    title: "Hê ló, sốp ơi!",
    clue: "Qua <strong>Quầy bar</strong> ngồi một lát nha — toi mời sốp một ly!",
    html: (safeName, isRepeat = false) =>
      isRepeat
        ? `
      <p class="tw">Ò, ${safeName} đây rồi. Hôm nay muốn kể gì cho toi nghe khum? Hay hai đứa ngồi đánh cờ một lát?</p>
      <div class="item">
        <h3>🧭 Góc nhỏ trong nhà</h3>
        <small>Ngồi <strong>sofa đánh Cờ vua / Caro</strong>, ghé góc trái chơi <strong>máy game thùng</strong>, <strong>cho cá ăn 🐠</strong>, <strong>đổi kênh Tivi 📺</strong>, mở đại một trang ở <strong>tủ sách 📚</strong>, xem <strong>mấy việc của toi 📋</strong> hoặc ngắm trời qua <strong>kính thiên văn 🔭</strong> nha!</small>
      </div>
    `
        : `
      <p class="tw">Toi hay bắt chuyện trước. Để sốp đỡ phải nghĩ câu mở đầu, toi kể trước một chuyện nha.</p>
      <div class="item">
        <h3>🌿 Khu vườn của bà</h3>
        <small>Hồi bé toi thích nhất là khu vườn của bà. Có nhiều cây ơi là cây, một căn nhà nhỏ với một cái ao cá. Muốn tìm toi giờ nào trong ngày cũng ra ao thử được.</small>
      </div>
      <div class="item">
        <h3>🏡 Chỗ đầu tiên toi muốn dựng lại</h3>
        <small>Sau này tò mò muốn làm game, toi nghĩ ra chỗ đầu tiên mình muốn dựng lại. Sốp đang đứng trong đó đó :3</small>
      </div>
    `
  },
  shop: {
    name: "Quầy bar",
    por: "🍹",
    title: "Quầy bar của Nam"
  },
  crops: {
    name: "Vườn đam mê",
    por: "🪷",
    title: "Vườn đam mê"
  },
  board: {
    name: "Bảng thông báo",
    por: "📋",
    title: "Dạo này Nam làm gì?",
    clue: "Góc dưới bên phải còn <strong>Hộp thư</strong> — ghé nốt để mở lá thư cuối nha!",
    html: `
      <div class="item">
        <h3>✨ Bốn năm làm UX/CX</h3>
        <small>Toi từng làm UX/CX Executive ở nhiều công ty, tham gia mấy dự án startup lớn nhỏ. Toi thích nhất là được góp tay từ hồi cả nhóm mới có một ý tưởng, rồi nhìn nó dần đến được với nhiều người.</small>
      </div>
      <div class="item">
        <h3>📊 Ba năm trước, bắt đầu học về dữ liệu</h3>
        <small>Toi bắt đầu học từ lúc vẫn còn làm công việc cũ. Học trước vậy đó, rồi chờ một cơ hội để bắt đầu làm thật.</small>
      </div>
      <div class="item">
        <h3>🚀 Bây giờ, chuyển sang phân tích dữ liệu</h3>
        <small>Toi nghỉ vì mệt quá rồi. Với lại, toi cũng không còn yêu thích công việc ấy nữa. Giờ cơ hội toi chờ đã tới, toi vừa chuyển sang làm phân tích dữ liệu.</small>
      </div>
      <p class="tw">Còn tan làm thì… sốp thấy cái vườn này rồi đó :v</p>
    `
  },
  mail: {
    name: "Hộp thư",
    por: "📮",
    title: "Hê ló sốp :v",
    clue: "Nếu vẫn còn góc nào chưa ghé, đi nốt để mở lá thư cuối nha!",
    html: `
      <p class="tw">Nếu sốp muốn bắt chuyện mà chưa nghĩ ra câu nào, cứ gửi đúng dòng trên thôi. Phần kiếm chuyện để nói cứ để toi hehe.</p>
      <div class="item">
        <h3>💌 Lúc nào muốn tâm sự</h3>
        <small>Có chuyện muộn phiền cũng có thể tìm Nam nhé. Cậu muốn kể tới đâu thì kể. Mình sẽ nghe, khi nào cần mình góp ý thì bảo mình.</small>
      </div>
      <div class="row">
        <a class="btn btn-primary" data-outbound="instagram" href="${CONTACT.instagram}" target="_blank" rel="noopener">📸 Nhắn qua Instagram</a>
        <a class="btn" data-outbound="tiktok" href="${CONTACT.tiktok}" target="_blank" rel="noopener">🎵 Xem TikTok</a>
        <a class="btn" data-outbound="email" href="mailto:${CONTACT.email}" target="_blank" rel="noopener">✉️ Gửi email</a>
      </div>
    `
  }
};

// Thứ tự hành trình gợi ý (người chơi vẫn được tự do đi góc nào trước cũng được)
export const QUEST_ORDER = ["home", "shop", "crops", "board", "mail"];

// Nội dung hộp thoại Lá Thư Cuối (Mini-Ending khi ghé đủ 5/5 góc)
export const ENDING_COPY = {
  por: "💌",
  kicker: "Hoàn thành 5/5 góc",
  title: (visitorName) => `Gửi ${visitorName}, người vừa đi một vòng vườn`,
  closeLabel: "Dạo tiếp",
  toast: "💌 Đủ 5 góc rồi. Nam có thư gửi sốp nè!",
  intro: () =>
    "Cảm ơn cậu đã ghé qua. Mình mong cậu đã có một khoảng thời gian thật vui ở đây.",
  bodyHtml: `
    <div class="item">
      <small>Hồi bé mình có thể ra ngồi bên ao của bà bất cứ lúc nào trong ngày. Lúc làm lại khu vườn ấy, mình kê hai chiếc ghế dưới một cái ô. Giờ mình thích nghĩ đến chuyện có người tò mò về mình, ghé qua rồi ngồi ở chiếc ghế bên cạnh.</small>
    </div>
    <div class="item">
      <small>Nếu hôm nay cậu có điều gì cứ nghĩ mãi, thử ghé quầy bar bốc một lá Tarot hoặc vào nhà mở đại một trang sách. Biết đâu có dòng nào đó giống hệt điều cậu đang nghĩ.</small>
    </div>
    <p>Còn nếu cậu muốn kể, mình nghe. — <strong>Nam</strong></p>
  `,
  meta: (visitedCount, secretsCount, petCount) =>
    `${visitedCount}/5 góc đã ghé · ${secretsCount}/3 bí mật · ${petCount} lần vuốt mèo`,
  secretBonusTitle: "🌟 Đủ ba món · Tái bút",
  secretBonusText: () =>
    `Sốp tìm được hết rồi hả? Vậy hai đứa mình có mật khẩu riêng rồi. Nếu có hôm sốp nhắn <strong>“${CONTACT.secretCodeWord}”</strong> qua Instagram, toi sẽ biết sốp đã đi một vòng kỹ cỡ nào hehe.`,
  secretHint: (_safeName, remaining) =>
    `✨ Còn <strong>${remaining} món lấp lánh</strong> trong vườn. Hôm nào thích đi tìm thì quay lại nha.`
};

// ============================================================================
// 3. MÀN HÌNH TẢI & NGOẠI CẢNH (3 CHÚ MÈO SỮA · MỰC · HUSKY, AO CÁ, 3 BÍ MẬT)
// ============================================================================
export const LOADING_STEPS = {
  reduced: [{ pct: 100, msg: "Mở cổng rồi, mời sốp vào!", delay: 90 }],
  normal: [
    { pct: 24,  msg: "Đang mở cổng…",                delay: 140 },
    { pct: 56,  msg: "Đang kê ghế bên ao…",          delay: 350 },
    { pct: 84,  msg: "Đang tìm Sữa…",                delay: 560 },
    { pct: 100, msg: "À, thấy rồi. Mời sốp vào :v",  delay: 760 }
  ]
};

// Lời thoại riêng cho 3 chú mèo trong vườn: Sữa (mèo mướp), Mực (mèo đen), Husky (mèo xám)
export const PET_DIALOGS = {
  sua: [
    "Sữa là bé đầu tiên toi nuôi. Năm tuổi rồi, vẫn khỏe re, vẫn bày trò đều đều.",
    "Sữa phóng tới, cắn yêu sốp một cái rồi chạy mất. Ơ kìa, chào người ta kiểu gì đấy :))",
    "Sữa khôn lắm. Sốp gọi mà bé không quay lại thì… thử gọi lúc cầm đồ ăn xem.",
    "Tay sốp vừa đưa ra là Sữa đã tính xong đường chạy rồi.",
    "Sữa biết trong vườn có ba thứ lấp lánh. Chỉ cho sốp một cái đi Sữa ơi!"
  ],
  muc: [
    "Mực là bé thứ hai toi nuôi. Tình cảm lắm. Sốp cứ thử lơ bé một tí xem.",
    "Sốp vừa quay đi. Mực rón rén lại gần, hôn sốp một cái. Chụt!",
    "A, bị Mực hôn rồi hả? Toi nhớ cái kiểu lén lén đó ghê.",
    "Mực ghé má vào tay sốp, nằm yên cho vuốt thêm chút nữa.",
    "Có những chuyện nhỏ xíu mà toi muốn giữ mãi. Như cái hôn bất ngờ vừa rồi ấy."
  ],
  husky: [
    "Husky đây. Ừ, mèo đó sốp :v",
    "Sốp qua bên này vuốt nha. Husky đang bận nằm dài.",
    "Husky khẽ dịch sang một chút. Chắc là nhường chỗ cho sốp ấy.",
    "Bé này trầm hơn hai đứa kia. Cứ nằm sát bên mình, nhẹ nhàng vậy thôi.",
    "Toi với sốp đi một vòng rồi. Husky cũng vừa trở mình. Ai cũng có vận động :))"
  ]
};

// Giữ alias PET_LINES trỏ về Sữa để tương thích ngược
export const PET_LINES = PET_DIALOGS.sua;

// Ao cá · Chiếc ghế bên cạnh
export const POND_QUOTES = {
  morning: "Sương còn đọng trên mép ô kìa.",
  day: "Ghế trong bóng râm dành cho sốp.",
  sunset: "Ném thử một viên vào chỗ nắng vàng xem.",
  night: "Đom đóm ra ngồi cùng mình rồi."
};

export const POND_COPY = {
  title: "Ao cá",
  hint: "Ném sỏi xuống Ao cá",
  petHint: (name) => `Vuốt ${name} 🐱`,
  action: "Ném sỏi",
  feed: "Cho cá ăn",
  stone: "Ném sỏi",
  firstFeedToast: "🐠 Ê, cả đám kéo tới ăn kìa!",
  firstStoneToast: "🪨 Tõm. Coi vòng tròn chạy tới đâu nha."
};

// 3 vật phẩm bí mật (Easter eggs) rải quanh bản đồ
export const SECRETS = [
  { id: "clover", name: "Cỏ bốn lá",      icon: "🍀", x: 76,  y: 332, color: "#6df278", note: "Sốp tìm thấy trước Sữa luôn!" },
  { id: "star",   name: "Hạt sao rơi",    icon: "⭐", x: 438, y: 344, color: "#ffe26a", note: "Thì ra sao rơi xuống cạnh ao nhà mình." },
  { id: "key",    name: "Chìa khóa đồng", icon: "🔑", x: 588, y: 162, color: "#ffb85c", note: "Toi giấu kỹ vậy mà sốp cũng tìm ra :v" }
];

// ============================================================================
// 4. PHÒNG KHÁCH CỦA NAM (TỦ SÁCH, TODOLIST, TV, BỂ CÁ, KÍNH THIÊN VĂN, CỜ)
// ============================================================================

export const ROOM_TOASTS = {
  enterFirst: "🏡 Toi ở đây nè. Lại gần nói chuyện với toi nha.",
  enterReturn: "🏡 Vào nhà rồi nè. Sốp cứ đi ngó quanh phòng nha 👋",
  exitToGarden: "🌿 Ra vườn rồi nè!",
  noTargetInRoom: "🧭 Lại gần Sofa 🛋️, Máy game 🕹️, Bể cá 🐠, Tivi 📺, Tủ sách 📚, Kính thiên văn 🔭 hay bảng việc 📋 một chút nha.",
  noTargetOutdoor: (nextName) => `🧭 Lại gần chỗ có dấu ! hoặc ghé ${nextName} một chút nha.`
};

// Tủ sách của Nam — mở đại một trang, mỗi lần hiện một mẩu do Nam viết
export const BOOKSHELF_COPY = {
  kicker: "Tủ sách · Nhà của Nam",
  title: "Mở đại một trang",
  intro: "Toi hay đi loanh quanh trong tiệm sách cũ. Có cuốn toi nhấc lên vì cái bìa. Có cuốn thì mở đại một trang, đọc được vài dòng, thế là đem về luôn. Sốp thử coi có gặp dòng nào mình thích khum?",
  nextLabel: "📖 Lật trang khác",
  closeLabel: "Đóng sách",
  meta: "Bấm 'Lật trang khác' để mở thêm một trang bất kỳ"
};

export const BOOK_QUOTES = [
  { text: "Mình lật trúng trang 83. Chưa biết hai người này là ai mà đã muốn biết họ có gặp lại nhau không.", author: "" },
  { text: "Có hôm mình muốn đi xa. Có hôm chỉ cần đổi bên đường lúc đi bộ về nhà.", author: "" },
  { text: "Mình từng nghĩ phải có chuyện gì hay lắm mới nhắn. Rồi có người gửi đúng một câu “Ăn gì chưa?” mà mình kể hết cả ngày.", author: "" },
  { text: "Thử nhớ lại lần gần nhất cậu làm một chuyện lần đầu. Hôm ấy có vui không?", author: "" },
  { text: "Mình thích ngồi ở chỗ có thể nhìn thấy người ta đi qua. Ai cũng có một nơi để đến. Hôm ấy mình chọn ngồi đây.", author: "" },
  { text: "Có những điều lúc bé mình tưởng ai cũng thế. Ví dụ như tự ngồi đánh cờ với chính mình.", author: "" },
  { text: "Nếu được giữ lại mười phút của hôm nay, cậu sẽ chọn đoạn nào?", author: "" },
  { text: "Cậu cứ đọc tiếp đi. Mình ngồi cùng một lát, đến đoạn hay thì kể mình nghe.", author: "" },
  { text: "Mình muốn có hôm hai đứa đi chợ, mỗi đứa nhớ mua một nửa nguyên liệu. Về tới nhà mới phát hiện cả hai cùng mua hành.", author: "" },
  { text: "Chắc mình cũng giống cuốn sách cũ. Cậu ghé đúng một trang nào đó, thấy tò mò thì lật thêm.", author: "" }
];

// Mảnh giấy trên tường phòng khách: Mấy việc của toi
export const TODOLIST_COPY = {
  kicker: "Mảnh giấy trên tường · Nhà của Nam",
  title: "Mấy việc của toi",
  cheerBtn: "💪 Cổ vũ Nam",
  cheeredBtn: "💛 Đã cổ vũ",
  cheerToast: "💛 Ò, cảm ơn sốp. Được rồi, toi làm tiếp đây hehe."
};

export const NAM_TODOS = [
  { done: true,  text: "Dựng lại khu vườn của bà bằng pixel." },
  { done: true,  text: "Kê hai chiếc ghế cách ao một khoảng vừa đủ." },
  { done: true,  text: "Dọn chỗ cho người thứ hai ngồi đánh cờ." },
  { done: false, text: "Học thêm một trò hay ho để đưa vào vườn." },
  { done: false, text: "Đi tiếp cho đầy bản đồ Việt Nam." },
  { done: false, text: "Tập viết ra những chuyện lâu nay chỉ nghĩ trong đầu." }
];

// 3 kênh TV trong phòng khách của Nam
export const TV_CHANNELS = [
  {
    id: "t1",
    name: "Kênh 1 · T1 ở chung kết",
    desc: "Khoan đổi kênh sốp ơi, ván này chưa xong mà!",
    glowRgb: "235, 92, 108"
  },
  {
    id: "bears",
    name: "Kênh 2 · We Bare Bears",
    desc: "Ba anh em đi đâu cũng đi chung. Coi thêm tập nữa nha?",
    glowRgb: "126, 212, 245"
  },
  {
    id: "sesame",
    name: "Kênh 3 · Bao giờ bán được một triệu gói mè?",
    desc: "Toi định coi thử một phút. Giờ toi cũng muốn biết bao giờ bán hết :v",
    glowRgb: "255, 206, 102"
  }
];

// Câu tương tác cho cá ăn ở bể cá thủy sinh
export const AQUARIUM_LINES = [
  "🐠 Ê, con ở xa nhất cũng bơi lại rồi!",
  "🫧 Sốp thấy cái miệng bé xíu kia khum?",
  "🐟 Bên ngoài còn cả một ao nữa đấy."
];

// Kính thiên văn trong nhà Nam (ban ngày ngắm mặt trời lặn, ban đêm ngắm sao)
export const TELESCOPE_QUOTES = {
  morning: "🌇 Giờ mà có ly đen đá ít ngọt rồi ra phơi nắng thì hết ý.",
  day:     "☁️ Nằm nhìn mây một hồi, toi quên mất lúc đầu định tìm hình gì.",
  sunset:  "🌇 Khoan đi. Chỗ màu cam kia đang đổi sang hồng kìa.",
  night:   "🔭 Mấy hôm đầu óc nhiều chuyện quá, toi hay bật jazz. Nhìn trời lúc ấy cũng hợp ha."
};

export const SKY_WISH_LINES = [
  "🌠 Nhanh nhanh, ước đi! Toi quay mặt chỗ khác cho :3",
  "✨ Ơ, kịp ước chưa? Còn một ngôi nữa nè.",
  "💫 Toi tò mò lắm, cơ mà sốp cứ giữ bí mật nha.",
  "🌙 Nhìn lâu chút mới thấy trời nhiều sao ghê."
];

export const SUNSET_LINES = [
  "🕊️ Ơ, nãy sốp có thấy nó bay ngang khum?",
  "🌇 Đàn này bay về phía mặt trời kìa.",
  "🐦 Con bay sau cùng sắp đuổi kịp rồi.",
  "✨ Tối ghé lại nha, nhìn từ đây thấy cả sao băng."
];

// Lời thoại Nam khi chơi Cờ vua & Caro trên sofa
export const BOARDGAME_COPY = {
  pieceNames: {
    p: "Tốt",
    n: "Mã",
    b: "Tượng",
    r: "Xe",
    q: "Hậu",
    k: "Vua"
  },
  chessOpen: "Hồi bé toi chơi cả Trắng lẫn Đen. Nay có sốp rồi, toi chỉ lo một bên thôi :))",
  chessResume: "Đánh tiếp ván cờ vua đang dở nè sốp ♟️",
  chessThink: "Từ từ, để toi tính…",
  chessThinkCheck: "Ái chà, chiếu rồi! Để toi đỡ cái…",
  chessPlayerCheck: "Chiếu rồi nha! Sốp giữ Vua cẩn thận nhé ⚡",
  chessCapture: (pieceName) => `Toi ăn quân ${pieceName} này nha :v Tới sốp nè.`,
  chessWin: "Hồi bé kiểu gì toi cũng thắng. Nay thua thiệt rồi :))",
  chessLose: "Hehe, lần này thắng người khác rồi!",
  chessDraw: "Hai đứa mình ngang cơ. Ván nữa khum?",
  chessUndo: "Okila, cho sốp đi lại nước vừa rồi nha.",
  chessReset: "Xếp bàn mới rồi! Sốp cầm Trắng, đi trước nha.",
  chessReplies: [
    "Tới sốp nè.",
    "Toi đi rồi. Sốp tính sao?",
    "Ò, giờ sốp sẽ đi đâu ta?",
    "Sốp cứ nghĩ thong thả nha."
  ],
  caroOpen: "Nay có sốp ngồi bên kia rồi! Sốp đánh X, toi đánh O nha :))",
  caroResume: "Đánh tiếp ván Caro đang dở nè sốp ✕",
  caroThink: "Để toi ngó đường chéo cái…",
  caroWin: "Ủa, nguyên một hàng từ bao giờ vậy sốp?",
  caroLose: "Toi nối được rồi nè hehe.",
  caroDraw: "Hết ô rồi. Hòa nha sốp.",
  caroUndo: "Okila, rút lại nước vừa rồi nha.",
  caroReset: "Ván Caro mới nè! Sốp đánh X, toi đánh O.",
  caroReplies: [
    "Tới X nè.",
    "Toi đánh O ở đây. Tới sốp.",
    "Sốp đang nhắm hàng nào đấy?",
    "Tới sốp. Toi ngồi canh :v"
  ]
};

// Nội dung máy chơi game thùng (Tetris & Đập chuột) ở góc dưới trái phòng Nam
export const ARCADE_COPY = {
  kicker: "🕹️ Máy game thùng · Phòng của Nam",
  title: "Máy game của Nam",
  tetris: {
    tabLabel: "🧱 Tetris",
    intro: () => "Hôm nay toi rảnh. Mà đã đặt lịch chơi game thì toi cũng tập trung hết sức nhá nhá nhá :v",
    playing: "Xoay và xếp khối cho kín hàng để ghi điểm · Vuốt ngang/xuống hoặc dùng phím mũi tên!",
    paused: "Tạm dừng một nhịp nha. Khi nào sẵn sàng bấm Chơi tiếp!",
    over: (score, best) =>
      score > 0 && score >= best
        ? `🎉 Kỷ lục mới! ${score} điểm. Sốp cũng tập trung dữ ha :))`
        : `Hết chỗ rồi! Sốp được ${score} điểm (Kỷ lục: ${best}). Chơi lại khum?`
  },
  mole: {
    tabLabel: "🐹 Đập chuột",
    intro: () => "Hôm nay toi rảnh. Chuột ló đầu ở ô nào, chạm ngay ô đó — né bom đỏ nha :v",
    playing: "Đập trúng liên tiếp để bật Combo ×2, ×3! Coi chừng đập nhầm bom đỏ nha!",
    paused: "Tạm dừng một nhịp nha — bấm Chơi tiếp để đập chuột tiếp!",
    over: (score, best, hits) =>
      score > 0 && score >= best
        ? `🏆 Kỷ lục mới! ${score} điểm (${hits} trúng). Sốp cũng tập trung dữ ha :))`
        : `Hết giờ! Sốp được ${score} điểm (${hits} trúng · Kỷ lục: ${best}).`
  }
};

// ============================================================================
// 5. QUẦY BAR CỦA NAM (THỰC ĐƠN, TÂM TRẠNG, CHUYỆN TRÒ, ĐỒ VẬT, HÓA ĐƠN 0Đ)
// ============================================================================
export const BAR_DRINKS = [
  {
    name: "Cà phê sữa đá",
    title: "Hai ly khác nhau",
    color: "#994622",
    glass: "tall",
    recipe: "Cho sữa vào trước, rót cà phê lên, thêm đá…",
    story: "Ly có sữa là của sốp. Còn ly đen đá ít ngọt kế bên là của toi. Sốp biết một ngày thiệt là đã của toi bắt đầu thế nào khum?",
    answers: [
      ["Bằng ly cà phê đó?", "Suýt đúng. Phải ngủ một giấc thiệt ngon đã. Dậy ăn món gì ngon, uống ly này, xong đi phơi nắng. Rồi, hạnh phúc :3"],
      ["Cho toi ngủ tiếp đi", "Okila. Vậy là sốp đang làm rất tốt phần đầu tiên rồi đó. zzz"]
    ],
    note: "Ly bên trái của sốp. Ly ít ngọt của toi."
  },
  {
    name: "Matcha đá",
    title: "Một ngày rất bận",
    color: "#74a245",
    glass: "round",
    recipe: "Đánh tan matcha, thêm đá. Sốp nghe tiếng đá chạm ly nè.",
    story: "Có hôm toi rảnh nguyên ngày mà vẫn tập trung cao độ từ đầu tới cuối. Sốp đoán hôm đó toi làm gì?",
    answers: [
      ["Nghiên cứu gì đấy?", "Cũng có hôm vậy. Đang chơi lại tò mò người ta làm game kiểu gì. Rồi ngồi mò luôn. Cái vườn này là một phần câu trả lời đó."],
      ["Chơi game chứ gì :v", "Ủa, ai khai? :)) Toi nghĩ đã dành hẳn một ngày để chơi thì phải chơi cho đã chứ."]
    ],
    note: "Hôm nay có hẹn với một ngày rảnh."
  },
  {
    name: "Soda cam",
    title: "Ai ghi điểm cuối?",
    color: "#f8892b",
    glass: "tall",
    recipe: "Cam, đá, rồi tới soda. Coi chừng bọt trào!",
    story: "Toi mê bóng rổ. Có lúc cả sân như nín thở chờ đúng một người ném. Mà hỏi toi trận đội mình thắng, ai ghi điểm cuối thì… toi chịu :))",
    answers: [
      ["Vậy Nam nhớ gì?", "Nhớ tụi toi đã cố hết sức. Từng đứa một. Rồi cả đội thắng. Kể lại tới khúc “tụi toi thắng” vẫn thấy vui ghê."],
      ["Sao lại mê bóng rổ?", "Được chạy nhảy thoải mái nè. Có lúc cả đội trông vào quyết định của toi. Rồi có lúc điều hay nhất toi làm được là chuyền cho đứa bên cạnh."]
    ],
    note: "Cụng ly một cái cho cả đội!"
  },
  {
    name: "Chocolate nóng",
    title: "Ngồi cạnh thôi",
    color: "#692f27",
    glass: "mug",
    recipe: "Khuấy chocolate từ từ. Nóng đấy, sốp cầm quai nha.",
    story: "Mới quen thì toi hay kiếm chuyện bắt chuyện trước. Thân rồi có khi hai đứa ngồi cạnh nhau, toi im re.",
    answers: [
      ["Sao càng thân càng im?", "Tại hồi mới quen, toi bận nghĩ xem kể gì cho sốp nghe. Giờ thì toi tò mò muốn biết hôm nay sốp đi đâu, gặp ai, có gì hay ho. Kể đi, toi hóng hehe."],
      ["Ngồi yên vậy nha", "Ừ, mình ngồi vậy ha. Lúc nào cậu muốn kể thì mình nghe. Cần mình góp ý, cậu cứ nói nhé."]
    ],
    note: "Cứ ngồi cho tới khi ly vừa ấm tay."
  },
  {
    name: "Mocktail tím",
    title: "Tối nay nghe gì?",
    color: "#a776d9",
    glass: "stem",
    recipe: "Rót thật chậm. Đợi hai lớp màu gặp nhau nha.",
    story: "Toi nghe đủ thứ nhạc. Nhưng mấy hôm trong đầu có nhiều chuyện chạy qua chạy lại, toi hay tìm jazz.",
    answers: [
      ["Nam nghĩ gì thế?", "Ò… nếu kể hết chắc sốp phải phụ toi dọn quầy luôn :)) Có khi toi cũng chưa biết bắt đầu từ chuyện nào."],
      ["Vậy cứ nghe nhạc thôi", "Ừ. Mình thích có người chịu ngồi nghe cùng, dù hết cả bài chẳng ai nói câu nào."]
    ],
    note: "Để dành một khoảng lặng giữa hai bài."
  },
  {
    name: "Nam chọn giúp",
    title: "Một trang bất kỳ",
    color: "#db5e79",
    glass: "stem",
    surprise: true,
    recipe: "Toi chọn cho sốp một câu chuyện bất kỳ kèm ly này nha.",
    story: "Chọn kiểu này giống lúc toi đi tiệm sách cũ ghê. Có khi chỉ vì một cái bìa mà toi đứng lại.",
    answers: [
      ["Rồi mua luôn hả?", "Có khi :v Cũng có hôm toi mở đại một trang. Đọc có mấy dòng mà muốn biết chuyện gì xảy ra trước đó, thế là mua."],
      ["Mở cho sốp một trang đi", "Trong nhà có cái tủ sách ấy. Sốp thử mở đại xem. Toi có để mấy dòng của mình trong đó."]
    ],
    note: "Cảm ơn sốp đã để toi chọn lần này."
  }
];

export const BAR_MOODS = [
  ["Vui lắm!",      "Ò, thế phải có tiếng cụng ly rồi. Một, hai, ba…", 2],
  ["Hơi mệt",       "Sốp ngồi nghỉ đi. Để toi pha cái gì ấm ấm cho cầm.", 3],
  ["Nghĩ hơi nhiều","Toi biết cảm giác ấy. Muốn ngồi đây một lát khum?", 4],
  ["Ghé ngó thôi",  "Ngó thoải mái hehe. Ưng món nào thì chỉ toi nha.", 1]
];

export const BAR_CONVERSATIONS = [
  {
    title: "Đi đâu cũng thích",
    story: "Có đợt toi dừng hết công việc một thời gian, đi đây đi đó xem thế giới ngoài kia thế nào. Hỏi toi thích nơi nào nhất hơi khó. Chỗ nào tới toi cũng thích.",
    answers: [
      ["Tới đó Nam làm gì?", "Đi bộ, kiếm gì ăn, ngồi nhìn mọi người mở hàng, chạy xe, đi làm. Nhìn một nơi cứ thế vận hành, còn mình thì tan vào đó."],
      ["Còn muốn đi đâu nữa?", "Toi muốn đi cho hết bản đồ Việt Nam trong 5 năm tới. Chắc mỗi nơi phải chừa ra một buổi chẳng lên kế hoạch gì, để còn đi lang thang hehe."]
    ]
  },
  {
    title: "Nam của bây giờ",
    story: "Có một thời gian toi cứ nghĩ mãi về chuyện người khác nhìn mình thế nào. Giờ có vài điều toi muốn người ta nhận ra qua những việc toi làm. Sốp muốn nghe khum?",
    answers: [
      ["Ừ, kể mình nghe", "Đã có lúc mình thấy mình là người xấu. Hồi trước gặp chuyện khó, mình trốn vào một góc rồi mới quay lại. Giờ mình tập ngồi xuống, nói cho hết chuyện và nhận phần trách nhiệm của mình. Mình vẫn đang tập mỗi ngày."],
      ["Kể chuyện nhỏ nhỏ thôi", "Giờ toi biết chọn việc gì cần làm, việc gì có thể thôi. Lâu lâu vẫn nghĩ hơi đần đần :v Mà so với toi hồi trước thì tiến bộ nhiều rồi đó."]
    ]
  },
  {
    title: "Có một quãng đường",
    story: "Hồi đi xa, mình học được khá nhiều điều. Có chuyện về một người từng đi cùng mình. Cũng có chuyện về lần mình phải tự chọn đường đi.",
    answers: [
      ["Về người đi cùng", "Tụi mình đi cùng nhau một khoảng không dài cũng không ngắn. Sau khi người ấy rời đi, mình mới hiểu đôi khi dù mình đã cố hết sức, mọi chuyện vẫn có thể khác với điều mình mong. Mình học được nhiều về yêu thương, cả cách mình thương một người nữa."],
      ["Về lần tự chọn", "Toi hay đùa là mình đi “vượt sướng”. Lớn lên được thương, được lo, nhiều lựa chọn có người sắp sẵn. Đến lúc phải tự quyết, toi mới thấy có bao nhiêu điều về cuộc sống mà mình chưa biết."]
    ]
  }
];

export const BAR_KEEPSAKES = {
  photo: [
    "Ảnh cuối phố",
    "Toi thích cái bóng vừa ra khỏi khung hình kia. Sốp đoán người ta đang đi đâu?"
  ],
  journal: [
    "Sổ tay",
    "Ghi cho ngày mai. Nếu có chuyện còn đang nói dở, nhớ quay lại nói cho xong."
  ],
  cat: [
    "Vuốt Sữa",
    "Sữa hé một mắt. Thấy tay sốp rồi. Cẩn thận nha :v"
  ]
};

export const BAR_WISHES = [
  "Mong tối nay sốp ngủ một giấc thiệt ngon.",
  "Chúc sốp mai thức dậy có món mình thích để ăn.",
  "Chúc sốp kiếm được một góc nắng vừa ý."
];

export const BAR_THOUGHTS = [
  "Toi thích có một góc riêng. Thân mấy thì thỉnh thoảng toi vẫn muốn ngồi ở đó một mình.",
  "Có ai chơi cờ một mình mà cũng muốn giấu chiến thuật như toi khum?",
  "Nếu hôm nay sốp có chuyện vui bé xíu mà chưa biết khoe với ai, toi hóng."
];

export const BAR_WINDOW_QUOTES = {
  morning: "Kéo ghế qua đây sốp, nắng vừa tới chân nè.",
  day:     "Ngoài kia nắng quá. Đá trong ly cũng chạy trốn hết rồi.",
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
  photo:   "Ảnh cuối phố",
  journal: "Sổ tay",
  window:  "Cửa sổ",
  cat:     "Vuốt Sữa",
  tarot:   "🔮 Bài Tarot"
};

export const BAR_RECEIPT_COPY = {
  header: "QUẦY BAR CỦA NAM",
  items: ["Một ly nước", "Vài câu chuyện", "Một chút thời gian", "TỔNG CỘNG"],
  price: "0đ",
  footer: "♥  Cảm ơn đã ghé qua  ♥",
  fileName: "quay-bar-cua-nam.png"
};

export const BAR_COPY = {
  welcome: () =>
    "A, có khách! Kéo ghế lại đây sốp ơi. Hôm nay toi mời một ly, tiện thể kể sốp nghe chút chuyện của toi.",
  sitPrompt: "Hôm nay sốp thấy trong người thế nào?",
  menuTitle: "Hôm nay toi mời",
  recommendedBadge: "★ Nam gợi ý",
  topicsTitle: "Ngồi thêm một lát",
  topicsPrompt: "Mình ngồi thêm chút ha. Sốp muốn nghe chuyện nào? Dấu ✓ là chuyện mình đã kể.",
  exploreTitle: "Ngó quanh quầy",
  explorePrompt: "Sốp chạm thử một món trên quầy đi. Cái radio với cuốn sổ đều có chuyện riêng đấy.",
  radioTitle: "Radio · Tần số của Nam",
  windowTitle: "Nhìn qua cửa sổ",
  vinylPrompt: "Sốp chọn nhạc đi, để toi lo phần nước.",
  audioUnsupported: "Trình duyệt này chưa phát được nhạc. Sốp vẫn ngồi nghe toi kể chuyện được nha."
};

// Bộ bài Tarot 22 lá Ẩn Chính (Major Arcana) — mỗi lần bốc chọn ngẫu nhiên 1 lá
// kèm 1 lời nhắn gợi tự ngẫm trong danh sách `messages` của lá đó.
export const BAR_TAROT_COPY = {
  introTitle: "🔮 Bốc một lá cùng toi khum?",
  introPrompt: () =>
    "Sốp cứ nghĩ tới một chuyện đang bận tâm, rồi chọn một lá. Đọc thử xem câu nào hợp với mình. Nếu thấy chẳng liên quan thì thôi, mình quay lại uống nước :v",
  cardHeader: "TAROT · QUẦY BAR CỦA NAM",
  cardFooter: "Một mẩu chuyện nhỏ từ quầy bar của Nam",
  fileName: "tarot-quay-bar-cua-nam.png"
};

export const BAR_TAROT_CARDS = [
  {
    id: "fool", numeral: "0", name: "The Fool · Kẻ Khờ",
    keywords: "Khởi đầu · Tò mò · Bước nhẹ",
    art: "fool", palette: ["#2e4f73", "#5992ba", "#ffe066", "#fff8d6"],
    messages: [
      "Có việc gì cậu muốn thử chỉ vì thấy vui?",
      "Chọn một con đường cậu vẫn hay đi ngang mà chưa rẽ vào.",
      "Hồi bé mình ngồi đánh cờ một mình chỉ để xem bên nào thắng :v"
    ]
  },
  {
    id: "magician", numeral: "I", name: "The Magician · Pháp Sư",
    keywords: "Sáng tạo · Khéo léo · Hành động",
    art: "magician", palette: ["#3a1f47", "#6b2f66", "#ffd15c", "#ff8c66"],
    messages: [
      "Nhìn quanh bàn xem. Cậu có thể làm gì với những thứ sẵn có?",
      "Cái vườn này bắt đầu bằng mấy ô màu. Cậu muốn đặt ô đầu tiên ở đâu?",
      "Có điều gì cậu làm dễ đến mức quên mất mình đã từng phải học?"
    ]
  },
  {
    id: "priestess", numeral: "II", name: "The High Priestess · Nữ Tư Tế",
    keywords: "Trực giác · Lắng nghe · Yên tĩnh",
    art: "priestess", palette: ["#1c254f", "#34488a", "#9ce3ff", "#fff0a8"],
    messages: [
      "Nếu để điện thoại úp xuống một lúc, ý nghĩ nào quay lại đầu tiên?",
      "Có câu trả lời cậu muốn giữ riêng thêm một thời gian không?",
      "Điều gì cậu đã nhận ra mà vẫn chưa gọi được thành tên?"
    ]
  },
  {
    id: "empress", numeral: "III", name: "The Empress · Nữ Hoàng",
    keywords: "Ấm áp · Nuôi dưỡng · Nở hoa",
    art: "empress", palette: ["#2c4a34", "#558255", "#ff9bb5", "#ffe17d"],
    messages: [
      "Từ sáng tới giờ cậu ăn được món gì ngon chưa?",
      "Mình thích được ai đó nhớ đúng món nước mình hay gọi. Cậu thích uống gì?",
      "Thử dành cho mình một buổi sáng đủ lâu để ngồi ăn thong thả."
    ]
  },
  {
    id: "emperor", numeral: "IV", name: "The Emperor · Hoàng Đế",
    keywords: "Vững vàng · Rõ ràng · Điểm tựa",
    art: "emperor", palette: ["#4a1e24", "#7d3138", "#f7c459", "#ff8d5c"],
    messages: [
      "Trong lịch tuần này, cậu dành góc nào cho riêng mình rồi?",
      "Có một lời hẹn nào với chính mình cậu muốn giữ?",
      "Nếu được tự đặt giờ đóng cửa cho một ngày bận rộn, cậu chọn mấy giờ?"
    ]
  },
  {
    id: "hierophant", numeral: "V", name: "The Hierophant · Giáo Hoàng",
    keywords: "Học hỏi · Truyền cảm hứng · Chiều sâu",
    art: "hierophant", palette: ["#3b2c20", "#694e38", "#f7d47c", "#9fd6b2"],
    messages: [
      "Có lời dặn nào hồi bé tới giờ cậu vẫn làm theo?",
      "Nếu được hỏi lại người từng dạy cậu một điều, cậu sẽ hỏi gì?",
      "Cách làm quen thuộc này còn hợp với cậu của hôm nay không?"
    ]
  },
  {
    id: "lovers", numeral: "VI", name: "The Lovers · Tình Nhân",
    keywords: "Kết nối · Đồng điệu · Chọn lựa",
    art: "lovers", palette: ["#4d233d", "#8a3f63", "#ff7a99", "#ffe596"],
    messages: [
      "Cậu muốn cùng ai làm một việc rất bình thường, như đi chợ chẳng hạn?",
      "Điều gì khiến cậu thấy thoải mái khi ngồi im bên một người?",
      "Khi hai người muốn hai điều khác nhau, cậu muốn bắt đầu cuộc trò chuyện thế nào?"
    ]
  },
  {
    id: "chariot", numeral: "VII", name: "The Chariot · Cỗ Xe",
    keywords: "Tiến bước · Tập trung · Bứt phá",
    art: "chariot", palette: ["#1f364d", "#345d82", "#ffd966", "#7be0d6"],
    messages: [
      "Có nơi nào cậu tự chọn làm điểm đến lần này chưa?",
      "Đã đi được một đoạn rồi. Nhìn lại xem cậu thích khúc nào nhất?",
      "Thử chọn đúng một việc để làm cho xong hôm nay."
    ]
  },
  {
    id: "strength", numeral: "VIII", name: "Strength · Sức Mạnh",
    keywords: "Dịu dàng · Kiên định · Bản lĩnh",
    art: "strength", palette: ["#522c1b", "#8f4e2a", "#ffc857", "#ff8c66"],
    messages: [
      "Lần gần nhất cậu bình tĩnh ngồi lại với một chuyện khó là khi nào?",
      "Có câu nào khó nói mà cậu muốn tập nói thật khẽ trước không?",
      "Hôm nay cậu đã bỏ bao nhiêu công sức vào chuyện chẳng ai thấy?"
    ]
  },
  {
    id: "hermit", numeral: "IX", name: "The Hermit · Ẩn Sĩ",
    keywords: "Lắng lại · Ánh đèn nhỏ · Hiểu mình",
    art: "hermit", palette: ["#1c2436", "#31405c", "#ffe28a", "#9ec5e6"],
    messages: [
      "Góc riêng của cậu có tiếng nhạc hay yên tĩnh?",
      "Nếu có một tiếng không ai gọi, cậu muốn làm gì?",
      "Cậu có thể xin chút thời gian riêng và hẹn lúc mình quay lại."
    ]
  },
  {
    id: "wheel", numeral: "X", name: "Wheel of Fortune · Bánh Xe Vận Mệnh",
    keywords: "Cơ duyên · Chuyển nhịp · May mắn",
    art: "wheel", palette: ["#2b224a", "#524080", "#ffd15c", "#74d6ff"],
    messages: [
      "Chuyện gì tình cờ đưa cậu tới đây hôm nay vậy?",
      "Nhìn lại một năm trước, có điều gì hôm nay làm cậu bất ngờ?",
      "Nếu kế hoạch đổi vào phút cuối, phần nào cậu vẫn muốn giữ?"
    ]
  },
  {
    id: "justice", numeral: "XI", name: "Justice · Công Lý",
    keywords: "Cân bằng · Thẳng thắn · Công bằng",
    art: "justice", palette: ["#233b3b", "#3d6966", "#f7d472", "#d9f0e6"],
    messages: [
      "Trong chuyện ấy, phần nào cậu muốn nhận trách nhiệm?",
      "Nếu bạn thân kể đúng câu chuyện của cậu, cậu sẽ nói gì với họ?",
      "Cậu muốn sửa điều gì bằng một hành động cụ thể?"
    ]
  },
  {
    id: "hanged", numeral: "XII", name: "The Hanged Man · Người Treo Ngược",
    keywords: "Góc nhìn mới · Tạm dừng · Thả lỏng",
    art: "hanged", palette: ["#24334a", "#3d5a7d", "#8ce3d1", "#ffe699"],
    messages: [
      "Thử ngồi sang phía bên kia bàn cờ. Cậu nhìn thấy nước nào mới?",
      "Để chuyện ấy qua một giấc ngủ rồi đọc lại xem sao.",
      "Nếu được bỏ qua một giả định ban đầu, cậu sẽ bỏ điều gì?"
    ]
  },
  {
    id: "death", numeral: "XIII", name: "Death · Chuyển Hóa",
    keywords: "Khép chương cũ · Đổi mới · Nhẹ lòng",
    art: "death", palette: ["#1e1a29", "#3d3352", "#f5e6c8", "#ff9e7d"],
    messages: [
      "Có điều gì từng rất hợp với cậu, giờ đã khác rồi?",
      "Khi dọn một góc bàn, món nào cậu muốn giữ lại?",
      "Nếu viết dòng cuối cho đoạn này, cậu sẽ viết gì?"
    ]
  },
  {
    id: "temperance", numeral: "XIV", name: "Temperance · Chừng Mực",
    keywords: "Hài hòa · Kiên nhẫn · Chữa lành",
    art: "temperance", palette: ["#203d4a", "#3b6e80", "#8de6d0", "#ffd97d"],
    messages: [
      "Ly của mình ít ngọt. Còn cậu, thế nào là vừa?",
      "Việc nào hôm nay có thể làm chậm lại một chút?",
      "Cậu muốn dành thêm mười phút cho điều gì mỗi ngày?"
    ]
  },
  {
    id: "devil", numeral: "XV", name: "The Devil · Cám Dỗ",
    keywords: "Tự do · Gỡ ràng buộc · Tỉnh táo",
    art: "devil", palette: ["#331926", "#5e2940", "#ff6b6b", "#ffd166"],
    messages: [
      "Điều gì làm cậu cứ bảo “thêm năm phút nữa” vậy?",
      "Sau lần gần nhất gật đầu vì ngại, cậu thấy thế nào?",
      "Nếu tối nay tắt thông báo một ứng dụng, cậu sẽ chọn cái nào?"
    ]
  },
  {
    id: "tower", numeral: "XVI", name: "The Tower · Tòa Tháp",
    keywords: "Bất ngờ · Thức tỉnh · Xây lại",
    art: "tower", palette: ["#261d30", "#4f3454", "#ffca57", "#ff6e5c"],
    messages: [
      "Khi kế hoạch thay đổi hết, cậu thường gọi ai đầu tiên?",
      "Nếu hôm nay chỉ sắp xếp được một việc, cậu muốn bắt đầu từ đâu?",
      "Chuyện vừa xảy ra khiến cậu nhìn khác đi điều gì?"
    ]
  },
  {
    id: "star", numeral: "XVII", name: "The Star · Ngôi Sao",
    keywords: "Hy vọng · Dịu nhẹ · Ánh sáng",
    art: "star", palette: ["#152445", "#27457a", "#ffe680", "#8ae8ff"],
    messages: [
      "Có điều gì ở tuần tới mà cậu đang mong tới gần?",
      "Một ước muốn bé xíu cũng vừa cái chậu cuối vườn đấy.",
      "Hồi nhỏ cậu muốn lớn lên được làm gì? Giờ còn thích không?"
    ]
  },
  {
    id: "moon", numeral: "XVIII", name: "The Moon · Mặt Trăng",
    keywords: "Mơ mộng · Cảm xúc · Đi qua sương",
    art: "moon", palette: ["#191f40", "#333f75", "#f5e399", "#b3c7ff"],
    messages: [
      "Trong những điều đang nghĩ, điều nào cậu biết chắc đã xảy ra?",
      "Có câu nào cậu muốn hỏi thẳng để đỡ phải đoán không?",
      "Đêm nay đầu óc hơi ồn à? Mình hay tìm một bản jazz."
    ]
  },
  {
    id: "sun", numeral: "XIX", name: "The Sun · Mặt Trời",
    keywords: "Rạng rỡ · Niềm vui · Trọn vẹn",
    art: "sun", palette: ["#5c3518", "#9e5c26", "#ffe366", "#fff6cc"],
    messages: [
      "Chỗ nào gần cậu nhất có nắng buổi sáng?",
      "Hôm nay có chuyện vui nào cậu muốn khoe ngay với ai đó?",
      "Nếu ngày mai được dậy thật khoan khoái, cậu muốn ăn gì?"
    ]
  },
  {
    id: "judgement", numeral: "XX", name: "Judgement · Tiếng Gọi",
    keywords: "Thức giấc · Phản hồi · Sang trang",
    art: "judgement", palette: ["#28234a", "#4d4382", "#ffd973", "#ff99b8"],
    messages: [
      "Có việc gì cậu từng gác lại và giờ muốn thử thêm lần nữa?",
      "Nếu được gặp mình của ba năm trước, cậu sẽ kể tin gì đầu tiên?",
      "Khi nào cậu nhận ra mình đã làm khác đi so với trước?"
    ]
  },
  {
    id: "world", numeral: "XXI", name: "The World · Thế Giới",
    keywords: "Tròn đầy · Hoàn thiện · Chặng mới",
    art: "world", palette: ["#1a3d38", "#2f6b5f", "#ffe078", "#92f0b5"],
    messages: [
      "Cậu vừa đi hết một vòng. Có góc nào muốn quay lại lâu hơn?",
      "Khi xong một việc lớn, cậu thường rủ ai đi ăn mừng?",
      "Nếu giữ một tấm ảnh của quãng đường vừa qua, cậu sẽ chọn khoảnh khắc nào?"
    ]
  }
];

export const BAR_CONTENT = {
  drinks: BAR_DRINKS,
  moods: BAR_MOODS,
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
// 6. VƯỜN ĐAM MÊ (5 CÂY, 3 NỤ MONG, 3 CHẶNG ĐI DẠO, 6 HẠT GIỐNG, THẺ PNG)
// ============================================================================
export const GARDEN_PLANTS = [
  {
    name: "Hướng dương",
    title: "Giữ lại một khoảnh khắc",
    action: "Cầm máy ảnh",
    intro: "Cùng một góc vườn, sáng với chiều trông khác nhau ghê.",
    story: "Toi muốn ghi lại cuộc sống của mình. Có hôm viết được mấy dòng. Có hôm chỉ muốn giữ đúng cái màu nắng lúc ấy thôi. Sốp chọn giúp toi một góc đi."
  },
  {
    name: "Tulip",
    title: "Một ô màu",
    action: "Vẽ cùng Nam",
    intro: "Sốp đoán coi cần mấy ô màu để vẽ một bông hoa?",
    story: "Hồi tò mò về làm game, toi cứ nghĩ tới chuyện làm sao để người khác bước vào được khu vườn của mình. Giờ sốp vào được rồi, vẽ thêm gì ở đây khum?"
  },
  {
    name: "Bạc hà",
    title: "Đi dạo với toi",
    action: "Đi dạo",
    intro: "Sốp hay làm gì đầu tiên khi tới một nơi lạ?",
    story: "Toi thích đi bộ. Đói thì ghé ăn, mỏi chân kiếm chỗ ngồi, ngó xem một ngày ở đây người ta sống thế nào."
  },
  {
    name: "Xương rồng",
    title: "Việc còn dở",
    action: "Dựng cây lên",
    intro: "Hình như cây này nghiêng thêm một chút rồi.",
    story: "Toi không thích để chuyện gì dở giữa chừng. Có lúc phải dừng một tí để nghĩ cho ra. Như giờ nè, đỡ cây chỗ nào để khỏi đụng gai ta?",
    ending: "Ò, thẳng rồi! Cảm ơn sốp. Vậy là xong một việc."
  },
  {
    name: "Anh đào",
    title: "Ba nụ, ba điều mong",
    action: "Xem ba nụ",
    intro: "Trên này có ba cái nụ. Toi gửi mỗi nụ một điều mình mong.",
    story: "Có chuyện toi tính bằng năm. Có chuyện nghĩ tới nghĩ lui, chỉ thấy một bữa cơm tối."
  }
];

export const GARDEN_DREAMS = [
  [
    "Nụ 1 · Đi",
    "Toi muốn hoàn thành bản đồ Việt Nam trong 5 năm tới. Nếu có dịp quay lại một nơi, toi muốn thử đi ngang con đường cũ vào một giờ khác. Chắc sẽ gặp một phiên bản khác của nơi ấy."
  ],
  [
    "Nụ 2 · Đồng hành",
    "Toi muốn có người đi cùng mình lâu lâu một chút. Hai đứa đi dạo qua một góc quen, ngồi đánh ván cờ, nghe nhạc, nói đủ thứ chuyện. Rồi một đứa hỏi “Tối nay ăn gì?” Thế là đi chợ, về nhà nấu cơm."
  ],
  [
    "Nụ 3 · Lưu giữ",
    "Mình muốn âm thầm ghi lại những chuyện của mình. Có người biết đến cũng vui, không ai biết thì mình vẫn muốn làm. Vì có mấy điều ở trong đầu lâu lắm, tới lúc thử kể ra mình mới biết là khó. Cậu đi tới tận cái cây này rồi. Chắc là mình kể được một chút ha."
  ]
];

export const GARDEN_WALKS = [
  ["Ghé quán",    "Bàn gần cửa",     "Cho toi một đen đá ít ngọt. Còn sốp cứ coi menu đi, toi giữ chỗ này nhìn ra đường được nè."],
  ["Qua con hẻm", "Hai bên mái nhà", "Giàn hoa giấy vươn từ nhà này sang tận nhà bên kia. Đố sốp gốc nó nằm bên nào?"],
  ["Ngắm chiều",  "Bên bờ sông",     "Ngồi thêm xíu nha. Toi muốn nhìn cho tới lúc vệt nắng cuối cùng trên mặt nước biến mất."]
];

export const GARDEN_SEEDS = [
  ["Dũng cảm",    "#ffcb45", "Nếu còn run, cậu thử viết ra câu đầu tiên mình muốn nói xem."],
  ["Yêu mình",    "#ff91ac", "Mai gọi đúng món cậu thích ăn nhé."],
  ["Sáng tạo",    "#c29aff", "Cái vườn này cũng từng chỉ là một ý nghĩ hơi nghịch một chút."],
  ["Bình yên",    "#91e2ad", "Mong cậu có một góc riêng và đủ thời gian ngồi ở đó."],
  ["Nhiệt huyết", "#ff6653", "Chúc cậu có một buổi mải mê đến độ quên nhìn đồng hồ."],
  ["Khởi đầu",    "#fffdeb", "Vậy là hôm nay đã có một dòng để sau này đọc lại rồi."]
];

export const GARDEN_INKS = ["#263c40", "#fc7855", "#ffc742", "#65bd68", "#529dc5", "#bc89db", "#fff7d8"];
export const GARDEN_INK_LABELS = ["Mực", "Đỏ", "Vàng", "Xanh lá", "Xanh biển", "Tím", "Kem", "Tẩy"];

export const GARDEN_DISCOVERIES = {
  tree: {
    title: "Dưới tán cây",
    day: "Ngồi đây trốn nắng một lát. Còn nắng sớm thì nhường toi một chỗ với.",
    night: "Sốp đứng yên tí coi. Giữa mấy luống cây có đốm sáng đang bay kìa."
  },
  mushroom: {
    title: "Dưới tán nấm",
    text: "Tìm ra chỗ trú mưa của ong rồi. Thử ngó bên nhà kính xem ong đâu nha."
  },
  bee: {
    title: "Ong",
    text: "Thì ra cũng mê hướng dương giống toi."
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
  greetingEmpty: "Sốp tưới thử một cây đi, toi kể vì sao toi trồng nó. À, cái chậu cuối là của sốp đó.",
  greetingBloom: "Cây của sốp nở rồi kìa! Chạm chậu cuối để xem lại lời mình viết nha.",
  storageBlocked: "Trình duyệt đang chặn lưu. Tải ảnh PNG trước khi tải lại trang để giữ thẻ nhé.",
  journalTitle: "Nhật ký của Nam",
  journalPrompt: "Mỗi cây giữ một chuyện toi thích làm hoặc đang tập làm. Sốp muốn đọc chuyện nào trước?",
  wateringTitle: "Đang tưới…",
  wateringText: "Chút nước cho cây nè…",
  blossomTitle: "Ba nụ, ba điều mong",
  blossomPrompt: "Sốp muốn nghe điều nào?",
  seedPromptTitle: "Chậu cuối · Của sốp",
  seedPromptText: "Sốp muốn chăm điều gì trong thời gian tới?",
  seedComposeHint: "Ghi một điều sốp muốn làm, tối đa 80 ký tự. Sau khi tưới, lời này chỉ lưu trong trình duyệt này.",
  seedEmptyError: "Viết vài chữ cho hạt giống của sốp nhé.",
  seedPlaceholder: "Mình muốn…",
  seedSownTitle: "Hạt nằm trong đất rồi",
  seedSownHint: "Tưới nước để lưu lời của sốp nha.",
  seedShareNotice: "Ảnh có cả lời sốp vừa viết. Nhớ xem lại trước khi gửi nha.",
  cardHeader: "KHU VƯỜN CỦA NAM",
  cardSignature: "♥  Nam",
  photoCaptionPrefix: "Vườn đam mê qua mắt"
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
  hats: ["straw", "beanie", "headband", "none"],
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
    { id: "terracotta", label: "Cam đất",          main: "#b35432", hi: "#d4704a", strap: "#c25f3b", shirt: "#fff3d6", btn: "#ffe075" }
  ]
};

export const DEFAULT_APPEARANCE = {
  hat: "straw",
  hair: "chestnut",
  skin: "fair",
  outfit: "denim"
};

// Ngoại hình thống nhất của Nam trong Phòng khách, Quầy bar & Vườn đam mê
export const NAM_APPEARANCE = {
  hat: "none",
  hair: "caramel",
  skin: "fair",
  outfit: "forest"
};

export const AMBIENT_LABELS = {
  leaves:   "🍃 Tiếng lá xào xạc",
  crickets: "🦗 Tiếng dế kêu",
  frogs:    "🐸 Tiếng ếch kêu",
  cat:      "🐱 Tiếng mèo kêu"
};

export const NAM_ROOM_REACTIONS = {
  sofa: "Ngồi bên kia đi sốp!",
  arcade: "Phá kỷ lục thử khum?",
  aquarium: "Chúng nó thấy đồ ăn rồi :))",
  tv: "Để toi kiếm kênh.",
  bookshelf: "Mở đại một trang đi.",
  telescope: "Sốp nhìn lên chút nè.",
  todolist: "Ò, có người cổ vũ kìa!",
  arcadeRecord: "Kỷ lục mới! Tập trung dữ ha :))",
  boardWin: "Nay thua thiệt rồi :))",
  boardLose: "Hehe thắng người khác rồi!",
  boardDraw: "Hai đứa mình ngang cơ nha!"
};

// Gom nhóm toàn bộ nội dung thành 1 object tổng cho ai muốn tra cứu trực quan
export const CONTENT = {
  contact: CONTACT,
  setup: SETUP_COPY,
  buildings: D,
  questOrder: QUEST_ORDER,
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
    toasts: ROOM_TOASTS,
    bookshelf: BOOKSHELF_COPY,
    bookQuotes: BOOK_QUOTES,
    todolist: TODOLIST_COPY,
    todos: NAM_TODOS,
    tvChannels: TV_CHANNELS,
    aquariumLines: AQUARIUM_LINES,
    telescopeQuotes: TELESCOPE_QUOTES,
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
    defaultVisitor: DEFAULT_APPEARANCE,
    nam: NAM_APPEARANCE
  },
  ambientLabels: AMBIENT_LABELS
};
