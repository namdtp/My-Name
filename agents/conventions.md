# Quy Ước Code, Thiết Kế & Kiểm Thử (Conventions)

## 1. Kiến trúc & Mã nguồn
- **Giữ nguyên mô hình 1 file `index.html`** trên nhánh `main` (trừ khi chủ dự án yêu cầu tách build). Không kéo thêm npm packages, React/Vue hay file ảnh PNG/JPG ngoài.
- **Chuẩn hóa theo `deltaTime`:** Mọi chuyển động (nhân vật, mèo, hạt, sóng nước, mây, cối xay gió) đều nhân theo `dt` (kẹp `dt <= 0.05`) để mượt đồng đều trên màn hình 60Hz và 120Hz.
- **Phòng thủ môi trường trình duyệt:** Mọi thao tác `localStorage`, `navigator.vibrate`, `AudioContext`, `focus()` phải bọc `try/catch` để không lỗi trong Instagram/TikTok in-app browser hoặc chế độ ẩn danh.
- **Bảo toàn comment & khả năng chỉnh sửa:** Giữ object `D` dễ đọc cho người không chuyên sửa chữ/link; mọi link ngoài luôn có `target="_blank" rel="noopener"`.

## 2. Giao diện & Trải nghiệm đa thiết bị
- **Mobile dọc (`< 620px`):**
  - Header HUD xếp gọn **2 hàng cân giữa** (Hàng 1: tiêu đề `🌿 Nông Trại Của Minh`; Hàng 2: đồng hồ bên trái, tiến độ + nút loa bên phải; Hàng 3: thanh gợi ý hành trình). Tuyệt đối không để nút tràn khỏi chiều rộng `360px–390px`.
  - Viewport game là khung vuông `320×320` cuộn camera mượt theo nhân vật; joystick ảo `128px` (deadzone `0.25`, pointer capture) và nút `A` `84px` hỗ trợ chạm đa điểm đồng thời.
- **Desktop / màn hình ngang (`>= 720×520` hoặc ngang `>= 680px`):**
  - Hiển thị toàn bộ bản đồ `640×384`, ẩn joystick/nút A, hiện thanh lối tắt `1–5` + bộ đếm bí mật.
- **Trợ năng & Tôn trọng người dùng:**
  - Âm thanh 8-bit **luôn mặc định tắt** khi tải trang.
  - Khi `prefers-reduced-motion: reduce` bật: tắt hiệu ứng chữ chạy `.tw`, dừng hoặc giảm chuyển động mây/đom đóm/nhún nút/bụi bước chân.
  - Modal có `role="dialog"`, `aria-modal="true"`, tự focus nút Đóng khi mở, trả focus về đúng phần tử cũ khi đóng, đóng được bằng `Esc` hoặc bấm nền tối.

## 3. QA Checklist bắt buộc sau mỗi lần sửa `index.html`
- [ ] Zero lỗi JavaScript trên console.
- [ ] Kiểm tra Desktop (`1280×800`): bầu trời + bản đồ 640×384, HUD, phím `WASD`/mũi tên, phím `1–5`, lối tắt, hộp thoại.
- [ ] Kiểm tra Mobile (`390×844`): Onboarding vừa khung, HUD 2 hàng không tràn ngang, canvas 320×320 + joystick + nút A không chồng lấn.
- [ ] Kiểm tra hành trình đầy đủ: Mở từng góc → nút `Chặng tiếp theo` tự dẫn đi → hoàn thành 5/5 kích hoạt pháo hoa & Lá Thư Bí Mật.
- [ ] Kiểm tra tương tác phụ: Vuốt Mèo Mướp, ném sỏi Ao sen, nhặt vật phẩm bí mật, bật/tắt loa `🔇`/`🔊`.

## 4. Quy ước nhánh Git
- `main`: Mã nguồn game bản phát hành (hiện tại v1.1). Không tự ý `git push` nếu chưa được chủ dự án yêu cầu.
- `feat/firebase-analytics`: Nhánh lưu sẵn backend Firebase Firestore cho Phase 2 — giữ riêng, chỉ merge khi chủ dự án bật lại phase đo lường.
- Khi làm tính năng thử nghiệm lớn, nên tạo nhánh `feat/<ten-tinh-nang>` từ `main`.
