// Chữ của mùa thường (WINTER = false). Chỉ ghi những câu KHÁC bản mùa đông trong content.js;
// câu nào không có ở đây thì hai mùa dùng chung. Mảng được ghi theo vị trí: { 0: ..., 2: ... } là
// phần tử thứ 1 và thứ 3, nên khi thêm/xóa/đổi chỗ phần tử trong content.js nhớ sửa lại số ở đây.
export const greenContent = (CONTACT) => ({
  AMBIENT_LABELS: {
    leaves: "🍃 Tiếng lá xào xạc",
    crickets: "🦗 Tiếng dế kêu",
    frogs: "🐸 Tiếng ếch kêu",
    cat: "🐱 Tiếng mèo kêu"
  },
  AQUARIUM_LINES: {
    0: "🐠 Bạn rắc một nhúm thức ăn xuống bể — ba chú cá bơi ùa lên mặt nước đớp mồi lấp lánh!",
    1: "🫧 Đã cho cá ăn thêm một ít hạt cám! Chú cá cam vẫy đuôi tít mù tạo cả chùm bọt khí vui mắt.",
    2: "🐟 Ba chú cá ăn no căng bụng rồi bơi lượn vòng quanh rặng rêu xanh như đang cảm ơn bạn!"
  },
  BAR_CATS: {
    0: { keepsake: { 1: "Mèo mướp Sữa hé một mắt, dụi đầu vào tay bạn rồi cuộn tròn ngủ tiếp bên cạnh ly nước." } },
    1: { keepsake: { 1: "Mèo đen Mực hé đôi mắt vàng, gừ gừ khe khẽ rồi gác cằm lên tay bạn. Cái đuôi đen vắt qua cạnh ly nước như đang canh quầy giúp Nam." } }
  },
  BAR_CONVERSATIONS: {
    0: {
      story: "Trong Stardew Valley, có hôm Nam bỏ hết việc đồng áng chỉ để nghe nhạc lúc trời mưa. Bạn mê phần nào nhất trong một trò chơi?",
      answers: {
        0: {
          1: "Nam có thể đi lạc cả tối trong Eastward, chỉ để nhìn bảng hiệu và những ô cửa sổ sáng đèn."
        }
      }
    },
    1: {
      story: "Nếu mai không cần đặt báo thức, Nam muốn đi ăn bún bò rồi lang thang chụp ảnh. Bạn sẽ dành ngày đó cho ai?",
      answers: {
        1: {
          1: "Hay là nhắn người đó một câu ngay hôm nay? Một lời rủ đi ăn sáng cũng đủ rồi."
        }
      }
    },
    2: {
      story: "Nam từng nghĩ rất lâu xem nên viết gì trong phần giới thiệu mình. Rồi mình vẽ một khu vườn. Bạn thấy chỗ nào giống Nam nhất?"
    }
  },
  BAR_DRINKS: {
    0: {
      brew: "latte",
      id: "ca-phe-sua",
      name: "Cà phê sữa đá",
      title: "Một ngày bình thường",
      color: "#994622",
      glass: "tall",
      recipe: "Rót cà phê qua lớp sữa, thêm vài viên đá…",
      story: "Nam thích nhất lúc sữa còn nằm dưới đáy ly. Khuấy ba vòng, cắn một miếng bánh mì ốp la, rồi mới mở máy. Còn bạn, sáng dậy làm gì trước?",
      answers: {
        0: {
          0: "Nghe một bài nhạc",
          1: "Vậy mình mở một bản lofi nhé. Có những sáng Nam để tiếng mưa trong tai nghe chạy hết cả buổi."
        },
        1: {
          0: "Ngủ thêm năm phút",
          1: "Thế thì Nam để riêng đá cho bạn. Năm phút của mình hay dài đến nửa tiếng lắm."
        }
      },
      note: "Chúc bạn có một buổi sáng đủ thong thả để ăn ngon."
    },
    1: {
      brew: "latte",
      id: "matcha-da",
      name: "Matcha đá",
      title: "Một chút bình yên",
      recipe: "Đánh matcha cho nổi bọt rồi rót nhẹ lên sữa…",
      story: "Có bữa Nam đi bộ chỉ để nhìn nắng trượt dần khỏi bức tường cuối phố. Màu xanh của ly này làm mình nhớ mấy chậu cây ở đó. Gặp cảnh đẹp, bạn thường làm gì?",
      answers: {
        0: {
          1: "Nam cũng vậy. Mình hay chụp cùng một góc phố nhiều lần, đến khi xem lại mới thấy cây đã lớn."
        },
        1: {
          1: "Ừ, có khi cất máy đi mới nghe được tiếng lá. Bạn ngồi đây nhìn vườn với mình nhé."
        }
      },
      note: "Mong bạn tìm được một khoảng xanh giữa ngày bận rộn."
    },
    2: {
      brew: "shake",
      id: "soda-cam",
      name: "Soda cam",
      title: "Mùa hè năm ấy",
      color: "#f8892b",
      recipe: "Vắt cam, thả đá, châm soda sủi bọt…",
      story: "Tiếng bật nắp chai làm Nam nhớ mấy chiều chia nhau một bàn phím. Một đứa giữ phím chạy, một đứa canh nhảy. Nếu chơi cùng Nam, bạn chọn vai nào?",
      answers: {
        0: {
          1: "Thế Nam lo phần nhảy. Qua màn rồi mình nghỉ đi ăn bún bò nhé!"
        },
        1: {
          1: "Nhớ hô một tiếng nha. Hồi đó Nam toàn chạy quá đà, hai đứa rơi xuống hố mà cười mãi."
        }
      }
    },
    3: {
      brew: "milk",
      id: "chocolate-nong",
      name: "Chocolate nóng",
      title: "Ngày trời trở lạnh",
      color: "#692f27",
      recipe: "Hâm sữa, khuấy chocolate rồi thêm kem…",
      story: "Những hôm trời trở lạnh, Nam thích có ai đó ngồi cạnh, mỗi người làm một việc. Nếu hôm nay bạn mệt, mình có thể làm gì cho bạn?",
      answers: {
        0: {
          1: "Sữa từng ngủ gục lên bàn phím đúng lúc Nam đang viết lời chào cho khu vườn. Bản nháp đầu tiên dài toàn chữ s."
        }
      },
      note: "Có những hôm chỉ cần một chỗ ngồi ấm là đủ."
    },
    4: {
      brew: "shake",
      id: "mocktail-tim",
      name: "Mocktail tím",
      title: "Sau 12 giờ đêm",
      color: "#a776d9",
      recipe: "Lắc nước nho với chanh rồi lọc qua đá…",
      story: "Đôi khi Nam sợ mình cứ mải sửa một chi tiết nhỏ, đến lúc xong thì chẳng còn ai muốn xem. Như cái quầy này, Nam đã đổi màu đèn bao lần. Bạn sẽ làm gì?",
      answers: {
        1: {
          1: "Vậy tối nay để đèn màu mật ong nhé. Lần tới Nam sẽ thử màu tím như ly bạn đang cầm."
        }
      }
    }
  },
  BAR_KEEPSAKES: {
    photo: {
      1: "Vệt nắng trên tường, một chiếc xe đạp và bóng người vừa ra khỏi khung. Nam thích chụp phố lúc chiều muộn vì ánh sáng thay đổi nhanh hơn cả người qua đường."
    },
    journal: {
      1: "Việc cho ngày mai: ăn bánh mì ốp la lúc còn nóng. Sửa một ô cửa sổ trong game. Gọi một người bạn rủ chơi co-op."
    },
    cat: {
      1: "Mèo mướp Sữa hé một mắt, dụi đầu vào tay bạn rồi cuộn tròn ngủ tiếp."
    }
  },
  BAR_MOODS: {
    0: {
      1: "Mừng cho bạn! Thử một ly có bọt sủi tí tách nhé?"
    },
    1: {
      1: "Ngồi nghỉ đã. Mình gợi ý một ly ấm để ôm trong tay."
    },
    2: {
      1: "Bạn cứ thong thả. Nam có một món hợp với những đêm nhiều suy nghĩ."
    },
    3: {
      1: "Cứ tự nhiên nha. Matcha là món Nam hay uống lúc ngắm vườn."
    }
  },
  BAR_MOOD_TWISTS: {
    happy: "Nam lắc thêm đá bi mát lạnh và vắt nhẹ tinh dầu cam để giữ trọn năng lượng vui hôm nay.",
    tired: "Nam giảm ngọt, bớt đá và đánh lớp bọt thật êm để uống một ngụm là thấy nhẹ người ngay.",
    thoughtful: "Nam thả viên đá lớn tan chậm để hương vị dịu dần theo nhịp câu chuyện của bạn."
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
      craft: "Lắc mạnh tay với đá bi cho sủi bọt tươi rồi xếp hai miếng đào giòn lên mặt ly để giữ trọn nhịp vui hôm nay.",
      recipe: "Ủ trà đào thơm, đập dập nhánh sả rồi lắc thật đều với cam tươi…",
      note: "Mong năng lượng rực rỡ hôm nay ở lại với bạn thật lâu."
    },
    1: {
      id: "soda-dau-bac-ha",
      name: "Soda dâu bạc hà",
      craft: "Dầm dâu chín vừa đủ ngọt rồi rót soda lạnh thật dứt khoát — nâng ly lên là nghe tiếng bọt vui rộn ràng ngay.",
      story: "Ly này Nam hay pha cho những buổi chiều có gió mát và nhạc bật hơi to một chút. Nếu được rủ ai đó đi dạo lúc này, bạn chọn đi đâu?",
      answers: {
        0: {
          0: "Ra bờ hồ hóng gió",
          1: "Quá chuẩn bài! Vừa đi bộ chậm vừa cầm ly nước mát, chẳng cần nói gì nhiều cũng thấy dễ chịu."
        },
        1: {
          1: "Nam mê nhất mấy con hẻm nhỏ lúc chiều muộn, rẽ đại một góc lại thấy một quán xinh bất ngờ."
        }
      },
      note: "Chúc bạn luôn giữ được sự hồn nhiên trong những ngày đẹp trời."
    },
    2: {
      id: "bac-xiu-kem-muoi",
      name: "Bạc xỉu kem muối",
      color: "#f2dec0",
      topColor: "#7a3b1e",
      glass: "round",
      topping: "cream",
      toppingName: "Lớp kem muối mặn dịu & bụi cacao mỏng",
      craft: "Giảm bớt cà phê cho đỡ gắt, tăng sữa tươi êm rồi phủ lớp kem muối béo mặn — uống chậm từng ngụm để thở phào nhẹ nhõm.",
      recipe: "Rót sữa ấm, thêm một chút cà phê phin rồi đánh lớp kem muối thật mịn…",
      story: "Những tối làm việc hơi quá sức, Nam không dám uống cà phê đậm nữa — chỉ pha một ly thật nhiều sữa và chút kem muối để tự dỗ mình."
    },
    3: {
      craft: "Ủ trà nóng chậm hơn một nhịp với táo và thanh quế nhỏ, thêm thìa mật ong dịu cổ để xua bớt cảm giác mỏi mệt.",
      story: "Mùi quế với táo nóng làm cả quầy gỗ ấm hẳn lên. Lúc mệt nhất, bạn thường nạp lại pin bằng cách nào?",
      answers: {
        0: {
          0: "Trùm chăn xem phim"
        }
      }
    },
    4: {
      id: "tra-dau-biec-anh-sao",
      name: "Trà đậu biếc ánh sao",
      title: "Đổi màu giữa đêm",
      craft: "Rót nước hoa đậu biếc chậm qua đá lớn rồi nhỏ ba giọt chanh cho ly chuyển từ xanh đêm sang tím — vừa ngắm vừa gỡ rối suy nghĩ.",
      story: "Nam thích nhìn màu nước đổi từ từ trên quầy. Nhiều chuyện mình cứ tưởng rối tung, nhưng để nó lắng thêm chút lại thấy rõ đường đi.",
      note: "Mong mọi nút thắt trong lòng bạn sớm hóa thành khoảng trời quang."
    },
    5: {
      id: "cold-brew-vo-cam",
      name: "Cold brew vỏ cam",
      toppingName: "Viên đá lớn tan chậm & tinh dầu vỏ cam xoắn",
      craft: "Ủ lạnh 14 tiếng cho vị mượt không chát, vặn nhẹ vỏ cam lên miệng ly để mùi thơm thoảng qua giúp đầu óc thoáng hơn một chút.",
      recipe: "Rót cà phê ủ lạnh qua viên đá lớn, xoắn nhẹ lát vỏ cam lên vành ly…",
      story: "Có những đêm Nam ngồi viết code rất chậm, chẳng cần xong ngay, chỉ cần nghe tiếng đồng hồ tích tắc và mùi cam thoảng bên cạnh."
    },
    6: {
      id: "tra-sua-nhai-tran-chau",
      name: "Trà sữa nhài trân châu",
      toppingName: "Trân châu đường đen dẻo & bọt sữa hoa nhài",
      craft: "Ủ trà hoa nhài thơm thanh, pha sữa vừa ngậy rồi múc thêm muỗng trân châu đường đen — món ngoài thực đơn cho khách thích tò mò.",
      recipe: "Múc trân châu đường đen vào đáy ly, rót trà hoa nhài rồi phủ bọt sữa…",
      story: "Nam giấu món này sau quầy vì biết kiểu gì cũng có khách ghé xem chơi rồi tò mò bấm trúng Ô bí mật. Bạn thấy khu vườn tới giờ có gì vui nhất?",
      answers: {
        1: {
          1: "Thế thì bạn hợp với khu vườn này rồi! Quanh đây vẫn còn vài bí mật nhỏ chờ bạn bấm thử đấy."
        }
      }
    },
    7: {
      id: "latte-oai-huong",
      name: "Latte oải hương",
      title: "Mây tím cuối quầy",
      color: "#ad8bd4",
      topColor: "#f0e4fc",
      toppingName: "Bọt sữa mịn như mây & vài nụ oải hương tím",
      craft: "Đánh bọt sữa thật bông trên nền si-rô hoa oải hương dịu nhẹ — pha một ly lạ mắt để chuyến ghé chơi tình cờ hóa thành kỷ niệm riêng.",
      recipe: "Rót sữa ấm cùng hương oải hương, phủ lớp bọt bông rồi rắc vài nụ hoa tím…",
      story: "Nếu bước vào một thế giới pixel bất kỳ tối nay, Nam muốn mở một tiệm nước nhỏ nơi mỗi vị khách đều có một ly chẳng giống ai.",
      answers: {
        1: {
          0: "Nghe chill thật đấy",
          1: "Ừ, chỉ cần một quầy gỗ nhỏ, vài bản nhạc êm và một người bạn ghé trò chuyện là đủ vui cả tối."
        }
      }
    }
  },
  BAR_THOUGHTS: {
    1: "Đôi lúc Nam mở nhạc indie Việt chỉ để nghe lại đúng một câu.",
    2: "Một bát bún bò nóng sau cơn mưa có thể cứu cả một ngày dài."
  },
  BAR_WINDOW_QUOTES: {
    morning: "Nắng vừa chạm đến bậc cửa. Cứ bắt đầu ngày mới theo nhịp của bạn.",
    day: "Bóng cây đang ngắn lại. Nghỉ tay, uống một ngụm nước nhé.",
    sunset: "Còn kịp nhìn một vệt nắng cuối ngày qua vườn đấy.",
    night: "Đèn bên kia vườn còn sáng. Hôm nay bạn đã làm đủ rồi."
  },
  BAR_WISHES: {
    0: "Chúc bạn gặp một điều dễ thương trên đường về.",
    1: "Ghé lại lúc nào cũng được, Nam để dành chiếc ghế này cho bạn.",
    2: "Mong ngày mai bạn có thêm một chuyện vui để kể."
  },
  BOOK_QUOTES: {
    0: {
      text: "Không cần đi thật nhanh, chỉ cần mỗi ngày bước thêm một bước nhỏ về phía điều khiến tim mình ấm áp."
    },
    1: {
      text: "Giữa một thế giới ồn ào, giữ được một khu vườn yên tĩnh trong lòng đã là một loại siêu năng lực.",
      author: "Ghi chú bên tách cà phê"
    },
    2: {
      text: "Mọi khu rừng lớn đều bắt đầu từ một hạt giống nhỏ được tưới nước đều đặn mỗi sáng."
    },
    3: {
      text: "Có những ngày chẳng cần làm điều gì vĩ đại — chỉ cần thở sâu, ngắm mây trôi và dịu dàng với chính mình.",
      author: "Trang đánh dấu bằng lá khô"
    },
    4: {
      text: "Đừng so sánh chương 1 của mình với chương 20 của người khác; mỗi hành trình có một mùa nở hoa riêng."
    },
    5: {
      text: "Làm điều nhỏ với thật nhiều thương yêu rồi sẽ thấy những điều bình thường hóa thành kỷ niệm đáng nhớ."
    },
    6: {
      text: "Khi thấy mỏi mệt, hãy tạm khép màn hình lại, ngẩng lên nhìn bầu trời sao một chút rồi đi tiếp."
    },
    7: {
      text: "Hạnh phúc đôi khi chỉ là mùi cà phê rang buổi sớm, một bản nhạc lofi nhẹ và một người bạn ghé chơi.",
      author: "Sách mỏng cạnh ly gốm"
    },
    8: {
      text: "Tò mò giữ cho tâm hồn luôn trẻ, còn tử tế giữ cho mọi cuộc gặp gỡ luôn ấm áp.",
      author: "Ghi chép năm 2026"
    },
    9: {
      text: "Cứ gieo những hạt mầm tử tế và sáng tạo mỗi ngày — rồi sẽ có ngày khu vườn tự nở đầy hoa."
    }
  },
  D: {
    home: {
      title: "Chào bạn đã ghé nhà Nam!",
      html: (safeName) => `
        <p class="tw">Chào ${safeName}! Mình là Nam — chủ nhân của khu vườn nhỏ này. Rất vui khi thấy ${safeName} ghé tận phòng khách nhỏ của mình!</p>
        <div class="item">
        <h3>✨ Vài dòng nhanh về Nam</h3>
        <small>Sống tại Việt Nam · Thích đi bộ lúc hoàng hôn, ngắm trời qua kính thiên văn, nghe nhạc indie &amp; mày mò đồ chơi web dễ thương.</small>
        </div>
        <div class="item">
        <h3>🧭 Trong phòng &amp; ngoài vườn có gì?</h3>
        <small>Phòng khách mới bày biện gọn gàng rồi đó! Ngồi <strong>sofa chơi Cờ Vua / Cờ Caro cùng Nam 🛋️</strong>, ghé cạnh tivi chơi <strong>máy game thùng (Tetris &amp; Đập chuột) 🕹️</strong>, <strong>cho cá ăn 🐠</strong>, <strong>chuyển kênh Tivi 📺</strong>, đọc <strong>tủ sách 📚</strong>, xem <strong>Todolist 📋</strong> và ngắm hoàng hôn / trời sao qua <strong>kính thiên văn ngay cửa sổ 🔭</strong>!</small>
        </div>
        `
    },
    shop: {
      title: "Quầy bar của Nam"
    },
    crops: {
      por: "🪷",
      title: "Những hạt giống Nam đang chăm"
    },
    board: {
      title: "Vài cột mốc nho nhỏ",
      html: "\n      <p class=\"tw\">Tấm bảng gỗ ghi lại vài dấu mốc vui vui mà Nam muốn giữ lại.</p>\n      <div class=\"item\">\n        <h3>🌿 2026 — Dựng Khu Vườn Của Nam</h3>\n        <small>Tự tay dựng một chiếc link-in-bio kiểu pixel art chạy mượt ngay trong trình duyệt Instagram, có cả phòng nhỏ và nhân vật tùy chỉnh.</small>\n      </div>\n      <div class=\"item\">\n        <h3>✈️ 2025 — Chuyến đi tự túc đáng nhớ nhất</h3>\n        <small>Xách balo đi ngắm bình minh ở biển và mang về cả trăm tấm ảnh phim.</small>\n      </div>\n      <div class=\"item\">\n        <h3>☕ 2024 — Học pha cà phê tại nhà</h3>\n        <small>Từ một đứa chỉ biết uống ngoài tiệm thành người mê mùi pour-over mỗi sáng.</small>\n      </div>\n    "
    },
    mail: {
      title: "Nhắn cho Nam một câu nhé!",
      html: "\n      <p class=\"tw\">Cảm ơn bạn đã đi dạo tới tận chiếc hộp thư cuối vườn. Thích gì hay muốn rủ đi cà phê thì cứ nhắn Nam nha!</p>\n      <div class=\"row\">\n        <a class=\"btn btn-primary\" data-outbound=\"instagram\" href=\"https://www.instagram.com/nvon.5/\" target=\"_blank\" rel=\"noopener\">📸 Instagram</a>\n        <a class=\"btn\" data-outbound=\"email\" href=\"mailto:dotranphuongnam@gmail.com\" target=\"_blank\" rel=\"noopener\">✉️ Gửi Email</a>\n      </div>\n    "
    }
  },
  DEFAULT_APPEARANCE: {
    hat: "straw"
  },
  DIALOG_COPY: {
    homeKicker: "Nam · Nhà của Nam",
    homeGreetingTitle: (visitorName) => `Chào ${visitorName} đã ghé nhà Nam!`,
    metaProgress: (visited, secrets) => `Đã ghé: ${visited}/5 góc · ✨ ${secrets}/3 bí mật`,
    bookshelf: {
      kicker: "Tủ sách của Nam · Góc châm ngôn",
      title: "Một trang sách tình cờ mở ra"
    },
    todolist: {
      kicker: "Bảng ghim trên tường · Nhà của Nam",
      title: "Todolist của Nam",
      cheerBtn: "💪 Cổ vũ Nam!",
      cheerToast: (visitorName) => `💛 Nam đã nhận được lời cổ vũ từ ${visitorName}! Cảm ơn nha!`
    }
  },
  ENDING_COPY: {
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
  },
  GARDEN_COPY: {
    homeTitle: (wateredCount) => `🌿 Nam · ${wateredCount}/5 cây đã tưới`,
    greetingEmpty: "Chạm một luống cây để cùng mình chăm nhé. Chậu cuối dành cho bạn đấy!",
    greetingBloom: "Hoa của bạn đã nở rồi! Chạm vào chậu cuối để xem lại thẻ hạt giống nhé.",
    journalPrompt: "Mỗi cây là một điều mình dành thời gian cho mỗi tuần.",
    blossomTitle: "Ba nụ anh đào"
  },
  GARDEN_DISCOVERIES: {
    tree: {
      title: "Dưới tán cây",
      day: "Có khi mình ra đây chỉ để ngồi nghe gió lùa qua lá.",
      night: "Ngồi đây một lát, đom đóm sẽ sáng lên giữa những luống hoa."
    },
    mushroom: {
      text: "Bạn tìm ra chỗ trú mưa của ong rồi! Thử chạm vào chú ong cạnh nhà kính nhé."
    },
    bee: {
      text: "Ong thích nhất là luống hướng dương."
    },
    cat: {
      text: "Mèo mướp Sữa rướn người đón tay bạn rồi lim dim ngủ."
    },
    butterfly: {
      text: "Bướm ghé tay Nam một lát rồi lại bay về vườn."
    }
  },
  GARDEN_DREAMS: {
    0: {
      1: "Mình muốn mang theo máy ảnh lên chuyến tàu sớm, xuống ở một ga nhỏ và đi bộ đến khi trời tối."
    },
    1: {
      1: "Mình muốn tự chơi được một bản nhạc đủ dịu để lồng vào tiếng lá của khu vườn này."
    },
    2: {
      1: "Mình muốn một ngày mở vườn ra và thấy hoa của những người từng ghé thăm nở cạnh nhau."
    }
  },
  GARDEN_PLANTS: {
    0: {
      name: "Hướng dương",
      title: "Chụp ảnh đường phố",
      intro: "Hoa cứ tìm nắng, còn mình hay đi tìm vệt nắng cuối ngày trên tường quán cũ.",
      story: "Chờ mãi mới có một cái bóng đi ngang qua vệt nắng. Mình bấm máy. Bạn thử giữ lại một khoảnh khắc ở đây nhé?"
    },
    1: {
      name: "Tulip",
      intro: "Mọi thứ ở đây, kể cả chiếc lá này, đều bắt đầu từ vài ô màu.",
      story: "Điều mình thích nhất khi làm web là lúc thấy ai đó chạm thử vào thứ mình vừa vẽ. Bạn vẽ một tấm biển cho nhà kính nhé?"
    },
    2: {
      name: "Bạc hà",
      title: "Một buổi chiều đi lạc",
      intro: "Cuối tuần mình thích rẽ vào một con hẻm lạ, nhất là khi thấy nhiều cây xanh.",
      story: "Có hôm đi tìm một quán cà phê, mình lại ngồi cả chiều ở bờ sông gần đó. Nếu bạn đi cùng, mình rẽ hướng nào nhỉ?"
    },
    3: {
      name: "Xương rồng",
      title: "Ngày cây nghiêng",
      intro: "Đêm qua gió mạnh quá. Tưới chút nước cho đất mềm rồi mình cùng dựng cây nhé.",
      ending: "Mình giữ lại đúng một góc mình thích rồi làm tiếp từ đó. Cây cũng vậy, có khi chỉ cần một chiếc cọc nhỏ để đứng vững."
    },
    4: {
      name: "Anh đào",
      title: "Ba điều đang ấp ủ",
      intro: "Mỗi nụ hồng trên cây giữ một dự định mà mình chưa kể.",
      story: "Có những chuyện chưa biết bao giờ mới làm được. Mình cứ ghi lại trước, như đánh dấu chỗ đã gieo một hạt."
    }
  },
  GARDEN_SEEDS: {
    4: {
      2: "Mong điều bạn yêu luôn đủ sức giữ bạn ấm."
    },
    5: {
      2: "Ngày mai mình lại bắt đầu từ một mầm xanh."
    }
  },
  GARDEN_WALKS: {
    0: {
      1: "Mùi cà phê sau mưa",
      2: "Mình chọn ghế sát cửa sổ. Đợi cà phê nhỏ xuống, mình vẽ thử mấy chiếc lá bạc hà trên bàn."
    },
    1: {
      2: "Cuối hẻm có giàn hoa giấy vươn qua hai mái nhà. Lần sau mình sẽ mang máy ảnh theo."
    },
    2: {
      1: "Bên kia bờ sông",
      2: "Có một đoạn rất ngắn trước khi tắt nắng, cả mặt sông chuyển màu cam. Mình thích ngồi yên chờ đúng lúc ấy."
    }
  },
  LOADING_STEPS: {
    normal: {
      0: {
        msg: "Đang tưới hoa và quét sân..."
      },
      1: {
        msg: "Đang mở cửa nhà Nam..."
      },
      2: {
        msg: "Đang gọi Sữa, Mực và Husky..."
      },
      3: {
        msg: "Chào mừng đến khu vườn!"
      }
    }
  },
  NAM_APPEARANCE: {
    hat: "none"
  },
  NAM_ROOM_REACTIONS: {
    sofa: "Ngồi làm ván cờ nhé? ♟️",
    aquarium: "Mấy bé cá mừng quá 🐠",
    tv: "Đổi kênh xem nào 📺",
    bookshelf: "Trang này hay lắm 📖",
    telescope: "Ngắm trời đẹp ghê 🔭",
    todolist: "Cảm ơn bạn cổ vũ! 💪",
    boardLose: "Hehe Nam ăn may đó 😉"
  },
  NAM_TODOS: {
    0: {
      text: "Dựng Khu Vườn Của Nam phiên bản pixel 16-bit 🌿"
    },
    1: {
      text: "Bày biện lại phòng khách gọn gàng, đặt sofa đối diện TV & bể cá 🛋️"
    },
    2: {
      text: "Đặt kính thiên văn ngay cửa sổ ngắm hoàng hôn & trời sao 🔭"
    },
    3: {
      text: "Học pha thêm một bình pour-over hạt Ethiopia thật thơm ☕"
    },
    4: {
      text: "Chụp xong cuộn ảnh phim hoàng hôn cuối tuần này 📸"
    },
    5: {
      text: "Thắng thêm một ván Cờ Vua hoặc Cờ Caro trên sofa cùng khách ghé thăm ♟️"
    }
  },
  PET_DIALOGS: {
    xam: [
      "Xám: Meo~ Mình là Xám, bé mèo nhà Thanh nè! Mình nặng tròn 6kg rồi nha, tròn như cục bông gòn biết đi 🐾",
      "Xám: Thanh gửi mình sang chơi trong khu vườn của Nam vài hôm đó. Mình ngoan lắm, chỉ đuổi bướm với vờn mấy chiếc lá thôi à ✨",
      "Xám: Yếm trắng của mình sạch lắm đó, ngày nào mình cũng tự chải. Còn 6kg thì... là 6kg chắc nịch, đừng hỏi thêm nha 😽",
      "Xám: Mình hay lượn ở góc phía nam vườn, gần Ao cá. Nằm bờ ao ngắm cá bơi quanh lá sen vui lắm đó 🐟"
    ],
    sua: {
      0: "Sữa: Meo~ Cảm ơn bạn đã vuốt ve mình! Để mèo mướp Sữa đi theo bạn một đoạn nha 🐾",
      1: "Sữa: Meo meo~ Nam đang ngồi trong nhà đó, bạn ghé cửa nhà vào chào Nam thử xem!",
      2: "Sữa: Hình như quanh vườn có 3 món đồ lấp lánh bị giấu đó, bạn tinh mắt tìm thử xem ✨",
      3: "Sữa: Trời sắp đổi màu theo giờ thật ngoài đời luôn đó, tối nhớ quay lại ngắm đom đóm nha!",
      4: "Sữa: Gừ gừ... đi hết 5 góc là có lá thư bí mật của Nam hiện ra đó 💌"
    },
    muc: {
      0: "Mực: Meo... mình là Mực, mèo đen mắt vàng chuyên canh Quầy bar cho Nam nè 🖤",
      1: "Mực: Gừ gừ~ Tối xuống đừng giật mình khi chỉ thấy đôi mắt vàng của mình phát sáng nhé ✨",
      2: "Mực: Nam có giấu một bộ bài Tarot ngay trên quầy gỗ đó, ghé thử xem vận may hôm nay đi!",
      3: "Mực: Vuốt cằm êm tay ghê... thôi để Mực đi tuần quanh vườn cùng bạn một vòng nha 🐾"
    },
    husky: {
      0: "Husky: Meo gâu~ Mình là mèo xám tên Husky! Mắt xanh cực ngầu nhưng hơi ngáo tí thôi 🐺",
      1: "Husky: Mình thích nằm cạnh vườn hoa và ngắm cá koi bơi trong Ao cá!",
      2: "Husky: Chạy đi chạy đi! Bạn đi đâu là Husky lon ton chạy theo tới đó luôn 🐾",
      3: "Husky: Gừ rừ~ Sữa hiền nhất vườn, Mực ngầu nhất vườn, còn Husky là đứa năng động nhất!"
    }
  },
  POND_COPY: {
    hint: "Ném sỏi xuống Ao cá"
  },
  POND_QUOTES: {
    morning: "Sương còn đọng trên mép ô.",
    day: "Bóng chiếc ô đung đưa trên mặt nước.",
    sunset: "Vệt nắng cuối ngày vắt ngang ao.",
    night: "Đom đóm lập lòe bên đám lau."
  },
  QUEST_CLUES: {
    home: "Ghé <strong>Nhà của Nam</strong> ở góc trên bên trái để vào phòng khách chào Nam và chơi cờ nhé!",
    shop: "Rẽ sang <strong>Quầy bar</strong> phía trên giữa vườn — Nam mời bạn một ly nước và bốc bài Tarot nhé!",
    crops: "Xuống góc dưới bên trái thăm <strong>Vườn đam mê</strong>, tưới hoa và tự gieo một hạt giống riêng nhé!",
    board: "Lên góc trên bên phải xem <strong>Bảng thông báo</strong> ghi vài cột mốc nho nhỏ của Nam nhé!",
    mail: "Xuống góc dưới bên phải mở <strong>Hộp thư</strong> để kết nối với Nam nhé!"
  },
  QUEST_CLUE_COPY: {
    lastStopSuffix: " Ghé xong là mở khóa <strong>Lá Thư Bí Mật</strong> đó!",
    completedAll: (safeName) =>
      `🎉 <strong>Tuyệt vời!</strong> ${safeName} đã ghé đủ cả 5/5 góc trên khu vườn. Đóng khung này để mở <strong>Lá Thư Bí Mật</strong> nhé!`
  },
  SECRETS: {
    0: {
      name: "Cỏ bốn lá",
      icon: "🍀",
      color: "#6df278",
      note: "Chúc bạn hôm nay gặp toàn chuyện dễ thương!"
    },
    1: {
      name: "Hạt sao rơi",
      note: "Một hạt sao nhỏ lạc xuống bên bờ ao cá."
    },
    2: {
      name: "Chìa khóa đồng",
      icon: "🔑",
      color: "#ffb85c",
      note: "Chiếc chìa khóa cũ giấu sau bảng thông báo!"
    }
  },
  SKY_WISH_LINES: {
    0: "✨ Một ngôi sao băng vừa lướt qua! Chúc mọi điều dễ thương sẽ sớm tới với bạn.",
    1: "🌠 Bạn vừa gọi thêm một vệt sao băng trên bầu trời đêm nhà Nam!",
    2: "💫 Điều ước đã bay lên giữa dải ngân hà lấp lánh rồi đó...",
    3: "🌙 Ngắm sao cùng tiếng dế đêm dịu nhẹ thật yên bình phải không?"
  },
  SUNSET_LINES: {
    0: "🌇 Từng đàn chim chiều sải cánh bay ngang vầng mặt trời lặn đỏ cam...",
    1: "🧡 Nắng cuối ngày nhuộm hồng cả chân trời, nhìn qua kính thiên văn thật dịu mắt.",
    2: "🌅 Gió chiều thổi nhẹ qua tán thông xa, mọi mệt mỏi dường như tan theo ánh hoàng hôn.",
    3: "✨ Ngắm hoàng hôn xong nhớ quay lại buổi tối để soi bầu trời sao qua chiếc kính này nha!"
  },
  TELESCOPE_COPY: {
    daySub: "Ban ngày · Góc ngắm hoàng hôn chiều tà",
    nightSub: "Ban đêm · Ngắm bầu trời sao lấp lánh",
    dayHint: "🌇 Chạm trời gọi đàn chim chiều",
    nightHint: "✨ Chạm trời gửi điều ước"
  },
  TELESCOPE_QUOTES: {
    morning: "🌇 Qua ống kính của Nam buổi sáng: góc hoàng hôn lưu niệm phía sau dãy núi xa — chạm trời để gọi đàn chim chiều nhé.",
    day: "🌇 Qua ống kính ngay cửa sổ: ánh hoàng hôn ấm áp phủ khắp thung lũng, từng đàn chim nhỏ bay ngang vầng nắng chiều.",
    sunset: "🌇 Khoảnh khắc đẹp nhất trong ngày — mặt trời đỏ cam chạm đường chân trời, phản chiếu lấp lánh dưới chân núi!",
    night: "🔭 Ngắm bầu trời đêm qua kính thiên văn: trăng sáng cùng hàng chục ngôi sao nhấp nháy rõ mồn một ✨"
  },
  TV_CHANNELS: {
    0: {
      name: "Kênh 1 · T1 sắp thua Chung Kết Thế Giới",
      desc: "Khán đài đang nín thở ở ván quyết định — T1 bị ép góc rồi, liệu có pha lật kèo kinh điển không đây?! 😱🏆"
    },
    1: {
      name: "Kênh 2 · We Bare Bears",
      desc: "Ba anh em Grizz, Panda và Ice Bear đang xếp chồng lên nhau đi săn trà sữa trân châu quanh phố 🐻🐼🐻‍❄️"
    },
    2: {
      name: "Kênh 3 · Vlog: Bao giờ bán được 1 triệu gói mè",
      desc: "Tập hôm nay: Vừa rang mè thơm lừng vừa đếm đơn — hành trình chạm mốc 1.000.000 gói mè còn bao xa nữa đây?! 🎬🌾"
    }
  },
  UI_TOASTS: {
    welcomeNew: (name) => `🌿 Chào ${name}! Ghé Nhà của Nam 🏡 để trò chuyện cùng Nam nhé!`,
    welcomeBack: (name) => `🌿 Chào mừng ${name} quay lại khu vườn của Nam!`,
    profileUpdated: (name) => `✨ Đã cập nhật nhân vật của ${name}!`,
    enterHouse: "🏡 Vào phòng khách nhà Nam rồi! Chạm Nam hoặc đồ vật xung quanh nhé 👋",
    exitHouse: "🌿 Ra lại khu vườn rồi!",
    soundOn: "🔊 Đã bật âm thanh 8-bit & tiếng thiên nhiên!"
  }
});

