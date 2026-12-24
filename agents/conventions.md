# Quy Ước Code, Thiết Kế & Kiểm Thử (Conventions)

## 1. Kiến trúc & Mã nguồn
- Dùng ES modules trong `src/`, CSS trong `styles/` và server tĩnh. Không kéo thêm npm packages, React/Vue hay file ảnh PNG/JPG ngoài (trừ hai ảnh `og:image` trong `src/share/`).
- **Chuẩn hóa theo `deltaTime`:** Mọi chuyển động (nhân vật, mèo, hạt, sóng nước, mây, cối xay gió) đều nhân theo `dt` (kẹp `dt <= 0.05`) để mượt đồng đều trên màn hình 60Hz và 120Hz.
- **Phòng thủ môi trường trình duyệt:** Mọi thao tác `localStorage`, `navigator.vibrate`, `AudioContext`, `focus()` phải bọc `try/catch` để không lỗi trong Instagram/TikTok in-app browser hoặc chế độ ẩn danh.
- **Bảo toàn comment & khả năng chỉnh sửa:** Giữ object `D` dễ đọc cho người không chuyên sửa chữ/link; mọi link ngoài luôn có `target="_blank" rel="noopener"`.

## 2. Quy Tắc UI/UX Mobile-First & Đa Thiết Bị

### 2.1. Phân vùng công thái học ngón cái trên Mobile dọc (`< 620px`)
- **Vùng trên (Quan sát nhanh — `<= 80px`):** Chỉ giữ Header HUD 2 hàng gọn cân giữa (Hàng 1: tiêu đề có chân dung mini; Hàng 2: đồng hồ bên trái, thanh tiến độ 5 ô + nút loa bên phải). Tuyệt đối không tràn ngang trên `360px–390px`.
- **Vùng giữa (Viewport game — đo động theo `.stage-wrap`):** Khung nhìn game `320×320` tự tính kích thước tối ưu dựa trên kích thước thực của vùng chứa (`stageWrap`) và `visualViewport`, không dùng số trừ cứng, hạn chế khoảng trống chết trên màn hình dài (`390×844`) và không bị bóp méo trong thanh trình duyệt Instagram (`390×680`, `375×667`).
- **Vùng dưới (Thumb Zone — Tương tác 1 tay):**
  - Joystick ảo (`128px`, tự thu `110px` khi chiều cao `<= 700px`) có chỉ hướng `▲ ▼ ◀ ▶`, deadzone `0.25`, pointer capture, và nút `A` (`84px`, thu `74px` khi `<= 700px`) hỗ trợ chạm đa điểm đồng thời + `safe-area-inset`.

### 2.2. Vùng chạm, cử chỉ & chống trượt nhầm Instagram In-App Browser
- **Kích thước vùng chạm (Touch Targets):** Nút tương tác chính (trong hộp thoại, nút `A`) đạt chiều cao tối thiểu `40–44px`; nút phụ trên HUD đạt tối thiểu `34–36px`; khoảng cách giữa các nút chạm `>= 6px`.
- **Chống trượt/đóng nhầm WebView:** Khóa `overscroll-behavior: none` trên `html, body` và `overscroll-behavior: contain; touch-action: pan-y` trong `.dialog-body` để thao tác cuộn hoặc kéo joystick không kích hoạt pull-to-refresh hay kéo đóng trình duyệt Instagram.
- **Tương tác đọc nhanh:** Chạm vào nội dung hộp thoại khi hiệu ứng chữ chạy (`.tw`) đang chạy sẽ hiển thị ngay toàn bộ đoạn chữ.
- **Focus thông minh (`:focus-visible`):** Chỉ hiển thị viền focus vàng khi điều hướng bằng bàn phím; ẩn viền focus mặc định khi chạm tay trên mobile để giao diện sạch sẽ.

