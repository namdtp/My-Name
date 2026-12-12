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

### Đề xuất tiếp theo cho Phase 1 (`v1.2` — Cải tiến sâu hơn hành trình game)
- [ ] **Cá nhân hóa nội dung thật:** Thay toàn bộ nội dung mẫu của "Minh" trong `D`, `PET_LINES`, `SECRETS` và đường dẫn Instagram/TikTok/Email thật.
- [ ] **Mùa & thời tiết theo ngày thật:** Tự đổi tông màu cây/hoa/hạt rơi (hoa đào xuân, nắng hè, lá vàng thu, tuyết nhẹ đông hoặc mưa phùn nhẹ).
- [ ] **Cải thiện pathfinding khi chạm bản đồ:** Hiện nhân vật đi thẳng đến điểm chạm và dừng nếu vướng vật cản; có thể nâng cấp A* lưới `20×12` đơn giản để nhân vật tự vòng qua nhà/ao mượt hơn khi người chơi bấm nút `Đi tới...` hoặc chạm phía sau nhà.
- [ ] **Tương tác thêm trong vườn:** Ví dụ tưới nước cho Vườn đam mê (`crops`) làm hoa nở to hơn, hoặc thêm một mini-game/câu đố ngắn trước khi mở Lá Thư Bí Mật.
- [ ] **Kiểm thử trên thiết bị thật:** Mở trực tiếp trong trình duyệt tích hợp Instagram trên iOS & Android sau khi bật GitHub Pages / Cloudflare Pages.

---

## Phase 2 — Đo lường & Backend Firebase (Nhánh `feat/firebase-analytics` — Đã làm sẵn, tạm cất)

Đã hoàn thiện sẵn trên nhánh `feat/firebase-analytics` (commit `9e51f32`), chạy miễn phí hoàn toàn trên **Firebase Cloud Firestore gói Spark**:
- Thu thập IP + vị trí gần đúng (fallback `ipwho.is` → `geojs.io` → `ipify`), thiết bị, nhận diện *Instagram In-App Browser*.
- Đo phễu 5 stage (`0_page_open` → `1_first_move` → `2_exploring` → `3_completed_all` → `4_outbound_click`) + tổng hợp theo ngày `daily_funnel/{YYYY-MM-DD}`.
- Đã có `firestore.rules` chặt chẽ (chỉ ghi, chặn đọc/xóa công khai), `firestore.indexes.json`, `firebase/tracker.js`, `firebase/demo.html`, 6/6 unit test pass và `docs/firebase-setup-guide.md`.
- **Khi nào kích hoạt:** Sau khi chốt xong Phase 1 gameplay, chỉ cần merge nhánh `feat/firebase-analytics` vào `main` và gắn 4 hook `FarmTracker` vào `index.html` theo `docs/firebase-setup-guide.md`.
