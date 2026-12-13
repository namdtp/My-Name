// ============================================================================
// KHU VƯỜN CỦA NAM — TRUNG TÂM NỘI DUNG DUY NHẤT (SINGLE SOURCE OF TRUTH)
// ============================================================================
// Toàn bộ chữ, lời thoại, liên kết cá nhân, thực đơn Quầy bar, câu chuyện
// Vườn đam mê, sách/todolist/kênh TV trong phòng khách, ngoại hình nhân vật
// đều tập trung tại file này để Nam chỉnh sửa nhanh chỉ ở một nơi duy nhất.
//
// Mục lục nhanh:
//   1. Thông tin cá nhân & Liên hệ (CONTACT)
//   2. 5 góc khu vườn, hành trình & Lá Thư Bí Mật (D, QUEST_ORDER, ENDING_COPY)
//   3. Màn hình tải & Ngoại cảnh (LOADING_STEPS, PET_LINES, POND_QUOTES, SECRETS)
//   4. Phòng khách của Nam (BOOK_QUOTES, NAM_TODOS, TV_CHANNELS, AQUARIUM_LINES,
//      TELESCOPE_QUOTES, SKY_WISH_LINES, SUNSET_LINES, BOARDGAME_COPY)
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
  secretCodeWord: "Mèo Mướp 3 sao"
};

