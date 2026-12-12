# 🔥 Hướng Dẫn Triển Khai Backend Firebase (Theo Dõi IP & Phễu Stage)

Tài liệu hướng dẫn thiết lập backend **Cloud Firestore (gói Spark miễn phí 100%, không cần thẻ thanh toán)** để thu thập IP, thông tin thiết bị, nguồn truy cập và đo lường hành trình người xem trên **Nông Trại Của Minh**.

---

## 1. Kiến trúc & Mô hình 5 Stage

Mọi dữ liệu được gửi trực tiếp từ trình duyệt qua `firebase/tracker.js` (không phụ thuộc thư viện ngoài, dung lượng nhẹ, tương thích trình duyệt tích hợp Instagram/TikTok) lên **Cloud Firestore** và được bảo vệ bằng **`firestore.rules`** (chặn hoàn toàn quyền đọc/xóa công khai — chỉ duy nhất bạn xem được khi đăng nhập Firebase Console).

### Bảng 5 Stage đo lường

| Level | `maxStage` | Ý nghĩa | Kích hoạt khi |
|---:|---|---|---|
| `0` | `0_page_open` | Mở trang | Vừa tải trang (ghi IP, khu vực, thiết bị, nguồn Instagram/TikTok/Direct) |
| `1` | `1_first_move` | Bắt đầu tương tác | Người xem chạm joystick, chạm bản đồ hoặc bấm phím WASD/mũi tên lần đầu |
| `2` | `2_exploring` | Khám phá góc | Mở ít nhất 1 công trình (`home`, `shop`, `board`, `crops`, `mail`) |
| `3` | `3_completed_all` | Hoàn thành 5/5 | Ghé đủ cả 5 công trình trên bản đồ |
| `4` | `4_outbound_click` | Chuyển đổi (Conversion) | Bấm vào liên kết ngoài (Instagram, TikTok, Email...) |

### Cấu trúc 3 Collection trên Firestore

1. **`daily_funnel/{YYYY-MM-DD}`** *(Tóm tắt phễu theo ngày — mở lên xem ngay số liệu tổng!)*
   - `totalSessions`, `returningSessions`
   - `stage_0_page_open`, `stage_1_first_move`, `stage_2_exploring`, `stage_3_completed_all`, `stage_4_outbound_click`
   - `loc_home`, `loc_shop`, `loc_board`, `loc_crops`, `loc_mail`
   - `device_mobile`, `device_tablet`, `device_desktop`
   - `source_instagram`, `source_tiktok`, `source_direct`, `source_other`
2. **`sessions/{YYYYMMDD_HHmmss_xxxxxxxx}`** *(Chi tiết từng lượt truy cập — ID tự sắp xếp theo thời gian)*
   - **Định danh:** `sessionId`, `visitorId`, `isReturning`, `visitNumber`, `dateKey`
   - **Phễu Stage:** `maxStageLevel` (`0..4`), `maxStage`, `stagesReached`, `stageTimestamps` (tính bằng ms từ lúc mở trang)
   - **Tiến độ khám phá:** `visitedLocations`, `visitedCount` (`0..5`), `completedAll`, `locationStats` (số lần mở & tổng thời gian đọc từng góc), `controlMethodsUsed`
   - **Liên kết ngoài:** `outboundClicks` (`label`, `href`, `locationId`, `atMs`), `outboundClickCount`
   - **Mạng & IP:** `ip`, `ipProvider` (`ipwho.is` → `geojs.io` → `ipify`), `geo` (`country`, `countryCode`, `region`, `city`, `isp`, `timezone`)
   - **Thiết bị & Nguồn:** `device` (`type`, `os`, `browser` — nhận diện *Instagram In-App*, *TikTok In-App*, *Zalo In-App*..., `screen`, `viewport`, `language`), `traffic` (`referrer`, `utmSource`, `sourceBucket`)
   - **Thời lượng:** `startedAt`, `lastActiveAt`, `durationSec`, `endedReason`
3. **`sessions/{sessionId}/events/{eventId}`** *(Subcollection nhật ký chi tiết theo thứ tự thời gian trong từng phiên)*

