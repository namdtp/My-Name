/**
 * Cấu hình Firebase cho Nông Trại Của Minh (Firestore Spark Free Plan)
 *
 * Hướng dẫn lấy thông tin:
 * 1. Vào Firebase Console -> Project Settings -> Your apps -> Web app (</>)
 * 2. Copy `projectId` và `apiKey` dán vào bên dưới.
 *
 * Lưu ý bảo mật:
 * `apiKey` và `projectId` của Firebase Web là thông tin công khai theo thiết kế
 * (dùng để định danh project). Bảo mật dữ liệu được đảm bảo bằng `firestore.rules`
 * (chặn hoàn toàn quyền đọc/xóa từ công khai, chỉ bạn xem được trong Firebase Console).
 */
window.FIREBASE_TRACKER_CONFIG = {
  // BẮT BUỘC: Thay 2 giá trị này bằng thông tin từ Firebase Console của bạn
  projectId: "YOUR_FIREBASE_PROJECT_ID",
  apiKey: "YOUR_FIREBASE_WEB_API_KEY",

  // TÙY CHỌN:
  // Bật true khi test local để xem log chi tiết trong DevTools Console
  debug: false,

  // Ghi chi tiết từng sự kiện vào subcollection `sessions/{id}/events`
  enableEventLog: true,

  // Cập nhật bộ đếm tổng hợp theo ngày vào collection `daily_funnel/{YYYY-MM-DD}`
  enableDailyFunnel: true,

  // Tự động bắt sự kiện di chuyển đầu tiên và click link ngoài (IG/TikTok/Email)
  autoCapture: true,

  // Múi giờ để gom ngày cho `dateKey` và `daily_funnel` (420 = UTC+7 Việt Nam)
  timezoneOffsetMinutes: 420,

  // Thời gian chờ tối đa (ms) cho dịch vụ lấy IP trước khi tạo session ngay
  ipInitialWaitMs: 1200,

  // Danh sách 5 công trình chuẩn theo bản v1.0 (dùng để tính hoàn thành 5/5)
  locations: ["home", "shop", "board", "crops", "mail"]
};
