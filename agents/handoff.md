# Nhật Ký Bàn Giao Giữa Các Hệ Thống (Handoff Log)

> File này lưu trạng thái thực tế mới nhất của repo để bất kỳ hệ thống AI hoặc thành viên nào tiếp nhận cũng có thể làm tiếp ngay mà không phải đoán mò.

## Trạng thái mới nhất — 2026-12-12 (v1.2 — Bước A: Đồ họa 16-bit & Tài liệu 3 màn hình phụ)

- **Nhánh hiện tại:** `main` (đã đồng bộ v1.2 Bước A với `origin/main`).
- **Các nhánh khác trong repo:**
  - `chore/env-setup` (PR #1 đang mở): Cấu hình `.agents/environment.json`.
  - `feat/firebase-analytics` (`9e51f32`, trên remote): Backend Firebase Firestore cho Phase 2 (giữ tách riêng).
- **Thay đổi chính vừa đẩy lên `main`:**
  - Tạo [`agents/visual-direction.md`](./visual-direction.md) lưu đầy đủ phân tích 3 ảnh tham khảo (*Eastward* nội thất + *Secret of Mana* 16-bit ngoại cảnh), quy chuẩn pixel art/ánh sáng và kế hoạch mở rộng thêm **3 màn hình nội thất** (`room_home`, `room_shop`, `room_secret`) qua `SCENES`. Cập nhật đồng bộ [`agents/README.md`](./README.md) và [`agents/roadmap.md`](./roadmap.md).
  - Nâng cấp toàn diện đồ họa 16-bit trong `index.html` (giữ nguyên 1 file duy nhất, zero-build, giữ nguyên tọa độ `BUILDINGS`, `doorX/doorY`, `SECRETS` và object `D`):
    - Địa hình hữu cơ 2×2 pixel (cỏ nhiều sắc độ, cụm cỏ & hoa dại, vách đất đá + hàng rào có viền tối, lối mòn bo cong viền sỏi dither nối thẳng ra Ao sen & cửa Quán, đá lát bậc thềm, ghế gỗ ngắm ao).
    - Pre-render sprite cache cây cổ thụ táo đỏ điểm nhấn (`oak`), rặng thông 16-bit (`pine`), bụi hoa (`bush`) và bờ đá cuội hữu cơ quanh Ao sen kèm cây sậy (`POND_RIM_CACHE`).
    - Nâng cấp 5 công trình (`home`, `shop`, `crops`, `board`, `mail`), nhân vật chibi, Mèo Mướp và 3 vật phẩm bí mật (`clover`, `star`, `key`) với viền tối `#23140b`, shading chuyển sắc, chậu hoa cửa sổ, bảng menu cà phê, bình tưới cây, đèn hiên/đèn cột.
    - Hệ thống ánh sáng theo giờ: vệt nắng xiên ấm + hạt phấn trôi ban ngày/hoàng hôn; quầng đèn vàng radial hắt từ cửa sổ/đèn hiên/đèn hộp thư + đom đóm có quầng sáng ban đêm; vignette nhẹ.
    - HUD 16-bit gọn hơn: dùng thống nhất Google Font **`IBM Plex Mono`** (`400–700`, hỗ trợ 100% tiếng Việt có dấu, đồng bộ cả tiêu đề, HUD, nút & hộp thoại chữ chạy `.tw`), thêm chân dung nông dân SVG inline trong tiêu đề, thanh tiến độ 5 ô pixel `#hud-pips`, bỏ rối 5 dấu `!` cùng lúc (chỉ 1 beacon vàng cho chặng tiếp theo, điểm chưa ghé dùng chấm kim cương nhỏ) và viền góc vàng khi đứng gần.

### Kết quả kiểm thử gần nhất
- **Cú pháp JS (`node --check`):** PASS.
- **Font `IBM Plex Mono` (`400/600/700`):** Đã kiểm chứng nạp thực tế (`document.fonts`), dấu tiếng Việt hiển thị đồng nhất trên HUD và hộp thoại.
- **Desktop (`1280×800`, ban ngày `10:30` & ban đêm `21:30`):** PASS — 0 lỗi console, bầu trời & ánh sáng ngày/đêm, tương tác Ao sen, đi đủ 5 góc → 5/5 ô `#hud-pips` sáng xanh → pháo hoa & **Lá Thư Bí Mật**, âm thanh mặc định tắt (`aria-pressed="false"`).
- **Mobile dọc (`390×844` & `360×740`, kèm `prefers-reduced-motion`):** PASS — 0 lỗi console, 0 tràn ngang, HUD 2 hàng rộng gọn không chồng lấn, canvas `320×320` + joystick + nút `A` rõ ràng.

### Việc kế tiếp (Phase 1 — v1.3)
1. Thiết kế & triển khai **3 màn hình nội thất bổ sung** theo [`agents/visual-direction.md`](./visual-direction.md) (`room_home`, `room_shop`, `room_secret`) bằng kiến trúc `SCENES` chuyển cảnh mượt.
2. Thay nội dung cá nhân thật vào object `D` và nâng cấp pathfinding A\* trên lưới `20×12`.
3. (Tùy chọn) Merge PR #1 (`chore/env-setup`) cho môi trường cloud và bật GitHub Pages để test trực tiếp trong Instagram In-App Browser.

### Hướng dẫn nhanh cho hệ thống tiếp nhận
1. Đọc `AGENTS.md`, `agents/architecture.md` và `agents/visual-direction.md`.
2. Kiểm tra `git status` và `git branch -av` trước khi sửa.
3. Nếu cải tiến gameplay hoặc thêm màn hình trong `index.html`, nhớ test lại cả `1280×800` và `390×844` (cùng `360×740`) rồi cập nhật mục **Trạng thái mới nhất** ở đầu file này.
