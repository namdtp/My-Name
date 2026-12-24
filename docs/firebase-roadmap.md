# Lộ trình Firebase · v1.6 đến v2.1

[Kiến trúc tổng thể và dữ liệu](architecture.md) · [Các luồng trong game](so-do-trang.md) · [Vercel](vercel.md)

**Trạng thái ngày 14/12/2026** — Đây là kế hoạch phát triển trên nền game v1.5. Chưa bật Firebase, nhận thư qua API hoặc lưu IP. Bản thử nghiệm ở [`feat/firebase-analytics`](https://github.com/namdtp/My-Name/tree/9e51f32) có 6 kiểm thử giả lập đã chạy đạt. Những bài kiểm thử đó chưa xác nhận kiến trúc mới.

```mermaid
flowchart TD
    A["1.6 · Nền tảng và quyền"] --> B["1.7 · Phiên và vùng"]
    A --> C["1.8 · Thư riêng"]
    B -.->|Tùy chọn có kiểm soát| IP["Nhật ký IP"]
    B --> D["1.9 · Quản trị"]
    C --> D
    D --> E["2.0 · Khách quen"]
    E --> F["2.1 · Đồng bộ tự chọn"]
```

## v1.6 · Nền tảng

- [ ] Từ `main` tạo nhánh `feat/firebase-v2`. Cấu hình Firebase Emulator và hai dự án Firebase riêng cho Preview và Production.
- [ ] Thiết lập Firebase Auth ẩn danh cho thống kê, Google cho quản trị, Firestore Rules và API Node.js trên Vercel. Đặt thông tin xác thực máy chủ ngoài kho mã.
- [ ] Thêm lựa chọn thống kê, chức năng rút quyền, giới hạn tần suất, tác vụ dọn dữ liệu và cờ tắt từng tính năng.
- [ ] Kiểm tra tệp tĩnh, API và quyền đọc. Khi Firebase lỗi hoặc người chơi từ chối, vẫn hoàn thành 5/5 và xuất PNG được.

## v1.7 · Thống kê lượt ghé

- [ ] Thêm dịch vụ lượt ghé. Khi người chơi đồng ý, bắt đầu từ tương tác đầu tại bản đồ. Chỉ cập nhật khi có hoạt động thực.
- [ ] Xác thực token, dùng giao dịch chống trùng và tính phiên theo khoảng nghỉ 30 phút. Tổng hợp lượt mới và lượt quay lại theo ngày, quốc gia và vùng. Dùng `unknown` khi thiếu thông tin.
- [ ] Kiểm tra tải lại, hai tab, đổi mạng, chuyển ngày, mất mạng và yêu cầu gửi lại. 09:00 vào, 09:05 F5 rồi nghỉ tới 10:00 phải là 2 phiên, 1 lần quay lại.
- [ ] Nếu cần lưu IP, triển khai nhánh chức năng riêng theo mục 3 của [kiến trúc](architecture.md). Kiểm thử quyền đọc riêng, cả IPv4 và IPv6, thiếu IP, tắt cờ, hết hạn và lỗi dọn dữ liệu. Chưa đủ điều kiện thì tiếp tục để tắt.

## v1.8 · Hộp thư

- [ ] Cho phép gửi thư riêng kể cả khi từ chối thống kê. Biệt danh tùy chọn, 1–500 ký tự, liên kết hồ sơ là lựa chọn riêng và mặc định bỏ chọn.
- [ ] Khi gửi trùng chỉ có một bản. Giữ nội dung để thử lại nếu mạng lỗi. Chỉ xác nhận sau khi lưu xong.
- [ ] Kiểm thử chuỗi HTML, spam, mã xóa sai, truy cập chéo và thư không có UID. Kiểm tra lời ước trong chậu thứ sáu không bị gửi đi.
- [ ] Xem dữ liệu bằng Firebase Console với tài khoản có quyền trong thời gian thử nghiệm.

## v1.9 · Quản trị

- [ ] Tạo trang quản trị cho Nam, kiểm tra UID và quyền tại máy chủ. Chặn tài khoản Google khác dù đã đăng nhập.
- [ ] Hiển thị báo cáo 7/30 ngày, khách mới, lượt quay lại, khu vực và hoạt động 5 góc. Ghi rõ mẫu chỉ gồm khách đồng ý.
- [ ] Đọc, đánh dấu, xóa và phân trang thư. Không hiện IP trên màn hình thư. Thử rút quyền và các quy trình xóa.
- [ ] So sánh tổng theo vùng với tổng phiên. Rà soát chi phí đọc, ghi, xóa, xác thực và lượt gọi hàm trước khi phát hành.

## v2.0 · Khách quen

- [ ] Đo riêng các mốc mở trang, di chuyển, khám phá, hoàn thành và liên hệ. Thử bấm liên hệ trước 5/5.
- [ ] Thử ghi nhớ món khi khách cho phép. Chỉ tính lần phục vụ ly đầu tiên trong một lượt ở quầy. Mở lại hóa đơn không tăng lượt.
- [ ] Kiểm thử mốc 1, 2, 3, 5, 10 và cân nhắc mốc 30. Thử tắt ghi nhớ, đổi món và xóa lịch sử.

## v2.1 · Đồng bộ nhiều thiết bị

- [ ] Cho phép liên kết tài khoản theo lựa chọn và xem trước dữ liệu sẽ đồng bộ. Thử hai thiết bị có tiến độ khác nhau.
- [ ] Giải quyết xung đột lời ước với chủ tài khoản. Tách đồng bộ riêng khỏi chia sẻ vào vườn chung.
- [ ] Kiểm thử mất mạng, đăng xuất, chuyển tài khoản, quyền đọc chéo, xóa tài khoản và quay về chơi cục bộ.
