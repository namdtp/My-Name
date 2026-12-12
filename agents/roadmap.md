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

### Đã hoàn thành (`v1.3` — Màn hình Loading, Tùy chỉnh nhân vật & Nội thất Nhà của Nam)
- [x] **Màn hình Loading (`#loading-screen`) + Màn hình Tạo nhân vật (`#setup-screen`):** Tùy chỉnh mũ/tóc/da/trang phục với preview động 4 hướng + ngẫu nhiên, lời chào `"Chào bạn đã đến với khu vườn của Nam"`, ô nhập tên `"Bạn muốn để lại tên gì?"` + nút `OK ▶`, lưu `localStorage` kèm hook sạch `farm:profile-saved` / `FarmProfileHook` sẵn sàng nối Firebase sau.
- [x] **Đổi chủ nhân sang Nam & Nâng cấp HUD avatar:** Toàn bộ thương hiệu chuyển sang **Khu Vườn Của Nam**, ảnh đại diện mini trên HUD vẽ động theo nhân vật đã chỉnh và bấm vào để đổi lại bất kỳ lúc nào.
- [x] **Hệ thống chuyển cảnh & Màn hình nội thất 1 (`room_home` — Nhà của Nam):** Không gian studio/gác mái cắt lát `320×320` trên nền tối kiểu *Eastward* (cảm hứng Ảnh 2) với **NPC Nam** ngồi bàn làm việc chào bằng tên người chơi, kính thiên văn ngắm trời theo giờ thực, gương đổi nhân vật và lối cửa gạch nắng đi ra vườn.
- [x] **Tự động tránh vật cản (`buildOutdoorWaypoints`):** Đi nhanh giữa 5 góc không bị kẹt quanh ao sen hay hộp thư.

### Giai đoạn kế tiếp (`v1.4` — 2 màn hình nội thất còn lại & tinh chỉnh nội dung thật)
- [ ] **Mở rộng thêm 2 màn hình nội thất (`SCENES`):**
  1. `room_shop` — Quán nhỏ / Góc yêu thích (từ cửa Góc yêu thích).
  2. `room_secret` — Tầng hầm / Xưởng bí mật (cảm hứng Ảnh 1) trưng bày Easter eggs & Lá Thư Bí Mật.
- [ ] **Cá nhân hóa nội dung thật:** Cập nhật đường dẫn Instagram/TikTok/Email thật và các cột mốc cá nhân của Nam trong `D`, `PET_LINES`, `SECRETS`.
- [ ] **Mùa & thời tiết theo ngày thật + kiểm thử thiết bị thật:** Bật GitHub Pages để test trực tiếp trong trình duyệt tích hợp Instagram (iOS & Android).

---

## Phase Backend — Đo lường & Firebase (Nhánh `feat/firebase-analytics` — Đã làm sẵn, tạm cất)

Đã hoàn thiện sẵn trên nhánh `feat/firebase-analytics` (commit `9e51f32`), chạy miễn phí hoàn toàn trên **Firebase Cloud Firestore gói Spark**:
- Thu thập IP + vị trí gần đúng (fallback `ipwho.is` → `geojs.io` → `ipify`), thiết bị, nhận diện *Instagram In-App Browser*.
- Đo phễu 5 stage (`0_page_open` → `1_first_move` → `2_exploring` → `3_completed_all` → `4_outbound_click`) + tổng hợp theo ngày `daily_funnel/{YYYY-MM-DD}`.
- Đã có `firestore.rules` chặt chẽ (chỉ ghi, chặn đọc/xóa công khai), `firestore.indexes.json`, `firebase/tracker.js`, `firebase/demo.html`, 6/6 unit test pass và `docs/firebase-setup-guide.md`.
- **Khi nào kích hoạt:** Sau khi chốt xong Phase 1 gameplay, chỉ cần merge nhánh `feat/firebase-analytics` vào `main` và gắn 4 hook `FarmTracker` vào `index.html` theo `docs/firebase-setup-guide.md`.
