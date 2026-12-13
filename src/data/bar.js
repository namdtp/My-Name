// Menu and dialogue are local to one visit. The last menu option is a surprise.
export const drinks = [
  {
    name: "Cà phê sữa đá", title: "Một ngày bình thường", color: "#994622", glass: "tall",
    recipe: "Rót cà phê qua lớp sữa, thêm vài viên đá…",
    story: "Nam thích nhất lúc sữa còn nằm dưới đáy ly. Khuấy ba vòng, cắn một miếng bánh mì ốp la, rồi mới mở máy. Còn bạn, sáng dậy làm gì trước?",
    answers: [
      ["Nghe một bài nhạc", "Vậy mình mở một bản lofi nhé. Có những sáng Nam để tiếng mưa trong tai nghe chạy hết cả buổi."],
      ["Ngủ thêm năm phút", "Thế thì Nam để riêng đá cho bạn. Năm phút của mình hay dài đến nửa tiếng lắm."]
    ],
    note: "Chúc bạn có một buổi sáng đủ thong thả để ăn ngon."
  },
  {
    name: "Matcha đá", title: "Một chút bình yên", color: "#74a245", glass: "round",
    recipe: "Đánh matcha cho nổi bọt rồi rót nhẹ lên sữa…",
    story: "Có bữa Nam đi bộ chỉ để nhìn nắng trượt dần khỏi bức tường cuối phố. Màu xanh của ly này làm mình nhớ mấy chậu cây ở đó. Gặp cảnh đẹp, bạn thường làm gì?",
    answers: [
      ["Chụp một tấm", "Nam cũng vậy. Mình hay chụp cùng một góc phố nhiều lần, đến khi xem lại mới thấy cây đã lớn."],
      ["Đứng nhìn thêm chút", "Ừ, có khi cất máy đi mới nghe được tiếng lá. Bạn ngồi đây nhìn vườn với mình nhé."]
    ],
    note: "Mong bạn tìm được một khoảng xanh giữa ngày bận rộn."
  },
  {
    name: "Soda cam", title: "Mùa hè năm ấy", color: "#f8892b", glass: "tall",
    recipe: "Vắt cam, thả đá, châm soda sủi bọt…",
    story: "Tiếng bật nắp chai làm Nam nhớ mấy chiều chia nhau một bàn phím. Một đứa giữ phím chạy, một đứa canh nhảy. Nếu chơi cùng Nam, bạn chọn vai nào?",
    answers: [
      ["Tớ lái cho", "Thế Nam lo phần nhảy. Qua màn rồi mình nghỉ đi ăn bún bò nhé!"],
      ["Để tớ canh nhảy", "Nhớ hô một tiếng nha. Hồi đó Nam toàn chạy quá đà, hai đứa rơi xuống hố mà cười mãi."]
    ],
    note: "Chúc bạn luôn có người cùng cười khi chơi lại từ đầu."
  },
  {
    name: "Chocolate nóng", title: "Ngày trời trở lạnh", color: "#692f27", glass: "mug",
    recipe: "Hâm sữa, khuấy chocolate rồi thêm kem…",
    story: "Những hôm trời trở lạnh, Nam thích có ai đó ngồi cạnh, mỗi người làm một việc. Nếu hôm nay bạn mệt, mình có thể làm gì cho bạn?",
    answers: [
      ["Kể chuyện đi", "Mướp từng ngủ gục lên bàn phím đúng lúc Nam đang viết lời chào cho khu vườn. Bản nháp đầu tiên dài toàn chữ s."],
      ["Cứ ngồi đây thôi", "Ừ. Nam để ly ở đây, lúc nào nguội mình hâm lại. Bạn cứ ngồi bao lâu tùy thích."]
    ],
    note: "Có những hôm chỉ cần một chỗ ngồi ấm là đủ."
  },
  {
    name: "Mocktail tím", title: "Sau 12 giờ đêm", color: "#a776d9", glass: "stem",
    recipe: "Lắc nước nho với chanh rồi lọc qua đá…",
    story: "Đôi khi Nam sợ mình cứ mải sửa một chi tiết nhỏ, đến lúc xong thì chẳng còn ai muốn xem. Như cái quầy này, Nam đã đổi màu đèn bao lần. Bạn sẽ làm gì?",
    answers: [
      ["Mở cửa thử xem", "Mình cũng nghĩ thế. Nếu đợi đến lúc vừa ý hết, chắc hôm nay hai đứa chưa gặp nhau."],
      ["Thử thêm một màu", "Vậy tối nay để đèn màu mật ong nhé. Lần tới Nam sẽ thử màu tím như ly bạn đang cầm."]
    ],
    note: "Cảm ơn bạn đã ghé khi mọi thứ vẫn còn đang thành hình."
  },
  {
    name: "Nam chọn cho bạn", title: "Bartender’s Choice", color: "#db5e79", glass: "stem", surprise: true,
    recipe: "Dầm quả mọng, thêm chút chanh và một lá bạc hà…",
    story: "Nam giấu một ly ngoài thực đơn cho người thích bất ngờ. Đêm nay, nếu được bước vào một thế giới pixel, bạn sẽ đi đâu?",
    answers: [
      ["Một nông trại", "Nam sẽ chọn Stardew Valley. Chắc mình trồng một luống dâu rồi dành cả buổi đi câu."],
      ["Một thành phố lạ", "Vậy đi tàu như trong Eastward nhé. Nam thích ngó vào những tiệm nhỏ ven đường để đoán xem ai sống ở đó."]
    ],
    note: "Mong chuyến rẽ ngang tiếp theo đưa bạn đến một nơi thú vị."
  }
];

export const moods = [
  ["Hôm nay vui lắm", "Mừng cho bạn! Thử một ly có bọt sủi tí tách nhé?", 2],
  ["Hơi mệt một chút", "Ngồi nghỉ đã. Mình gợi ý một ly ấm để ôm trong tay.", 3],
  ["Đang nghĩ ngợi", "Bạn cứ thong thả. Nam có một món hợp với những đêm nhiều suy nghĩ.", 4],
  ["Ghé xem thôi", "Cứ tự nhiên nha. Matcha là món Nam hay uống lúc ngắm vườn.", 1]
];

export const conversations = [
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

export const keepsakes = {
  photo: ["Ảnh cuối phố", "Vệt nắng trên tường, một chiếc xe đạp và bóng người vừa ra khỏi khung. Nam thích chụp phố lúc chiều muộn vì ánh sáng thay đổi nhanh hơn cả người qua đường."],
  journal: ["Trang sổ gấp góc", "Việc cho ngày mai: ăn bánh mì ốp la lúc còn nóng. Sửa một ô cửa sổ trong game. Gọi một người bạn rủ chơi co-op."],
  cat: ["Mướp", "Mướp hé một mắt, dụi đầu vào tay bạn rồi cuộn tròn ngủ tiếp."]
};

export const wishes = [
  "Chúc bạn gặp một điều dễ thương trên đường về.",
  "Ghé lại lúc nào cũng được, Nam để dành chiếc ghế này cho bạn.",
  "Mong ngày mai bạn có thêm một chuyện vui để kể."
];

export const thoughts = [
  "Nếu chưa biết bắt đầu từ đâu, thử vẽ một ô gạch đầu tiên.",
  "Đôi lúc Nam mở nhạc indie Việt chỉ để nghe lại đúng một câu.",
  "Một bát bún bò nóng sau cơn mưa có thể cứu cả một ngày dài."
];