// ============================================================================
// 2. 5 GÓC KHU VƯỜN, THỨ TỰ HÀNH TRÌNH & LÁ THƯ BÍ MẬT
// ============================================================================
export const D = {
  home: {
    name: "Nhà của Nam",
    por: "🏡",
    title: "Chào bạn đã ghé nhà Nam!",
    clue: "Bước ra cửa vườn rồi rẽ phải sẽ thấy <strong>Quầy bar</strong> — Nam mời bạn một ly nhé!",
    html: (safeName) => `
      <p class="tw">Chào ${safeName}! Mình là Nam — chủ nhân của khu vườn nhỏ này. Rất vui khi thấy ${safeName} ghé tận góc làm việc của mình!</p>
      <div class="item">
        <h3>✨ Vài dòng nhanh về Nam</h3>
        <small>Sống tại Việt Nam · Thích đi bộ lúc hoàng hôn, ngắm trời qua kính thiên văn, nghe nhạc indie &amp; mày mò đồ chơi web dễ thương.</small>
      </div>
      <div class="item">
        <h3>🧭 Trong phòng &amp; ngoài vườn có gì?</h3>
        <small>Phòng khách mới bày biện gọn gàng rồi đó! Ngồi <strong>sofa chơi Cờ Vua / Cờ Caro cùng Nam 🛋️</strong>, <strong>cho cá ăn 🐠</strong>, <strong>chuyển kênh Tivi 📺</strong>, đọc <strong>tủ sách 📚</strong>, xem <strong>Todolist 📋</strong> và ngắm hoàng hôn / trời sao qua <strong>kính thiên văn ngay cửa sổ 🔭</strong>!</small>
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
    title: "Những hạt giống Nam đang chăm"
  },
  board: {
    name: "Bảng thông báo",
    por: "📋",
    title: "Vài cột mốc nho nhỏ",
    clue: "Chặng cuối rồi! Xuống góc dưới bên phải mở <strong>Hộp thư</strong> để kết nối với Nam và mở khóa <strong>Lá Thư Bí Mật</strong> nhé!",
    html: `
      <p class="tw">Tấm bảng gỗ ghi lại vài dấu mốc vui vui mà Nam muốn giữ lại.</p>
      <div class="item">
        <h3>🌿 2026 — Dựng Khu Vườn Của Nam</h3>
        <small>Tự tay dựng một chiếc link-in-bio kiểu pixel art chạy mượt ngay trong trình duyệt Instagram, có cả phòng nhỏ và nhân vật tùy chỉnh.</small>
      </div>
      <div class="item">
        <h3>✈️ 2025 — Chuyến đi tự túc đáng nhớ nhất</h3>
        <small>Xách balo đi ngắm bình minh ở biển và mang về cả trăm tấm ảnh phim.</small>
      </div>
      <div class="item">
        <h3>☕ 2024 — Học pha cà phê tại nhà</h3>
        <small>Từ một đứa chỉ biết uống ngoài tiệm thành người mê mùi pour-over mỗi sáng.</small>
      </div>
    `
  },
  mail: {
    name: "Hộp thư",
    por: "📮",
    title: "Nhắn cho Nam một câu nhé!",
    clue: "Nếu vẫn còn góc nào chưa ghé, đi nốt để mở <strong>Lá Thư Bí Mật</strong> nhé!",
    html: `
      <p class="tw">Cảm ơn bạn đã đi dạo tới tận chiếc hộp thư cuối vườn. Thích gì hay muốn rủ đi cà phê thì cứ nhắn Nam nha!</p>
      <div class="row">
        <a class="btn btn-primary" href="${CONTACT.instagram}" target="_blank" rel="noopener">📸 Instagram</a>
        <a class="btn" href="${CONTACT.tiktok}" target="_blank" rel="noopener">🎵 TikTok</a>
        <a class="btn" href="mailto:${CONTACT.email}" target="_blank" rel="noopener">✉️ Gửi Email</a>
      </div>
    `
  }
};

// Thứ tự hành trình gợi ý (người chơi vẫn được tự do đi góc nào trước cũng được)
export const QUEST_ORDER = ["home", "shop", "crops", "board", "mail"];

// Nội dung hộp thoại Lá Thư Bí Mật (Mini-Ending khi ghé đủ 5/5 góc)
export const ENDING_COPY = {
  por: "💌",
  kicker: "Hoàn thành hành trình 5/5",
  title: "Lá Thư Bí Mật Của Nam",
  closeLabel: "Dạo chơi tiếp 🌿",
  toast: "🎉 Hoàn thành 5/5 góc! Đang mở Lá Thư Bí Mật...",
  intro: (safeName) =>
    `Cảm ơn ${safeName} thật nhiều vì đã dành vài phút đi dạo hết cả 5 góc nhỏ trong khu vườn của Nam!`,
  meta: (visitorName) => `Cảm ơn ${visitorName} đã ghé khu vườn!`,
  secretBonusTitle: "🌟 Mật thư thêm (Đủ 3/3 bí mật!)",
  secretBonusText: (safeName) =>
    `${safeName} tinh mắt ghê — tìm đủ cả Cỏ bốn lá, Hạt sao rơi lẫn Chìa khóa đồng! Nhắn cho Nam chữ <strong>"${CONTACT.secretCodeWord}"</strong> trên Instagram để nhận một lời chúc riêng nhé 🍀`,
  secretHint: (safeName, remaining) =>
    `💡 <strong>Gợi ý nhỏ:</strong> Quanh vườn vẫn còn <strong>${remaining} vật phẩm bí mật</strong> đang lấp lánh chờ ${safeName} tìm đó!`
};

// ============================================================================
// 3. MÀN HÌNH TẢI & NGOẠI CẢNH (MÈO MƯỚP, AO SEN, 3 BÍ MẬT)
// ============================================================================
export const LOADING_STEPS = {
  reduced: [{ pct: 100, msg: "Sẵn sàng rồi!", delay: 90 }],
  normal: [
    { pct: 24,  msg: "Đang tưới hoa và quét sân...", delay: 140 },
    { pct: 58,  msg: "Đang mở cửa nhà Nam...",       delay: 360 },
    { pct: 88,  msg: "Đang gọi mèo Mướp...",         delay: 580 },
    { pct: 100, msg: "Chào mừng đến khu vườn!",      delay: 760 }
  ]
};

// Thú cưng NPC trên bản đồ ngoài vườn
export const PET_LINES = [
  "Mướp: Meo~ Cảm ơn bạn đã vuốt ve mình! Để mình đi theo bạn một đoạn nha 🐾",
  "Mướp: Meo meo~ Nam đang ngồi trong nhà đó, bạn ghé cửa nhà vào chào Nam thử xem!",
  "Mướp: Hình như quanh vườn có 3 món đồ lấp lánh bị giấu đó, bạn tinh mắt tìm thử xem ✨",
  "Mướp: Trời sắp đổi màu theo giờ thật ngoài đời luôn đó, tối nhớ quay lại ngắm đom đóm nha!",
  "Mướp: Gừ gừ... đi hết 5 góc là có lá thư bí mật của Nam hiện ra đó 💌"
];

// Câu quote chill khi tương tác với Ao sen theo khung giờ thật
export const POND_QUOTES = {
  morning: "🌅 Bạn ném một viên sỏi nhỏ xuống ao. Sương sớm tan nhẹ, cá koi lượn quanh lá sen xanh mướt.",
  day:     "☀️ Mặt nước lăn tăn phản chiếu mây trôi. Ngồi đây thở sâu một nhịp thấy ngày dài dịu hẳn đi.",
  sunset:  "🌇 Nắng hoàng hôn nhuộm vàng mặt ao sen. Khoảnh khắc đẹp nhất trong ngày ở khu vườn nhỏ này!",
  night:   "🌙 Mặt ao in bóng trăng và sao lấp lánh, vài chú đom đóm bay khẽ qua cánh sen..."
};

// 3 vật phẩm bí mật (Easter eggs) rải quanh bản đồ
export const SECRETS = [
  { id: "clover", name: "Cỏ bốn lá",     icon: "🍀", x: 76,  y: 332, color: "#6df278", note: "Chúc bạn hôm nay gặp toàn chuyện dễ thương!" },
  { id: "star",   name: "Hạt sao rơi",   icon: "⭐", x: 438, y: 344, color: "#ffe26a", note: "Một hạt sao nhỏ lạc xuống bên bờ ao sen." },
  { id: "key",    name: "Chìa khóa đồng", icon: "🔑", x: 588, y: 162, color: "#ffb85c", note: "Chiếc chìa khóa cũ giấu sau bảng thông báo!" }
];

// ============================================================================
// 4. PHÒNG KHÁCH CỦA NAM (TỦ SÁCH, TODOLIST, TV, BỂ CÁ, KÍNH THIÊN VĂN, CỜ)
// ============================================================================

// Tủ sách của Nam — mỗi lần tương tác rút ngẫu nhiên 1 câu châm ngôn
export const BOOK_QUOTES = [
  { text: "Không cần đi thật nhanh, chỉ cần mỗi ngày bước thêm một bước nhỏ về phía điều khiến tim mình ấm áp.", author: "Sổ tay góc bàn của Nam" },
  { text: "Giữa một thế giới ồn ào, giữ được một khu vườn yên tĩnh trong lòng đã là một loại siêu năng lực.", author: "Ghi chú bên tách cà phê" },
  { text: "Mọi khu rừng lớn đều bắt đầu từ một hạt giống nhỏ được tưới nước đều đặn mỗi sáng.", author: "Sách cũ trên kệ 2" },
  { text: "Có những ngày chẳng cần làm điều gì vĩ đại — chỉ cần thở sâu, ngắm mây trôi và dịu dàng với chính mình.", author: "Trang đánh dấu bằng lá khô" },
  { text: "Đừng so sánh chương 1 của mình với chương 20 của người khác; mỗi hành trình có một mùa nở hoa riêng.", author: "Tập sách bìa xanh" },
  { text: "Làm điều nhỏ với thật nhiều thương yêu rồi sẽ thấy những điều bình thường hóa thành kỷ niệm đáng nhớ.", author: "Bút chì ghi bên lề" },
  { text: "Khi thấy mỏi mệt, hãy tạm khép màn hình lại, ngẩng lên nhìn bầu trời sao một chút rồi đi tiếp.", author: "Nhật ký ngắm sao" },
  { text: "Hạnh phúc đôi khi chỉ là mùi cà phê rang buổi sớm, một bản nhạc lofi nhẹ và một người bạn ghé chơi.", author: "Sách mỏng cạnh ly gốm" },
  { text: "Tò mò giữ cho tâm hồn luôn trẻ, còn tử tế giữ cho mọi cuộc gặp gỡ luôn ấm áp.", author: "Ghi chép năm 2026" },
  { text: "Cứ gieo những hạt mầm tử tế và sáng tạo mỗi ngày — rồi sẽ có ngày khu vườn tự nở đầy hoa.", author: "Khu Vườn Của Nam" }
];

// Tấm bảng Todolist của Nam treo tường trong phòng khách
export const NAM_TODOS = [
  { done: true,  text: "Dựng Khu Vườn Của Nam phiên bản pixel 16-bit 🌿" },
  { done: true,  text: "Bày biện lại phòng khách gọn gàng, đặt sofa đối diện TV & bể cá 🛋️" },
  { done: true,  text: "Đặt kính thiên văn ngay cửa sổ ngắm hoàng hôn & trời sao 🔭" },
  { done: false, text: "Học pha thêm một bình pour-over hạt Ethiopia thật thơm ☕" },
  { done: false, text: "Chụp xong cuộn ảnh phim hoàng hôn cuối tuần này 📸" },
  { done: false, text: "Thắng thêm một ván Cờ Vua hoặc Cờ Caro trên sofa cùng khách ghé thăm ♟️" }
];

// 3 kênh TV trong phòng khách của Nam
export const TV_CHANNELS = [
  {
    id: "t1",
    name: "Kênh 1 · T1 sắp thua Chung Kết Thế Giới",
    desc: "Khán đài đang nín thở ở ván quyết định — T1 bị ép góc rồi, liệu có pha lật kèo kinh điển không đây?! 😱🏆",
    glowRgb: "235, 92, 108"
  },
  {
    id: "bears",
    name: "Kênh 2 · We Bare Bears",
    desc: "Ba anh em Grizz, Panda và Ice Bear đang xếp chồng lên nhau đi săn trà sữa trân châu quanh phố 🐻🐼🐻‍❄️",
    glowRgb: "126, 212, 245"
  },
  {
    id: "sesame",
    name: "Kênh 3 · Vlog: Bao giờ bán được 1 triệu gói mè",
    desc: "Tập hôm nay: Vừa rang mè thơm lừng vừa đếm đơn — hành trình chạm mốc 1.000.000 gói mè còn bao xa nữa đây?! 🎬🌾",
    glowRgb: "255, 206, 102"
  }
];

// Câu tương tác cho cá ăn ở bể cá thủy sinh
export const AQUARIUM_LINES = [
  "🐠 Bạn rắc một nhúm thức ăn xuống bể — ba chú cá bơi ùa lên mặt nước đớp mồi lấp lánh!",
  "🫧 Đã cho cá ăn thêm một ít hạt cám! Chú cá cam vẫy đuôi tít mù tạo cả chùm bọt khí vui mắt.",
  "🐟 Ba chú cá ăn no căng bụng rồi bơi lượn vòng quanh rặng rêu xanh như đang cảm ơn bạn!"
];

// Kính thiên văn trong nhà Nam (ban ngày ngắm mặt trời lặn, ban đêm ngắm sao)
export const TELESCOPE_QUOTES = {
  morning: "🌇 Qua kính thiên văn ngay cửa sổ: mặt trời vàng cam đang dần buông xuống sau dãy núi xa, mây nhuộm hồng dịu mắt.",
  day:     "🌇 Qua kính thiên văn ngay cửa sổ: ánh hoàng hôn ấm áp phủ khắp thung lũng, từng đàn chim nhỏ bay ngang vầng mặt trời lặn.",
  sunset:  "🌇 Khoảnh khắc đẹp nhất trong ngày — mặt trời đỏ cam chạm đường chân trời, phản chiếu lấp lánh dưới chân núi!",
  night:   "🔭 Ngắm bầu trời đêm qua kính thiên văn: trăng sáng cùng hàng chục ngôi sao nhấp nháy rõ mồn một ✨"
};

export const SKY_WISH_LINES = [
  "✨ Một ngôi sao băng vừa lướt qua! Chúc mọi điều dễ thương sẽ sớm tới với bạn.",
  "🌠 Bạn vừa gọi thêm một vệt sao băng trên bầu trời đêm nhà Nam!",
  "💫 Điều ước đã bay lên giữa dải ngân hà lấp lánh rồi đó...",
  "🌙 Ngắm sao cùng tiếng dế đêm dịu nhẹ thật yên bình phải không?"
];

export const SUNSET_LINES = [
  "🌇 Từng đàn chim chiều sải cánh bay ngang vầng mặt trời lặn đỏ cam...",
  "🧡 Nắng cuối ngày nhuộm hồng cả chân trời, nhìn qua kính thiên văn thật dịu mắt.",
  "🌅 Gió chiều thổi nhẹ qua tán thông xa, mọi mệt mỏi dường như tan theo ánh hoàng hôn.",
  "✨ Ngắm mặt trời lặn xong nhớ quay lại buổi tối để soi bầu trời sao qua chiếc kính này nha!"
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
  ]
};

// ============================================================================
// 5. QUẦY BAR CỦA NAM (THỰC ĐƠN, TÂM TRẠNG, CHUYỆN TRÒ, ĐỒ VẬT, HÓA ĐƠN 0Đ)
// ============================================================================
export const BAR_DRINKS = [
  {
    name: "Cà phê sữa đá",
    title: "Một ngày bình thường",
    color: "#994622",
    glass: "tall",
    recipe: "Rót cà phê qua lớp sữa, thêm vài viên đá…",
    story: "Nam thích nhất lúc sữa còn nằm dưới đáy ly. Khuấy ba vòng, cắn một miếng bánh mì ốp la, rồi mới mở máy. Còn bạn, sáng dậy làm gì trước?",
    answers: [
      ["Nghe một bài nhạc", "Vậy mình mở một bản lofi nhé. Có những sáng Nam để tiếng mưa trong tai nghe chạy hết cả buổi."],
      ["Ngủ thêm năm phút", "Thế thì Nam để riêng đá cho bạn. Năm phút của mình hay dài đến nửa tiếng lắm."]
    ],
    note: "Chúc bạn có một buổi sáng đủ thong thả để ăn ngon."
  },
  {
    name: "Matcha đá",
    title: "Một chút bình yên",
    color: "#74a245",
    glass: "round",
    recipe: "Đánh matcha cho nổi bọt rồi rót nhẹ lên sữa…",
    story: "Có bữa Nam đi bộ chỉ để nhìn nắng trượt dần khỏi bức tường cuối phố. Màu xanh của ly này làm mình nhớ mấy chậu cây ở đó. Gặp cảnh đẹp, bạn thường làm gì?",
    answers: [
      ["Chụp một tấm", "Nam cũng vậy. Mình hay chụp cùng một góc phố nhiều lần, đến khi xem lại mới thấy cây đã lớn."],
      ["Đứng nhìn thêm chút", "Ừ, có khi cất máy đi mới nghe được tiếng lá. Bạn ngồi đây nhìn vườn với mình nhé."]
    ],
    note: "Mong bạn tìm được một khoảng xanh giữa ngày bận rộn."
  },
  {
    name: "Soda cam",
    title: "Mùa hè năm ấy",
    color: "#f8892b",
    glass: "tall",
    recipe: "Vắt cam, thả đá, châm soda sủi bọt…",
    story: "Tiếng bật nắp chai làm Nam nhớ mấy chiều chia nhau một bàn phím. Một đứa giữ phím chạy, một đứa canh nhảy. Nếu chơi cùng Nam, bạn chọn vai nào?",
    answers: [
      ["Tớ lái cho", "Thế Nam lo phần nhảy. Qua màn rồi mình nghỉ đi ăn bún bò nhé!"],
      ["Để tớ canh nhảy", "Nhớ hô một tiếng nha. Hồi đó Nam toàn chạy quá đà, hai đứa rơi xuống hố mà cười mãi."]
    ],
    note: "Chúc bạn luôn có người cùng cười khi chơi lại từ đầu."
  },
  {
    name: "Chocolate nóng",
    title: "Ngày trời trở lạnh",
    color: "#692f27",
    glass: "mug",
    recipe: "Hâm sữa, khuấy chocolate rồi thêm kem…",
    story: "Những hôm trời trở lạnh, Nam thích có ai đó ngồi cạnh, mỗi người làm một việc. Nếu hôm nay bạn mệt, mình có thể làm gì cho bạn?",
    answers: [
      ["Kể chuyện đi", "Mướp từng ngủ gục lên bàn phím đúng lúc Nam đang viết lời chào cho khu vườn. Bản nháp đầu tiên dài toàn chữ s."],
      ["Cứ ngồi đây thôi", "Ừ. Nam để ly ở đây, lúc nào nguội mình hâm lại. Bạn cứ ngồi bao lâu tùy thích."]
    ],
    note: "Có những hôm chỉ cần một chỗ ngồi ấm là đủ."
  },
  {
    name: "Mocktail tím",
    title: "Sau 12 giờ đêm",
    color: "#a776d9",
    glass: "stem",
    recipe: "Lắc nước nho với chanh rồi lọc qua đá…",
    story: "Đôi khi Nam sợ mình cứ mải sửa một chi tiết nhỏ, đến lúc xong thì chẳng còn ai muốn xem. Như cái quầy này, Nam đã đổi màu đèn bao lần. Bạn sẽ làm gì?",
    answers: [
      ["Mở cửa thử xem", "Mình cũng nghĩ thế. Nếu đợi đến lúc vừa ý hết, chắc hôm nay hai đứa chưa gặp nhau."],
      ["Thử thêm một màu", "Vậy tối nay để đèn màu mật ong nhé. Lần tới Nam sẽ thử màu tím như ly bạn đang cầm."]
    ],
    note: "Cảm ơn bạn đã ghé khi mọi thứ vẫn còn đang thành hình."
  },
  {
    name: "Nam chọn cho bạn",
    title: "Bartender’s Choice",
    color: "#db5e79",
    glass: "stem",
    surprise: true,
    recipe: "Dầm quả mọng, thêm chút chanh và một lá bạc hà…",
    story: "Nam giấu một ly ngoài thực đơn cho người thích bất ngờ. Đêm nay, nếu được bước vào một thế giới pixel, bạn sẽ đi đâu?",
    answers: [
      ["Một nông trại", "Nam sẽ chọn Stardew Valley. Chắc mình trồng một luống dâu rồi dành cả buổi đi câu."],
      ["Một thành phố lạ", "Vậy đi tàu như trong Eastward nhé. Nam thích ngó vào những tiệm nhỏ ven đường để đoán xem ai sống ở đó."]
    ],
    note: "Mong chuyến rẽ ngang tiếp theo đưa bạn đến một nơi thú vị."
  }
];

export const BAR_MOODS = [
  ["Hôm nay vui lắm",  "Mừng cho bạn! Thử một ly có bọt sủi tí tách nhé?", 2],
  ["Hơi mệt một chút", "Ngồi nghỉ đã. Mình gợi ý một ly ấm để ôm trong tay.", 3],
  ["Đang nghĩ ngợi",   "Bạn cứ thong thả. Nam có một món hợp với những đêm nhiều suy nghĩ.", 4],
  ["Ghé xem thôi",     "Cứ tự nhiên nha. Matcha là món Nam hay uống lúc ngắm vườn.", 1]
];

export const BAR_CONVERSATIONS = [
  {
    title: "Chuyện Nam thích",
    story: "Trong Stardew Valley, có hôm Nam bỏ hết việc đồng áng chỉ để nghe nhạc lúc trời mưa. Bạn mê phần nào nhất trong một trò chơi?",
    answers: [
      ["Khám phá thế giới", "Nam có thể đi lạc cả tối trong Eastward, chỉ để nhìn bảng hiệu và những ô cửa sổ sáng đèn."],
      ["Chơi cùng bạn bè", "Nam cũng hay rủ bạn chơi co-op. Chơi xong thường chẳng nhớ thắng thua, chỉ nhớ mấy lần cứu nhau hụt."]
    ]
  },
  {
    title: "Điều Nam hay nghĩ",
    story: "Nếu mai không cần đặt báo thức, Nam muốn đi ăn bún bò rồi lang thang chụp ảnh. Bạn sẽ dành ngày đó cho ai?",
    answers: [
      ["Cho riêng mình", "Thỉnh thoảng Nam cũng cần một ngày không lên lịch. Lúc ấy mới nảy ra mấy ý tưởng làm web vui vui."],
      ["Gặp người mình nhớ", "Hay là nhắn người đó một câu ngay hôm nay? Một lời rủ đi ăn sáng cũng đủ rồi."]
    ]
  },
  {
    title: "Chuyện ít khi kể",
    story: "Nam từng nghĩ rất lâu xem nên viết gì trong phần giới thiệu mình. Rồi mình vẽ một khu vườn. Bạn thấy chỗ nào giống Nam nhất?",
    answers: [
      ["Quầy bar này", "Chắc vì ở đây mình có thể vừa làm gì đó bằng tay vừa nói chuyện. Thế thì dễ mở lời hơn."],
      ["Căn phòng", "Trong phòng có bao nhiêu thứ Nam định làm tiếp, kể cả cái bảng việc cứ mãi dở dang. Bạn tinh mắt thật."]
    ]
  }
];

export const BAR_KEEPSAKES = {
  photo: [
    "Ảnh cuối phố",
    "Vệt nắng trên tường, một chiếc xe đạp và bóng người vừa ra khỏi khung. Nam thích chụp phố lúc chiều muộn vì ánh sáng thay đổi nhanh hơn cả người qua đường."
  ],
  journal: [
    "Trang sổ gấp góc",
    "Việc cho ngày mai: ăn bánh mì ốp la lúc còn nóng. Sửa một ô cửa sổ trong game. Gọi một người bạn rủ chơi co-op."
  ],
  cat: [
    "Mướp",
    "Mướp hé một mắt, dụi đầu vào tay bạn rồi cuộn tròn ngủ tiếp."
  ]
};

export const BAR_WISHES = [
  "Chúc bạn gặp một điều dễ thương trên đường về.",
  "Ghé lại lúc nào cũng được, Nam để dành chiếc ghế này cho bạn.",
  "Mong ngày mai bạn có thêm một chuyện vui để kể."
];

export const BAR_THOUGHTS = [
  "Nếu chưa biết bắt đầu từ đâu, thử vẽ một ô gạch đầu tiên.",
  "Đôi lúc Nam mở nhạc indie Việt chỉ để nghe lại đúng một câu.",
  "Một bát bún bò nóng sau cơn mưa có thể cứu cả một ngày dài."
];

export const BAR_WINDOW_QUOTES = {
  morning: "Nắng vừa chạm đến bậc cửa. Cứ bắt đầu ngày mới theo nhịp của bạn.",
  day:     "Bóng cây đang ngắn lại. Nghỉ tay, uống một ngụm nước nhé.",
  sunset:  "Còn kịp nhìn một vệt nắng cuối ngày qua vườn đấy.",
  night:   "Đèn bên kia vườn còn sáng. Hôm nay bạn đã làm đủ rồi."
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
  cat:     "Vuốt Mướp"
};

export const BAR_RECEIPT_COPY = {
  header: "QUẦY BAR CỦA NAM",
  items: ["Một ly nước", "Vài câu chuyện", "Một chút thời gian", "TỔNG CỘNG"],
  price: "0 đ",
  footer: "♥  Cảm ơn đã ghé qua  ♥",
  fileName: "quay-bar-cua-nam.png"
};

export const BAR_COPY = {
  welcome: (visitor) =>
    `Chào ${visitor}! Ghế giữa còn trống đấy. Hôm nay Nam mời bạn một ly, ngồi chơi chút nhé?`,
  sitPrompt: "Hôm nay bạn thế nào?",
  menuTitle: "Thực đơn · Nam mời",
  recommendedBadge: "★ Nam gợi ý",
  topicsTitle: "Ngồi thêm một lát",
  topicsPrompt: "Bạn còn muốn nghe chuyện gì?",
  exploreTitle: "Khám phá quầy",
  explorePrompt: "Bạn cũng có thể chạm trực tiếp vào đồ vật trong quán.",
  radioTitle: "Radio · Lời nhắn ngẫu nhiên",
  windowTitle: "Ngoài cửa sổ"
};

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
  copy: BAR_COPY
};

// ============================================================================
// 6. VƯỜN ĐAM MÊ (5 CÂY, 3 DỰ ĐỊNH, 3 CHUYẾN ĐI, 6 HẠT GIỐNG, THẺ PNG)
// ============================================================================
export const GARDEN_PLANTS = [
  {
    name: "Hướng dương",
    title: "Chụp ảnh đường phố",
    action: "Cầm máy ảnh",
    intro: "Hoa cứ tìm nắng, còn mình hay đi tìm vệt nắng cuối ngày trên tường quán cũ.",
    story: "Chờ mãi mới có một cái bóng đi ngang qua vệt nắng. Mình bấm máy. Bạn thử giữ lại một khoảnh khắc ở đây nhé?"
  },
  {
    name: "Tulip",
    title: "Thiết kế & làm đồ chơi web",
    action: "Vẽ cùng Nam",
    intro: "Mọi thứ ở đây, kể cả chiếc lá này, đều bắt đầu từ vài ô màu.",
    story: "Điều mình thích nhất khi làm web là lúc thấy ai đó chạm thử vào thứ mình vừa vẽ. Bạn vẽ một tấm biển cho nhà kính nhé?"
  },
  {
    name: "Bạc hà",
    title: "Một buổi chiều đi lạc",
    action: "Đi dạo",
    intro: "Cuối tuần mình thích rẽ vào một con hẻm lạ, nhất là khi thấy nhiều cây xanh.",
    story: "Có hôm đi tìm một quán cà phê, mình lại ngồi cả chiều ở bờ sông gần đó. Nếu bạn đi cùng, mình rẽ hướng nào nhỉ?"
  },
  {
    name: "Xương rồng",
    title: "Ngày cây nghiêng",
    action: "Dựng cây",
    intro: "Đêm qua gió mạnh quá. Tưới chút nước cho đất mềm rồi mình cùng dựng cây nhé.",
    story: "Có lần mình làm lại cả một trang web, cuối cùng vẫn thích bản đầu hơn. Mình đã định bỏ dở.",
    ending: "Mình giữ lại đúng một góc mình thích rồi làm tiếp từ đó. Cây cũng vậy, có khi chỉ cần một chiếc cọc nhỏ để đứng vững."
  },
  {
    name: "Anh đào",
    title: "Ba điều đang ấp ủ",
    action: "Chạm nụ hoa",
    intro: "Mỗi nụ hồng trên cây giữ một dự định mà mình chưa kể.",
    story: "Có những chuyện chưa biết bao giờ mới làm được. Mình cứ ghi lại trước, như đánh dấu chỗ đã gieo một hạt."
  }
];

export const GARDEN_DREAMS = [
  ["Một chuyến đi", "Mình muốn mang theo máy ảnh lên chuyến tàu sớm, xuống ở một ga nhỏ và đi bộ đến khi trời tối."],
  ["Một kỹ năng",   "Mình muốn tự chơi được một bản nhạc đủ dịu để lồng vào tiếng lá của khu vườn này."],
  ["Một dự án",     "Mình muốn một ngày mở vườn ra và thấy hoa của những người từng ghé thăm nở cạnh nhau."]
];

export const GARDEN_WALKS = [
  ["Ghé quán",    "Mùi cà phê sau mưa", "Mình chọn ghế sát cửa sổ. Đợi cà phê nhỏ xuống, mình vẽ thử mấy chiếc lá bạc hà trên bàn."],
  ["Qua con hẻm", "Một lối về khác",    "Cuối hẻm có giàn hoa giấy vươn qua hai mái nhà. Lần sau mình sẽ mang máy ảnh theo."],
  ["Ngắm chiều",  "Bên kia bờ sông",    "Có một đoạn rất ngắn trước khi tắt nắng, cả mặt sông chuyển màu cam. Mình thích ngồi yên chờ đúng lúc ấy."]
];

export const GARDEN_SEEDS = [
  ["Dũng cảm",   "#ffcb45", "Hôm nay bạn đã thử bước đầu tiên rồi."],
  ["Yêu mình",   "#ff91ac", "Nhớ dành cho mình một chút dịu dàng nhé."],
  ["Sáng tạo",   "#c29aff", "Cứ vẽ nét đầu, phần còn lại để mai tính."],
  ["Bình yên",   "#91e2ad", "Bạn có thể lớn lên theo nhịp của riêng mình."],
  ["Nhiệt huyết","#ff6653", "Mong điều bạn yêu luôn đủ sức giữ bạn ấm."],
  ["Khởi đầu",   "#fffdeb", "Ngày mai mình lại bắt đầu từ một mầm xanh."]
];

export const GARDEN_INKS = ["#263c40", "#fc7855", "#ffc742", "#65bd68", "#529dc5", "#bc89db", "#fff7d8"];
export const GARDEN_INK_LABELS = ["Mực", "Đỏ", "Vàng", "Xanh lá", "Xanh biển", "Tím", "Kem", "Tẩy"];

export const GARDEN_DISCOVERIES = {
  tree: {
    title: "Dưới tán cây",
    day: "Có khi mình ra đây chỉ để ngồi nghe gió lùa qua lá.",
    night: "Ngồi đây một lát, đom đóm sẽ sáng lên giữa những luống hoa."
  },
  mushroom: {
    title: "Bí mật dưới tán nấm",
    text: "Bạn tìm ra chỗ trú mưa của ong rồi! Thử chạm vào chú ong cạnh nhà kính nhé."
  },
  bee: {
    title: "Ong tìm mật",
    text: "Ong thích nhất là luống hướng dương."
  },
  cat: {
    title: "Mướp",
    text: "Mướp rướn người đón tay bạn rồi lim dim ngủ."
  },
  butterfly: {
    title: "Đôi cánh tím",
    text: "Bướm ghé tay Nam một lát rồi lại bay về vườn."
  }
};

export const GARDEN_COPY = {
  personalBedLabel: "Của bạn",
  greetingEmpty: "Chạm một luống cây để cùng mình chăm nhé. Chậu cuối dành cho bạn đấy!",
  greetingBloom: "Hoa của bạn đã nở rồi! Chạm vào chậu cuối để xem lại thẻ hạt giống nhé.",
  storageBlocked: "Trình duyệt chặn lưu. Vườn chỉ được giữ đến khi bạn tải lại trang.",
  journalTitle: "Nhật ký của Nam",
  journalPrompt: "Mỗi cây là một điều mình dành thời gian cho mỗi tuần.",
  wateringTitle: "Đang tưới…",
  wateringText: "Một chút nước cho mầm xanh.",
  blossomTitle: "Ba nụ anh đào",
  blossomPrompt: "Bạn muốn nghe mình kể điều nào?",
  seedPromptTitle: "Hạt giống của bạn",
  seedPromptText: "Bạn muốn nuôi dưỡng điều gì?",
  seedComposeHint: "Điều bạn muốn bắt đầu là gì? Lời nhắn chỉ lưu trên trình duyệt này.",
  seedEmptyError: "Hãy viết một điều bạn muốn thử nhé.",
  seedPlaceholder: "Mình muốn…",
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

// Gom nhóm toàn bộ nội dung thành 1 object tổng cho ai muốn tra cứu trực quan
export const CONTENT = {
  contact: CONTACT,
  buildings: D,
  questOrder: QUEST_ORDER,
  ending: ENDING_COPY,
  loadingSteps: LOADING_STEPS,
  outdoor: {
    petLines: PET_LINES,
    pondQuotes: POND_QUOTES,
    secrets: SECRETS
  },
  room: {
    bookQuotes: BOOK_QUOTES,
    todos: NAM_TODOS,
    tvChannels: TV_CHANNELS,
    aquariumLines: AQUARIUM_LINES,
    telescopeQuotes: TELESCOPE_QUOTES,
    skyWishLines: SKY_WISH_LINES,
    sunsetLines: SUNSET_LINES,
    boardGames: BOARDGAME_COPY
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
