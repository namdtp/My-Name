# Định Hướng Thị Giác 16-Bit & Kế Hoạch 3 Màn Hình Bổ Sung

> Tài liệu này lưu lại phân tích 3 ảnh tham khảo và lộ trình nâng cấp đồ họa + mở rộng thêm 3 màn hình nội thất cho **Nông Trại Của Minh** để giữ thống nhất xuyên suốt giữa các phiên làm việc và các hệ thống AI khác nhau.

## 1. Phân tích 3 ảnh tham khảo chuẩn

| Ảnh tham khảo | Phong cách & Cảm hứng | Yếu tố thị giác chủ đạo cần học hỏi |
|---|---|---|
| **Ảnh 1** (Nội thất tầng hầm / xưởng) | Pixel art hiện đại kiểu *Eastward* / *Graveyard Keeper* | Không gian cắt lát nổi trên nền tối đen `#0b0a10`; tia nắng hẹp chiếu thẳng từ cửa sổ xuống sàn có bóng song cửa; cầu thang gỗ hắt ánh đèn vàng ấm; kệ đồ, thùng chai, gạch tường loang lổ giàu chi tiết kể chuyện; bóng tiếp đất mềm dưới mọi đồ vật. |
| **Ảnh 2** (Phòng studio / gác mái) | Pixel art ấm cúng kiểu *Eastward* | Bố cục gần vuông cực khớp khung mobile `320×320`; mái nghiêng + đường ống/dây điện; cửa sổ nhìn ra cây xanh ngoài trời; vệt nắng vàng ấm chiếu chéo phủ lên sàn gỗ & thảm màu; đèn dây tóc treo tường phát quầng sáng; nhân vật chibi viền tối rõ nét đứng giữa các đồ vật kể chuyện (bàn máy tính/radio, kính thiên văn, kệ sách, TV/hộp đồ nghề); cửa gỗ đáy phòng dẫn ra ngoài. |
| **Ảnh 3** (Ngoại cảnh 16-bit) | Pixel art 16-bit kiểu *Secret of Mana* (SNES) | Địa hình hữu cơ không vuông vức: mặt cỏ vẽ cụm pixel (stippling/clusters) nhiều sắc độ, lối đất bo cong có viền sỏi & dithering chuyển tiếp mềm vào cỏ; cây cổ thụ lớn có tầng lá sáng–tối, quả đỏ, rễ cây và bóng râm lớn làm điểm nhấn; rừng thông & vách đất đá bo viền bản đồ; nhân vật viền tối đậm sắc nét; HUD 16-bit gọn có khung chân dung (portrait) + thanh tiến độ. |

---

## 2. Quy chuẩn đồ họa 16-bit & ánh sáng (Áp dụng từ Bước A trở đi)

1. **Pixel Outline & Hue-Shifting:**
   - Mọi công trình, nhân vật, Mèo Mướp, cây cối và vật thể tương tác dùng **viền tối ấm** (`#23140b` hoặc `#1e1a24` khi tối) thay vì khối phẳng không viền.
   - Đổ bóng chuyển sắc (hue-shifting): phần tối nghiêng về xanh rêu/tím nâu trầm, phần sáng nghiêng vàng ấm.
2. **Địa hình hữu cơ & hiệu năng cao:**
   - Nền tĩnh (cỏ cụm pixel, hoa dại, lối mòn bo cong có viền sỏi/dithering, vách đá đất trên cùng, rặng cây viền, bóng râm) được render 1 lần vào offscreen canvas `mapCache` để đảm bảo 60Hz/120Hz mượt trên điện thoại.
   - Các sprite phức tạp (cây cổ thụ, cây thông 16-bit, bụi hoa) ưu tiên pre-render vào offscreen cache nếu lặp nhiều lần.
3. **Hệ thống Ánh sáng (Lighting & Atmosphere):**
   - Ban ngày / bình minh / hoàng hôn: vệt nắng xiên ấm mờ (diagonal sunbeams) + bụi phấn nhẹ trôi chậm (tôn trọng `prefers-reduced-motion`).
   - Hoàng hôn / ban đêm: quầng sáng radial vàng ấm từ cửa sổ nhà, cửa quán cà phê, đèn hiên và đèn hộp thư + đom đóm có quầng sáng mềm.
4. **HUD 16-bit gọn & đồng nhất tiếng Việt (`IBM Plex Mono`):**
   - Dùng thống nhất Google Font **`IBM Plex Mono`** (`400–700`, fallback `ui-monospace, ...`) cho toàn trang (tiêu đề, HUD, hộp thoại, nút) để 100% dấu tiếng Việt đồng đều, hiệu ứng chữ chạy `.tw` sắc nét và ăn khớp với 3 màn hình nội thất kiểu *Eastward*.
   - Giữ gọn 2 hàng trên mobile (`360px–390px`), không tràn ngang; chừa tối đa diện tích cho khung game.
   - Giảm rối dấu trên mái nhà: chỉ làm nổi bật 1 chỉ dấu vàng cho chặng gợi ý tiếp theo (`nextQuestId`), các góc chưa ghé còn lại chỉ đánh dấu tinh tế, góc đã ghé hiện huy hiệu xanh gọn.