### 2.3. Hộp thoại dạng Bottom Sheet trên Mobile vs Modal trên Desktop
- **Mobile (`< 620px`):** Hộp thoại hiển thị dạng **Bottom Sheet** trượt từ đáy màn hình (bo góc trên `18px`, có thanh nắm kéo phía trên, hỗ trợ **vuốt xuống để đóng**, chừa `safe-area-inset-bottom`, nút CTA không bị rớt 2 dòng).
- **Desktop / màn hình ngang (`>= 720×520` hoặc ngang `>= 680px`):** Hiển thị toàn bộ bản đồ `640×384`, ẩn cụm điều khiển mobile, hỗ trợ phím số `1–5`, hộp thoại căn giữa cổ điển.

### 2.4. Trợ năng & Tôn trọng người dùng
- Âm thanh **bật sẵn**, kêu từ cú chạm đầu tiên; nút loa tắt được hết. Luật riêng của nhạc ông già Noel, bước chân và mèo: xem `AGENTS.md` mục 3.
- Khi `prefers-reduced-motion: reduce` bật: tắt hiệu ứng chữ chạy `.tw`, giảm/dừng chuyển động mây, hạt phấn, đom đóm, nhún nút, bụi bước chân.
- Modal / Bottom Sheet có `role="dialog"`, `aria-modal="true"`, tự quản lý focus khi mở/đóng, đóng được bằng `Esc`, bấm nền tối hoặc vuốt xuống (mobile).

## 3. QA Checklist bắt buộc sau mỗi lần sửa game
- [ ] Zero lỗi JavaScript trên console và `node --check` cho từng module.
- [ ] Kiểm tra Desktop (`1280×800`): bầu trời + bản đồ `640×384`, HUD, phím `WASD`/mũi tên, phím `1–5`, modal căn giữa.
- [ ] Kiểm tra **Ma trận Mobile**:
  - `390×844` (Mobile chuẩn): không tràn ngang, phân bổ đều 3 vùng, Bottom Sheet gọn đẹp.
  - `390×680` (**Instagram In-App Browser**): canvas lớn, không chồng lấn HUD/joystick/nút `A`, Bottom Sheet cuộn mượt không tràn nút.
  - `375×667` (iPhone SE) & `360×740` (Android nhỏ): HUD 2 hàng không chồng lấn, các nút chạm đủ thoáng.
- [ ] Kiểm tra hành trình đầy đủ: Onboarding (nút không rớt dòng) → chạm để hiện nhanh chữ `.tw` → mở từng góc / dùng phím số trên desktop → hoàn thành 5/5 kích hoạt pháo hoa & Lá Thư Bí Mật.
- [ ] Ao cá hoạt động trên bản đồ. Trên điện thoại, kiểm tra hai nút tròn bên phải khi giữ joystick. Thử ngồi từng ghế, bấm liên tiếp B “Cho cá ăn” và A “Ném sỏi”, chạm mặt nước để chọn điểm rơi, kiểm tra sóng nước khi ném liên tiếp và hai nút khi mèo đến gần. Di chuyển để đứng dậy, rời ao để ẩn B và trả A về chức năng thông thường. Trên PC, kiểm tra góc dưới bên phải chỉ có lời nhắc F/E, không chặn thao tác chuột.
- [ ] Kiểm tra tương tác phụ: Vuốt 3 bé mèo Sữa/Mực/Husky, nhặt vật phẩm bí mật (kiểm tra tiến độ trong hộp thoại), bật/tắt loa `🔇`/`🔊`, `prefers-reduced-motion`.

## 4. Quy ước nhánh Git
- `main`: Mã nguồn game bản phát hành (hiện tại v1.3.1). Không tự ý `git push` nếu chưa được chủ dự án yêu cầu.
- `feat/memories` → `feat/winter`: Game mới nhất, không có mã Firebase. Tính năng game làm ở đây.
- `feat/firebase-v2`: `feat/winter` cộng backend Firebase. Chỉ nhận game bằng `git merge` từ `feat/winter`; không gộp ngược lại nếu chủ dự án chưa yêu cầu.
- `feat/firebase-analytics`: Bản backend thử nghiệm cũ, không dùng nữa.
- Khi làm tính năng thử nghiệm lớn, nên tạo nhánh `feat/<ten-tinh-nang>` từ `main`.
