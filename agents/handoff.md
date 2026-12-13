# Nhật Ký Bàn Giao Giữa Các Hệ Thống (Handoff Log)

> File này lưu trạng thái thực tế mới nhất của repo để bất kỳ hệ thống AI hoặc thành viên nào tiếp nhận cũng có thể làm tiếp ngay mà không phải đoán mò.

## Trạng thái mới nhất — 2026-12-13 (Codex, `feat/passion-garden`)

- Tách từ `work` ở `559305f`. Gõ 3 hoặc chạm luống cây. Hộp thoại Vườn đam mê thay danh sách sở thích, vẫn tính một chặng ngay khi ghé. Lời kể trong `src/data/garden.js` là bản mẫu cần Nam duyệt.
- Tưới 5 cây, chụp ảnh, vẽ biển 8×8, đi dạo 3 nơi, dựng xương rồng, mở nụ anh đào. Chậu thứ sáu lưu một hạt cá nhân trên trình duyệt, có thể xóa và gieo lại. Tranh, hạt và trạng thái cây dùng khóa `nam_passion_garden_v1` độc lập với tiến trình bản đồ. Không gửi dữ liệu lên mạng. Thẻ 1080×1920 và hóa đơn dùng chung `src/ui/png.js`.
- Đã thử Chromium 1280×800, 390×844, 390×680, 375×667, 360×740, 320×568 với phông dự phòng. Đã kiểm tra trò chơi, tải PNG, mô phỏng Web Share, tải lại, xóa, chặn lưu, đóng giữa khi tưới, vuốt, vườn ở chặng 5/5, Quầy bar và các bí mật. Cần thử bàn phím và chia sẻ trên Instagram bằng máy thật.
- Giai đoạn 5 chờ Firebase, xem [lộ trình](roadmap.md).

## Bản trước — 2026-12-13 (Codex, `work`, Quầy bar)

