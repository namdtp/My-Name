# My-Name
Repo này để làm mấy cái nhảm nhảm về bản thân

## Backend Firebase Analytics (Theo dõi IP & Stage)

Dự án đã được mở rộng thêm hệ thống theo dõi lượt truy cập, IP/khu vực, thiết bị và phễu 5 giai đoạn (**Stage 0 → Stage 4**) chạy hoàn toàn miễn phí trên **Firebase Cloud Firestore (gói Spark)**:

- `firestore.rules` — Quy tắc bảo mật Firestore (chặn đọc/xóa công khai, kiểm tra schema & chỉ cho phép tăng tiến stage/counter).
- `firestore.indexes.json` — Chỉ mục lọc theo ngày, stage, IP và trạng thái hoàn thành trong Firebase Console.
- `firebase/firebase-config.js` — File cấu hình `projectId` và `apiKey` của Firebase.
- `firebase/tracker.js` — SDK gọn nhẹ (không thư viện ngoài) nhúng trực tiếp vào `index.html`.
- `firebase/demo.html` — Trang mô phỏng để test cả 5 stage và kiểm tra dữ liệu ghi lên Firestore.
- `docs/firebase-setup-guide.md` — Hướng dẫn chi tiết từng bước tạo Firebase, cài rules, nhúng vào `index.html` và đọc dữ liệu trong Firebase Console.

### Chạy kiểm thử tự động

```bash
npm test
```
