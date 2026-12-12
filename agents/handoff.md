# Nhật Ký Bàn Giao Giữa Các Hệ Thống (Handoff Log)

> File này lưu trạng thái thực tế mới nhất của repo để bất kỳ hệ thống AI hoặc thành viên nào tiếp nhận cũng có thể làm tiếp ngay mà không phải đoán mò.

## Trạng thái mới nhất — 2026-12-12 (Antigravity, nhánh `work` — Dọn gọn phòng Nam + Sofa chơi Cờ Vua & Cờ Caro)

- **Thiết kế lại phòng `room_home` gọn gàng (`320×320`):** Loại bỏ toàn bộ đồ lộn xộn cũ (bảng điện, lon nước đổ, hộp đồ nghề, thùng carton, ống công nghiệp); sắp xếp lại sạch sẽ, ấm cúng với đủ 8 hạng mục theo yêu cầu:
  - **Bàn làm việc + NPC Nam** (`nam`) & **Bảng Todolist** (`todolist`) góc trên-trái.
  - **Cửa sổ lớn có rèm** (bầu trời thật theo giờ + lá vườn) + **Kính thiên văn đặt ngay trước cửa sổ** (`telescope` → `#telescope-overlay`).
  - **Tủ sách gọn gàng** (`bookshelf` → rút câu châm ngôn ngẫu nhiên `BOOK_QUOTES`).
  - **Bể cá thủy sinh phát sáng** (`aquarium` → 3 chú cá bơi động + bong bóng + tương tác cho cá ăn).
  - **Chiếc đàn Piano gỗ** (`piano` → mở đàn mini 8 phím Đô–Đô' có thể bấm chơi nhạc & phát khúc dạo).
  - **Sofa 2 chỗ + bàn trà bàn cờ mini** (`sofa` → nhân vật ngồi lên sofa, Nam sang ngồi cạnh và mở modal **Chơi cờ cùng Nam** `#boardgame-overlay`).
  - **Màn hình Tivi trên kệ gỗ** (`tv` → chuyển 3 kênh pixel động: Lofi Hoàng Hôn, Thời Tiết Khu Vườn, Hoạt Hình Mèo Mướp).
- **Mini-game Cờ Vua & Cờ Caro cùng Nam (ES modules thuần, zero-dependency):**
  - `src/game/chess.js`: Đầy đủ luật cờ vua chuẩn (lọc nước tự chiếu, nhập thành, bắt tốt qua đường, phong hậu, chiếu/chiếu bí/hòa) + AI Minimax Alpha-Beta kết hợp Piece-Square Tables.
  - `src/game/caro.js`: Bàn `11×11` luật 5 quân liên tiếp, tô sáng hàng thắng + AI tấn công/phòng thủ chặn nước 3–4 mở.
  - `src/ui/board-games.js` & `styles/board-games.css`: Modal `#boardgame-overlay` chuyển mượt giữa **♟️ Cờ Vua** (quân SVG pixel 16×16) và **⭕ Cờ Caro**, có lời thoại Nam theo nước đi, **↩ Đi lại**, **🔄 Ván mới**, **Đứng dậy** + phím `Esc`, tối ưu 1 hàng header gọn trên Instagram IAB `390×680`.
- **Định tuyến phòng thông minh:** Nâng cấp `buildRoomWaypoints()` trong `src/game/navigation.js` chọn tuyến hành lang ngắn nhất tránh đồ đạc.
- **Kết quả kiểm thử:**
  - `node --check` trên toàn bộ file `.js` trong `src/`: PASS.
  - Unit test logic `chess.js` (20 nước mở màn, en passant, chiếu bí Scholar's Mate, AI phản hồi, Undo) & `caro.js` (chặn 4 mở, phát hiện thắng 5 quân, Undo): PASS.
  - Playwright 5 viewport (`1280×800`, `390×844`, Instagram IAB `390×680`, `375×667`, `360×740`): PASS (0 lỗi console/pageerror, 0 tràn ngang, tất cả đồ vật & Chess/Caro hoạt động mượt).

## Bản trước — 2026-12-12 (Codex, nhánh `work`)

- Tách bản `2e11e19` thành ES modules và CSS theo chức năng. Xem [bảng tra cứu](../README.md#chỉnh-sửa-theo-chức-năng). Chạy bằng server HTTP tại thư mục gốc.
- Chromium desktop 1280×800 đã kiểm tra tạo nhân vật, 5 góc, thư kết thúc, tủ sách, bảng công việc, kính thiên văn và lưu tiến trình. Đã gọi logic tương tác với mèo, ao và 3 bí mật từ các vị trí đặt sẵn.
- Mô phỏng 390×844, 390×680, 375×667, 360×740 đã kiểm tra bố cục, tạo nhân vật, âm thanh và chạm vào nhà gặp Nam. Cần kiểm tra thêm trên điện thoại thật qua LAN.

## Bản trước — 2026-12-12 (v1.3.1 — Tủ sách châm ngôn, Bảng Todolist, Ngắm sao Kính thiên văn & Âm thanh Thiên nhiên)

- **Nhánh hiện tại:** `main` (đã đồng bộ v1.3.1 với `origin/main`).
- **Các nhánh khác trong repo:**
  - `chore/env-setup` (PR #1 đang mở): Cấu hình `.agents/environment.json`.
  - `feat/firebase-analytics` (`9e51f32`, trên remote): Backend Firebase Firestore cho phase đo lường (giữ tách riêng, chưa merge vào `main`).
- **Thay đổi chính vừa bổ sung trong `index.html`:**
  - **Tủ sách châm ngôn (`bookshelf`):** Nâng cấp kệ sách gỗ nhiều màu trong `room_home`; tương tác mở modal rút ngẫu nhiên 1 câu châm ngôn trong `BOOK_QUOTES` (không lặp liên tiếp) kèm nút `📖 Mở trang khác` và tiếng lật trang.
  - **Tấm bảng Todolist của Nam (`todolist`):** Bảng ghim khung gỗ treo tường giữa bàn Nam và tủ sách; tương tác mở danh sách việc (`NAM_TODOS`) có thanh tiến độ hoàn thành (`3/6`) và nút `💪 Cổ vũ Nam!` (bắn tim trên đầu Nam).
  - **Kính thiên văn ngắm bầu trời sao (`#telescope-overlay`):** Kích vào kính thiên văn mở khung ngắm bầu trời đêm (`#sky-canvas` `320×240`) với dải ngân hà, pha trăng thật, 88 ngôi sao lấp lánh + sao 4 cánh, sao băng tự động và chạm trời / bấm `🌠 Sao băng` để gửi điều ước.
  - **Âm thanh nền thiên nhiên whitenoise (`AMBIENT` — 100% Web Audio API, mặc định TẮT):** Gồm 4 lớp tổng hợp: **🍃 Lá xào xạc** (pink-noise lọc bandpass quét LFO dịu), **🦗 Tiếng dế**, **🐸 Tiếng ếch** và **🐱 Mèo kêu**; tự bật mượt khi nhấn loa (`🔊`), tự dịu hơn khi vào trong phòng, kèm nút `🍃` (`#btn-ambient`) mở popover bật/tắt riêng từng âm thanh.

### Kết quả kiểm thử gần nhất
- **Cú pháp JS (`node --check`):** PASS.
- **Playwright (0 lỗi console / 0 pageerror):**
  - **Desktop (`1280×800`):** PASS — Tủ sách rút 2 câu châm ngôn khác nhau, bảng Todolist hiện đủ `6` việc (`3` hoàn thành) + cổ vũ Nam, kính thiên văn mở bầu trời sao (`639` pixel sáng sao/trăng) + sao băng, bộ âm thanh mặc định tắt và bật/tắt từng lớp trong `#ambient-pop` mượt mà.
  - **Mobile (`390×844`, Instagram IAB `390×680`, `375×667`, `360×740`):** PASS — HUD giữ gọn `71px` dù có thêm nút `🍃`, 0 tràn ngang, khung ngắm sao & bảng âm thanh vừa khít trong `390×680`.

### Việc kế tiếp (v1.4)
1. Thiết kế & triển khai 2 màn hình nội thất còn lại trong [`agents/visual-direction.md`](./visual-direction.md): `room_shop` (Quán nhỏ Góc yêu thích) và `room_secret` (Tầng hầm bí mật cảm hứng Ảnh 1).
2. Cập nhật link mạng xã hội, nội dung thật & danh sách `NAM_TODOS` của Nam trong `src/data/content.js`.
3. Khi chủ dự án yêu cầu nối Firebase, nối listener `farm:profile-saved` / `FarmProfileHook` với nhánh `feat/firebase-analytics`.

### Hướng dẫn nhanh cho hệ thống tiếp nhận
1. Đọc `AGENTS.md`, `agents/architecture.md` và `agents/visual-direction.md`.
2. Kiểm tra `git status` và `git branch -av` trước khi sửa.
3. Nếu cải tiến gameplay hoặc thêm màn hình, nhớ test lại cả `1280×800` và `390×844` (cùng `360×740`) rồi cập nhật mục **Trạng thái mới nhất** ở đầu file này.