// Chữ viết sẵn trong index.html: [bộ chọn, thuộc tính ("" = nội dung), giá trị].
export const GREEN_PAGE = [
  [".loading-title", "", "🌿 Khu Vườn Của Nam"],
  [".loading-sub", "", "Chào bạn đã đến với khu vườn của Nam"],
  [".setup-kicker", "", "🌿 Khu Vườn Của Nam · Tạo nhân vật"],
  ["#setup-title", "", "Chào bạn đã đến với khu vườn của Nam"],
  [".setup-desc", "", "Một góc nhỏ pixel thay cho trang link khô khan — chỉnh nhân vật của bạn, để lại tên rồi ghé nhà trò chuyện cùng Nam nha!"],
  ["#stage-wrap", "aria-label", "Bản đồ khu vườn tương tác"],
  ["#btn-ambient", "aria-label", "Âm thanh thiên nhiên (lá, dế, ếch, mèo)"],
  ["#btn-ambient", "title", "Âm thanh thiên nhiên"],
  ["#btn-ambient span", "", "🍃"],
  ["#ambient-pop", "aria-label", "Âm thanh nền thiên nhiên"],
  ['[data-amb="leaves"]', "", "🍃 Lá xào xạc"],
  ['[data-amb="crickets"]', "", "🦗 Tiếng dế"],
  ['[data-amb="frogs"]', "", "🐸 Tiếng ếch"],
  ['[data-amb="cat"]', "", "🐱 Mèo kêu"]
];
