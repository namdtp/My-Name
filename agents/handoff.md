# Nhật Ký Bàn Giao Giữa Các Hệ Thống (Handoff Log)

> File này lưu trạng thái thực tế mới nhất của repo để bất kỳ hệ thống AI hoặc thành viên nào tiếp nhận cũng có thể làm tiếp ngay mà không phải đoán mò.

## Trạng thái mới nhất — 2026-12-12 (v1.2.1 — Tối ưu UI/UX & Bộ quy tắc Mobile-First / Instagram IAB)

- **Nhánh hiện tại:** `main` (đã đồng bộ v1.2.1 tối ưu UI/UX mobile với `origin/main`).
- **Các nhánh khác trong repo:**
  - `chore/env-setup` (PR #1 đang mở): Cấu hình `.agents/environment.json`.
  - `feat/firebase-analytics` (`9e51f32`, trên remote): Backend Firebase Firestore cho Phase 2 (giữ tách riêng).
- **Thay đổi chính vừa hoàn thiện:**
  - **Cập nhật bộ quy tắc UI/UX Mobile-First** trong [`agents/conventions.md`](./conventions.md) và [`AGENTS.md`](../AGENTS.md): phân vùng Thumb-Zone 3 tầng, kích thước vùng chạm (`>= 40–44px` nút chính / `>= 34–36px` HUD phụ), hộp thoại Bottom Sheet vuốt xuống để đóng, khóa `overscroll-behavior` chống trượt đóng nhầm Instagram WebView, `:focus-visible`, và ma trận QA 5 kích thước.
  - **Tối ưu thực tế trong `index.html`:**
    - Đưa thanh gợi ý `#quest-bar` xuống vùng ngón cái dưới canvas trên mobile (giữ trên canvas ở Desktop bằng CSS `order`), thêm dải đi nhanh 5 góc `.mobile-quicknav` (`🏡 ☕ 🪷 📋 📮`) kèm bộ đếm bí mật `#mobile-secrets` (`✨ 0/3`).
    - Đo kích thước canvas động theo `#stage-wrap` + `window.visualViewport` (bỏ phép trừ cứng `-285px`), tự thu gọn joystick (`110px`) và nút `A` (`74px`) khi màn hình thấp `<= 700px` (Instagram IAB `390×680`, iPhone SE `375×667`).
    - Chuyển hộp thoại mobile (`< 620px`) sang **Bottom Sheet** có thanh kéo `#sheet-handle` hỗ trợ vuốt xuống (`> 65px`) để đóng, chạm vào `.dialog-body` để hiện ngay chữ chạy `.tw`, tối ưu Onboarding riêng theo mobile/desktop với nút CTA xanh 1 dòng, dùng `:focus-visible` và khóa `overscroll-behavior`.
    - Tiếp tục giữ nguyên 1 file duy nhất `index.html`, font **`IBM Plex Mono`** (`400–700`), đồ họa 16-bit & ánh sáng ngày/đêm.

### Kết quả kiểm thử gần nhất
- **Cú pháp JS (`node --check`) & font `IBM Plex Mono`:** PASS.
- **Ma trận Mobile:**
  - `390×844` (Mobile chuẩn): PASS — 0 lỗi console, 0 tràn ngang, phân bổ 3 tầng cân đối (`frame=366×366`), Bottom Sheet gọn đẹp.
  - `390×680` (**Instagram In-App Browser**): PASS — `frame=366×366`, joystick thu `110px`, nút `A` 1 dòng, vuốt thanh kéo đóng sheet hoạt động, chạm bỏ qua `.tw` hoạt động, nút CTA xanh không bị cắt.
  - `375×667` (iPhone SE) & `360×740`: PASS — HUD 2 hàng không chồng lấn, các nút đủ thoáng.
- **Desktop (`1280×800`):** PASS — giữ nguyên bản đồ `640×384`, thanh gợi ý trên canvas, thanh lối tắt `1–5` ở dưới, modal căn giữa.

### Việc kế tiếp (Phase 1 — v1.3)
1. Thiết kế & triển khai **3 màn hình nội thất bổ sung** theo [`agents/visual-direction.md`](./visual-direction.md) (`room_home`, `room_shop`, `room_secret`) bằng kiến trúc `SCENES` chuyển cảnh mượt.
2. Thay nội dung cá nhân thật vào object `D` và nâng cấp pathfinding A\* trên lưới `20×12`.
3. (Tùy chọn) Merge PR #1 (`chore/env-setup`) cho môi trường cloud và bật GitHub Pages để test trực tiếp trong Instagram In-App Browser.

### Hướng dẫn nhanh cho hệ thống tiếp nhận
1. Đọc `AGENTS.md`, `agents/architecture.md` và `agents/visual-direction.md`.
2. Kiểm tra `git status` và `git branch -av` trước khi sửa.
3. Nếu cải tiến gameplay hoặc thêm màn hình trong `index.html`, nhớ test lại cả `1280×800` và `390×844` (cùng `360×740`) rồi cập nhật mục **Trạng thái mới nhất** ở đầu file này.
