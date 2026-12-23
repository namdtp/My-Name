# Hướng dẫn nối Firebase Spark (`NAM-PORT`) & chạy thử Local

> Áp dụng cho nhánh **`feat/firebase-v2`**. Chạy miễn phí 100% trên **Firebase Spark (\$0/tháng, không cần thẻ thanh toán)**, không cần Cloud Functions và chưa cần deploy lên Vercel để thử nghiệm.

## 1. Cấu trúc Backend & Bảo mật

| Đường dẫn | Vai trò |
|---|---|
| `firestore.rules` | Chặn **100%** đọc/ghi trực tiếp từ trình duyệt; toàn bộ dữ liệu đi qua Firebase Admin SDK phía server |
| `firestore.indexes.json` | Chỉ mục truy vấn `messages` theo `status` / `visitorUid` + `createdAt DESC`, bỏ index thừa trên `body` & `deleteTokenHash` |
| `server/` | `firebase-admin.js`, `guest-token.js` (HMAC-SHA256 không cần Firebase Web SDK), `validation.js`, `rate-limit.js`, `retention.js`, `http.js`, `env.js` |
| `api/visits.js` | `POST /api/visits` — Phiên 30 phút, giao dịch chống trùng (`visitStarts`), tổng hợp `dailyRegions` theo giờ Việt Nam (`Asia/Ho_Chi_Minh`), **không lưu IP gốc** |
| `api/profile.js` | `GET`/`POST /api/profile` — Nhớ khách quen: lưu `visitorName`, `appearance`, `lastCountry`/`lastRegion`/`lastCity` vào `visitors`, nhận ra lần sau bằng cookie `nam_guest` đã ký (HttpOnly, 90 ngày, gia hạn mỗi lần ghé). **Không nhận diện bằng IP hay vị trí** |
| `api/messages.js` | `POST` & `DELETE /api/messages` — Hộp thư **Viết thư riêng gửi Nam** (1–500 ký tự, không yêu cầu bật thống kê, chống trùng bằng `.create()`, có thể thu hồi bằng mã xóa SHA-256 nhưng game không còn dùng) |
| `api/privacy.js` | `POST /api/privacy` — Tắt thống kê, xóa `visitors` + `visitStarts`, gỡ liên kết `visitorUid` khỏi thư |
| `api/maintenance/purge.js` | Dọn theo lô bản ghi quá hạn (lượt ghé 24h, khách 90 ngày không ghé; không dọn thư), lặp tới khi hết, tối đa 2.000 bản ghi mỗi loại một lần chạy, bằng Bearer `PURGE_SECRET`, thay cho Firestore TTL (vốn đòi Blaze) |
| `scripts/dev-server.mjs` | Server local phục vụ đồng thời game (`index.html`, `src/`, `styles/`) và `/api/*`, chặn tuyệt đối truy cập tĩnh vào `server/`, `api/`, `.env*` |

## 2. Chạy thử ngay với Firebase Emulator (không cần khóa thật)

Yêu cầu: **Node.js ≥ 20** và **Java ≥ 17** (nếu chạy Firestore Emulator).

```bash
# Cài phụ thuộc (1 lần)
npm install

# Chạy toàn bộ test tích hợp nhanh (không cần Java)
npm test

# Chạy bộ test trên Firestore Emulator thật
npm run test:emulator
```

Để mở game chơi & xem dữ liệu Firestore trực tiếp trên Emulator UI (`http://localhost:4000`):

```bash
# Terminal 1: bật Firestore Emulator
npm run emulator

# Terminal 2: bật game + API local (mở http://127.0.0.1:8765/)
npm run dev:emulator
```

## 3. Nối vào dự án `NAM-PORT` thật trên Firebase Spark

1. **Bật Cloud Firestore trên Firebase Console (`NAM-PORT`):**
   - Vào **Build → Firestore Database → Create database**.
   - Chọn **Standard edition**, khu vực **`asia-southeast1` (Singapore)**, chế độ **Start in production mode** → **Create**.