---

## 2. Thiết lập Firebase (Chỉ mất ~5 phút)

### Bước 1: Tạo Firebase Project & Firestore Database (Gói Spark)

1. Truy cập [Firebase Console](https://console.firebase.google.com/) → bấm **Create a project** (tạo dự án mới, có thể tắt Google Analytics mặc định nếu không cần).
2. Vào menu trái: **Build → Firestore Database** → bấm **Create database**.
3. Chọn khu vực **asia-southeast1 (Singapore)** để tốc độ ghi từ Việt Nam nhanh nhất.
4. Chọn **Start in production mode** → bấm **Create**.

### Bước 2: Đăng ký Web App và điền cấu hình

1. Bấm biểu tượng **⚙️ Project Settings** → kéo xuống mục **Your apps** → bấm biểu tượng **Web (`</>`)** → đặt tên app (ví dụ `nong-trai-web`) → bấm **Register app**.
2. Copy 2 giá trị `projectId` và `apiKey` trong đoạn `firebaseConfig`.
3. Mở file `firebase/firebase-config.js` trong dự án này và thay vào:

```js
window.FIREBASE_TRACKER_CONFIG = {
  projectId: "ten-project-cua-ban",
  apiKey: "AIzaSy...",
  debug: false,
  enableEventLog: true,
  enableDailyFunnel: true,
  autoCapture: true,
  timezoneOffsetMinutes: 420,
  ipInitialWaitMs: 1200,
  locations: ["home", "shop", "board", "crops", "mail"]
};
```

> **Lưu ý:** `apiKey` và `projectId` của Firebase Web là thông tin công khai theo thiết kế (an toàn khi đẩy lên GitHub Pages). Quyền riêng tư được bảo vệ hoàn toàn ở **Bước 3** bằng `firestore.rules`.

### Bước 3: Áp dụng Firestore Security Rules & Indexes

Bạn có thể chọn **1 trong 2 cách**:

#### Cách A: Copy-paste trực tiếp trên Firebase Console (Nhanh nhất, không cần cài CLI)
1. Trong Firebase Console, vào **Firestore Database → tab Rules**.
2. Xóa toàn bộ nội dung mặc định, copy toàn bộ nội dung file `firestore.rules` trong repo này dán vào.
3. Bấm **Publish**.
4. *(Tùy chọn)* Vào tab **Indexes → Composite** để thêm các bộ lọc theo `firestore.indexes.json` khi bạn cần lọc kết hợp `dateKey` + `maxStageLevel` hoặc `ip` + `startedAt`.

#### Cách B: Triển khai bằng Firebase CLI
```bash
npm install -g firebase-tools
firebase login
cp .firebaserc.example .firebaserc
# Sửa YOUR_FIREBASE_PROJECT_ID trong .firebaserc thành projectId của bạn
npm run deploy:firestore
```

---

## 3. Kiểm thử trước khi ghép vào `index.html`

Mở file `firebase/demo.html` bằng trình duyệt (hoặc chạy `npx serve .` rồi mở `http://localhost:3000/firebase/demo.html`):

1. Bấm lần lượt: **Di chuyển nhân vật** → 5 nút công trình (`home`, `shop`, `board`, `crops`, `mail`) → **Mở Instagram**.
2. Kiểm tra log hiển thị `Firestore commit OK`.
3. Mở **Firebase Console → Firestore Database → Data** để xác nhận 2 collection `sessions` và `daily_funnel` đã xuất hiện dữ liệu thật kèm IP của bạn.

---

## 4. Tích hợp vào `index.html` (bản v1.0)

Khi bạn đẩy `index.html` lên repo, chỉ cần thêm **4 đoạn ngắn** sau:

### 4.1 Nạp 2 file script (đặt ngay trước thẻ `<script>` chính hoặc trước `</body>`)

```html
<script src="./firebase/firebase-config.js"></script>
<script src="./firebase/tracker.js"></script>
```

### 4.2 Khởi tạo ngay khi tải trang (trong `<script>` chính của `index.html`)

```js
if (window.FarmTracker) {
  FarmTracker.init();
}
```

### 4.3 Gắn hook khi mở & đóng hộp thoại công trình

Tìm hàm mở hộp thoại (nơi nhận `id` là `'home' | 'shop' | 'board' | 'crops' | 'mail'`) và hàm đóng hộp thoại:

```js
// Trong hàm mở hộp thoại (ví dụ openDialog(id)):
if (window.FarmTracker) {
  FarmTracker.trackLocationOpen(id);
}

// Trong hàm đóng hộp thoại (ví dụ closeDialog()):
if (window.FarmTracker) {
  FarmTracker.trackLocationClose();
}
```

### 4.4 (Tùy chọn) Gắn hook di chuyển chính xác theo joystick/tap

`tracker.js` đã **tự động bắt** `first_move` (phím WASD/mũi tên, chạm `#game`, chạm joystick) và **tự động bắt** click link ngoài (`target="_blank"`, `mailto:`, link ngoài domain). Nếu muốn ghi chuẩn phương thức điều khiển từ vòng lặp game của bạn:

```js
// Khi nhân vật bắt đầu di chuyển bằng joystick / chạm bản đồ / bàn phím:
if (window.FarmTracker) {
  FarmTracker.trackMove("joystick"); // hoặc "tap" | "keyboard" | "shortcut"
}
```

> **Mẹo:** Bạn cũng có thể gắn `data-track-label="Instagram"` lên các thẻ `<a>` trong `D.mail.html` để tên nút hiện thật gọn trên Firestore.

---

## 5. Cách đọc dữ liệu Stage & IP trong Firebase Console

1. **Xem phễu tổng hợp trong ngày:**
   - Mở collection **`daily_funnel`** → chọn document ngày hôm nay (VD: `2026-12-12`).
   - So sánh trực tiếp các chỉ số:
     - `stage_0_page_open` (tổng người vào)
     - → `stage_1_first_move` (người có tương tác)
     - → `stage_2_exploring` (người mở ít nhất 1 góc)
     - → `stage_3_completed_all` (người khám phá đủ 5/5 góc)
     - → `stage_4_outbound_click` (người bấm vào link IG/TikTok/Email)
   - Xem góc nào được mở nhiều nhất qua `loc_home`, `loc_shop`, `loc_board`, `loc_crops`, `loc_mail`.

2. **Xem danh sách người truy cập & IP:**
   - Mở collection **`sessions`** (các phiên mới nhất có ID lớn hơn, sắp xếp ngay theo thời gian).
   - Bấm biểu tượng **Filter (Phễu)** ở góc trên bảng `sessions` để lọc:
     - Ai dừng ở Stage 0 (mở rồi thoát): `maxStageLevel == 0`
     - Ai hoàn thành đủ 5 góc: `completedAll == true`
     - Tra cứu tất cả các phiên từ cùng 1 IP: `ip == "14.232.x.x"`
     - Xem riêng trong ngày: `dateKey == "2026-12-12"`
   - Bấm vào subcollection **`events`** bên trong một session để xem chi tiết từng bước họ đi theo từng giây (`elapsedMs`).

---

## 6. Lưu ý về gói Spark & giới hạn kỹ thuật

- **Hạn mức miễn phí (Spark Plan):** 20.000 lượt ghi (writes) / ngày và 1 GiB lưu trữ. Mỗi lượt khách đi hết 5 góc tốn khoảng ~10–15 writes → đủ cho **~1.500 – 2.000 lượt truy cập mỗi ngày hoàn toàn miễn phí**.
- **Trình chặn quảng cáo (Ad-blocker):** `tracker.js` thử lần lượt 3 nguồn lấy IP (`ipwho.is` → `geojs.io` → `ipify`). Nếu người dùng bật chặn quảng cáo quá gắt chặn cả 3 nguồn, phiên truy cập và các Stage vẫn được lưu bình thường với `ip: "unknown"` (không bao giờ làm lỗi game).
- **Bảo mật dữ liệu:** Nhờ `allow read, delete: if false;` trong `firestore.rules`, người lạ không thể đọc danh sách IP của người khác và không thể xóa dữ liệu của bạn.