---

## 3. Lộ trình mở rộng 4 màn hình (1 Ngoại cảnh + 3 Màn hình bổ sung)

Chủ dự án dự kiến xây tổng cộng **1 màn hình chính ngoài trời + 3 màn hình nội thất/không gian phụ**, vẫn nằm trong kiến trúc 1 file `index.html` (zero-build):

### Bước A — Ngoại cảnh Khu Vườn 16-bit (`outdoor_farm`) — *Đã hoàn thành*
- Bản đồ `640×384` (lưới `20×12`), giữ nguyên hệ tọa độ `BUILDINGS`, `doorX/doorY`, `SECRETS` và toàn bộ hành trình 5 góc + Mèo Mướp + Ao sen + Mini-Ending.
- Nâng cấp toàn diện địa hình hữu cơ, viền vách đá + rừng thông 16-bit, cây cổ thụ có bóng râm, Ao sen bờ đá cong, kiến trúc 5 công trình có mái ngói/đèn/chi tiết hiên, nhân vật tùy chỉnh & Mèo Mướp viền tối, ánh sáng nắng xiên + quầng đèn đêm, HUD 16-bit gọn.

### Bước B — 3 Màn hình nội thất bổ sung (`room_home` đã hoàn thành; `room_shop` & `room_secret` kế tiếp)
Khi bước vào các cánh cửa / cầu thang từ ngoài khu vườn (hoặc chuyển phòng), màn hình fade tối mượt (`~0.25s`), nền ngoài chuyển sang nền tối ấm `#0b0912` kiểu Ảnh 1 & 2 để ánh sáng trong phòng nổi bật:

1. **Màn hình 1 — Phòng Studio / Gác mái (`room_home`, cảm hứng Ảnh 2) — *Đã hoàn thành*:**
   - Lối vào từ cửa **Nhà của Nam** (`home`).
   - Không gian cắt lát vuông `320×320` (vừa khít mobile 1:1, căn giữa trên nền tối ở desktop): sàn gỗ lát ván, thảm xanh & thảm hồng viền kem, mái nghiêng có đường ống đồng/ngọc & 6 bóng đèn Edison hai bên, cửa sổ đổi ngày/đêm nhìn ra vườn, vệt nắng xiên ấm.
   - Thực thể tương tác: **NPC Nam** ngồi bàn máy tính/radio (quay mặt chào bằng tên người chơi), **kính thiên văn** (quote ngắm trời theo khung giờ thực), **gương đứng** (mở lại màn hình chỉnh nhân vật), cửa gạch nắng phía dưới & nút `← Ra vườn` quay lại `outdoor_farm`.
2. **Màn hình 2 — Quán Nhỏ / Góc Yêu Thích (`room_shop`, kết hợp Ảnh 1 & 2):**
   - Lối vào từ cửa **Góc yêu thích** (`shop`).
   - Không gian quán cà phê / góc chill nội thất ấm áp: quầy pha cà phê pour-over, góc đĩa nhạc/radio lofi, góc chơi game retro/TV nhỏ, bàn ghế gỗ có ánh đèn treo.
   - Mỗi vật thể tương tác mở mẩu chuyện riêng (đang nghe, đang chơi, món ăn chân ái).
3. **Màn hình 3 — Tầng Hầm / Xưởng Bí Mật (`room_secret`, cảm hứng Ảnh 1):**
   - Lối vào qua cầu thang gỗ ẩn (từ trong nhà hoặc góc bí mật trên bản đồ).
   - Không gian tầng hầm cắt lát trên nền tối: cầu thang gỗ hắt ánh sáng ấm góc dưới trái, cửa sổ hẹp phía trên đổ tia nắng thẳng có bóng song cửa, kệ lọ/hộp, tranh treo tường, bàn ghi chép.
   - Là nơi trưng bày các vật phẩm bí mật đã tìm thấy (`3/3`), mở khóa **Lá Thư Bí Mật** và các chi tiết Easter egg sâu hơn.

### Ghi chú kỹ thuật chuẩn bị cho hệ thống đa màn hình (`SCENES`)
Khi bước sang giai đoạn thêm 3 màn hình:
- Quản lý thế giới bằng `SCENES = { outdoor_farm, room_home, room_shop, room_secret }` và biến `currentSceneId`.
- Mỗi scene khai báo thống nhất: `{ id, w, h, bgMode: "sky" | "dark", spawn, mapCache, colliders, interactables, portals, lightShafts, lamps }`.
- `transitionToScene(targetId, spawnX, spawnY)` chạy hiệu ứng fade đen nhẹ (`0.25s`, hoặc tức thì khi `REDUCED_MOTION`), đổi lớp nền `#bg-canvas` sang tối mịn nếu `bgMode === "dark"`, giữ nguyên hệ điều khiển joystick / WASD / nút `A` / `E` / `1–5` xuyên suốt mọi màn hình.
