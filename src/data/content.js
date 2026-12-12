export const CONTACT = {
  instagram: "https://instagram.com/",
  tiktok: "https://www.tiktok.com/",
  email: "hello@example.com"
};

export const D = {
  home: {
    name: "Nhà của Nam",
    por: "🏡",
    title: "Chào bạn đã ghé nhà Nam!",
    clue: "Bước ra cửa vườn rồi rẽ phải sẽ thấy <strong>Góc yêu thích</strong> — ghé xem Nam đang nghe gì, ăn gì nhé!",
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
    name: "Góc yêu thích",
    por: "☕",
    title: "Quán nhỏ những thứ Nam mê",
    clue: "Đi xuống phía dưới bên trái sẽ thấy <strong>Vườn đam mê</strong> — nơi Nam trồng mấy sở thích tủ của mình!",
    html: `
      <p class="tw">Chỗ này lưu lại mấy thứ giúp Nam nạp lại năng lượng mỗi ngày.</p>
      <div class="item">
        <h3>🎧 Đang nghe gần đây</h3>
        <small>Nhạc lofi mưa rơi, indie Việt nhẹ nhàng và soundtrack Stardew Valley.</small>
      </div>
      <div class="item">
        <h3>🎮 Đang chơi</h3>
        <small>Stardew Valley, Eastward, mấy game indie pixel nhẹ nhàng và lâu lâu rủ bạn làm vài ván co-op.</small>
      </div>
      <div class="item">
        <h3>🍜 Món ăn chân ái</h3>
        <small><span class="tag">Cà phê sữa đá</span><span class="tag">Bún bò</span><span class="tag">Matcha đá</span><span class="tag">Bánh mì ốp la</span></small>
      </div>
    `
  },
  crops: {
    name: "Vườn đam mê",
    por: "🪷",
    title: "Những hạt giống Nam đang chăm",
    clue: "Phía trên bên phải có <strong>Bảng thông báo</strong> — ghé xem mấy cột mốc đáng nhớ của Nam nhé!",
    html: `
      <p class="tw">Mỗi luống cây ở đây là một sở thích Nam đang nuôi dưỡng mỗi tuần.</p>
      <div class="item">
        <h3>📸 Chụp ảnh đường phố</h3>
        <small>Săn nắng chiều, quán xá cũ và những khoảnh khắc bình thường mà dễ thương.</small>
        <div class="pips" aria-label="Mức độ mê 5 trên 5"><i class="f"></i><i class="f"></i><i class="f"></i><i class="f"></i><i class="f"></i></div>
      </div>
      <div class="item">
        <h3>🎨 Thiết kế &amp; làm đồ chơi web</h3>
        <small>Thích làm mấy trang web nhỏ có hồn như chính khu vườn bạn đang đi dạo.</small>
        <div class="pips" aria-label="Mức độ mê 4 trên 5"><i class="f"></i><i class="f"></i><i class="f"></i><i class="f"></i><i></i></div>
      </div>
      <div class="item">
        <h3>🌱 Đi dạo &amp; khám phá quán mới</h3>
        <small>Cuối tuần chọn bừa một quán cà phê nhiều cây xanh rồi ngồi vẽ vời.</small>
        <div class="pips" aria-label="Mức độ mê 4 trên 5"><i class="f"></i><i class="f"></i><i class="f"></i><i class="f"></i><i></i></div>
      </div>
    `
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

// Thú cưng NPC trên bản đồ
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
  day: "☀️ Mặt nước lăn tăn phản chiếu mây trôi. Ngồi đây thở sâu một nhịp thấy ngày dài dịu hẳn đi.",
  sunset: "🌇 Nắng hoàng hôn nhuộm vàng mặt ao sen. Khoảnh khắc đẹp nhất trong ngày ở khu vườn nhỏ này!",
  night: "🌙 Mặt ao in bóng trăng và sao lấp lánh, vài chú đom đóm bay khẽ qua cánh sen..."
};

// Câu ngắm trời khi soi kính thiên văn trong nhà Nam (ban ngày ngắm mặt trời lặn, ban đêm ngắm sao)
export const TELESCOPE_QUOTES = {
  morning: "🌇 Qua kính thiên văn ngay cửa sổ: mặt trời vàng cam đang dần buông xuống sau dãy núi xa, mây nhuộm hồng dịu mắt.",
  day:     "🌇 Qua kính thiên văn ngay cửa sổ: ánh hoàng hôn ấm áp phủ khắp thung lũng, từng đàn chim nhỏ bay ngang vầng mặt trời lặn.",
  sunset:  "🌇 Khoảnh khắc đẹp nhất trong ngày — mặt trời đỏ cam chạm đường chân trời, phản chiếu lấp lánh dưới chân núi!",
  night:   "🔭 Ngắm bầu trời đêm qua kính thiên văn: trăng sáng cùng hàng chục ngôi sao nhấp nháy rõ mồn một ✨"
};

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

// Tấm bảng Todolist của Nam treo tường trong phòng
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

// 3 vật phẩm bí mật (Easter eggs) rải quanh bản đồ
export const SECRETS = [
  { id: "clover", name: "Cỏ bốn lá", icon: "🍀", x: 76, y: 332, color: "#6df278", note: "Chúc bạn hôm nay gặp toàn chuyện dễ thương!" },
  { id: "star", name: "Hạt sao rơi", icon: "⭐", x: 438, y: 344, color: "#ffe26a", note: "Một hạt sao nhỏ lạc xuống bên bờ ao sen." },
  { id: "key", name: "Chìa khóa đồng", icon: "🔑", x: 588, y: 162, color: "#ffb85c", note: "Chiếc chìa khóa cũ giấu sau bảng thông báo!" }
];

// Bảng tùy chỉnh nhân vật người chơi (Screen 1 & Gương trong phòng Nam)
export const APPEARANCE_OPTIONS = {
  hats: ["straw", "beanie", "headband", "none"],
  hairs: [
    { id: "chestnut", label: "Nâu hạt dẻ", main: "#6e3b1f", hi: "#945530" },
    { id: "raven",    label: "Đen tuyền",  main: "#26222e", hi: "#4a4357" },
    { id: "caramel",  label: "Vàng mật",   main: "#b86b28", hi: "#e09548" },
    { id: "blossom",  label: "Hồng đào",   main: "#c45476", hi: "#e8809e" },
    { id: "mint",     label: "Xanh bạc hà",main: "#337d63", hi: "#57b08e" },
    { id: "lavender", label: "Tím oải hương", main: "#6c529e", hi: "#957bc7" }
  ],
  skins: [
    { id: "fair",  label: "Sáng ấm", main: "#f9cca4", shade: "#e6ab80" },
    { id: "peach", label: "Hồng hào",main: "#f3b88b", shade: "#d99768" },
    { id: "warm",  label: "Mật ong", main: "#d69767", shade: "#b8794c" },
    { id: "deep",  label: "Nâu khỏe",main: "#a66a42", shade: "#854f2d" }
  ],
  outfits: [
    { id: "denim",      label: "Yếm xanh denim", main: "#315b99", hi: "#4d7ec4", strap: "#3c6cb0", shirt: "#fff1cc", btn: "#ffd65c" },
    { id: "forest",     label: "Xanh khu vườn",  main: "#2f6e44", hi: "#47965d", strap: "#38824e", shirt: "#f7f3d4", btn: "#f5c85b" },
    { id: "berry",      label: "Đỏ dâu ấm",      main: "#a83844", hi: "#cf5360", strap: "#ba4350", shirt: "#fff2dc", btn: "#ffe078" },
    { id: "mustard",    label: "Vàng hướng dương",main: "#b87a1d", hi: "#db9b35", strap: "#c98924", shirt: "#fff8e0", btn: "#ffffff" },
    { id: "plum",       label: "Tím mận",        main: "#623d8a", hi: "#8258b0", strap: "#70489c", shirt: "#fceef7", btn: "#ffd270" },
    { id: "terracotta", label: "Cam đất",        main: "#b35432", hi: "#d4704a", strap: "#c25f3b", shirt: "#fff3d6", btn: "#ffe075" }
  ]
};

export const DEFAULT_APPEARANCE = {
  hat: "straw",
  hair: "chestnut",
  skin: "fair",
  outfit: "denim"
};

// Ngoại hình cố định của NPC Nam trong phòng
export const NAM_APPEARANCE = {
  hat: "none",
  hair: "caramel",
  skin: "fair",
  outfit: "forest"
};