- Hai đĩa Giáng sinh tăng 3 dB so với `91223cb`, nhịp còn 0,85×, giữ cao độ. Đã đo thời lượng 65,16 và 72,79 giây. Cần nghe thử trên loa điện thoại.
- Làm mềm tiếng chuông, bass và nối đuôi nốt trong `src/core/chiptune.js`. Giữ nguyên nhịp và giai điệu. Mức RMS hai đĩa giảm 7,5–7,6 dB so với `0237b3f`. Điều chỉnh âm lượng chung của hai đĩa bằng `recordGain`.
- Quầy bar → Đĩa nhạc có hai bản Giáng sinh 8-bit, ba đĩa cũ ở mục Đĩa khác. Sửa nốt và hòa âm tại `src/data/christmas.js`, bộ tổng hợp âm tại `src/core/chiptune.js`. Tham khảo [giai điệu bài thứ hai](https://github.com/terrystackley/terrystackley.github.io/commit/2344bb4240eeabc87e244582adc4e31255a756c5). Không kèm tệp MIDI.
- Đã kiểm tra phát, đổi đĩa, dừng, tắt tiếng và rời quầy trên Chromium ở 6 kích thước từ 320×568 đến 1280×800. Cần nghe thử âm lượng trên loa điện thoại thật.
- `src/ui/portrait.js` yêu cầu khóa dọc trên điện thoại sau lần chạm đầu. Khi trình duyệt từ chối, hiện lời nhắc xoay dọc và giữ nguyên bước đang chọn. Đã mô phỏng xoay qua lại trên Chromium ở 390×844 và 375×667.
- Chỉnh `styles/bar.css` để thu gọn cảnh quầy khi thiếu chiều cao, giữ bố cục dọc trên điện thoại. Chỉ khung nội dung cuộn khi cần, giữ hai nút trả lời trong tầm nhìn.
- Đã đo thực đơn, hội thoại và khám phá trên các màn hình dọc và desktop 1280×800 trong Chromium với phông dự phòng, không tràn. Đã thử lời thoại dài gấp 25 lần, cả 6 món, hóa đơn và hành trình 5/5. Cần kiểm tra thêm trên điện thoại thật với IBM Plex Mono.

## Bản trước — 2026-12-12 (Codex, `work`, v1.4.4)

- Đổi `shop` thành Quầy bar. Nhấn 2 hoặc chạm biển BAR. Trải nghiệm từ ghế khách gồm 4 tâm trạng, 6 lựa chọn, pha chế, hội thoại, đồ vật, nhạc và hóa đơn 0 đồng. Chỉnh lời thoại mẫu tại `src/data/bar.js`.
- Kiểm tra Chromium ở 1280×800, 390×844, 390×680, 375×667, 360×740. Đã thử tất cả các món, phản hồi, vật thể, đóng/mở liên tiếp, đi tiếp từ hóa đơn, luồng 5/5 kể cả khi ghé quầy cuối cùng. Đã kiểm tra logic mèo, ao, 3 vật phẩm tại vị trí đặt sẵn.
- Xác nhận tải PNG 1080×1920, mô phỏng Web Share nhận tệp và thử trường hợp trình duyệt thiếu hỗ trợ. Cần kiểm thử chia sẻ trên điện thoại thật, đặc biệt qua Instagram.
- v1.4.5 khách quen chờ Firebase, xem [roadmap](roadmap.md). Bản này chỉ lưu tiến trình 5 góc theo cơ chế sẵn có.

## Bản trước — 2026-12-12 (Codex, nhánh `work`)

- Đã bỏ hai thanh điều hướng nhanh và bộ đếm bí mật đi kèm. Desktop dùng phím 1–5, mobile dùng joystick, nút A và chạm bản đồ.
- Chromium 1280×800 đạt 5/5 và mở thư. Đã thử mèo, ao và ba vật phẩm bằng cách đặt nhân vật tại điểm tương tác. Trên 390×844, 390×680, 375×667 và 360×740, điều khiển nằm trong màn hình và chạm quán mở đúng hộp thoại. Không ghi nhận lỗi JS.
- Tiếp theo kiểm tra cảm ứng trong Instagram trên điện thoại thật.

## Bản trước — 2026-12-12 (Antigravity, nhánh `work` — Bày biện phòng khách theo ảnh mẫu, Nam đi theo & Kính thiên văn Ngày/Đêm)

- **Bày biện phòng khách `room_home` theo phong cách ảnh tham khảo:**
  - Tường sau **xanh lá sage dịu** + **sàn gỗ mật ong sọc dọc** + **hốc lối vào bên phải** (thảm dệt chevron, móc treo áo vàng & túi xách, mũi tên ra vườn).
  - Trục giữa phòng khách chuẩn tự nhiên: **Sofa 3 chỗ xanh than** sát tường sau (trên tường treo cụm tranh tối giản + **Bảng Todolist**; cạnh bên có **đèn cây đứng**) → **Thảm kem sọc tua rua + Bàn trà gỗ** (khay trà, remote, bàn cờ mini) → **Tivi quay mặt về phía Sofa** (mặt lưng TV + ổ cắm điện + ánh sáng màn hình hắt lên thảm theo màu kênh) kẹp giữa **2 chậu cây sứ trắng**.
  - Hai cánh phòng: **Tủ sách đứng** góc trái trên, **Cửa sổ lớn + Kính thiên văn ngay sát cửa sổ**, **Bể cá thủy sinh** góc trên phải, **Bàn làm việc** và **Đàn Piano gỗ trang trí** dọc tường trái (**đã xóa tương tác với Piano** theo yêu cầu).
- **Tính năng & tương tác mới:**
  - **Nam đi theo người chơi (`namNpc`):** Khi vào phòng, Nam tự bước đi theo sau người chơi bằng hệ thống breadcrumb (`src/game/update.js`) tránh va chạm đồ đạc, dừng cách `36px` quay mặt về bạn và tự sang ngồi cạnh trên Sofa khi chơi Cờ Vua / Cờ Caro.
  - **Tên trên đầu nhân vật (`drawPlayer` trong `src/render/avatars.js`):** Hiển thị đúng tên khách đã cài đặt (`getVisitorName()`) ngay trên đầu nhân vật cả ngoài vườn lẫn trong phòng.
  - **3 kênh TV mới (`TV_CHANNELS`):** *Kênh 1 · T1 sắp thua Chung Kết Thế Giới*, *Kênh 2 · We Bare Bears*, *Kênh 3 · Vlog: Bao giờ bán được 1 triệu gói mè* (đổi màu ánh sáng hắt lên thảm theo từng kênh).
  - **Bể cá cho cá ăn (`interactAquarium`):** Rắc 6 hạt thức ăn vàng rơi trong bể, cá bơi ùa lên mặt nước đớp mồi + bọt khí.
  - **Kính thiên văn chia 2 chế độ theo thời gian (`src/ui/telescope.js`):** Ban ngày (`nightFactor <= 0.55`) mở khung **ngắm mặt trời lặn chiều tà** (mặt trời vàng cam lặn sau núi, sóng phản chiếu, mây hồng, chạm trời gọi đàn chim chiều); Ban đêm (`nightFactor > 0.55`) mở khung **ngắm bầu trời sao & gọi sao băng**.
  - **Tự do khám phá:** Đã xóa thanh gợi ý `.quest-wrap` (`#quest-bar`) trên cả Desktop và Mobile để khung game rộng thoáng hơn và người chơi tự do khám phá.
- **Kết quả kiểm thử:**
  - `node --check` trên toàn bộ ES modules trong `src/`: PASS.
  - Playwright trên 5 viewport (`1280×800`, `390×844`, Instagram IAB `390×680`, `375×667`, `360×740`): PASS (0 lỗi console/pageerror, 0 tràn ngang; xác minh đủ Nam đi theo, bảng tên, 3 kênh TV, cho cá ăn, piano không mở hộp thoại, kính thiên văn hoàng hôn ban ngày & sao ban đêm, sofa Cờ Vua/Caro).

## Bản trước — 2026-12-12 (Antigravity, nhánh `work` — Dọn gọn phòng Nam + Sofa chơi Cờ Vua & Cờ Caro)

- **Thiết kế lại phòng `room_home` gọn gàng (`320×320`):** Loại bỏ toàn bộ đồ lộn xộn cũ (bảng điện, lon nước đổ, hộp đồ nghề, thùng carton, ống công nghiệp); sắp xếp lại sạch sẽ, ấm cúng với đủ 8 hạng mục theo yêu cầu:
  - **Bàn làm việc + NPC Nam** (`nam`) & **Bảng Todolist** (`todolist`) góc trên-trái.
  - **Cửa sổ lớn có rèm** (bầu trời thật theo giờ + lá vườn) + **Kính thiên văn đặt ngay trước cửa sổ** (`telescope` → `#telescope-overlay`).
  - **Tủ sách gọn gàng** (`bookshelf` → rút câu châm ngôn ngẫu nhiên `BOOK_QUOTES`).
  - **Bể cá thủy sinh phát sáng** (`aquarium` → 3 chú cá bơi động + bong bóng + tương tác cho cá ăn).
  - **Chiếc đàn Piano gỗ** (`piano` → mở đàn mini 8 phím Đô–Đô' có thể bấm chơi nhạc & phát khúc dạo).
  - **Sofa 2 chỗ + bàn trà bàn cờ mini** (`sofa` → nhân vật ngồi lên sofa, Nam sang ngồi cạnh và mở modal **Chơi cờ cùng Nam** `#boardgame-overlay`).
  - **Màn hình Tivi trên kệ gỗ** (`tv` → chuyển 3 kênh pixel động: Lofi Hoàng Hôn, Thời Tiết Khu Vườn, Hoạt Hình Mèo Mướp).
- **Mini-game Cờ Vua & Cờ Caro cùng Nam (ES modules thuần, zero-dependency):**
  - `src/game/chess.js`: Đầy đủ luật cờ vua chuẩn (lọc nước tự chiếu, nhập thành, bắt tốt qua đường, phong hậu, chiếu/chiếu bí/hòa) + AI Minimax Alpha-Beta kết hợp Piece-Square Tables.
  - `src/game/caro.js`: Bàn `11×11` luật 5 quân liên tiếp, tô sáng hàng thắng + AI tấn công/phòng thủ chặn nước 3–4 mở.
  - `src/ui/board-games.js` & `styles/board-games.css`: Modal `#boardgame-overlay` chuyển mượt giữa **♟️ Cờ Vua** (quân SVG pixel 16×16) và **⭕ Cờ Caro**, có lời thoại Nam theo nước đi, **↩ Đi lại**, **🔄 Ván mới**, **Đứng dậy** + phím `Esc`, tối ưu 1 hàng header gọn trên Instagram IAB `390×680`.
- **Định tuyến phòng thông minh:** Nâng cấp `buildRoomWaypoints()` trong `src/game/navigation.js` chọn tuyến hành lang ngắn nhất tránh đồ đạc.
- **Kết quả kiểm thử:**
  - `node --check` trên toàn bộ file `.js` trong `src/`: PASS.
  - Unit test logic `chess.js` (20 nước mở màn, en passant, chiếu bí Scholar's Mate, AI phản hồi, Undo) & `caro.js` (chặn 4 mở, phát hiện thắng 5 quân, Undo): PASS.
  - Playwright 5 viewport (`1280×800`, `390×844`, Instagram IAB `390×680`, `375×667`, `360×740`): PASS (0 lỗi console/pageerror, 0 tràn ngang, tất cả đồ vật & Chess/Caro hoạt động mượt).

## Bản trước — 2026-12-12 (Codex, nhánh `work`)

- Tách bản `2e11e19` thành ES modules và CSS theo chức năng. Xem [bảng tra cứu](../README.md#chỉnh-sửa-theo-chức-năng). Chạy bằng server HTTP tại thư mục gốc.
- Chromium desktop 1280×800 đã kiểm tra tạo nhân vật, 5 góc, thư kết thúc, tủ sách, bảng công việc, kính thiên văn và lưu tiến trình. Đã gọi logic tương tác với mèo, ao và 3 bí mật từ các vị trí đặt sẵn.
- Mô phỏng 390×844, 390×680, 375×667, 360×740 đã kiểm tra bố cục, tạo nhân vật, âm thanh và chạm vào nhà gặp Nam. Cần kiểm tra thêm trên điện thoại thật qua LAN.

## Bản trước — 2026-12-12 (v1.3.1 — Tủ sách châm ngôn, Bảng Todolist, Ngắm sao Kính thiên văn & Âm thanh Thiên nhiên)

- **Nhánh hiện tại:** `main` (đã đồng bộ v1.3.1 với `origin/main`).
- **Các nhánh khác trong repo:**
  - `chore/env-setup` (PR #1 đang mở): Cấu hình `.agents/environment.json`.
  - `feat/firebase-analytics` (`9e51f32`, trên remote): Backend Firebase Firestore cho phase đo lường (giữ tách riêng, chưa merge vào `main`).
- **Thay đổi chính vừa bổ sung trong `index.html`:**
  - **Tủ sách châm ngôn (`bookshelf`):** Nâng cấp kệ sách gỗ nhiều màu trong `room_home`; tương tác mở modal rút ngẫu nhiên 1 câu châm ngôn trong `BOOK_QUOTES` (không lặp liên tiếp) kèm nút `📖 Mở trang khác` và tiếng lật trang.
  - **Tấm bảng Todolist của Nam (`todolist`):** Bảng ghim khung gỗ treo tường giữa bàn Nam và tủ sách; tương tác mở danh sách việc (`NAM_TODOS`) có thanh tiến độ hoàn thành (`3/6`) và nút `💪 Cổ vũ Nam!` (bắn tim trên đầu Nam).
  - **Kính thiên văn ngắm bầu trời sao (`#telescope-overlay`):** Kích vào kính thiên văn mở khung ngắm bầu trời đêm (`#sky-canvas` `320×240`) với dải ngân hà, pha trăng thật, 88 ngôi sao lấp lánh + sao 4 cánh, sao băng tự động và chạm trời / bấm `🌠 Sao băng` để gửi điều ước.
  - **Âm thanh nền thiên nhiên whitenoise (`AMBIENT` — 100% Web Audio API, mặc định TẮT):** Gồm 4 lớp tổng hợp: **🍃 Lá xào xạc** (pink-noise lọc bandpass quét LFO dịu), **🦗 Tiếng dế**, **🐸 Tiếng ếch** và **🐱 Mèo kêu**; tự bật mượt khi nhấn loa (`🔊`), tự dịu hơn khi vào trong phòng, kèm nút `🍃` (`#btn-ambient`) mở popover bật/tắt riêng từng âm thanh.

### Kết quả kiểm thử gần nhất
- **Cú pháp JS (`node --check`):** PASS.
- **Playwright (0 lỗi console / 0 pageerror):**
  - **Desktop (`1280×800`):** PASS — Tủ sách rút 2 câu châm ngôn khác nhau, bảng Todolist hiện đủ `6` việc (`3` hoàn thành) + cổ vũ Nam, kính thiên văn mở bầu trời sao (`639` pixel sáng sao/trăng) + sao băng, bộ âm thanh mặc định tắt và bật/tắt từng lớp trong `#ambient-pop` mượt mà.
  - **Mobile (`390×844`, Instagram IAB `390×680`, `375×667`, `360×740`):** PASS — HUD giữ gọn `71px` dù có thêm nút `🍃`, 0 tràn ngang, khung ngắm sao & bảng âm thanh vừa khít trong `390×680`.

### Việc kế tiếp (v1.4)
1. Thiết kế & triển khai 2 màn hình nội thất còn lại trong [`agents/visual-direction.md`](./visual-direction.md): `room_shop` (Quán nhỏ Góc yêu thích) và `room_secret` (Tầng hầm bí mật cảm hứng Ảnh 1).
2. Cập nhật link mạng xã hội, nội dung thật & danh sách `NAM_TODOS` của Nam trong `src/data/content.js`.
3. Khi chủ dự án yêu cầu nối Firebase, nối listener `farm:profile-saved` / `FarmProfileHook` với nhánh `feat/firebase-analytics`.

### Hướng dẫn nhanh cho hệ thống tiếp nhận
1. Đọc `AGENTS.md`, `agents/architecture.md` và `agents/visual-direction.md`.
2. Kiểm tra `git status` và `git branch -av` trước khi sửa.
3. Nếu cải tiến gameplay hoặc thêm màn hình, nhớ test lại cả `1280×800` và `390×844` (cùng `360×740`) rồi cập nhật mục **Trạng thái mới nhất** ở đầu file này.
