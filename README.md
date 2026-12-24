# 🌿 Khu Vườn Của Nam (v1.5)

Repo chứa trang giới thiệu cá nhân tương tác phong cách pixel art 16-bit (*Stardew Valley* / *Eastward*) dùng ES modules và CSS theo chức năng — tối ưu cho trình duyệt tích hợp Instagram (mobile dọc) và máy tính, không framework, không build, không ảnh ngoài.

## Kiến trúc và triển khai

| Tài liệu | Nội dung |
| --- | --- |
| [Kiến trúc tổng thể](./docs/architecture.md) | Game hiện tại, Vercel, Firebase, cách đếm phiên, IP tùy chọn, thư riêng và chi phí |
| [Sơ đồ trang](./docs/so-do-trang.md) | 9 sơ đồ luồng từ tạo nhân vật đến Lá Thư Bí Mật |
| [Lộ trình Firebase](./docs/firebase-roadmap.md) | Các mốc v1.6–2.1 và tiêu chí nghiệm thu |
| [Hướng dẫn Vercel](./docs/vercel.md) | Cấu hình phát hành bản tĩnh v1.5, Preview và Production |

Nhánh `main` lưu tiến độ trên trình duyệt; nhánh `work` không lưu gì cục bộ (trạng thái chỉ nằm trong RAM phiên, xem `src/core/cache.js`). Phần API, nhật ký IP và quản trị trong tài liệu là đề xuất cho giai đoạn tiếp theo.

## Tính năng nổi bật (v1.5)

- **Một tệp nội dung duy nhất (`src/data/content.js`):** Toàn bộ chữ, liên kết cá nhân (`CONTACT`), 5 góc khu vườn (`D`), thực đơn & hội thoại Quầy bar (`BAR_*`), cây trồng & hạt giống Vườn đam mê (`GARDEN_*`), châm ngôn Tủ sách, Todolist, 3 kênh TV, Kính thiên văn và ngoại hình nhân vật đều gom về đúng 1 file để chỉnh sửa cực nhanh.
- **Quầy bar của Nam (phím `2`):** Ngồi xuống quầy gỗ ánh đèn vàng, chọn tâm trạng, gọi 1 trong 6 món (có gợi ý theo tâm trạng), xem pha chế, trò chuyện, nghe nhạc Giáng sinh 8-bit & đĩa lofi, **bốc bài Tarot (22 lá Ẩn Chính + thông điệp ngẫu nhiên & lưu ảnh PNG)** trước khi về, khám phá đồ vật quanh quầy và tải/chia sẻ **Hóa đơn 0đ PNG**.
- **Vườn đam mê tương tác (phím `3`):** Chăm 5 luống cây gắn với sở thích & dự định của Nam (chụp ảnh Polaroid góc vườn, vẽ biển pixel `8×8` treo lên nhà kính, đi dạo 3 cung đường, dựng cây xương rồng, mở 3 nụ anh đào) và tự **gieo hạt giống cá nhân** ở chậu thứ 6 để nhận **Thẻ hạt giống PNG `1080×1920`**.
- **Màn hình Loading & Tạo nhân vật cá nhân hóa:** Tự chọn mũ/phụ kiện (4 kiểu), màu tóc (6), tông da (4), trang phục (6) với bản xem trước pixel 4 hướng và đặt tên hiển thị ngay trên đầu nhân vật; giữ trong RAM phiên (nhánh `work` không ghi `localStorage`) và sẵn sàng hook `farm:profile-saved` cho giai đoạn nối Firebase sau.
- **Phòng khách `Nhà của Nam` (phím `1`):** Nam chủ động đi theo bạn quanh phòng, ngồi **Sofa chơi Cờ Vua / Cờ Caro** cùng Nam, ghé cạnh tivi chơi **Máy game thùng (🧱 Tetris & 🐹 Đập chuột có hiệu ứng gõ búa, chuột kêu, bom nổ)** lưu kỷ lục, **cho cá ăn**, đổi **3 kênh TV**, đọc **Tủ sách châm ngôn**, xem **Todolist** và ngắm **mặt trời lặn (ban ngày) / bầu trời sao (ban đêm)** qua kính thiên văn ngay cửa sổ.
- **Khu vườn tương tác:** 4 bé mèo **Sữa** (mèo mướp), **Mực** (mèo đen mắt vàng), **Husky** (mèo xám mắt xanh) và **Xám** (mèo vằn nâu ngực trắng mắt hổ phách) dạo quanh vườn với lời thoại & giọng meo riêng; **Ao cá koi mở rộng** có ghế gỗ dưới ô sọc để ngồi nghỉ, **cho cá ăn** (`F` / nút `B`) và **ném sỏi** (`E` / nút `A`) trực tiếp ngay trên bản đồ; cùng 3 vật phẩm bí mật & lá thư Mini-Ending 5/5.
- **Một người bạn mùa đông ⛄ (chỉ mùa đông):** Ra cây thông nặn người tuyết cùng Nam: lăn ba quả cầu, dựng, chọn đồ, đặt tên, trao trái tim, chụp ảnh. Nặn xong bạn tuyết đứng lại trong vườn và trò chuyện được.
- **Tối ưu Mobile Thumb-Zone & âm thanh 8-bit / thiên nhiên:** Khung nhìn `320×320` đo động theo `visualViewport`, chạm bản đồ, joystick + cặp nút `A/B` gọn gàng cả trên Instagram IAB (`390×680`) và `320×568`, hộp thoại Bottom Sheet vuốt xuống để đóng, âm thanh bật sẵn từ cú chạm đầu tiên, tắt bằng nút loa.

