# Nhật Ký Bàn Giao Giữa Các Hệ Thống (Handoff Log)

> File này lưu trạng thái thực tế mới nhất của repo để bất kỳ hệ thống AI hoặc thành viên nào tiếp nhận cũng có thể làm tiếp ngay mà không phải đoán mò.

## Trạng thái mới nhất — 2026-12-12

- **Nhánh hiện tại:** `main` (đã commit và đồng bộ với `origin/main`).
- **Nhánh phụ đã lưu:** `feat/firebase-analytics` (đã đẩy lên `origin/feat/firebase-analytics`, chứa toàn bộ backend Firebase Firestore cho Phase 2).
- **Trạng thái file trên `main`:**
  - `index.html` — Bản game **v1.1** hoàn chỉnh (đã test thực tế trên trình duyệt).
  - `README.md` — Đã cập nhật mô tả bản v1.1 và ghi chú nhánh `feat/firebase-analytics`.
  - `AGENTS.md` + `agents/*` — Bộ tài liệu phối hợp đa hệ thống.

### Kết quả kiểm thử gần nhất
- **Desktop (`1280×800`):** PASS — Onboarding, bản đồ `640×384`, bầu trời thời gian thực, bật/tắt âm thanh 8-bit, mở 5 công trình, nút tự đi tới chặng tiếp theo, pháo hoa & Mini-Ending `5/5`, 0 lỗi console.
- **Mobile dọc (`390×844`):** PASS — Onboarding vừa khung, HUD 2 hàng cân giữa nằm hoàn toàn trong `0..390px` (đã sửa lỗi tràn ngang ban đầu), canvas `320×320` + joystick + nút `A` gọn gàng, đã sửa lỗi màu đất hàng 3 trong Vườn đam mê, tương tác Ao sen hoạt động mượt, 0 lỗi console.

### Hạn chế / Điểm có thể cải tiến tiếp
1. **Pathfinding đơn giản:** Hiện `updateGame()` cho nhân vật đi thẳng tới `player.target`; nếu công trình mục tiêu nằm chếch sau một công trình rắn khác (ví dụ đi từ `crops` lên `home` hoặc qua `pond`), nhân vật có thể dừng giữa đường nếu vướng cạnh. Nâng cấp A* trên lưới `20×12` sẽ giúp tự động dẫn đường mượt 100% ở mọi vị trí.
2. **Nội dung mẫu:** Toàn bộ chữ và liên kết trong `D` vẫn đang là nội dung mẫu của "Minh" (`instagram.com/`, `tiktok.com/`, `hello@example.com`) — chờ chủ dự án cung cấp nội dung thật để thay.
3. **Bật GitHub Pages:** Có thể bật GitHub Pages cho nhánh `main` để kiểm thử trực tiếp trong trình duyệt tích hợp Instagram (iOS & Android).

### Hướng dẫn nhanh cho hệ thống tiếp nhận
1. Đọc `AGENTS.md` và `agents/architecture.md`.
2. Kiểm tra `git status` và `git branch -av` trước khi sửa.
3. Nếu cải tiến gameplay trên `index.html`, nhớ test lại cả `1280×800` và `390×844` rồi cập nhật mục **Trạng thái mới nhất** ở đầu file này.
