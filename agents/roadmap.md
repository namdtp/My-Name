# Lộ Trình Phát Triển (Roadmap)

## Phase 1 — Trải nghiệm & Hành trình Game (Nhánh `main` — Đang triển khai)

### Đã hoàn thành (`v1.1`)
- [x] Bản đồ pixel art 2D `640×384` + bầu trời & ánh sáng đồng bộ thời gian thực (`new Date()`).
- [x] Giao diện mobile-first (`320×320` + joystick + nút A) & desktop (`640×384` + phím `1–5`).
- [x] Onboarding chào theo khung giờ + dấu `!`/`✓` + la bàn rìa màn hình mobile.
- [x] Hành trình có mạch dẫn 5 góc kèm nút tự đi tới chặng tiếp theo (vẫn tự do khám phá).
- [x] Mèo Mướp NPC đi dạo & vuốt ve được, Ao sen ném sỏi tạo sóng + quote theo giờ, 3 vật phẩm bí mật.
- [x] Mini-Ending pháo hoa + Lá Thư Bí Mật khi đạt 5/5 góc (có mật thư thưởng khi đủ 3/3 bí mật).
- [x] Bộ âm thanh 8-bit Web Audio API mặc định tắt (`🔇`).

### Đã hoàn thành (`v1.2` — Bước A: Lột xác đồ họa 16-bit ngoại cảnh & ánh sáng)
Xem chi tiết quy chuẩn tại [`visual-direction.md`](./visual-direction.md):
- [x] **Địa hình hữu cơ 16-bit:** Bỏ nền cỏ caro phẳng → cụm cỏ pixel nhiều sắc độ, lối đất bo cong viền sỏi/dithering, bờ ao sen xếp đá cong, viền vách đất đá & rừng thông 16-bit, cây cổ thụ điểm nhấn có bóng râm.
- [x] **Sprite & công trình có chiều sâu:** Viền tối sắc nét, hue-shifting, mái ngói/gỗ có vân, thêm chi tiết hiên nhà/quán/vườn, nâng cấp nhân vật chibi & Mèo Mướp.
- [x] **Ánh sáng & HUD gọn:** Tia nắng xiên ấm ban ngày, quầng đèn vàng khi hoàng hôn/đêm, giảm rối dấu `!`, HUD 16-bit gọn có khung chân dung mini và tối ưu chữ tiếng Việt cỡ nhỏ.

### Giai đoạn kế tiếp (`v1.3` — Mở rộng thêm 3 màn hình nội thất & cá nhân hóa)
- [ ] **Hệ thống chuyển cảnh đa màn hình (`SCENES`):** Thêm 3 màn hình nội thất cắt lát trên nền tối (cảm hứng Ảnh 1 & 2 trong [`visual-direction.md`](./visual-direction.md)):
  1. `room_home` — Phòng Studio / Gác mái ấm cúng (từ cửa Nhà của Minh).
  2. `room_shop` — Quán nhỏ / Góc yêu thích (từ cửa Góc yêu thích).
  3. `room_secret` — Tầng hầm / Xưởng bí mật có cầu thang gỗ & kệ trưng bày Easter eggs / Lá Thư Bí Mật.
- [ ] **Cá nhân hóa nội dung thật:** Thay toàn bộ nội dung mẫu của "Minh" trong `D`, `PET_LINES`, `SECRETS` và đường dẫn Instagram/TikTok/Email thật.
- [ ] **Cải thiện pathfinding (A\* lưới `20×12`):** Giúp nhân vật tự vòng qua công trình rắn mượt hơn khi chạm bản đồ hoặc tự đi tới điểm gợi ý.
- [ ] **Mùa & thời tiết theo ngày thật + kiểm thử thiết bị thật:** Bật GitHub Pages để test trực tiếp trong trình duyệt tích hợp Instagram (iOS & Android).

---

## Phase 2 — Đo lường & Backend Firebase (Nhánh `feat/firebase-analytics` — Đã làm sẵn, tạm cất)

Đã hoàn thiện sẵn trên nhánh `feat/firebase-analytics` (commit `9e51f32`), chạy miễn phí hoàn toàn trên **Firebase Cloud Firestore gói Spark**:
- Thu thập IP + vị trí gần đúng (fallback `ipwho.is` → `geojs.io` → `ipify`), thiết bị, nhận diện *Instagram In-App Browser*.
- Đo phễu 5 stage (`0_page_open` → `1_first_move` → `2_exploring` → `3_completed_all` → `4_outbound_click`) + tổng hợp theo ngày `daily_funnel/{YYYY-MM-DD}`.
- Đã có `firestore.rules` chặt chẽ (chỉ ghi, chặn đọc/xóa công khai), `firestore.indexes.json`, `firebase/tracker.js`, `firebase/demo.html`, 6/6 unit test pass và `docs/firebase-setup-guide.md`.
- **Khi nào kích hoạt:** Sau khi chốt xong Phase 1 gameplay, chỉ cần merge nhánh `feat/firebase-analytics` vào `main` và gắn 4 hook `FarmTracker` vào `index.html` theo `docs/firebase-setup-guide.md`.
