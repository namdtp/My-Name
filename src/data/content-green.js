// Chữ của mùa thường (WINTER = false). Chỉ ghi những câu KHÁC bản mùa đông trong content.js;
// câu nào không có ở đây thì hai mùa dùng chung. Mảng được ghi theo vị trí: { 0: ..., 2: ... } là
// phần tử thứ 1 và thứ 3, nên khi thêm/xóa/đổi chỗ phần tử trong content.js nhớ sửa lại số ở đây.
export const greenContent = () => ({
  AMBIENT_LABELS: {
    leaves: "🍃 Tiếng lá xào xạc",
    crickets: "🦗 Tiếng dế kêu",
    frogs: "🐸 Tiếng ếch kêu",
    cat: "🐱 Tiếng mèo kêu",
    stream: "💧 Suối róc rách",
    flakes: "🌧️ Mưa lất phất",
    pines: "🌳 Gió qua tán cây"
  },
  AQUARIUM_LINES: {
    2: "🐟 Bên ngoài còn cả một ao nữa đấy."
  },
  BAR_DRINKS: {
    0: {
      brew: "latte",
      id: "ca-phe-sua",
      name: "Cà phê sữa đá",
      color: "#994622",
      glass: "tall",
      recipe: "Cho sữa vào trước, rót cà phê lên, thêm đá…",
      story: "Ly có sữa là của sốp. Còn ly đen đá ít ngọt kế bên là của toi. Sốp biết một ngày thiệt là đã của toi bắt đầu thế nào khum?"
    },
    1: {
      brew: "latte",
      id: "matcha-da",
      name: "Matcha đá",
      recipe: "Đánh tan matcha, thêm đá. Sốp nghe tiếng đá chạm ly nè…"
    },
    2: {
      id: "soda-cam",
      name: "Soda cam",
      color: "#f8892b",
      recipe: "Cam, đá, rồi tới soda. Coi chừng bọt trào!"
    },
    3: {
      brew: "milk",
      id: "chocolate-nong",
      name: "Chocolate nóng",
      color: "#692f27",
      recipe: "Khuấy chocolate từ từ. Nóng đấy, sốp cầm quai nha…"
    },
    4: {
      brew: "shake",
      id: "mocktail-tim",
      name: "Mocktail tím",
      color: "#a776d9",
      recipe: "Rót thật chậm. Đợi hai lớp màu gặp nhau nha…"
    }
  },
  BAR_MOOD_TWISTS: {
    happy: "Thêm đá bi mát lạnh và chút tinh dầu cam cho hợp một ngày vui.",
    tired: "Giảm ngọt, bớt đá và đánh lớp bọt thật êm cho dễ uống.",
    thoughtful: "Thêm viên đá lớn tan chậm, để vị dịu dần khi ngồi lâu."
  },
  BAR_RECEIPT_COPY: {
    header: "QUẦY BAR CỦA NAM",
    items: {
      0: "Một ly nước"
    },
    footer: "♥  Cảm ơn đã ghé qua  ♥"
  },
  BAR_SECRET_DRINKS: {
    0: {
      brew: "tea",
      id: "tra-dao-cam-sa",
      name: "Trà đào cam sả",
      title: "Nắng gắt hóa dịu",
      color: "#e67332",
      topColor: "#f7be59",
      glass: "tall",
      topping: "citrus",
      toppingName: "Miếng đào giòn, lát cam tươi & nhánh sả thơm",
      craft: "Lắc mạnh tay với đá bi cho sủi bọt tươi rồi xếp hai miếng đào giòn lên mặt ly.",
      recipe: "Ủ trà đào thơm, đập dập nhánh sả rồi lắc thật đều với cam tươi…",
      note: "Mong niềm vui hôm nay ở lại thật lâu."
    },
    1: {
      id: "soda-dau-bac-ha",
      name: "Soda dâu bạc hà",
      answers: {
        0: {
          0: "Ra bờ hồ hóng gió",
          1: "Quá chuẩn bài! Vừa đi chậm vừa hóng gió, chẳng cần nói gì nhiều."
        },
        1: {
          1: "Rẽ đại một con hẻm nha. Biết đâu gặp quán nào ngồi được."
        }
      },
      note: "Đi chậm thôi, còn ngó đường nữa."
    },
    2: {
      id: "bac-xiu-kem-muoi",
      name: "Bạc xỉu kem muối",
      color: "#f2dec0",
      topColor: "#7a3b1e",
      glass: "round",
      topping: "cream",
      toppingName: "Lớp kem muối mặn dịu & bụi cacao mỏng",
      craft: "Giảm bớt cà phê cho đỡ gắt, tăng sữa tươi êm rồi phủ lớp kem muối béo mặn.",
      recipe: "Rót sữa ấm, thêm một chút cà phê phin rồi đánh lớp kem muối thật mịn…"
    },
    3: {
      answers: {
        0: {
          0: "Trùm chăn xem phim"
        }
      }
    },
    4: {
      id: "tra-dau-biec-anh-sao",
      name: "Trà đậu biếc ánh sao",
      title: "Đổi màu giữa đêm"
    },
    5: {
      id: "cold-brew-vo-cam",
      name: "Cold brew vỏ cam",
      toppingName: "Viên đá lớn tan chậm & tinh dầu vỏ cam xoắn",
      craft: "Ủ lạnh 14 tiếng cho vị mượt không chát, vặn nhẹ vỏ cam lên miệng ly cho thơm.",
      recipe: "Rót cà phê ủ lạnh qua viên đá lớn, xoắn nhẹ lát vỏ cam lên vành ly…"
    },
    6: {
      id: "tra-sua-nhai-tran-chau",
      name: "Trà sữa nhài trân châu",
      toppingName: "Trân châu đường đen dẻo & bọt sữa hoa nhài",
      craft: "Ủ trà hoa nhài thơm thanh, pha sữa vừa ngậy rồi múc thêm muỗng trân châu đường đen.",
      recipe: "Múc trân châu đường đen vào đáy ly, rót trà hoa nhài rồi phủ bọt sữa…"
    },
    7: {
      id: "latte-oai-huong",
      name: "Latte oải hương",
      title: "Mây tím cuối quầy",
      color: "#ad8bd4",
      topColor: "#f0e4fc",
      toppingName: "Bọt sữa mịn như mây & vài nụ oải hương tím",
      craft: "Đánh bọt sữa thật bông trên nền si-rô hoa oải hương, trông như một đám mây nhỏ ngồi trong ly.",
      recipe: "Rót sữa ấm cùng hương oải hương, phủ lớp bọt bông rồi rắc vài nụ hoa tím…"
    }
  },
  BAR_WINDOW_QUOTES: {
    day: "Ngoài kia nắng quá. Đá trong ly cũng chạy trốn hết rồi."
  },
  D: {
    home: {
      now: "Sốp đang đứng trong đó đó :3",
      guide: "Đánh cờ trên sofa, chơi máy game, cho cá ăn, đổi kênh tivi, mở tủ sách, ngó bảng việc, hoặc nhìn trời qua kính thiên văn. Thích gì chạm nấy."
    },
    shop: {
      title: "Quầy bar của Nam"
    },
    crops: {
      por: "🪷",
      title: "Những hạt giống Nam đang chăm"
    },
    board: {
      lead: "Bảng này toi ghi mấy chuyện đi làm nè sốp."
    },
    mail: {
      lead: "Đi dạo tới tận đây rồi, sốp nhắn toi một câu nha."
    }
  },
  DEFAULT_APPEARANCE: {
    hat: "straw"
  },
  DIALOG_COPY: {
    homeKicker: "Nam · Nhà của Nam",
    metaProgress: (visited, secrets) => `Đã ghé ${visited}/5 góc · ✨ ${secrets}/3 bí mật`,
    bookshelf: {
      kicker: "Tủ sách của Nam"
    },
    todolist: {
      cheerBtn: "💪 Cổ vũ Nam"
    }
  },
  ENDING_COPY: {
    kicker: "Đủ 5/5 góc",
    title: "Lá Thư Của Nam",
    closeLabel: "Dạo tiếp 🌿",
    toast: "🎉 Đủ 5 góc rồi. Nam có thư gửi sốp nè!",
    body: {
      3: "— Nam"
    },
    meta: (visitorName) => `Cảm ơn ${visitorName} đã ghé 🌿`,
    secretBonusTitle: "🌟 Tái bút (đủ 3/3 bí mật)"
  },
  GARDEN_COPY: {
    homeTitle: (wateredCount) => `🌿 Nam · Đã tưới ${wateredCount}/5 cây`,
    blossomTitle: "Ba nụ anh đào"
  },
  GARDEN_DISCOVERIES: {
    tree: {
      title: "Dưới tán cây",
      day: "Ngồi đây trốn nắng một lát. Còn nắng sớm thì nhường toi một chỗ với.",
      night: "Sốp đứng yên tí coi. Giữa mấy luống cây có đốm sáng đang bay kìa."
    },
    mushroom: {
      text: "Tìm ra chỗ trú mưa của ong rồi. Thử ngó bên nhà kính xem ong đâu nha."
    },
    bee: {
      text: "Thì ra cũng mê hướng dương giống toi."
    }
  },
  GARDEN_PLANTS: {
    0: {
      name: "Hướng dương"
    },
    1: {
      name: "Tulip",
      intro: "Sốp đoán coi cần mấy ô màu để vẽ một bông hoa?"
    },
    2: {
      name: "Bạc hà"
    },
    3: {
      name: "Xương rồng",
      story: "Toi không thích để chuyện gì dở giữa chừng. Có lúc phải dừng một tí để nghĩ cho ra. Như giờ nè, đỡ cây chỗ nào để khỏi đụng gai ta?"
    },
    4: {
      name: "Anh đào",
      intro: "Trên này có ba cái nụ. Toi gửi mỗi nụ một điều mình mong."
    }
  },
  GARDEN_WALKS: {
    1: {
      2: "Giàn hoa giấy vươn từ nhà này sang tận nhà bên kia. Đố sốp gốc nó nằm bên nào?"
    },
    2: {
      1: "Bên bờ sông",
      2: "Ngồi thêm xíu nha. Toi muốn nhìn cho tới lúc vệt nắng cuối cùng trên mặt nước biến mất."
    }
  },
  LOADING_STEPS: {
    normal: {
      0: { msg: "Đang mở cổng…" },
      1: { msg: "Đang kê ghế bên ao…" }
    }
  },
  NAM_APPEARANCE: {
    hat: "none"
  },
  PET_DIALOGS: {
    sua: {
      0: "Sữa: Meo! Bắt được Sữa khum? 🐾"
    },
    husky: {
      0: "Husky: Ừ, mèo đó sốp :v"
    },
    xam: {
      1: "Xám: Thanh gửi mình sang chơi trong khu vườn của Nam vài hôm đó. Mình ngoan lắm, chỉ đuổi bướm với vờn mấy chiếc lá thôi à ✨",
      2: "Xám: Yếm trắng của mình sạch lắm đó, ngày nào mình cũng tự chải. Còn 6kg thì... là 6kg chắc nịch, đừng hỏi thêm nha 😽",
      3: "Xám: Mình hay lượn ở góc phía nam vườn, gần Ao cá. Nằm bờ ao ngắm cá bơi quanh lá sen vui lắm đó 🐟"
    }
  },
  POND_COPY: {
    hint: "Ném sỏi xuống Ao cá"
  },
  POND_QUOTES: {
    morning: "Sương còn đọng trên mép ô kìa.",
    day: "Ghế trong bóng râm dành cho sốp.",
    sunset: "Ném thử một viên vào chỗ nắng vàng xem.",
    night: "Đom đóm ra ngồi cùng mình rồi."
  },
  QUEST_CLUES: {
    home: "Ghé <strong>Nhà của Nam</strong> ở góc trên bên trái, vào phòng khách chào Nam một tiếng nhé!",
    shop: "Rẽ sang <strong>Quầy bar</strong> phía trên giữa vườn. Nam mời một ly nước và một lá Tarot đó!",
    crops: "Xuống góc dưới bên trái thăm <strong>Vườn đam mê</strong>, tưới hoa và tự gieo một hạt giống riêng nhé!",
    mail: "Xuống góc dưới bên phải mở <strong>Hộp thư</strong>, nhắn Nam một câu nhé!"
  },
  QUEST_CLUE_COPY: {
    lastStopSuffix: " Ghé xong là mở được <strong>Lá Thư</strong> của Nam đó!",
    completedAll: (safeName) =>
      `🎉 <strong>Đủ 5 góc rồi, ${safeName} ơi!</strong> Đóng khung này là <strong>Lá Thư</strong> của Nam mở ra nhé.`
  },
  ROOM_HINTS: {
    telescopeNight: { 0: "Ngắm sao qua kính thiên văn 🔭" },
    exit: { 0: "Ra lại khu vườn 🌿" }
  },
  SECRETS: {
    0: {
      name: "Cỏ bốn lá",
      icon: "🍀",
      color: "#6df278"
    },
    1: {
      name: "Hạt sao rơi"
    },
    2: {
      name: "Chìa khóa đồng",
      icon: "🔑",
      color: "#ffb85c"
    }
  },
  SKY_WISH_LINES: {
    2: "Toi tò mò lắm, cơ mà sốp cứ giữ bí mật nha."
  },
  SUNSET_LINES: {
    3: "Tối ghé lại nha, nhìn từ đây thấy cả sao băng."
  },
  TELESCOPE_COPY: {
    daySub: "Ban ngày · Ngắm trời chiều",
    nightSub: "Ban đêm · Ngắm sao"
  },
  TELESCOPE_QUOTES: {
    night: "Mấy hôm đầu óc nhiều chuyện quá, toi hay bật jazz. Nhìn trời lúc ấy cũng hợp ha."
  },
  TV_CHANNELS: {
    0: {
      name: "Kênh 1 · T1 ở chung kết",
      desc: "Khoan đổi kênh sốp ơi, ván này chưa xong mà!"
    },
    1: {
      name: "Kênh 2 · We Bare Bears",
      desc: "Ba anh em đi đâu cũng đi chung. Coi thêm tập nữa nha?"
    },
    2: {
      name: "Kênh 3 · Bao giờ bán được một triệu gói mè?",
      desc: "Toi định coi thử một phút. Giờ toi cũng muốn biết bao giờ bán hết :v"
    }
  },
  UI_TOASTS: {
    welcomeNew: (name) => `🌿 ${name} ơi, toi ở trong căn nhà nhỏ ấy. Ghé chào toi hay đi ngó nghiêng trước đều được.`,
    welcomeBack: (name) => `🌿 Ò, ${name} về chơi rồi kìa :3`,
    profileUpdated: (name) => `✨ Xong rồi, ${name} ơi!`,
    enterHouse: "🏡 Toi ở đây nè. Lại gần nói chuyện với toi nha.",
    exitHouse: "🌿 Ra lại khu vườn rồi!",
    soundOn: "🔊 Đã bật âm thanh 8-bit & tiếng thiên nhiên!"
  }
});