2. **Tải Service Account key (chỉ lưu trên máy cá nhân):**
   - Vào **⚙️ Project settings → Service accounts → Generate new private key**.
   - **Tuyệt đối không commit file JSON lên Git.**
3. **Tạo tệp `.env.local` và `.firebaserc` (cả 2 đã nằm trong `.gitignore`):**
   ```bash
   cp .env.example .env.local
   cp .firebaserc.example .firebaserc
   ```
   - Trong `.firebaserc`, thay `nam-port-your-project-id` bằng **Project ID** thật của `NAM-PORT`.
   - Trong `.env.local`, điền `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY` (giữ `\n` trên 1 dòng), và tạo khóa ngẫu nhiên cho `GUEST_TOKEN_SECRET`, `PURGE_SECRET`, `CRON_SECRET` (mỗi khóa một chuỗi khác nhau; đổi `GUEST_TOKEN_SECRET` sau này sẽ làm mọi khách phải nhập lại tên):
     ```bash
     node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
     ```
4. **Đẩy Security Rules & Indexes lên `NAM-PORT`:**
   ```bash
   npx firebase-tools login
   npm run deploy:firestore
   ```
5. **Chạy local nối thẳng tới `NAM-PORT` thật:**
   ```bash
   npm run dev
   ```
   Mở `http://127.0.0.1:8765/`, nhập tên rồi bấm **OK**, tải lại trang (phải vào thẳng vườn, không hỏi tên) và gửi 1 lá thư thử trong **Hộp thư (phím `5`)** — sau đó mở **Firebase Console → Firestore Database** để xem ngay 3 collection `visitors`, `dailyRegions`, và `messages`.

   Thử trên điện thoại cùng Wi-Fi: chạy `npm run dev:lan` rồi mở IPv4 của máy tính ở cổng 8765. **Không dùng `python -m http.server`** khi đã có `.env.local`, vì nó cho người cùng mạng tải tệp khóa.

   Kiểm tra nhanh máy chủ đã nối chưa: mở `/api/profile`. Có `"ok":true` là được; báo `Profile service unavailable` là khóa trong `.env.local` sai hoặc thiếu.

### Đọc thư khách gửi (nhánh `feat/inbox`)

Chạy `npm run inbox` rồi mở `http://localhost:8766/`. Trang hiện tên người gửi, giờ gửi và lời nhắn của 200 thư mới nhất, có ô tìm kiếm. Tab **Khách** liệt kê 200 khách ghé gần nhất, bấm vào một khách để xem lịch sử từng phiên, thư đã gửi trong phiên và hết thông tin đang lưu: tên, nhân vật, số lần ghé, lần đầu, lần gần nhất, nơi gần đúng. Trang chỉ xem, dùng khóa trong `.env.local`, chỉ mở được trên chính máy đang chạy và không lên Vercel. Muốn xóa thư thì xóa trong Firebase Console.

## 4. Khi nào muốn đưa lên Vercel sau này

- Các tệp `api/profile.js`, `api/visits.js`, `api/messages.js`, `api/privacy.js`, `api/maintenance/purge.js` đã đúng chuẩn Vercel Node.js Functions (chỉ dùng **5/12** hàm của gói Hobby).
- Chỉ cần cấu hình các biến môi trường từ `.env.local` vào **Vercel Project Settings → Environment Variables**, **chỉ chọn Production** để bản Preview không ghi vào dữ liệu thật, rồi deploy lại. `vercel.json` đã đặt sẵn lệnh build ra `dist` (không lộ tài liệu/mã server) và lịch dọn dữ liệu quá hạn mỗi ngày (cần `CRON_SECRET`, chỉ chạy trên Production).
- Khi chưa có biến môi trường, API trả 503 và game tự chạy như bản tĩnh: không nhớ tên, không có ô viết thư.