## Chạy thử

Từ thư mục chứa `index.html`, chạy `npm ci` một lần rồi `npm run dev:lan`, mở http://localhost:8765/. **Đừng dùng `python -m http.server` khi thư mục có `.env.local`**: nó cho người cùng mạng tải khóa Firebase. Trên điện thoại cùng Wi-Fi, dùng IPv4 của máy tính thay cho `localhost`. Trình duyệt tải ES modules qua HTTP. Khi triển khai, đặt cả `src/` và `styles/` cạnh `index.html`.

## Chỉnh sửa theo chức năng

| Bạn muốn sửa | Tệp phụ trách |
|---|---|
| **Toàn bộ nội dung, lời thoại, liên kết, thực đơn bar, 22 lá Tarot, cây vườn, TV, sách, Todolist, máy game thùng, ngoại hình** | **[src/data/content.js](src/data/content.js)** (`CONTACT`, `D`, `BAR_*`, `BAR_TAROT_CARDS`, `GARDEN_*`, `BOOK_QUOTES`, `NAM_TODOS`, `TV_CHANNELS`, `ARCADE_COPY`, `SECRETS`, `APPEARANCE_OPTIONS`...) |
| Vị trí nhà, cây, vật cản và nội thất | [src/data/world.js](src/data/world.js) |
| Bản nhạc chiptune Giáng sinh 8-bit | [src/data/christmas.js](src/data/christmas.js) |
| Đồ họa & điều khiển Quầy bar, bốc bài Tarot, hóa đơn 0đ | [src/render/bar.js](src/render/bar.js), [src/render/tarot.js](src/render/tarot.js), [src/ui/bar.js](src/ui/bar.js), [src/ui/receipt.js](src/ui/receipt.js) |
| Đồ họa, mini-game & thẻ PNG Vườn đam mê | [src/render/garden.js](src/render/garden.js), [src/render/garden-cards.js](src/render/garden-cards.js), [src/ui/garden.js](src/ui/garden.js), [src/ui/garden-games.js](src/ui/garden-games.js), [src/core/garden.js](src/core/garden.js) |
| Tiếng động và tiếng nền | [src/core/foley.js](src/core/foley.js), [noise-layers.js](src/core/noise-layers.js), [src/game/garden-sounds.js](src/game/garden-sounds.js) |
| Ông già Noel bay ngang: 30 lời chúc, tần suất, nhạc | `SANTA_COPY` trong [content.js](src/data/content.js), [src/game/santa.js](src/game/santa.js), [src/core/santa-music.js](src/core/santa-music.js). Xem thử bằng `?santa=1` |
| Người tuyết: chữ, luật chơi, hình vẽ | `SNOWMAN_COPY` trong [content.js](src/data/content.js), [src/game/snowman.js](src/game/snowman.js) (mọi con số chỉnh cảm giác chơi), [src/render/snowman.js](src/render/snowman.js), [snow-sky.js](src/render/snow-sky.js) (trời sân tuyết), [snow-intro.js](src/render/snow-intro.js) (cảnh mở đầu), [kịch bản](docs/nguoi-tuyet.md) |
| Bố cục và kiểu hiển thị | [index.html](index.html) và [styles/](styles/) |
| Tạo nhân vật, HUD, hộp thoại, kính thiên văn, cờ sofa, máy game thùng | [src/ui/](src/ui/) · `customizer.js`, `hud.js`, `dialogs.js`, `telescope.js`, `board-games.js`, `arcade.js` |
| Di chuyển, va chạm, tương tác & mini-game phòng khách | [src/game/](src/game/) · `navigation.js`, `collision.js`, `interactions.js`, `chess.js`, `caro.js`, `tetris.js`, `whack-mole.js` |
| Vẽ ngoại cảnh, nhân vật, phòng | [src/render/](src/render/) · `terrain.js`, `buildings.js`, `character.js`, `room-art.js`, `room-props.js`, `interior.js` |
| Âm thanh, lưu tiến trình, camera | [src/core/](src/core/) · `audio.js`, `chiptune.js`, `profile.js`, `layout.js` |

[src/main.js](src/main.js) khởi tạo giao diện và chạy vòng lặp cập nhật, vẽ từng khung hình.

## Các nhánh trong repo

- `main` — Nhánh phát hành game (chưa tích hợp Firebase).
- `work` — Nhánh phát triển và kiểm thử trước khi đưa vào `main`.
- `feat/memories`, `feat/winter` — Bản game mới nhất, tĩnh, chưa có Firebase.
- `feat/firebase-v2` — Game của `feat/winter` cộng phần nhớ tên khách, lượt ghé và hộp thư riêng ([hướng dẫn](docs/firebase-setup-spark.md)).
- `feat/firebase-analytics` — Bản thử nghiệm cũ, đã có `feat/firebase-v2` thay thế.

## Làm việc cùng các hệ thống AI khác

Xem [`AGENTS.md`](./AGENTS.md) và thư mục [`agents/`](./agents/) để nắm kiến trúc, quy ước thiết kế, lộ trình và nhật ký bàn giao mới nhất.


Xem thêm [kế hoạch tính năng trong game](agents/roadmap.md).
