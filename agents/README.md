# Thư mục `agents/` — Trung Tâm Ngữ Cảnh Đa Hệ Thống

Thư mục này lưu toàn bộ kiến thức dự án ở dạng ngắn gọn, có cấu trúc để các hệ thống AI khác nhau (Antigravity, Codex, Claude Code, Cursor, Copilot, Windsurf...) và con người có thể làm việc chung trên repo `My-Name` mà không mất ngữ cảnh.

## Danh mục tài liệu

| File | Khi nào cần đọc / cập nhật |
|---|---|
| [`../AGENTS.md`](../AGENTS.md) | Điểm vào đầu tiên — tóm tắt dự án, nguyên tắc cứng & lệnh chạy |
| [`architecture.md`](./architecture.md) | Trước khi sửa gameplay, tọa độ bản đồ, canvas, âm thanh hoặc dữ liệu `D` |
| [`visual-direction.md`](./visual-direction.md) | Định hướng đồ họa 16-bit (3 ảnh tham khảo), ánh sáng & kế hoạch 3 màn hình nội thất bổ sung |
| [`conventions.md`](./conventions.md) | Trước khi sửa UI/CSS/responsive hoặc viết code mới; dùng làm QA checklist |
| [`roadmap.md`](./roadmap.md) | Khi lên kế hoạch tính năng mới (`v1.2+`) hoặc chuẩn bị nối Phase 2 (Firebase) |
| [`handoff.md`](./handoff.md) | **Đọc đầu phiên & cập nhật cuối phiên** để bàn giao trạng thái giữa các hệ thống |

## Nguyên tắc bảo trì tài liệu

- Giữ mỗi file ngắn, thực tế, tránh lặp lại nguyên văn code dài.
- Nếu đổi tọa độ công trình, khóa `localStorage`, hoặc thêm stage/vật phẩm mới trong `index.html`, cập nhật đồng bộ `architecture.md`.
- Luôn ghi lại trạng thái kiểm thử & việc còn mở vào `handoff.md` sau mỗi lượt hoàn thành đáng kể.