// Chữ viết sẵn trong index.html: [bộ chọn, thuộc tính ("" = nội dung), giá trị].
export const GREEN_PAGE = [
  [".loading-title", "", "🌿 Khu Vườn Của Nam"],
  [".setup-kicker", "", "🌿 Khu Vườn Của Nam · Tạo nhân vật"],
  ["#stage-wrap", "aria-label", "Bản đồ khu vườn tương tác"],
  ["#btn-ambient", "aria-label", "Âm thanh thiên nhiên (lá, dế, ếch, mèo)"],
  ["#btn-ambient", "title", "Âm thanh thiên nhiên"],
  ["#btn-ambient span", "", "🍃"],
  ["#ambient-pop", "aria-label", "Âm thanh nền thiên nhiên"],
  ['[data-amb="leaves"]', "", "🍃 Lá xào xạc"],
  ['[data-amb="crickets"]', "", "🦗 Tiếng dế"],
  ['[data-amb="frogs"]', "", "🐸 Tiếng ếch"],
  ['[data-amb="cat"]', "", "🐱 Mèo kêu"],
  ['[data-amb="stream"]', "", "💧 Suối róc rách"],
  ['[data-amb="flakes"]', "", "🌧️ Mưa lất phất"],
  ['[data-amb="pines"]', "", "🌳 Gió tán cây"]
];
