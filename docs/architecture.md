# Kiến trúc Khu Vườn Của Nam

Cập nhật 14/12/2026 · Nền mã [v1.5 tại 3c82e55](https://github.com/namdtp/My-Name/tree/3c82e55) · [Sơ đồ các màn hình](so-do-trang.md) · [Lộ trình Firebase](firebase-roadmap.md) · [Đưa lên Vercel](vercel.md)

**Quyết định đề xuất** — Giữ game chạy độc lập trên trình duyệt. Dùng Vercel Functions làm điểm nhận dữ liệu và Firebase làm nơi xác thực, lưu trữ. Nhận diện lượt quay lại bằng mã khách. Mặc định chỉ thống kê khu vực gần đúng khi khách đồng ý. Nếu cần lưu IP đầy đủ, bật riêng nhật ký có thời hạn và quyền đọc riêng.

| Phạm vi | Trạng thái | Người dùng nhận được gì? |
| --- | --- | --- |
| Game v1.5 | Đang có trong mã nguồn | Nhân vật, 5 góc, hoạt động ngoài trời, thư kết thúc, lưu trên máy |
| [Thử nghiệm Firebase](https://github.com/namdtp/My-Name/tree/9e51f32) | Nhánh riêng `feat/firebase-analytics` | Mẫu theo dõi hành trình và kiểm thử giả lập. Chưa kết nối game v1.5 |
| API, Firestore và trang quản trị | Đề xuất v1.6–1.9 | Thống kê khu vực và lượt quay lại, nhận thư riêng, xem báo cáo |
| Khách quen và đồng bộ | Đề xuất v2.0–2.1 | Nhớ món cũ, mở quà, tùy chọn mang tiến độ sang thiết bị khác |

Tài liệu này không kích hoạt dịch vụ, không gửi IP hoặc lời nhắn lên Firebase. Các tên API, collection, cờ cấu hình và thời hạn bên dưới là hợp đồng đề xuất để triển khai.

## 1. Game hiện tại

Trang duy nhất `/` nạp [index.html](../index.html), CSS và các ES module. [src/main.js](../src/main.js) khởi tạo điều khiển, hồ sơ, âm thanh, bố cục và vòng lặp. Game dùng hai cảnh canvas. Quầy bar và Vườn đam mê là hộp thoại có canvas riêng. Đóng hộp thoại sẽ trở lại bản đồ hoặc đi tới góc kế tiếp.

```mermaid
flowchart TD
    Start["/ · index.html"] --> Boot["src/main.js"]
    Boot --> Me{"Đã có nhân vật?"}
    Me -->|Chưa| Init["Tạo hồ sơ"]
    Init --> Map["Khu vườn · outdoor_farm"]
    Me -->|Có| Map
    Map <-->|Vào và ra nhà| Room["Phòng khách · room_home"]
    Room --> Nam["Trò chuyện với Nam"]
    Map --> Spots["Quầy bar · Vườn đam mê<br/>Bảng thông báo · Hộp thư"]
    Map --> Side["Ao cá · 3 mèo · 3 bí mật"]
    Nam --> Progress["Ghi nhận mỗi góc một lần"]
    Spots --> Progress
    Progress -->|Đóng góc thứ 5| Letter["Lá Thư Bí Mật"]
    Side -.->|Đủ 3 bí mật| Bonus["Nội dung thưởng trong thư"]
```

| Thành phần | Trách nhiệm và điểm tích hợp |
| --- | --- |
| [Dữ liệu](../src/data/content.js) và [thế giới](../src/data/world.js) | Lời thoại, liên hệ, món nước, cây, tọa độ, mã góc, thứ tự gợi ý. Dùng mã ổn định khi ghi thống kê |
| [Nhập liệu](../src/game/input.js), [đường đi](../src/game/navigation.js), [va chạm](../src/game/collision.js) | Đổi thao tác chạm, bàn phím và joystick thành hành động. Cùng một hành động có thể có nhiều cách kích hoạt |
| [Cập nhật](../src/game/update.js) và [vẽ](../src/render/render.js) | Di chuyển, hoạt ảnh và camera. Tránh truy vấn mạng trong vòng lặp `requestAnimationFrame` |
| [Hộp thoại](../src/ui/dialogs.js) | `openBuildingDialog(id)` ghi tiến độ. `finishVisit()` kích hoạt kết thúc lần đầu sau khi đóng góc cuối |
| [Quầy bar](../src/ui/bar.js) và [Vườn đam mê](../src/ui/garden.js) | Ghi nhận mở khu riêng với việc nhận ly, tưới cây hay tạo ảnh. Ảnh được [xuất trên máy](../src/ui/png.js) |
| [Hồ sơ](../src/core/profile.js) và [tạo nhân vật](../src/ui/customizer.js) | Sự kiện `farm:profile-saved` chạy khi lưu hoặc sửa hồ sơ. Khách cũ có thể vào thẳng bản đồ nên không đếm phiên bằng sự kiện này |
| [Ao cá](../src/game/pond.js) và [điều khiển](../src/ui/pond.js) | B/A cho ăn và ném sỏi trên điện thoại, F/E trên PC. Thao tác lặp không làm tăng số phiên hoặc số góc |

**Quy tắc tiến độ.** Năm mã là `home`, `shop`, `crops`, `board`, `mail`. Người chơi chọn thứ tự tùy ý. Vào nhà chỉ chuyển cảnh, nói chuyện với Nam mới tính `home`. Tưới đủ 5 cây là thành tích riêng. Chạm 5/5 để mở lại thư. [Chín sơ đồ chi tiết](so-do-trang.md) và [tọa độ tương tác](../agents/architecture.md) mô tả các nhánh còn lại.

| Khóa localStorage | Nội dung | Quy tắc nâng cấp |
| --- | --- | --- |
| `nam_garden_v2_state` | Nhân vật, góc đã ghé, bí mật, lượt vuốt mèo và tương tác ao, kết thúc | Giữ khả năng đọc khóa cũ `minh_farm_v1_1_state`. Không coi lượt cũ là phiên mới |
| `nam_passion_garden_v1` | Cây, tranh pixel, hạt và lời ước | Giữ riêng trên máy cho đến khi chủ động chọn đồng bộ |
| `nam_arcade_scores_v1` | Kỷ lục máy game | Dùng cục bộ trong phiên bản đầu |

## 2. Kiến trúc đích trên Vercel và Firebase

```mermaid
flowchart TD
    Client["Game trên trình duyệt"] --> Local["Tiến độ cục bộ"]
    Client -->|Đồng ý thống kê| Auth["Firebase Auth ẩn danh"]
    Auth -->|ID token| Visit["API lượt ghé"]
    Edge["Thông tin mạng từ Vercel"] --> Visit
    Client -->|Bấm gửi| Mail["API thư riêng"]
    Visit --> Stats["Khách và tổng theo vùng"]
    Visit -.->|Nếu được bật riêng| Logs["IP tạm thời"]
    Mail --> Inbox["Hộp thư"]
    Stats --> DB[("Cloud Firestore")]
    Logs --> DB
    Inbox --> DB
    Nam["Nam đăng nhập Google"] --> Admin["API quản trị kiểm tra UID"]
    Admin -->|Firebase Admin SDK| DB
```

- **Trình duyệt** tải phần thống kê sau khi có lựa chọn đồng ý. Nếu từ chối, người chơi vẫn hoàn thành 5/5, xuất ảnh và gửi thư. Mất kết nối sau khi trang tải xong không được khóa gameplay.
- **Vercel Functions** chạy Node.js cùng tên miền với game. Mỗi API xác thực, kiểm tra dữ liệu, hạn chế tần suất và ghi bằng Firebase Admin SDK. Không cần mua Vercel Analytics hay triển khai Firebase Cloud Functions cho thiết kế này.
- **Firebase Authentication** cấp UID ẩn danh cho khách đồng ý thống kê. Chủ vườn đăng nhập Google bằng tài khoản quản trị riêng. UID chỉ đại diện cho tài khoản được lưu trên trình duyệt. Đổi thiết bị, đổi tên miền, xóa bộ nhớ hoặc mở từ trình duyệt Instagram có thể tạo UID khác.
- **Cloud Firestore** lưu dữ liệu nghiệp vụ và thống kê. Trình duyệt không ghi bộ đếm trực tiếp. Bản đầu đọc dữ liệu bằng Firebase Console với tài khoản dự án được phân quyền. Trang quản trị riêng đến sau.

### Cấu trúc dự kiến thêm vào repo

```text
src/services/           consent.js, auth.js, visits.js, messages.js
src/ui/                 mailbox.js, privacy.js
api/                    visits.js, messages.js, privacy.js
api/admin/              stats.js, messages.js, access-logs.js
api/maintenance/        purge.js
server/                 firebase-admin.js, auth.js, validation.js, retention.js
admin/                  giao diện quản trị
tests/                  hợp đồng API, giao dịch, phân quyền, giao diện
firestore.rules         chặn truy cập trực tiếp từ client
firestore.indexes.json  chỉ mục cho truy vấn đã xác định
package.json            phụ thuộc dịch vụ và kiểm thử
```

Giữ `server/` và thông tin xác thực ngoài thư mục phát hành tĩnh. Với thiết kế chưa có bundler, cần quyết định cách đóng gói Firebase Web SDK trước khi thêm import vào trình duyệt. Có thể đóng gói riêng phần dịch vụ trong bước build, giữ các ES module của game như hiện tại. Chỉ cài gói npm không làm trình duyệt tự hiểu tên gói.

## 3. Khu vực, IP và quyền lựa chọn

| Chế độ | Lúc nào dùng | Lưu gì trong Firestore? |
| --- | --- | --- |
| Không thống kê | Chưa chọn hoặc từ chối | Không tạo khách phân tích hay lượt ghé. Thư chỉ lưu khi bấm gửi |
| Thống kê vị trí gần đúng | Người chơi đồng ý | UID, số phiên, quốc gia và vùng của lần ghé gần nhất. Không lưu IP gốc |
| Nhật ký IP tùy chọn | Có mục đích cụ thể, thông báo, cơ sở xử lý phù hợp và quyền riêng | IP đầy đủ trong `accessLogs` có thời hạn. Tắt theo mặc định trên cả Preview và Production |

**Nguồn dữ liệu.** Tại Vercel Function, lấy `ipAddress(request)` của `@vercel/functions` khi cần IP. Dùng `x-vercel-ip-country` và `x-vercel-ip-country-region` do nền tảng cung cấp cho thống kê khu vực. Chỉ tin các trường được nền tảng kiểm soát, kiểm thử lại nếu có proxy phía trước. Bỏ qua IP, vùng, UID và giờ do client tự khai trong JSON. Khi thiếu mã vùng, ghi `unknown`. Nếu không xác định được IP hợp lệ, bỏ qua nhật ký IP. Hỗ trợ IPv4 và IPv6.

**Giới hạn.** VPN, Cloudflare WARP, mạng di động hoặc Wi-Fi dùng chung có thể làm sai khu vực hay trùng IP. Đây là khu vực của kết nối lúc ghé, không phải vị trí GPS hay bằng chứng về danh tính. Không dùng IP để gộp UID. Không gửi IP sang dịch vụ định vị bên thứ ba.

**Nếu bật lưu IP.** Cờ máy chủ `STORE_RAW_IP` mặc định tắt. Chỉ ghi tối đa một bản khi mở phiên đủ điều kiện, sau khi đã kiểm tra lựa chọn riêng của khách. Dùng mã nhật ký ngẫu nhiên, trường `ipAddress`, `createdAt`, `expiresAt`, `purpose`. Mặc định không kèm tên, lời nhắn hoặc UID. Chỉ thêm liên kết phiên nếu có nhu cầu đã công bố, quy trình xóa và quyền tương ứng. Tách quyền đọc khỏi quyền xem thống kê. Không đưa IP vào URL, tài liệu khách, thư, báo cáo theo vùng hoặc log ứng dụng.

**Thời hạn đề xuất** là 7 ngày cho nhật ký IP. Chỉ cân nhắc tối đa 30 ngày khi có lý do vận hành được ghi nhận. API loại bản ghi quá hạn khỏi kết quả ngay cả khi chưa dọn vật lý. Chuẩn bị tác vụ xóa, kiểm tra bản ghi quá hạn và quy trình xử lý lỗi trước khi bật. Đánh giá riêng log truy cập của Vercel và Google Cloud. Việc tắt ghi vào Firestore không vô hiệu hóa log hạ tầng.

## 4. Phiên và lượt quay lại

```mermaid
flowchart TD
    Open["Người chơi bắt đầu tương tác"] --> Consent{"Đồng ý thống kê?"}
    Consent -->|Chưa| Local["Chỉ chơi trên máy"]
    Consent -->|Có| Token["Xác minh ID token tại API"]
    Token --> Retry{"Đã xử lý mã yêu cầu?"}
    Retry -->|Có| Old["Trả kết quả cũ"]
    Retry -->|Chưa| Gap{"Lần đầu hoặc đã nghỉ từ 30 phút?"}
    Gap -->|Có| New["Tăng visitCount và tổng lượt theo vùng"]
    Gap -->|Chưa| Current["Tiếp tục phiên"]
    New --> Save["Cập nhật lastActiveAt và lưu kết quả"]
    Current --> Save
```

1. Khi khách đã đồng ý và bắt đầu tương tác, ứng dụng lấy UID ẩn danh có lưu phiên đăng nhập trên trình duyệt. API xác minh ID token rồi lấy UID từ token. Không nhận UID do client tự khai.
2. Đề xuất cửa sổ **30 phút không hoạt động**. Lần đầu tính một phiên. Các lần tải lại, chuyển tab hoặc mở thêm tab trong cửa sổ chỉ tiếp tục phiên. Sau ít nhất 30 phút không hoạt động, lần tương tác kế tiếp mở phiên mới.
3. Trong một giao dịch Firestore, kiểm tra khóa yêu cầu, đọc hồ sơ, xét thời gian phía máy chủ rồi cập nhật khách và tổng theo vùng nếu có phiên mới. Mỗi lần thử lại dùng cùng mã yêu cầu. Kiểm tra lại thời gian trong giao dịch để hai tab có mã khác nhau không cùng mở phiên. Không phát lại hàng loạt sự kiện cũ sau khi mất mạng.
4. Cập nhật thời điểm hoạt động có giới hạn, ví dụ tối đa mỗi 2 phút khi khách thực sự tương tác và tab đang hiện. Đây là phép đo gần đúng theo thời điểm máy chủ nhận hoạt động, có sai số gần ngưỡng. Không ghi mỗi khung hình, bước chân hay lần ném sỏi.
5. Số lần quay lại của một UID bằng `max(visitCount - 1, 0)`. Nếu khách vào lúc 09:00, tải lại lúc 09:05 và ghé lại lúc 10:00 sau khi nghỉ, kết quả là 2 phiên và 1 lần quay lại. Thử cả trường hợp mở qua nửa đêm.
6. UID chỉ đại diện cho một phiên đăng nhập được lưu trên trình duyệt. Xóa dữ liệu, đổi điện thoại hoặc chuyển từ trình duyệt Instagram sang Safari có thể tạo UID mới. Nếu cần đồng bộ nhiều máy, cho khách tự liên kết tài khoản ở giai đoạn sau.

## 5. Hộp thư riêng

- Trong Hộp thư, thêm **Viết thư cho Nam**. Biệt danh tùy chọn, nội dung 1–500 ký tự sau khi bỏ khoảng trắng đầu cuối. Cho phép xem lại rồi mới gửi.
- Mặc định gửi riêng, không gắn hồ sơ. Nếu đã bật thống kê, có thể hiện lựa chọn chưa đánh dấu **Cho Nam xem số lần mình ghé và vùng truy cập gần nhất cùng thư này**. API chỉ gắn UID từ token hợp lệ nếu khách chọn. Nếu không, bỏ hẳn trường này.
- Không tự thu lời ước ở chậu thứ sáu, nội dung nháp, tâm trạng hoặc câu trả lời tại quầy bar. Không hiển thị thư của khách trong vườn công cộng.
- API kiểm tra đầu vào, kích thước, giới hạn tần suất dùng bộ đếm dùng chung giữa các hàm và xác minh thử thách chống spam nếu cần. Một `messageId` ngẫu nhiên cho mỗi lần gửi. Chỉ tạo mới, không ghi đè. Gửi lại cùng mã khi mất phản hồi không tạo thêm thư.
- Chỉ hiện “Đã gửi” sau khi máy chủ xác nhận lưu thành công. Nếu mất mạng, giữ nội dung trên màn hình để thử lại. Hiển thị thư dạng văn bản thuần trong trang quản trị.

Người gửi có thể nhận mã xóa riêng do trình duyệt tạo bằng bộ sinh số ngẫu nhiên mật mã. Máy chủ chỉ lưu bản băm. Khi yêu cầu xóa, gửi mã trong thân yêu cầu qua HTTPS, không đặt trong URL. Không hiển thị thông tin của một thư có sẵn khi nhận mã gửi trùng.

## 6. Hợp đồng API và phân quyền

| API dự kiến | Đầu vào và quyền | Kết quả |
| --- | --- | --- |
| `POST /api/visits` | ID token, `requestId`, phiên bản lựa chọn dữ liệu, loại tương tác hợp lệ | `newSession`, `visitCount` của chính khách. Không trả IP |
| `POST /api/messages` | `messageId`, `body`, biệt danh tùy chọn, lựa chọn liên kết, bản băm mã xóa. Token bắt buộc khi liên kết | Xác nhận nhận thư. Không trả danh sách hay nội dung thư cũ |
| `DELETE /api/messages` | Mã thư và mã xóa hợp lệ hoặc quyền quản trị | Xóa một thư |
| `POST /api/privacy` | Token của chủ hồ sơ, yêu cầu rút quyền hoặc xóa | Ngừng ghi, xóa hoặc gỡ liên kết theo phạm vi lựa chọn |
| `GET /api/admin/stats` | Quyền xem báo cáo, khoảng ngày có giới hạn | Tổng phiên, lượt mới, lượt quay lại và khu vực |
| `GET /api/admin/messages`, `PATCH /api/admin/messages` | Quyền quản lý thư, con trỏ phân trang hoặc mã thư và trạng thái | Đọc thư, chuyển từ mới sang đã đọc hoặc lưu trữ |
| `GET /api/admin/access-logs` | Quyền chuyên biệt, nhật ký IP đang bật, có lý do truy cập | Chỉ bản ghi còn hạn, không xuất hàng loạt mặc định |
| `/api/maintenance/purge` | Chỉ tác vụ nội bộ đã xác thực bằng bí mật máy chủ | Xóa theo lô và báo số lượng còn tồn |

Kiểm tra kiểu nội dung, danh sách trường cho phép và độ dài trước khi xử lý. Từ chối yêu cầu sai định dạng bằng 400, thiếu xác thực bằng 401, sai quyền bằng 403, vượt giới hạn bằng 429. Lỗi tạm thời có thể thử lại với cùng mã, giới hạn số lần và tăng dần khoảng chờ. Trả `Cache-Control: no-store` cho dữ liệu cá nhân và quản trị. Không ghi token, nội dung thư, địa chỉ IP hoặc toàn bộ yêu cầu vào log lỗi.

Quyền của **chủ vườn** do máy chủ kiểm tra sau khi xác minh Firebase ID token và đối chiếu UID được phép. Chỉ đăng nhập Google chưa đủ quyền quản trị. Không tin vai trò do trình duyệt gửi. Từ chối truy cập trực tiếp bằng Firestore Security Rules cho các collection nội bộ. Admin SDK bỏ qua Rules nên từng API phải kiểm tra quyền và tài khoản dịch vụ cần IAM tối thiểu. Người có quyền rộng trong Firebase Console vẫn có thể đọc dữ liệu. Giới hạn quyền dự án tương ứng.

## 7. Mô hình Firestore và vòng đời dữ liệu

Các mốc bên dưới là đề xuất để chốt trước phát hành. Lưu thời gian bằng timestamp UTC phía máy chủ, nhóm ngày báo cáo theo `Asia/Ho_Chi_Minh`. Dấu `?` chỉ trường tùy chọn.

| Tài liệu | Trường chính | Vòng đời đề xuất |
| --- | --- | --- |
| `visitors/{uid}` | `firstSeenAt`, `lastActiveAt`, `visitCount`, `lastCountry`, `lastRegion`, `consentVersion` | Xóa sau 90 ngày không hoạt động hoặc theo yêu cầu |
| `activities/{uid_sessionId}` | `uid`, `startedAt`, `lastAt`, `events[]` (`seq`, `action`, `detail`, `count`, `at`), `consentVersion`, `expiresAt` | Tối đa 500 mục mỗi lượt chơi. Xóa sau 90 ngày hoặc theo yêu cầu |
| `visitStarts/{uid_requestId}` | `uid`, `createdAt`, `expiresAt`, `newSession`, `visitCount` | Chống trùng trong 24 giờ. Không phát lại yêu cầu cũ quá thời hạn |
| `dailyRegions/{date_country_region}` | `date`, `country`, `region`, `sessions`, `firstSessions`, `returnSessions` | Tổng hợp 12 tháng, không UID. Gộp nhóm quá ít mẫu khi hiển thị |
| `accessLogs/{randomId}` | `ipAddress`, `createdAt`, `expiresAt`, `purpose` | Nhật ký tùy chọn, 7 ngày. Không ghi khi thiếu IP hoặc chưa có quyền |
| `messages/{messageId}` | `body`, `alias` (khung thư bắt buộc điền), `visitorUid?` (kèm khi khung thư đã báo khách), `createdAt`, `status`, `deleteTokenHash` | Giữ mãi, chỉ mất khi Nam tự xóa |
| `profiles/{uid}` | `displayName?`, `appearance?`, `progress?`, `schemaVersion`, `updatedAt` | Giai đoạn đồng bộ tự chọn, tách khỏi phân tích |
| `barGuests/{uid}` | `servedVisits`, `lastDrinkId`, `heardStoryIds`, `rewards` | Giai đoạn khách quen, chỉ khi bật ghi nhớ |

**Truy vấn.** Dùng chỉ mục cho thư theo `status` và `createdAt` giảm dần, theo `visitorUid` khi cần gỡ liên kết, và cho thời gian hết hạn của từng nhóm. Phân trang bằng con trỏ. Bỏ chỉ mục nội dung thư, IP gốc và mã băm nếu không dùng làm điều kiện truy vấn. Kiểm thử chỉ mục bằng các truy vấn thật trước khi công bố.

**Rút quyền.** Dừng gửi từ trình duyệt ngay, hủy các yêu cầu đang chờ và chặn ghi mới ở API. Khi khách yêu cầu xóa, xóa tài liệu thuộc UID, khóa chống trùng và dữ liệu phụ, gỡ UID khỏi thư hoặc xóa thư theo yêu cầu. Thu hồi phiên và xử lý tài khoản Auth sau khi xác minh chủ thể. Không xóa nhầm tài khoản còn dùng cho đồng bộ chỉ vì khách tắt thống kê. Nhật ký không gắn UID tự hết hạn theo lịch riêng. Thống kê tổng hợp không chứa định danh.

**Dọn dữ liệu.** `expiresAt` tự nó không xóa tài liệu. TTL của Firestore yêu cầu bật thanh toán và thao tác xóa TTL không thuộc hạn mức miễn phí. Nếu giữ Spark, lên lịch công việc có xác thực, ví dụ Vercel Cron hằng ngày khi gói cho phép, để quét bản ghi hết hạn theo lô nhỏ. Theo dõi số đọc, xóa, lần chạy gần nhất và cảnh báo lỗi. Nếu tác vụ xóa IP lỗi quá hạn, ngừng ghi IP mới đến khi đã dọn xong. Không kích hoạt nhật ký IP nếu chưa có cách xóa đáng tin cậy.

## 8. Báo cáo và cá nhân hóa

| Câu hỏi | Cách tính |
| --- | --- |
| Có bao nhiêu lượt ghé? | Tổng `sessions` trong khoảng ngày. Mỗi phiên thuộc ngày và vùng khi bắt đầu |
| Một khách quay lại bao nhiêu lần? | `max(visitCount - 1, 0)` trong thời gian còn hồ sơ. Cùng UID ghé 5 phiên nghĩa là quay lại 4 lần |
| Có bao nhiêu lượt quay lại trong tuần? | Tổng `returnSessions`. Một UID có thể đóng góp nhiều lượt. Chỉ số khách duy nhất cần cơ chế khử trùng riêng |
| Khách tới từ đâu? | Nhóm quốc gia và vùng gần đúng. Giữ nhóm `unknown` để không làm sai tổng |
| Khách để lại gì? | Hộp thư hạn chế quyền. Đọc nội dung, đánh dấu, xóa. Chỉ xem thông tin hồ sơ khi người gửi chọn liên kết |

**Giai đoạn sau** có thể đo 5 sự kiện cho khách đồng ý gồm mở trang, di chuyển lần đầu, mở góc, hoàn thành 5/5 và bấm liên kết ra ngoài. Một khách có thể bấm liên kết trước khi hoàn thành, nên ghi nhận từng mốc độc lập tối đa một lần mỗi phiên. Không suy ra các mốc trung gian từ mốc cao nhất. Gắn sự kiện với hành động thật, không tính lại khi tải tiến độ cũ. Chỉ ghi loại đích Instagram, TikTok hoặc email.

**Khách quen Quầy bar** có bộ đếm riêng. Một lần phục vụ tính khi hoàn tất ly đầu tiên trong lượt ghé quầy, dùng mã lượt và giao dịch chống trùng. Mốc 1 chào hỏi, 2 gợi ý món cũ, 3 mở chuyện mới, 5 mở món bí mật, 10 tặng thư và 30 có thể tặng vật trang trí. Không tự lưu tâm trạng hoặc câu trả lời. Cho phép tắt ghi nhớ và chọn món khác.

**Đồng bộ nhiều thiết bị** cần khách tự liên kết tài khoản. Trước lần đồng bộ đầu, cho xem dữ liệu nào sẽ được gửi. Gộp tập mã góc và bí mật, lấy điểm cao nhất cho game, hỏi chủ tài khoản khi có hai lời ước khác nhau. Không cộng hai bộ đếm phiên phía client. Đồng bộ riêng tư và đăng vào vườn chung là hai lựa chọn tách biệt.

## 9. Chi phí và giới hạn vận hành

Mục tiêu là thử với **Vercel Hobby và Firebase Spark** cho dự án cá nhân đủ điều kiện. Vercel Analytics trả phí không phải thành phần bắt buộc. Kiểm tra gói hiện hành, giới hạn Auth, yêu cầu thẻ thanh toán, thời gian chạy hàm, lưu lượng, lịch tác vụ và số thao tác Firestore trước khi bật. Không cam kết chi phí luôn bằng 0.

Ví dụ lập ngân sách cho **1.000 phiên mới mỗi ngày**, mỗi phiên ghi hồ sơ, khóa yêu cầu và tổng theo vùng một lần.

| Hoạt động giả định | Số lần ghi/ngày |
| --- | ---: |
| 1.000 lần mở phiên × 3 tài liệu | 3.000 |
| 2 lần cập nhật hoạt động mỗi phiên × 2 tài liệu gồm hồ sơ và khóa yêu cầu | 4.000 |
| 50 thư mới, mỗi thư 1 tài liệu | 50 |
| **Tổng khi tắt lưu IP** | **7.050** |
| Nếu lưu 1 IP cho mỗi phiên đủ điều kiện | Cộng tối đa 1.000 |

Ví dụ chưa bao gồm đọc giao dịch, truy vấn quản trị, giới hạn tần suất, các sự kiện mở rộng, xóa dữ liệu và chi phí dịch vụ khác. So sánh với hạn mức ghi miễn phí tham khảo 20.000/ngày của một cơ sở dữ liệu đủ điều kiện. Không suy ra số khách tối đa chỉ từ hạn mức ghi. Khi gần giới hạn, giảm tần suất cập nhật hoạt động và tắt các chỉ số phụ trước. Nếu thư chưa lưu thành công, giữ bản nháp trên màn hình và thông báo rõ.

## 10. Phát hành và khôi phục

1. Giữ `main` làm bản phát hành. Tạo `feat/firebase-v2` từ `main` khi bắt đầu viết mã. Tận dụng ca kiểm thử, mã sự kiện và ý tưởng báo cáo của nhánh cũ. Bộ đếm cũ tăng khi khởi tạo, gọi dịch vụ IP ngoài và ghi từ trình duyệt, nên cần thay các phần này trước khi sử dụng.
2. Tách dữ liệu và bí mật Preview khỏi Production. Dùng Firebase Emulator ở local. Cấu hình Firebase Web SDK có thể xuất hiện ở client, còn khóa riêng Admin SDK, danh sách UID quản trị và bí mật tác vụ chỉ đặt phía máy chủ. Ưu tiên thông tin xác thực ngắn hạn khi có thể.
3. Với [bản tĩnh](vercel.md), chỉ cần `index.html`, `src/` và `styles/`. Khi thêm API, kiểm tra đóng gói riêng phần frontend và hàm Node.js. Xác nhận đường dẫn `/api/*` trả JSON và tệp máy chủ không tải được qua URL tĩnh. Không dùng máy chủ Python tĩnh để kết luận API đã hoạt động.
4. Phát hành với `ANALYTICS_ENABLED`, `MAILBOX_ENABLED`, `STORE_RAW_IP` đều tắt. Bật từng tính năng sau khi vượt các [ca nghiệm thu](firebase-roadmap.md). Cờ IP độc lập và chỉ được bật khi đủ điều kiện ở mục 3. Kiểm tra lại sau khi thay đổi biến môi trường và triển khai lại.
5. Khi có lỗi, tắt tính năng ảnh hưởng hoặc quay về bản Vercel ổn định. Giữ tác vụ dọn dữ liệu và xử lý yêu cầu xóa hoạt động. Rollback mã không hoàn nguyên dữ liệu đã ghi. Không phục hồi nhật ký cá nhân đã hết hạn.

### Nguồn cần đối chiếu trước khi triển khai

- Vercel · [Gói Hobby](https://vercel.com/docs/plans/hobby) · [Thông tin request](https://vercel.com/docs/headers/request-headers) · [Functions](https://vercel.com/docs/functions) · [Cron](https://vercel.com/docs/cron-jobs)
- Firebase · [Đăng nhập ẩn danh](https://firebase.google.com/docs/auth/web/anonymous-auth) · [Xác minh token](https://firebase.google.com/docs/auth/admin/verify-id-tokens) · [Giao dịch](https://firebase.google.com/docs/firestore/manage-data/transactions) · [Quy tắc truy cập](https://firebase.google.com/docs/firestore/security/get-started)
- Vận hành · [Hạn mức Firestore](https://firebase.google.com/docs/firestore/quotas) · [Chi phí](https://firebase.google.com/docs/firestore/pricing) · [TTL](https://firebase.google.com/docs/firestore/ttl)
