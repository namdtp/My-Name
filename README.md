# 🌿 Khu Vườn Của Nam (v1.4.4)

Repo chứa trang giới thiệu cá nhân tương tác phong cách pixel art 16-bit (*Stardew Valley* / *Eastward*) dùng ES modules và CSS theo chức năng — tối ưu cho trình duyệt tích hợp Instagram (mobile dọc) và máy tính, không framework, không build, không ảnh ngoài.

## Tính năng nổi bật (v1.4.4)

- **Quầy bar của Nam** — Chạm vào tòa nhà có biển BAR hoặc bấm phím `2`. Ngồi xuống, chọn tâm trạng và gọi một trong sáu món. Chạm đồ vật để nghe nhạc, xem ảnh hoặc đọc sổ. Sau khi nhận ly, chọn **Hóa đơn 0đ** để lưu ảnh PNG hoặc chia sẻ qua hệ thống. Nếu trình duyệt không hỗ trợ chia sẻ tệp, hãy lưu ảnh rồi chọn ảnh trong Instagram Story.
- **Màn hình Loading & Tạo nhân vật cá nhân hóa:**
  - Tự chọn mũ/phụ kiện (4 kiểu), màu tóc (6), tông da (4), trang phục (6) với bản xem trước pixel sống động 4 hướng & phối ngẫu nhiên.
  - Để lại tên (`"Bạn muốn để lại tên gì?"`) để Nam chào đúng tên bạn khi trò chuyện; lưu tự động trong `localStorage` và sẵn sàng hook `farm:profile-saved` cho giai đoạn nối Firebase sau.
  - Có thể bấm vào ảnh đại diện trên HUD hoặc soi gương trong nhà Nam để đổi lại nhân vật bất kỳ lúc nào.
- **Phòng nội thất `Nhà của Nam` & NPC Nam:**
  - Bước vào cửa `Nhà của Nam` chuyển cảnh fade mượt vào không gian gác mái/studio cắt lát trên nền tối: có **NPC Nam** ngồi bàn làm việc (tự quay mặt chào bạn bằng tên), **kính thiên văn** ngắm trời theo giờ thực, **gương đổi nhân vật**, cửa sổ ngày/đêm, 6 đèn Edison ấm áp và lối cửa gạch nắng đi ra vườn.
- **Bản đồ khu vườn 16-bit sống động & thời gian thực:**
  - Bầu trời, tia nắng, quầng đèn đêm, đom đóm và pha trăng đổi theo giờ thực (`new Date()`).
  - Hành trình 5 góc (`home` → `shop` → `crops` → `board` → `mail`), **Mèo Mướp** vuốt ve được, **Ao sen** ném sỏi tạo sóng, **3 vật phẩm bí mật** (🍀 ⭐ 🔑) và **Mini-Ending** pháo hoa + **Lá Thư Bí Mật Của Nam**.
- **Tối ưu Mobile Thumb-Zone & âm thanh 8-bit:**
  - Khung nhìn `320×320` đo động theo `visualViewport`, chạm bản đồ, joystick + nút `A` vừa vặn cả Instagram IAB (`390×680`), hộp thoại Bottom Sheet vuốt xuống để đóng, âm thanh Web Audio API mặc định tắt (`🔇`).

## Chạy thử

Từ thư mục chứa `index.html`, chạy `python -m http.server 8765 --bind 0.0.0.0` và mở http://localhost:8765/. Trên điện thoại cùng Wi-Fi, dùng IPv4 của máy tính thay cho `localhost`. Trình duyệt tải ES modules qua HTTP. Khi triển khai, đặt cả `src/` và `styles/` cạnh `index.html`.

## Chỉnh sửa theo chức năng

| Bạn muốn sửa | Tệp phụ trách |
|---|---|
| Thực đơn, tâm trạng, lời thoại và câu chuyện mẫu | [src/data/bar.js](src/data/bar.js) |
| Đồ họa quầy, điều khiển và hóa đơn | [src/render/bar.js](src/render/bar.js), [src/ui/bar.js](src/ui/bar.js), [src/ui/receipt.js](src/ui/receipt.js) |
| Liên kết Instagram, TikTok, email | [src/data/content.js](src/data/content.js) · `CONTACT` dùng chung cho hộp thư và thư kết thúc |
| Lời thoại, công việc, châm ngôn, vật phẩm, ngoại hình | [src/data/content.js](src/data/content.js) · `D`, `NAM_TODOS`, `BOOK_QUOTES`, `SECRETS`, `APPEARANCE_OPTIONS` |
| Vị trí nhà, cây, vật cản và nội thất | [src/data/world.js](src/data/world.js) |
| Bố cục và kiểu hiển thị | [index.html](index.html) và [styles/](styles/) |
| Tạo nhân vật, HUD, hộp thoại, kính thiên văn | [src/ui/](src/ui/) · `customizer.js`, `hud.js`, `dialogs.js`, `telescope.js` |
| Di chuyển, va chạm, tương tác | [src/game/](src/game/) · `navigation.js`, `collision.js`, `interactions.js` |
| Vẽ ngoại cảnh, nhân vật, phòng | [src/render/](src/render/) · `terrain.js`, `buildings.js`, `character.js`, `room-art.js`, `interior.js` |
| Âm thanh, lưu tiến trình, camera | [src/core/](src/core/) · `audio.js`, `profile.js`, `layout.js` |

[src/main.js](src/main.js) khởi tạo giao diện và chạy vòng lặp cập nhật, vẽ từng khung hình.

## Các nhánh trong repo

- `main` — Nhánh phát hành game (chưa tích hợp Firebase).
- `feat/firebase-analytics` — Backend Firebase Firestore theo dõi IP & phễu Stage (đã lưu sẵn cho phase sau).

## Làm việc cùng các hệ thống AI khác

Xem [`AGENTS.md`](./AGENTS.md) và thư mục [`agents/`](./agents/) để nắm kiến trúc, quy ước thiết kế, lộ trình và nhật ký bàn giao mới nhất.


Khách quen v1.4.5 chờ Firebase. Xem [lộ trình và các mốc mở khóa](agents/roadmap.md).
