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
  instagram: "https://www.instagram.com/nvon.5/",
  email: "dotranphuongnam@gmail.com",
  secretCodeWord: "Mèo Sữa 3 sao"
};

export const SETUP_COPY = {
  defaultGuestName: "sốp",
  createTitle: "Hê ló sốp :v",
  createDesc: "Toi là Nam. Sốp tò mò về toi mà chưa biết nhắn gì hả? Vào đây chơi trước cũng được.",
  createSubmit: "Vào vườn ▶",
  editTitle: "Sốp muốn đổi gì nè?",
  editDesc: "Chỉnh lại tên hoặc đổi đồ mới cho nhân vật của bạn nha.",
  editSubmit: "Lưu thay đổi",
  savedEditToast: (name) => `✨ Đã lưu nhân vật của ${name}!`,
  firstGateToast: () => "🏡 Nam đang đợi trong căn nhà nhỏ ở góc trên bên trái · Bạn có thể ghé nhà chào Nam hoặc dạo quanh vườn trước.",
  returningToast: (name) => `🌿 Chào mừng ${name} quay lại Khu Vườn Của Nam!`
};

// ============================================================================
// 2. 5 GÓC KHU VƯỜN, THỨ TỰ HÀNH TRÌNH & LÁ THƯ CUỐI
// ============================================================================
export const D = {
  home: {
    name: "Nhà của Nam",
    por: "🏡",
    title: "Hê ló, sốp ơi!",
    clue: "Ghé <strong>Quầy bar</strong> bên ngoài để chọn một ly nước và nghe thêm chuyện của Nam.",
    html: (safeName, isRepeat = false) =>
      isRepeat
        ? `
      <p class="tw">Ò, ${safeName} đây rồi. Hôm nay muốn kể gì cho toi nghe khum? Hay hai đứa ngồi đánh cờ một lát?</p>
      <div class="item">
        <h3>🧭 Góc nhỏ trong phòng khách</h3>
        <small>Ngồi <strong>sofa chơi Cờ vua / Caro</strong> cùng Nam, thử <strong>máy game thùng</strong> ở góc trái, <strong>cho cá ăn 🐠</strong>, <strong>đổi kênh Tivi 📺</strong>, mở trang ngẫu nhiên ở <strong>tủ sách 📚</strong>, xem <strong>danh sách việc 📋</strong> hoặc ngắm trời qua <strong>kính thiên văn 🔭</strong>.</small>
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
    clue: "Ghé <strong>Hộp thư</strong> ở góc dưới bên phải để xem thông tin liên hệ và mở khóa Lá thư cuối.",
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
      <div class="nam-quote-bar"><span class="nam-quote-badge">Nam</span><p class="tw">Còn tan làm thì… sốp thấy cái vườn này rồi đó :v</p></div>
    `
  },
  mail: {
    name: "Hộp thư",
    por: "📮",
    title: "Hê ló sốp :v",
    clue: "Khám phá nốt các góc còn lại trong vườn để mở khóa Lá thư cuối.",
    html: `
      <div class="nam-quote-bar"><span class="nam-quote-badge">Nam</span><p class="tw">Nếu sốp muốn bắt chuyện mà chưa nghĩ ra câu nào, cứ gửi đúng dòng trên thôi. Phần kiếm chuyện để nói cứ để toi hehe.</p></div>
      <div class="item">
        <h3>💌 Lúc nào muốn tâm sự</h3>
        <small>Có chuyện muộn phiền cũng có thể tìm Nam nhé. Cậu muốn kể tới đâu thì kể. Mình sẽ nghe, khi nào cần mình góp ý thì bảo mình.</small>
      </div>
      <div class="row">
        <a class="btn btn-primary" data-outbound="instagram" href="${CONTACT.instagram}" target="_blank" rel="noopener">📸 Nhắn qua Instagram</a>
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
  toast: "💌 Đã khám phá đủ 5/5 góc! Nam có một lá thư gửi bạn.",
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
    `✨ Còn <strong>${remaining} món lấp lánh</strong> giấu trong vườn. Hôm nào thích đi tìm thì quay lại nha.`
};

// ============================================================================
// 3. MÀN HÌNH TẢI & NGOẠI CẢNH (3 CHÚ MÈO SỮA · MỰC · HUSKY, AO CÁ, 3 BÍ MẬT)
// ============================================================================
export const LOADING_STEPS = {
  reduced: [{ pct: 100, msg: "Mở cổng rồi, mời bạn vào vườn!", delay: 90 }],
  normal: [
    { pct: 24,  msg: "Đang mở cổng vườn…",           delay: 140 },
    { pct: 56,  msg: "Đang kê ghế bên ao cá…",       delay: 350 },
    { pct: 84,  msg: "Đang gọi bé mèo Sữa…",         delay: 560 },
    { pct: 100, msg: "Xong rồi, mời bạn vào vườn!",  delay: 760 }
  ]
};

// Lời thoại ngôi thứ nhất của 3 chú mèo ngoài vườn: Sữa (mèo mướp), Mực (mèo đen), Husky (mèo xám)
export const PET_DIALOGS = {
  sua: [
    "Meo! Sữa là bé cả nhà anh Nam đó. Năm tuổi rồi mà vẫn khỏe re, ngày nào cũng bày trò đều đều!",
    "Meow~ *phóng tới cắn yêu tay bạn một cái rồi vọt lẹ* Đố bắt được Sữa nha :3",
    "Hứ, gọi tay không là Sữa không quay lại đâu… trừ khi trên tay bạn có đồ ăn thì tính tiếp!",
    "Khoan đưa tay ra vội — Sữa tính sẵn ba đường chạy quanh vườn rồi đó hehe.",
    "Suỵt! Sữa biết trong vườn anh Nam giấu ba món lấp lánh lận. Bạn tìm đủ chưa?"
  ],
  muc: [
    "Mew~ Mực là bé thứ hai nhà anh Nam. Thử lơ Mực một xíu đi rồi biết tay Mực nè.",
    "Chụt! *rón rén lại gần hôn lén một cái lúc bạn vừa quay đi* Bất ngờ chưa~",
    "Meo~ Bị Mực hôn lén rồi đúng không? Anh Nam cũng hay bị Mực làm vậy hoài à!",
    "*ghé má dụi nhẹ vào tay bạn* Ở yên thêm xíu nữa đi, vuốt chỗ sau tai này thích lắm luôn…",
    "Mực không chạy nhanh như chị Sữa đâu, Mực chỉ thích ở cạnh nghe bạn kể chuyện thôi mew~"
  ],
  husky: [
    "Mèo đây, không phải chó đâu nha. Anh Nam đặt tên Husky vậy thôi đó :v",
    "Bạn chịu khó qua bên này vuốt giùm nha… Husky đang bận nằm dài phơi nắng rồi.",
    "*khẽ dịch người sang một chút* Nè, Husky chừa cho bạn một góc bóng râm rồi đó.",
    "Hai đứa kia chạy khắp vườn mặc kệ tụi nó. Ở đây nằm yên nghe gió thích hơn nhiều… zzz",
    "Bạn đi một vòng vườn rồi hả? Nãy giờ Husky cũng vừa trở mình được một cái. Coi như cả hai đều có vận động :))"
  ]
};

// Giữ alias PET_LINES trỏ về Sữa để tương thích ngược
export const PET_LINES = PET_DIALOGS.sua;

// Ao cá · Mô tả khoảnh khắc theo thời gian thực + lời thoại của Nam
export const POND_QUOTES = {
  morning: "🌅 Sương sớm còn đọng trên mép ô · Nam: “Sáng ra đây ngồi đón gió một lát tỉnh táo liền ha.”",
  day:     "☀️ Bóng râm chiếc ô phủ vừa hai chỗ ngồi · Nam: “Ghế trong bóng râm dành cho sốp đó.”",
  sunset:  "🌇 Ánh chiều trải vệt vàng trên mặt ao · Nam: “Ném thử một viên sỏi vào chỗ nắng vàng kia xem.”",
  night:   "🌙 Đom đóm lập lòe quanh bụi cỏ ven bờ · Nam: “Đom đóm ra ngồi cùng mình rồi kìa.”"
};

// Chuỗi câu chuyện được kể khi tương tác với Ao cá (ngồi ghế, cho cá ăn, ném sỏi)
export const POND_STORIES = {
  intro:
    "🪷 Bên ao cá · Nam: “Hồi bé, ra ao của bà toi có ba việc: cho cá ăn, câu cá hoặc ném sỏi. Trong túi có ít cám với sỏi — sốp thử cái nào?”",
  feed: [
    "🐠 Đàn cá kéo nhau nổi lên đớp mồi · Nam: “Ê, cả đám kéo tới ăn kìa! Mấy con cá chép này nhớ tiếng bước chân giỏi lắm.”",
    "🐠 Hạt cám rơi chậm quanh đám lá sen · Nam: “Hồi xưa bà hay dặn rải từng nhúm nhỏ thôi, để con bé nhất ngoài góc ao cũng kịp bơi tới ăn.”",
    "🐠 Đàn cá lượn vòng dưới bóng ô · Nam: “Có hôm toi ngồi rải đồ ăn cả tiếng, chỉ để đếm xem hôm nay có thiếu con vằn cam nào không.”",
    "🐠 Vài chú cá quẫy đuôi bắn tia nước nhỏ · Nam: “Sữa thích ngồi mép đá nhìn tụi nó lắm, cơ mà chẳng bao giờ dám thò chân xuống nước đâu :v”"
  ],
  stone: [
    "🪨 Tõm! Vòng sóng lan rộng trên mặt ao · Nam: “Coi vòng tròn chạy tới đâu nha. Hồi bé toi tập ném sỏi liệng mãi mà vẫn chìm ngay phát đầu :))”",
    "🪨 Viên sỏi rơi gọn cạnh tán lá sen · Nam: “Mỗi lần trong đầu có chuyện nghĩ mãi không ra, toi hay ra ao ném vài viên sỏi cho tới lúc mặt nước phẳng lại.”",
    "🪨 Hai vòng sóng nhỏ chạm nhau rồi tan dần · Nam: “Nhớ mấy trưa hè ở nhà bà, ngoài vườn ve kêu râm ran, chỉ có chỗ mép ao này là mát rượi.”",
    "🪨 Mặt ao gợn sóng lấp lánh · Nam: “Bà từng cười bảo ao nhà mình có gì mà ngày nào cũng thấy toi ra ngồi. Chắc tại ở đây không ai hối mình làm gì cả.”"
  ],
  seat: [
    "🪑 Hai chiếc ghế gỗ kê sát nhau dưới tán ô · Nam: “Lúc dựng lại khu vườn của bà, toi cố tình kê hai chiếc ghế — một cho toi, một để dành cho ai đó ghé chơi.”",
    "🪑 Gió thổi nhẹ qua tán ô ven bờ · Nam: “Hồi bé muốn tìm toi giờ nào trong ngày, cứ đi thẳng ra bờ ao là chắc chắn thấy.”",
    "🪑 Mặt ao lăn tăn phản chiếu bầu trời · Nam: “Sốp cứ ngồi đây bao lâu cũng được. Lúc nào thích thì cho cá ăn hoặc ném vài viên sỏi nha.”"
  ]
};

export const POND_COPY = {
  title: "Ao cá",
  hint: "Ném sỏi xuống Ao cá",
  petHint: (name) => `Vuốt ${name} 🐱`,
  action: "Ném sỏi",
  feed: "Cho cá ăn",
  stone: "Ném sỏi",
  firstFeedToast: POND_STORIES.feed[0],
  firstStoneToast: POND_STORIES.stone[0]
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
  enterFirst: "🏡 Đã vào phòng khách nhà Nam · Lại gần đồ vật để tương tác hoặc chạm Nam để trò chuyện.",
  enterReturn: "🏡 Đã vào lại phòng khách nhà Nam · Chọn một góc trong phòng để chơi hoặc trò chuyện cùng Nam.",
  exitToGarden: "🌿 Đã ra lại khu vườn bên ngoài.",
  noTargetInRoom: "🧭 Lại gần Sofa 🛋️, Máy game 🕹️, Bể cá 🐠, Tivi 📺, Tủ sách 📚, Kính thiên văn 🔭, bảng việc 📋 hoặc Nam 👋 để tương tác.",
  noTargetOutdoor: (nextName) => `🧭 Lại gần nơi có dấu ! hoặc ghé ${nextName} để khám phá.`
};

// Tủ sách của Nam — mở đại một trang, tách rõ lời Nam nói và trang ghi chú kẹp trong sách
export const BOOKSHELF_COPY = {
  kicker: "Tủ sách · Phòng khách",
  title: "Tủ sách của Nam",
  intro: "Toi hay đi loanh quanh trong tiệm sách cũ. Có cuốn toi nhấc lên vì cái bìa. Có cuốn thì mở đại một trang, đọc được vài dòng, thế là đem về luôn. Sốp thử coi có gặp dòng nào mình thích khum?",
  pageLabel: "Trang ghi chú ngẫu nhiên kẹp trong sách",
  nextLabel: "📖 Lật trang khác",
  closeLabel: "Đóng sách",
  meta: "Bấm 'Lật trang khác' để mở thêm một trang ghi chú ngẫu nhiên"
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

// Mảnh giấy trên tường phòng khách: Danh sách việc của Nam
export const TODOLIST_COPY = {
  kicker: "Mảnh giấy trên tường · Phòng khách",
  title: "Danh sách việc của Nam",
  note: "Một mảnh giấy ghi chú dán trên tường phòng khách — ba việc đầu đã được gạch xong.",
  cheerBtn: "💪 Cổ vũ Nam",
  cheeredBtn: "💛 Đã cổ vũ",
  cheerToast: "💛 Nam: “Ò, cảm ơn sốp. Được rồi, toi làm tiếp đây hehe.”",
  cheerBubble: "Ò, cảm ơn sốp! 💪"
};

export const NAM_TODOS = [
  { done: true,  text: "Dựng lại khu vườn của bà bằng pixel." },
  { done: true,  text: "Kê hai chiếc ghế cách ao một khoảng vừa đủ." },
  { done: true,  text: "Dọn chỗ cho người thứ hai ngồi đánh cờ." },
  { done: false, text: "Học thêm một trò hay ho để đưa vào vườn." },
  { done: false, text: "Đi tiếp cho đầy bản đồ Việt Nam." },
  { done: false, text: "Tập viết ra những chuyện lâu nay chỉ nghĩ trong đầu." }
];

// 3 kênh TV trong phòng khách của Nam (tách rõ tên kênh và lời bình luận của Nam)
export const TV_CHANNELS = [
  {
    id: "t1",
    name: "Kênh 1 · T1 ở chung kết",
    desc: "Trận chung kết đang vào pha giao tranh căng thẳng.",
    comment: "Khoan đổi kênh sốp ơi, ván này chưa xong mà!",
    glowRgb: "235, 92, 108"
  },
  {
    id: "bears",
    name: "Kênh 2 · We Bare Bears",
    desc: "Ba anh em gấu đang xếp chồng lên nhau đi dạo phố.",
    comment: "Ba anh em đi đâu cũng đi chung. Coi thêm tập nữa nha?",
    glowRgb: "126, 212, 245"
  },
  {
    id: "sesame",
    name: "Kênh 3 · Bao giờ bán được một triệu gói mè?",
    desc: "Màn hình đang phát đoạn quảng cáo huyền thoại.",
    comment: "Toi định coi thử một phút. Giờ toi cũng muốn biết bao giờ bán hết :v",
    glowRgb: "255, 206, 102"
  }
];

// Mô tả cảnh bể cá (trung tính) & lời bình luận tương ứng của Nam
export const AQUARIUM_SCENE_LINES = [
  "🐠 Bạn rắc thức ăn xuống bể — đàn cá bơi ùa lên mặt nước.",
  "🫧 Những hạt thức ăn rơi chậm qua đám rong xanh.",
  "🐟 Đàn cá nhỏ lượn vòng quanh thành kính sáng."
];

export const AQUARIUM_LINES = [
  "Ê, con ở xa nhất cũng bơi lại rồi!",
  "Sốp thấy cái miệng bé xíu kia khum?",
  "Bên ngoài còn cả một ao nữa đấy."
];

// Kính thiên văn trong nhà Nam (lời Nam trò chuyện cạnh kính — tách với mô tả bầu trời ở header/footer)
export const TELESCOPE_QUOTES = {
  morning: "Giờ mà có ly đen đá ít ngọt rồi ra phơi nắng thì hết ý.",
  day:     "Nằm nhìn mây một hồi, toi quên mất lúc đầu định tìm hình gì.",
  sunset:  "Khoan đi. Chỗ màu cam kia đang đổi sang hồng kìa.",
  night:   "Mấy hôm đầu óc nhiều chuyện quá, toi hay bật jazz. Nhìn trời lúc ấy cũng hợp ha."
};

export const SKY_WISH_LINES = [
  "Nhanh nhanh, ước đi! Toi quay mặt chỗ khác cho :3",
  "Ơ, kịp ước chưa? Còn một ngôi nữa nè.",
  "Toi tò mò lắm, cơ mà sốp cứ giữ bí mật nha.",
  "Nhìn lâu chút mới thấy trời nhiều sao ghê."
];

export const SUNSET_LINES = [
  "Ơ, nãy sốp có thấy nó bay ngang khum?",
  "Đàn này bay về phía mặt trời kìa.",
  "Con bay sau cùng sắp đuổi kịp rồi.",
  "Tối ghé lại nha, nhìn từ đây thấy cả sao băng."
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
  chessOpen: "Một ván với toi khum? Hồi bé toi chơi cả Trắng lẫn Đen — nay có sốp rồi, toi chỉ lo một bên thôi :))",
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
  caroOpen: "Một ván với toi khum? Sốp đánh X, toi đánh O nha :))",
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

// Nội dung máy chơi game thùng (Tetris & Đập chuột) — khung thoại dành riêng cho Nam, mô tả luật nằm trên overlay
export const ARCADE_COPY = {
  kicker: "🕹️ Máy game thùng · Phòng khách",
  title: "Máy game của Nam",
  tetris: {
    tabLabel: "🧱 Tetris",
    intro: () => "Hôm nay toi rảnh. Mà đã đặt lịch chơi game thì toi cũng tập trung hết sức nhá nhá nhá :v",
    playing: "Để coi sốp xếp được mấy hàng nè! Cố lên nha :3",
    paused: "Tạm dừng một nhịp nha. Khi nào sẵn sàng thì bấm Chơi tiếp!",
    over: (score, best) =>
      score > 0 && score >= best
        ? `🎉 Kỷ lục mới! ${score} điểm. Sốp cũng tập trung dữ ha :))`
        : `Hết chỗ rồi! Sốp được ${score} điểm (Kỷ lục: ${best}). Chơi lại khum?`
  },
  mole: {
    tabLabel: "🐹 Đập chuột",
    intro: () => "Hôm nay toi rảnh. Để coi phản xạ của sốp ở máy đập chuột này tới đâu :v",
    playing: "Coi chừng bom đỏ nha sốp! Đập trúng liên tiếp là bật combo đó!",
    paused: "Tạm dừng một nhịp nha — lát nữa đập tiếp!",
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
    "Sữa 🐱",
    "Meo~ Đang lim dim trên quầy gỗ nhà anh Nam mà vẫn thấy tay bạn đưa tới đó nha. Vuốt nhẹ thôi không Sữa cắn yêu cho bây giờ :3"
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

// Bộ bài Tarot 22 lá Ẩn Chính (Major Arcana) — giữ nguyên thông điệp bản gốc
export const BAR_TAROT_COPY = {
  introTitle: "🔮 Bốc một lá Tarot trước khi về",
  introPrompt: (visitor) =>
    `Trước khi rời quầy, Nam có bộ Tarot nhỏ để sau tủ. ${visitor} hít một hơi thật sâu, nghĩ về điều đang băn khoăn rồi chọn 1 trong 3 lá úp nhé ✨`,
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
    keywords: "Khởi đầu mới · Tò mò · Bước chân tự do",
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
    keywords: "Sáng tạo · Đủ đầy · Biến ý tưởng thành thật",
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
    keywords: "Trực giác · Lắng nghe · Sự tĩnh lặng",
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
    keywords: "Nuôi dưỡng · Ấm áp · Mùa nở hoa",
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
    keywords: "Vững vàng · Rõ ràng · Làm chủ nhịp sống",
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
    keywords: "Học hỏi · Kết nối · Lời khuyên giá trị",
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
    keywords: "Đồng điệu · Lựa chọn từ trái tim · Duyên lành",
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
    keywords: "Tiến bước · Quyết tâm · Vượt gió",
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
    keywords: "Kiên nhẫn · Dịu dàng mà bền bỉ · Can đảm",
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
    keywords: "Khoảng lặng · Soi đèn nội tâm · Sạc pin",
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
    keywords: "Bước ngoặt · May mắn bất ngờ · Vòng quay mới",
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
    keywords: "Cân bằng · Minh bạch · Xứng đáng",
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
    keywords: "Đổi góc nhìn · Tạm dừng · Thấy điều mới",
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
    keywords: "Khép chương cũ · Tái sinh · Nhẹ lòng đi tiếp",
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
    keywords: "Hài hòa · Chữa lành · Nhịp điệu êm",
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
    keywords: "Thức tỉnh · Cởi trói · Tự do khỏi áp lực",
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
    keywords: "Đột phá · Tháo gỡ · Sáng tỏ bất ngờ",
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
    keywords: "Hy vọng · Bình yên · Điều ước dịu dàng",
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
    keywords: "Mơ mộng · Cảm xúc · Đi qua sương mờ",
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
    keywords: "Niềm vui · Rạng rỡ · Tin vui sắp đến",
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
    keywords: "Bừng tỉnh · Tha thứ · Bước sang trang mới",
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
    keywords: "Trọn vẹn · Hoàn thành · Chân trời rộng mở",
    messages: [
      "Một hành trình đẹp sắp khép lại thật tròn trịa — nhớ dành vài phút tự khen mình một câu thật lớn nha!",
      "Bạn thuộc về một thế giới rộng lớn và đầy điều hay ho đang chờ khám phá. Cứ tự tin bước ra ngoài ánh sáng!",
      "Mọi mảnh ghép rồi sẽ vào đúng vị trí. Chúc bạn một chương mới thật rực rỡ và an yên 🌿"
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
    title: "Sữa 🐱",
    text: "Meow~ *rướn người đón tay bạn* Nắng trong nhà kính ấm quá… khoan, rút tay lẹ đi không Sữa cắn yêu đó :3"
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
  storageBlocked: "Dữ liệu vườn chỉ giữ trong phiên chơi hiện tại. Tải ảnh PNG nếu muốn giữ lại thẻ nhé.",
  journalTitle: "Nhật ký của Nam",
  journalPrompt: "Mỗi cây giữ một chuyện toi thích làm hoặc đang tập làm. Sốp muốn đọc chuyện nào trước?",
  wateringTitle: "Đang tưới…",
  wateringText: "Chút nước cho cây nè…",
  blossomTitle: "Ba nụ, ba điều mong",
  blossomPrompt: "Sốp muốn nghe điều nào?",
  seedPromptTitle: "Chậu cuối · Của sốp",
  seedPromptText: "Sốp muốn chăm điều gì trong thời gian tới?",
  seedComposeHint: "Ghi một điều sốp muốn làm, tối đa 80 ký tự. Tải ảnh PNG nếu muốn giữ lại thẻ sau khi đóng trang nha.",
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
  enterFirst: "Toi ở đây nè! Lại chơi đi 👋",
  enterReturn: "Ò, sốp vào chơi tiếp nè :3",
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
    pondStories: POND_STORIES,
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
    aquariumSceneLines: AQUARIUM_SCENE_LINES,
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
