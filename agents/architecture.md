# Kiến trúc game v1.5 · Khu Vườn Của Nam

[Kiến trúc toàn hệ thống](../docs/architecture.md) mô tả frontend, API dự kiến, mô hình Firestore và chính sách IP. Tài liệu này tập trung vào mã game hiện tại và tọa độ tương tác.

[`index.html`](../index.html) tải CSS từ `styles/` và khởi chạy [`src/main.js`](../src/main.js). Mỗi khung hình gọi `updateGame` trong `src/game/update.js` rồi `renderGame` trong `src/render/render.js`. Xem [bảng tra cứu tệp theo chức năng](../README.md#chỉnh-sửa-theo-chức-năng).

## 1. Cấu trúc các lớp hiển thị & Đa màn hình (`currentScene`)

1. **Màn hình 0 — Loading Splash (`#loading-screen`)**
   - Chạy thanh tải pixel mượt (~0.9s, rút gọn còn ~0.14s khi `prefers-reduced-motion`).
   - Khách ghé lần đầu (`!progress.profileSaved`) chuyển sang **Màn hình 1 (Tạo nhân vật)**; khách quay lại vào thẳng khu vườn kèm lời chào bằng tên đã lưu.
2. **Màn hình 1 — Tùy chỉnh nhân vật & Để lại tên (`#setup-screen`)**
   - Tiêu đề `"Chào bạn đã đến với khu vườn của Nam"`, khung xem trước sống động `#preview-canvas` (`48×48` phóng 2×), nút xoay 4 hướng (`↻ Xoay`) & phối ngẫu nhiên (`🎲`).
   - Tùy chọn 4 nhóm trong `APPEARANCE_OPTIONS`: Mũ/Phụ kiện (`straw`, `beanie`, `headband`, `none`), 6 màu tóc, 4 tông da, 6 bộ trang phục.
   - Ô nhập tên `"Bạn muốn để lại tên gì?"` (`#visitor-name-input`, `font-size: 16px` chống zoom iOS/Instagram IAB) + nút `OK ▶`. Có thể mở lại bất cứ lúc nào từ ảnh đại diện trên HUD (`#btn-avatar`).
3. **Lớp nền bầu trời / phòng tối (`#bg-canvas`)**
   - Khi ở `outdoor_farm`: đọc `new Date()` qua `getTimeState()`, vẽ bầu trời 14 dải màu, mặt trời/pha trăng (`getLunarPhase()`), sao băng, mây trôi mượt, chim, núi đồi, cối xay gió, nhà xa và đom đóm đêm.
   - Khi ở `room_home`: tự chuyển sang nền tối ấm kiểu *Eastward* (`#0b0912` → `#181120`) kèm quầng sáng trung tâm và hạt bụi ấm.
4. **Lớp thế giới game (`#game`) — 2 cảnh chuyển mượt (`transitionToScene`)**
   - **`outdoor_farm` (`640 × 384 px`, lưới `20 × 12` ô `32px`):** Nền địa hình hữu cơ 16-bit (`mapCache`), sprite cache cây sồi/thông/bụi, Ao cá bờ đá cong (`POND_RIM_CACHE`), 5 công trình, 3 bé mèo Sữa / Mực / Husky, 3 bí mật, tia nắng xiên ngày & quầng đèn vàng đêm.
   - **`room_home` (`320 × 320 px` cutaway phòng khách top-down):** Offscreen cache `roomHomeCache` (tường sau xanh lá sage, sàn gỗ mật ong sọc dọc, hốc lối vào bên phải có thảm chevron & móc treo áo vàng, tủ sách đứng góc trái, cửa sổ có rèm, sofa 3 chỗ + đèn cây đứng + cụm tranh & Todolist, bể cá góc trên phải, thảm kem sọc tua rua, bàn làm việc và máy game thùng dọc tường trái, Tivi quay mặt về phía Sofa ở cạnh dưới kẹp giữa 2 chậu cây sứ trắng).
     - Mobile (`320×320`): khóa camera `(0, 0)` hiển thị trọn căn phòng 1:1.
     - Desktop (`640×384`): vẽ căn phòng căn giữa tại offset `(160, 32)` trên nền tối `#08070d`.
     - **Hoạt ảnh & ánh sáng động:** Tên người chơi (`getVisitorName()`) hiển thị trên đầu nhân vật ở cả 2 cảnh; NPC Nam (`namNpc`) tự đi theo người chơi trong phòng và sang ngồi cạnh trên sofa khi chơi cờ; bể cá 3 chú cá bơi + hạt thức ăn vàng rơi xuống nước khi cho ăn; TV hắt ánh sáng động lên thảm theo 3 kênh; cửa sổ đổi trời ngày/đêm.

### Quầy bar (`shop` → `#room_shop`) & Vườn đam mê (`crops` → `#passion`)

- `openBuildingDialog("shop")` ghi nhận lượt khám phá rồi mở `<dialog id="room_shop">` (canvas `320×160`, thực đơn 6 món, nhạc Giáng sinh 8-bit + đĩa lofi, khám phá đồ vật, hóa đơn 0đ PNG).
- `openBuildingDialog("crops")` ghi nhận lượt khám phá rồi mở `<dialog id="passion">` (canvas `240×184` với 5 luống cây + 1 chậu hạt giống cá nhân, 3 mini-game chụp ảnh Polaroid / vẽ biển pixel `8×8` / đi dạo 3 cung đường, lưu `nam_passion_garden_v1` và xuất ảnh/thẻ PNG qua `src/ui/png.js`).
- **Toàn bộ nội dung chỉnh sửa** của Quầy bar (`BAR_*`), Vườn đam mê (`GARDEN_*`), Phòng khách, Ngoại cảnh và Liên hệ đã gom tập trung về **`src/data/content.js`** (`src/data/bar.js` và `src/data/garden.js` đã được gộp và xóa). Các mảng nốt nhạc MIDI thô giữ gọn trong `src/data/christmas.js` (và được re-export từ `content.js`).
- Xem [lộ trình Firebase](../docs/firebase-roadmap.md) cho khách quen và hạt giống.

## 2. Tọa độ công trình & thực thể

### Ngoại cảnh (`outdoor_farm`)

| ID | Tên hiển thị | Ô `(tx, ty, tw, th)` | Va chạm | Điểm tương tác `(doorX, doorY)` | Vai trò |
|---|---|---|---:|---|---|
| `home` | Nhà của Nam | `2, 1, 4, 3` | Có | `128, 144` | Chặng 1: Cổng vào `room_home` gặp NPC Nam |
| `shop` | Quầy bar | `9, 1, 4, 3` | Có | `352, 144` | Chặng 2 · Gọi nước, trò chuyện, nghe đĩa nhạc, nhận hóa đơn 0đ PNG |
| `crops` | Vườn đam mê | `3, 7, 5, 3` | Không | `176, 206` | Chặng 3 · Tưới 5 luống cây, 3 mini-game, gieo hạt & nhận thẻ PNG |
| `board` | Bảng thông báo | `15, 2, 2, 2` | Có | `512, 144` | Chặng 4: Cột mốc cuộc sống |
| `mail` | Hộp thư | `16, 8, 1, 1` | Có | `528, 306` | Chặng 5: Link Instagram, Email (đã bỏ TikTok) |
| `pond` | Ao cá | `11, 6, 5, 3.5` | Theo đường bờ | `448, 190` hoặc hai ghế | Ngồi dưới ô, cho cá ăn hoặc thả sỏi |

### Trong phòng `room_home` (`ROOM_ACTORS`, tọa độ `320×320`)

| Thực thể | Tọa độ `(x, y)` | Tương tác |
|---|---|---|
| **NPC Nam** (`namNpc`) | Động (khi vào phòng `222, 188`) | Chủ động đi theo người chơi khắp phòng bằng breadcrumb (`36px`); trò chuyện chào bằng tên người chơi, đánh dấu góc `home` (`1/5`), sang ngồi cạnh trên Sofa khi chơi cờ |
| **Tủ sách châm ngôn** (`bookshelf`) | `(36, 112)` | Kệ sách đứng sát góc trái; mỗi lần tương tác rút ngẫu nhiên 1 câu châm ngôn trong `BOOK_QUOTES` kèm nút `📖 Mở trang khác` |
| **Cửa sổ & Kính thiên văn** (`telescope`) | `(78, 112)` | Đặt ngay sát khung cửa sổ; chia 2 chế độ theo thời gian thực qua `#telescope-overlay`: **ban ngày ngắm mặt trời lặn + gọi đàn chim chiều**, **ban đêm ngắm bầu trời sao + gọi sao băng** |
| **Bảng Todolist của Nam** (`todolist`) | `(157, 110)` | Treo gọn trên tường xanh sage phía trên Sofa; mở danh sách việc (`NAM_TODOS`) kèm thanh tiến độ và nút `💪 Cổ vũ Nam!` |
| **Sofa & Bàn trà cờ mini** (`sofa`) | `(152, 114)` | Ngồi xuống sofa cùng Nam (`seatedOnSofa = true`) và mở `#boardgame-overlay` chơi **♟️ Cờ Vua** (`src/game/chess.js`) hoặc **⭕ Cờ Caro** (`src/game/caro.js`) |
| **Bể cá thủy sinh** (`aquarium`) | `(233, 112)` | Chạm để **cho cá ăn**: thả hạt thức ăn vàng rơi trong bể, 3 chú cá bơi ùa lên mặt nước đớp mồi + bọt khí |
| **Máy chơi game thùng** (`arcade`) | `(58, 236)` | Thay đàn piano ở góc dưới trái; màn hình CRT chạy gạch pixel động + ánh sáng xanh tím; chạm mở `#arcade-overlay` chọn chơi **🧱 Tetris** (`src/game/tetris.js`) hoặc **🐹 Đập chuột** (`src/game/whack-mole.js`), lưu kỷ lục tại `nam_arcade_scores_v1` |
| **Màn hình Tivi** (`tv`) | `(153, 244)` | Đặt ở cạnh dưới quay mặt về Sofa (kẹp giữa 2 chậu cây); chạm để chuyển 3 kênh (`TV_CHANNELS`: T1 sắp thua CKTG, We Bare Bears, Vlog 1 triệu gói mè) & đổi màu ánh sáng hắt lên thảm |
| **Hốc cửa bên phải** (`exit`) | `(288, 192)` | Đi sang phải qua thảm chùi chân hoặc bấm `← Ra vườn` (`#scene-exit-btn`) để quay lại `outdoor_farm` tại `(128, 154)` |
| **Bàn làm việc** | Tường trái (tĩnh) | Đồ nội thất trang trí có màn hình code nhấp nháy nhẹ (có va chạm solid) |

### Thực thể phụ & Easter Eggs (`outdoor_farm`)
- **Ao cá** hoạt động ngay trong `outdoor_farm`. `src/data/world.js` định nghĩa đường bờ và hai ghế tại `(329, 200)`, `(361, 200)`. `src/game/pond.js` kiểm tra khoảng cách, quản lý tư thế ngồi và tối đa 32 hiệu ứng đồng thời trong `pondTosses`. `src/render/pond.js` vẽ cá, đường ném, hạt thức ăn và sóng nước. Mỗi lượt cho ăn hoặc ném sỏi tăng `pondCount` một lần, độc lập với 5 chặng.
- `src/ui/pond.js` hiện nút tròn B (`#btn-feed`) cạnh A (`#btn-action`) bên phải trên điện thoại. B cho cá ăn, A ném sỏi ngay cả khi có mèo đi ngang. Chạm vào mèo để vuốt ve. Cả hai nút nhận đa chạm qua `bindTouchAction` trong `src/game/controls.js`. Máy tính chỉ hiện lời nhắc `#pond-hint` ở góc dưới bên phải. Khi gần ao, F cho ăn và E ném sỏi. Nếu có thêm đối tượng ở gần, Space hoặc Enter tương tác với đối tượng đó. Chạm mặt nước để chọn điểm ném, chạm ghế hoặc ô để ngồi và di chuyển để đứng dậy.
- **4 bé mèo (`pets` — Sữa mèo mướp, Mực mèo đen, Husky mèo xám, Xám mèo vằn nâu):** mỗi bé có waypoint, giọng meo (`pitch`) và lời thoại riêng trong `PET_DIALOGS`; vuốt ve (bán kính `32px`, chọn bé gần nhất) → tim bay, âm thanh meo (nếu bật), đi theo người chơi `10s`. `pet` vẫn là alias của `pets[0]`.
- **3 Vật phẩm bí mật (`SECRETS`):** `clover` `(76, 332)`, `star` `(438, 344)`, `key` `(588, 162)` — tự nhặt khi đi ngang (`18px`) hoặc chạm/bấm `A` (`26px`).

- **Cổng "Ra về"** (`GATE` trong `world.js`): giữa mép nam, chỗ đứng `(308, 334)`.

## 3. Luồng hành trình, Điều hướng & Mini-Ending

1. **Quest Flow (`QUEST_ORDER`):** `["home", "shop", "crops", "board", "mail"]`.
   - `buildOutdoorWaypoints()` tự định tuyến qua các điểm trên hai lối đi ở `y = 171` và `y = 318` giúp chạm công trình không bị vướng ao cá hay hộp thư.
   - Bấm chặng tiếp theo hoặc lối tắt công trình ngoài trời khi đang trong `room_home` sẽ tự fade ra vườn rồi đi thẳng tới mục tiêu.
2. **Mini-Ending:** Đóng hộp thoại góc thứ `5/5` lần đầu → pháo hoa pixel + nhạc fanfare (nếu bật) + **Lá Thư Bí Mật Của Nam** chào đúng tên người chơi (kèm mật thư thưởng nếu đủ `3/3` bí mật).

## 4. Hợp đồng dữ liệu nội dung, Lưu trữ & Hook Firebase tương lai

- **Nội dung dễ cá nhân hóa** trong `src/data/content.js`: `D`, `PET_LINES`, `POND_QUOTES`, `POND_COPY`, `TELESCOPE_QUOTES`, `BOOK_QUOTES`, `NAM_TODOS`, `SECRETS`, `APPEARANCE_OPTIONS`, `NAM_APPEARANCE`.
- **Lưu trạng thái hồ sơ** (nhánh `main` dùng `localStorage`; nhánh `work` KHÔNG ghi `localStorage`, chỉ giữ trong RAM và phát `garden:state-sync`, `src/core/cache.js` tự xóa khóa cũ):
  - Key: `nam_garden_v2_state` (tự động migrate đọc lại từ `minh_farm_v1_1_state` nếu có, bọc `try/catch`).
  - Schema: `{ visited, secrets, seenWelcome, seenEnding, petCount, pondCount, visitorName, profileSaved, appearance: { hat, hair, skin, outfit } }`.
- **Hook sẵn sàng nối Firebase sau (`emitProfileSavedHook` — chưa gửi mạng trên `main`):**
  - Gán `window.NAM_GARDEN_PROFILE`, gọi `window.FarmProfileHook?.(payload)` và phát sự kiện `CustomEvent("farm:profile-saved", { detail: payload })` mỗi khi người chơi lưu/cập nhật tên & nhân vật.
- **Âm thanh (`SFX` & `AMBIENT`):**
  - Web Audio API 8-bit (`pick`, `page`, `wish`, `door`, `step`, `type`, `open`, `close`, `meow`, `plop`, `secret`, `fanfare`) kết hợp bộ âm thanh nền thiên nhiên tổng hợp (`AMBIENT`: tiếng lá xào xạc pink-noise LFO, tiếng dế, tiếng ếch, tiếng mèo kêu — tự dịu nhẹ hơn khi vào trong phòng).
  - **Mặc định TẮT** (`enabled = false`); bật/tắt chung bằng nút loa (`#btn-sound`) và tùy chỉnh từng lớp qua popover `#ambient-pop` (`🍃`).

## Kỷ niệm: Chiếc hộp đồ cũ, Cuộn phim, Căn phòng của những suy nghĩ

- **Khung chung:** `<dialog id="memories">` + `src/ui/memory-room.js` (cảnh canvas, vùng chạm là `<button>` thật, bảng chữ). Mỗi lúc chỉ mở được một tính năng.
- **Nhật ký chuyến ghé:** `src/core/journey.js` nghe sự kiện `garden:*`, chỉ nằm trong RAM. Điều riêng tư (lá Tarot, điều ước) đi qua `keepPrivate()`, **không bao giờ** đặt vào sự kiện.
- **Chiếc hộp:** `src/game/old-box.js` (`BOX_TRIGGERS`), vị trí ở `OLD_BOX_SPOTS` trong `world.js`. Thêm vị trí thì thêm câu chỉ chỗ trong `OLD_BOX_COPY.places`. Không tính vào 3 bí mật.
- **Cuộn phim:** `src/ui/farewell.js`, `src/render/farewell.js` (`SCENES`, `makeKeepsakePhoto`). Thêm một loại việc: nghe sự kiện trong `journey.js`, thêm vào `PRIORITY`, thêm câu ở `FAREWELL_COPY.moments` và một cảnh trong `SCENES`.
- **Phòng suy nghĩ:** `src/ui/thoughts.js`, nhạc ở `src/data/night-jazz.js`. Mở khi `nightFactor > 0.55` (khoảng 18h40 đến 6h10). Mỗi nhóm viết bao nhiêu câu cũng được.

## Đổi mùa

Công tắc duy nhất: `<html data-season="winter">` trong `index.html`. Đổi thành `green` để về mùa thường. Xem thử không cần sửa file: `?season=green` hoặc `?season=winter`.

- **JS:** `src/data/season.js` đọc thuộc tính đó ra hằng `WINTER`; các module vẽ, âm thanh và va chạm rẽ nhánh theo hằng này.
- **Chữ:** `content.js` là bản mùa đông và bản chung. `content-green.js` chỉ ghi câu khác đi, theo vị trí phần tử, nên thêm/xóa phần tử trong mảng của `content.js` phải sửa số bên đó. `tests/season.test.mjs` bắt chữ mùa đông còn sót.
- **CSS:** khai báo riêng từng mùa bọc trong `:where([data-season="..."])` để không tăng độ ưu tiên.
- **Phải sửa tay khi đổi mùa thật sự** (ứng dụng chat không chạy JS khi lấy bản xem trước): `theme-color`, `title`, `description`, `og:title`, `og:description`, `og:image` (`src/share/green.png`), `og:image:alt` và biểu tượng trong `index.html`.
