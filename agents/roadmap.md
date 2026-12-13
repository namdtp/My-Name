# Lộ Trình Phát Triển (Roadmap)

## Vườn đam mê — `feat/passion-garden`

- [x] 0–2. Dữ liệu, cảnh pixel theo giờ, tưới cây, khám phá câu chuyện và vật thể.
- [x] 3–4. Máy ảnh trong game, bảng vẽ, đường đi, hạt cá nhân, thẻ PNG, lưu cục bộ.
- [ ] 5. Sau khi có Firebase, cho phép khách quay lại chăm hoa trên nhiều thiết bị. Chỉ đưa hoa và điều ước vào vườn chung khi chủ hoa đồng ý. Không tự động tải lên các hạt đã lưu trên máy.
- [ ] Cho khách khác tưới động viên. Bổ sung quyền sửa, ẩn, xóa của chủ hoa, kiểm duyệt nội dung và giới hạn lượt tưới trước khi mở công khai.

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

### Quầy bar của Nam · v1.4.0–v1.4.4

- [x] **v1.4.0** — Biển BAR, quầy gỗ, Nam pha chế, ghế giữa và cửa sổ theo thời gian thật. Giữ ID `shop` trong tiến trình 5 góc.
- [x] **v1.4.1** — Sáu lựa chọn, một ly mỗi lượt. Đồ uống có màu, dáng ly và lời pha chế riêng.
- [x] **v1.4.2** — Chọn tâm trạng, gợi ý món, câu chuyện theo ly và các nhánh trả lời. Nội dung mẫu nằm ở `src/data/bar.js`.
- [x] **v1.4.3** — Máy đĩa, radio, sổ tay, ảnh, cửa sổ và Mướp. Âm thanh dùng Web Audio.
- [x] **v1.4.4** — Hóa đơn 0 đồng có tên, đồ uống và lời nhắn. Lưu PNG 1080×1920 hoặc chia sẻ tệp qua Web Share trên trình duyệt hỗ trợ.

### v1.4.5 · Khách quen — chờ Firebase lưu trữ

Chỉ triển khai sau khi có lưu trữ Firebase cho từng khách. Hiện tại đơn nước, tâm trạng và hội thoại chỉ tồn tại trong lượt ghé quầy. Tiến trình khám phá 5 góc tiếp tục dùng cơ chế lưu hiện có.

- [ ] Dùng Firebase Auth (có thể đăng nhập ẩn danh) và Firestore theo UID. Tách hồ sơ khách quen khỏi dữ liệu phân tích. Chỉ chủ UID được đọc và cập nhật hồ sơ của mình.
- [ ] Gắn mã ổn định cho đồ uống và câu chuyện. Lưu số lượt ghé, lần gần nhất, món lần trước, số lần gọi mỗi món, chuyện đã nghe và phần thưởng đã mở. Không cần lưu câu trả lời hay tâm trạng.
- [ ] Tính một lượt khi Nam phục vụ xong ly đầu tiên. Dùng mã lượt duy nhất và giao dịch để không đếm trùng khi gửi lại, mở lại hóa đơn hoặc mạng chập chờn.
- [ ] Lượt 1 chào khách mới. Lượt 2 hỏi có muốn dùng món cũ. Lượt 3 mở chuyện riêng. Lượt 5 mở đồ uống bí mật. Lượt 10 tặng thư khách quen. Khách vẫn tự chọn món khác.
- [ ] Kiểm thử mất mạng, thử lại cùng mã lượt, hai tab, chuyển tài khoản, quyền đọc chéo và các mốc 1/2/3/5/10. Nếu Firebase chưa sẵn sàng, vẫn cho chơi trọn luồng v1.4.4.

### Các hạng mục tiếp theo

- [ ] `room_secret` — Tầng hầm / Xưởng bí mật trưng bày Easter eggs & Lá Thư Bí Mật.
- [ ] **Cá nhân hóa nội dung thật:** Cập nhật đường dẫn Instagram/TikTok/Email thật và các cột mốc cá nhân của Nam trong `D`, `PET_LINES`, `SECRETS`.
- [ ] **Mùa & thời tiết theo ngày thật + kiểm thử thiết bị thật:** Bật GitHub Pages để test trực tiếp trong trình duyệt tích hợp Instagram (iOS & Android).

---

## Phase Backend — Đo lường & Firebase (Nhánh `feat/firebase-analytics` — Đã làm sẵn, tạm cất)

Đã hoàn thiện sẵn trên nhánh `feat/firebase-analytics` (commit `9e51f32`), chạy miễn phí hoàn toàn trên **Firebase Cloud Firestore gói Spark**:
- Thu thập IP + vị trí gần đúng (fallback `ipwho.is` → `geojs.io` → `ipify`), thiết bị, nhận diện *Instagram In-App Browser*.
- Đo phễu 5 stage (`0_page_open` → `1_first_move` → `2_exploring` → `3_completed_all` → `4_outbound_click`) + tổng hợp theo ngày `daily_funnel/{YYYY-MM-DD}`.
- Đã có `firestore.rules` chặt chẽ (chỉ ghi, chặn đọc/xóa công khai), `firestore.indexes.json`, `firebase/tracker.js`, `firebase/demo.html`, 6/6 unit test pass và `docs/firebase-setup-guide.md`.
- **Khi nào kích hoạt:** Sau khi chốt xong Phase 1 gameplay, chỉ cần merge nhánh `feat/firebase-analytics` vào `main` và gắn 4 hook `FarmTracker` vào `index.html` theo `docs/firebase-setup-guide.md`.
