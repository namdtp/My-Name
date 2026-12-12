# Nhật Ký Bàn Giao Giữa Các Hệ Thống (Handoff Log)

> File này lưu trạng thái thực tế mới nhất của repo để bất kỳ hệ thống AI hoặc thành viên nào tiếp nhận cũng có thể làm tiếp ngay mà không phải đoán mò.

## Trạng thái mới nhất — 2026-12-12 (v1.3 — Loading, Tạo Nhân Vật, Đổi tên sang Nam & Phòng Nội Thất `room_home` có NPC Nam)

- **Nhánh hiện tại:** `main` (đã đồng bộ v1.3 với `origin/main`).
- **Các nhánh khác trong repo:**
  - `chore/env-setup` (PR #1 đang mở): Cấu hình `.agents/environment.json`.
  - `feat/firebase-analytics` (`9e51f32`, trên remote): Backend Firebase Firestore cho phase đo lường (giữ tách riêng, chưa merge vào `main`).
- **Thay đổi chính vừa hoàn thiện trong `index.html`:**
  - **Màn hình Loading (`#loading-screen`):** Thanh tải 16-bit mượt khi mở link rồi chuyển sang màn hình tạo nhân vật (khách quay lại đã lưu hồ sơ sẽ vào thẳng khu vườn kèm toast chào bằng tên).
  - **Màn hình Tạo nhân vật & Để lại tên (`#setup-screen`):**
    - Tùy chỉnh mũ/phụ kiện (4 kiểu), màu tóc (6), màu da (4), trang phục (6) kèm canvas xem trước sống động (`#preview-canvas`), nút xoay 4 hướng & phối ngẫu nhiên.
    - Tiêu đề `"Chào bạn đã đến với khu vườn của Nam"`, mô tả ngắn, ô nhập `"Bạn muốn để lại tên gì?"` (`font-size: 16px` chống auto-zoom trên iOS/Instagram) và nút `OK ▶`.
    - Lưu `nam_garden_v2_state` vào `localStorage` (có tự động migrate từ `minh_farm_v1_1_state`) và bắn hook sạch `window.NAM_GARDEN_PROFILE` / `window.FarmProfileHook?.(payload)` / `CustomEvent("farm:profile-saved")` để nối Firebase sau này.
    - Bấm ảnh đại diện nhân vật trên HUD (`#btn-avatar`) hoặc soi gương trong nhà Nam để mở lại chỉnh sửa bất kỳ lúc nào.
  - **Chuyển thương hiệu & nội dung sang Nam:** **Khu Vườn Của Nam**, `Nhà của Nam`, `Lá Thư Bí Mật Của Nam`, lời thoại cá nhân hóa theo tên khách ghé thăm.
  - **Màn hình nội thất `room_home` & NPC Nam:**
    - Bước vào cửa `Nhà của Nam` (hoặc bấm lối tắt `1` / `🏡`) chuyển cảnh fade mượt vào phòng studio cắt lát `320×320` trên nền tối `#0b0912` lấy cảm hứng từ `image_2.png` (mái gỗ xiên, ống đồng/ngọc, 6 bóng Edison, cửa sổ ngày/đêm, thảm xanh & hồng, bàn máy tính CRT, kệ sách, TV/radio/hộp đồ nghề đỏ, cửa gạch nắng).
    - **NPC Nam** ngồi bàn làm việc góc trên trái, tự quay mặt khi người chơi lại gần, trò chuyện chào bằng đúng tên khách và đánh dấu hoàn thành góc `1/5`.
    - Đồ vật tương tác trong phòng: **Kính thiên văn** (quote ngắm trời theo giờ thực), **Gương đứng** (mở lại trình chỉnh nhân vật), **Cửa gạch phía dưới** + nút `← Ra vườn` (`#scene-exit-btn`) để quay lại `outdoor_farm`.
  - **Đường đi tự động tránh vật cản (`buildOutdoorWaypoints`):** Tối ưu `walkToBuilding()` và chạm bản đồ tự đi vòng theo trục đường vườn, không bị kẹt quanh ao sen hay hộp thư.

### Kết quả kiểm thử gần nhất
- **Cú pháp JS (`node --check`):** PASS.
- **Playwright toàn trình (0 lỗi console / 0 pageerror):**
  - **Desktop (`1280×800`, ngày & đêm):** PASS — Loading → Tạo nhân vật (`Thảo`) → lưu `localStorage` + hook `farm:profile-saved` → vào `room_home` (căn giữa trên nền tối, ngày có tia nắng, đêm có trăng sao + đèn Edison) → gặp Nam chào `"Chào Thảo đã ghé nhà Nam!"` → bấm CTA tự ra vườn tới `shop` → tương tác kính thiên văn, gương đứng, cửa ra vườn đều hoạt động.
  - **Mobile `390×844`:** PASS — HUD `71px`, canvas `358×358`, Bottom Sheet tạo nhân vật & thoại Nam không tràn, đi hết 5/5 góc mở `Lá Thư Bí Mật Của Nam` chào `"Minh An"`.
  - **Instagram IAB (`390×680`), `375×667`, `360×740`:** PASS — 0 tràn ngang, input `16px`, nút `OK ▶` `>= 40px` không bị cắt, joystick & nút `A` vừa khít (`672/680px`), toast không đè nút `← Ra vườn`.

### Việc kế tiếp (v1.4)
1. Thiết kế & triển khai 2 màn hình nội thất còn lại trong [`agents/visual-direction.md`](./visual-direction.md): `room_shop` (Quán nhỏ Góc yêu thích) và `room_secret` (Tầng hầm bí mật cảm hứng Ảnh 1).
2. Cập nhật link mạng xã hội & thông tin thật của Nam trong object `D`.
3. Khi chủ dự án yêu cầu nối Firebase, nối listener `farm:profile-saved` / `FarmProfileHook` với nhánh `feat/firebase-analytics`.

### Hướng dẫn nhanh cho hệ thống tiếp nhận
1. Đọc `AGENTS.md`, `agents/architecture.md` và `agents/visual-direction.md`.
2. Kiểm tra `git status` và `git branch -av` trước khi sửa.
3. Nếu cải tiến gameplay hoặc thêm màn hình trong `index.html`, nhớ test lại cả `1280×800` và `390×844` (cùng `360×740`) rồi cập nhật mục **Trạng thái mới nhất** ở đầu file này.
