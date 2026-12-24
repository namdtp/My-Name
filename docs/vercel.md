# Đưa Khu Vườn Của Nam lên Vercel

[Quay lại sơ đồ trang](./so-do-trang.md) · [Repo trên GitHub](https://github.com/namdtp/My-Name) · [Tạo dự án Vercel](https://vercel.com/new)

Hướng dẫn này áp dụng cho **game tĩnh v1.5**. Với nhánh `feat/firebase-v2`, xem [hướng dẫn nối Firebase](firebase-setup-spark.md) thay cho mục 3: `vercel.json` ở nhánh đó đã đặt sẵn lệnh build và thư mục xuất. Khi triển khai [kiến trúc API và Firebase](architecture.md), cần bổ sung bước cài phụ thuộc, kiểm tra triển khai hàm và tách bí mật ngoài đầu ra tĩnh. Xem mục 10 của tài liệu kiến trúc.

## 1. Chọn đúng phiên bản

Ngày 13/12/2026, `main` là nhánh mặc định của GitHub. `main` và `work` cùng trỏ tới [`3c82e55`](https://github.com/namdtp/My-Name/commit/3c82e55ee95f6319408e28808e6d0852c9319e1a). Có thể nhập thẳng `main` từ GitHub. Không cần bật máy Windows, chạy Python hay mở cổng router khi khách truy cập Vercel.

**Trước khi chia sẻ link**, sửa các giá trị liên hệ (Instagram, email) trong [`CONTACT` ở src/data/content.js](../src/data/content.js#L24-L31). Trên nhánh `work`, Instagram và email đã là liên hệ thật và TikTok đã bỏ; trên bản cũ Instagram và TikTok trỏ về trang chủ, còn email là `hello@example.com`. Hộp thư và Lá Thư Bí Mật cùng đọc các giá trị này. Dùng thông tin liên hệ bạn muốn công khai. Đẩy thay đổi lên GitHub và đưa vào `main` nếu muốn chúng xuất hiện trên trang chính.

## 2. Kết nối GitHub

1. Vào [vercel.com/new](https://vercel.com/new), đăng nhập bằng GitHub và chọn đúng tài khoản hoặc nhóm Vercel.
2. Trong **Import Git Repository**, tìm `namdtp/My-Name` và chọn **Import**. Nếu chưa thấy, mở phần quản lý quyền của ứng dụng Vercel trên GitHub và cho phép truy cập repo này.
3. Đặt tên dự án, ví dụ `khu-vuon-cua-nam` nếu còn trống. Kiểm tra nhánh phát hành là `main`. Nếu màn hình nhập không có mục chọn nhánh, Vercel thường lấy nhánh mặc định của GitHub. Kiểm tra lại tại **Settings → Environments → Production → Branch Tracking** sau khi tạo.

## 3. Cấu hình web tĩnh

Bản này chạy trực tiếp bằng HTML, CSS và JavaScript ES modules. Không cần cài Node trên máy để nhập dự án từ GitHub.

| Mục | Giá trị |
| --- | --- |
| Framework Preset | **Other** |
| Root Directory | `./` tại thư mục chứa `index.html` |
| Build Command | Bật **Override**, để trống để bỏ qua build |
| Output Directory | `.` để phục vụ thư mục gốc. Có thể giữ mặc định của Other khi repo chưa có `public/` |
| Install Command | Giữ mặc định vì repo không có `package.json` |
| Environment Variables | Để trống cho phiên bản này |

Bấm **Deploy**. Khi trạng thái là **Ready**, mở **Visit** và lấy tên miền production ở phần **Domains**. Gửi đường dẫn HTTPS đó cho người khác. Dùng cửa sổ ẩn danh để kiểm tra khách có vào được hay đang gặp màn hình đăng nhập.

### Nếu chỉ muốn phát hành tệp chạy game

Với Output Directory là `.`, các tệp tài liệu trong repo có thể truy cập được bằng URL. Để chỉ xuất game, giữ nguyên Root Directory, đặt **Output Directory** thành `dist` và thay **Build Command** bằng lệnh dưới đây trên Vercel. Chỉ dùng `dist` khi có lệnh tạo thư mục này.

```sh
mkdir -p dist && cp -R index.html src styles dist/
```

Tất cả mã và dữ liệu gửi cho trình duyệt đều có thể xem được. Không đặt khóa bí mật trong `src/`. Phiên bản hiện tại không cần Firebase, API, máy chủ Python hay quy tắc chuyển mọi URL về `index.html`. `vercel.json` chỉ khai báo header bảo mật (CSP kèm `frame-ancestors`, HSTS, `nosniff`, Referrer-Policy, Permissions-Policy); sau khi triển khai Preview, kiểm tra bằng `curl -sI <url>`. Chuỗi CSP phải giống thẻ `<meta http-equiv="Content-Security-Policy">` trong `index.html` (thêm `frame-ancestors`, thẻ meta không hỗ trợ).

## 4. Kiểm tra sau khi deploy

- Mở `/` trên máy tính và điện thoại dọc. Tạo nhân vật, tải lại cùng tên miền để kiểm tra lưu hồ sơ.
- Vào thẳng `/src/main.js` và `/styles/base.css`. Mỗi đường dẫn phải trả đúng loại tệp. Nếu thấy HTML thay cho JavaScript, kiểm tra Output Directory và các quy tắc rewrite.
- Thử **1 → gặp Nam → 2 → 3 → 4 → 5**, đóng từng giao diện trước khi mở góc kế. Sau khi đóng góc thứ năm, kiểm tra thư và chạm 5/5 để đọc lại.
- Ở Ao cá, thử F/E trên PC, B/A ở điện thoại. Tại Quầy bar, thử lưu hóa đơn. Trong Vườn đam mê, thử tạo thẻ hạt giống.
- Mở Hộp thư kiểm tra cả ba đích liên hệ. Dùng điện thoại thật và trình duyệt trong Instagram để thử âm thanh, chia sẻ ảnh và bàn phím. Khi trình duyệt không hỗ trợ chia sẻ tệp, dùng **Lưu PNG**.
- Nếu hồ sơ cũ mất khi đổi từ localhost sang Vercel, đó là hành vi bình thường của `localStorage` trên `main` (nhánh `work` không lưu cục bộ). URL Preview, tên miền production và tên miền riêng lưu dữ liệu độc lập.

## 5. Cập nhật các lần sau

```mermaid
flowchart TD
    Dev["Sửa và kiểm tra trên work"] --> Push["Push work lên GitHub"]
    Push --> Preview["Vercel tạo Preview khi tích hợp Git được bật"]
    Preview --> Test{"Kiểm tra đạt?"}
    Test -->|Chưa| Dev
    Test -->|Đạt| PR["Mở pull request từ work sang main"]
    PR --> Merge["Merge vào main"]
    Merge --> Live["Vercel cập nhật Production"]
    Live --> Check["Mở tên miền chính và kiểm tra commit"]
```

Khi đang ở nhánh `work` trên Windows, có thể kiểm tra các thay đổi liên hệ và đẩy riêng tệp nội dung bằng PowerShell.

```powershell
Set-Location 'D:\Game\My-Name'
git status -sb
git diff -- src/data/content.js
git add -- src/data/content.js
git commit -m "Update public contact links"
git push origin work
```

Chỉ chạy phần commit khi thực sự có thay đổi cần đưa lên. Sau khi xem Preview, mở [so sánh work với main](https://github.com/namdtp/My-Name/compare/main...work) để tạo pull request. Nếu đang cùng commit, hai nhánh chưa có thay đổi cần merge.

## 6. Khi gặp lỗi

| Hiện tượng | Cách xử lý |
| --- | --- |
| Trang gốc báo 404 | Root Directory phải chứa `index.html`. Đối chiếu Output Directory với cách đóng gói ở mục 3. |
| Không thấy thay đổi mới | So sánh commit trong Deployments với commit trên `main`. Push `work` thường chỉ tạo Preview. |
| Khách bị yêu cầu đăng nhập | Xác nhận đang gửi URL Production. Kiểm tra chính sách Deployment Protection của dự án trước khi thay đổi quyền truy cập. |
| Bản phát hành có lỗi | Trong Deployments, chọn lần phát hành tốt trước đó và dùng tính năng rollback nếu có. Sửa mã trên GitHub để lần deploy sau không lặp lại lỗi. |

Tài liệu Vercel để đối chiếu khi tên mục thay đổi · [Cấu hình build](https://vercel.com/docs/builds/configure-a-build) · [Tích hợp Git](https://vercel.com/docs/git) · [Môi trường triển khai](https://vercel.com/docs/deployments/environments)
