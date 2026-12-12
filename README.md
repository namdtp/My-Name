# 🌿 Nông Trại Của Minh (v1.1)

Repo chứa trang giới thiệu cá nhân tương tác phong cách Stardew Valley (`index.html`), tối ưu cho trình duyệt di động (Instagram in-app browser) và máy tính — **1 file HTML duy nhất**, không framework, không build, không ảnh ngoài.

## Điểm mới ở bản v1.1 (Cải tiến hành trình người chơi)

- **Dẫn dắt mở màn (Onboarding) & chỉ đường trực quan:** Lời chào theo khung giờ thật, dấu `!` vàng nhấp nháy trên mái nhà chưa ghé, mũi tên la bàn ở rìa màn hình mobile 320×320 và thanh gợi ý hành trình có thể bấm để tự đi tới góc tiếp theo.
- **Hành trình có mạch dẫn (Quest Flow):** 5 góc (`home` → `shop` → `crops` → `board` → `mail`) liên kết nhau bằng hộp gợi ý cuối mỗi hộp thoại và nút tự đi tới điểm tiếp theo — nhưng vẫn hoàn toàn tự do khám phá theo bất kỳ thứ tự nào.
- **Bản đồ sống động:**
  - **Mèo Mướp (NPC):** Tự đi dạo quanh đường đất, chạm hoặc bấm `A`/`E` để vuốt ve (tim bay, câu thoại dễ thương, chạy theo người chơi 10 giây).
  - **Ao sen tương tác:** Ném sỏi tạo sóng nước, ngắm cá koi bơi & nhận câu quote chill theo khung giờ thực (sáng / trưa / hoàng hôn / đêm).
  - **3 vật phẩm bí mật (Easter eggs):** 🍀 Cỏ bốn lá, ⭐ Hạt sao rơi, 🔑 Chìa khóa đồng giấu quanh vườn — tìm đủ 3/3 sẽ mở thêm mật thư bonus trong Mini-Ending.
- **Mini-Ending khi đủ 5/5 góc:** Hiệu ứng pháo hoa pixel toàn bản đồ + **Lá Thư Bí Mật Của Minh** kèm thống kê hành trình và nút kết nối Instagram / TikTok / Email.
- **Cảm giác chơi & âm thanh 8-bit:** Hạt bụi bước chân, vòng sáng điểm chạm, hiệu ứng chữ chạy, hỗ trợ `prefers-reduced-motion` và bộ âm thanh Web Audio API (mặc định tắt `🔇`, bật bằng nút loa trên HUD).

## Cá nhân hóa nội dung

Mở `index.html` và sửa object `D`, `PET_LINES`, `POND_QUOTES`, `SECRETS` ở ngay đầu thẻ `<script>`.

## Các nhánh trong repo

- `main` — Bản game **v1.1** hoàn chỉnh (`index.html`).
- `feat/firebase-analytics` — Backend Firebase Firestore theo dõi IP & phễu Stage (đã lưu sẵn cho phase sau).

## Làm việc cùng các hệ thống AI khác

Xem [`AGENTS.md`](./AGENTS.md) và thư mục [`agents/`](./agents/) để nắm kiến trúc, quy ước thiết kế, lộ trình và nhật ký bàn giao mới nhất.

