# Kiến trúc game v1.5 · Khu Vườn Của Nam

[Kiến trúc toàn hệ thống](../docs/architecture.md) mô tả frontend, API dự kiến, mô hình Firestore và chính sách IP. Tài liệu này tập trung vào mã game hiện tại và tọa độ tương tác.

[`index.html`](../index.html) tải CSS từ `styles/` và khởi chạy [`src/main.js`](../src/main.js). Khi đang chơi, mỗi nhịp màn hình gọi `updateGame` trong `src/game/update.js`. Hàm `activeMotion()` cho phép `renderGame` vẽ theo nhịp màn hình khi di chuyển, chuyển cảnh hoặc tương tác ngắn. Khi đứng nghỉ, bản đồ vẽ tối đa 30 lần/giây (15 nếu bật giảm chuyển động). Quầy bar, Vườn đam mê và Cuộn phim dùng `animateView` trong `src/core/frame-rate.js` để ngừng vẽ khi ẩn khung cảnh. Xem [bảng tra cứu tệp theo chức năng](../README.md#chỉnh-sửa-theo-chức-năng).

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
4. **Lớp thế giới game (`#game`) — 3 cảnh chuyển mượt (`transitionToScene`)**
   - **`outdoor_farm` (`640 × 384 px`, lưới `20 × 12` ô `32px`):** Nền địa hình hữu cơ 16-bit (`mapCache`), sprite cache cây sồi/thông/bụi, Ao cá bờ đá cong (`POND_RIM_CACHE`), 5 công trình, 3 bé mèo Sữa / Mực / Husky, 3 bí mật, tia nắng xiên ngày & quầng đèn vàng đêm.
   - **`room_home` (`320 × 320 px`, phòng lục giác):** Offscreen cache `roomHomeCache` (`src/render/room-art.js`: sàn gỗ, ba mảng tường sau, thảm, tranh, cửa ra ở cạnh dưới). Đồ vật vẽ ở `src/render/room-props.js`, mỗi món một hàm nhìn thẳng từ trước; `interior.js` vẽ lại chúng mỗi khung hình theo thứ tự `y` để người đứng sau bị che đúng.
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

### Trong phòng `room_home` (`ROOM_LAYOUT`, tọa độ `320×320`)

Sàn lục giác `ROOM_HEX`: `(84,98) (236,98) (310,194) (236,290) (84,290) (10,194)`, tường sau cao 68. **Muốn dời hay đổi cỡ món nào, sửa một dòng trong `ROOM_LAYOUT` / `ROOM_DECOR` (`src/data/world.js`)**: hình, va chạm, vùng chạm, tâm bấm A, ánh sáng và huy hiệu đều đọc từ đó. Hình cây, tivi... vẽ theo đúng cỡ `box`, nên đổi cỡ phải sửa cả hàm vẽ.

| Món | Khung hình `box` | Tâm bấm A · bán kính | Chỗ đứng | Việc |
| --- | --- | --- | --- | --- |
| Tivi `tv` | `126,62 → 186,114` | `156,114` · 34 | `156,126` | Đổi 3 kênh, hình thật trên màn hình (`CHANNELS` trong `room-props.js`, cùng thứ tự `TV_CHANNELS`) |
| Bàn làm việc `desk` | tường trái, cột 54–94 | `88,151` · 32 | `101,156` | Đêm mở Căn phòng của những suy nghĩ |
| Kính thiên văn `telescope` | `230,110 → 262,154` | `246,156` · 32 | `244,168` | Ngắm trời |
| Tủ sách `bookshelf` | tường trái, cột 18–45 | `42,192` · 34 | `50,196` | Châm ngôn |
| Bể cá `aquarium` | tường phải, cột 264–302 | `278,200` · 34 | `270,202` | Cho cá ăn (lòng kính: `ROOM_TANK`) |
| Máy game `arcade` | `194,58 → 222,116` | `208,118` · 34 | `208,128` | Tetris / Đập chuột |
| Bảng `todolist` | `228,214 → 256,256` | `242,258` · 32 | `236,268` | Todolist |
| Sofa `sofa` | `128,184 → 192,216` | `160,206` · 46 | `204,206` | Cờ cùng Nam; hai người ngồi quay lưng ở `148,194` và `172,194` |
| Cửa ra `exit` | `142,270 → 178,294` | `160,284` · 22 | `160,278` | Ra vườn (đi thẳng xuống qua thảm cũng ra) |

- **Tựa lưng vào tường chéo:** `leaning(tường, cột trái, cột phải, chiều cao, …)`. Hình vẽ phẳng như thường, `lean()` trong `room-props.js` tự xếp từng cột theo độ dốc của tường và thêm mặt trên, mặt hông; va chạm cũng tự tính theo. Tủ, máy lớn luôn phải áp lưng vào một trong ba mảng tường sau (chủ dự án yêu cầu); góc dưới phòng chỉ đặt cây, bảng đứng.
- **Chỉ trang trí:** ghế xoay, bàn trà, cây treo áo kèm ô; mùa thường có dương xỉ và trầu bà, mùa đông thay bằng lò sưởi và cây thông. Ổ mèo, giày, thảm, tranh không chắn đường.
- **NPC Nam** (`namNpc`): vào phòng đứng ở `196,240`, đi theo khách và chờ ở `NAM_HOST_SPOTS` (`src/game/update.js`).
- **Cần gạt:** `slideInRoom()` cho trượt dọc tường chéo và lách qua góc đồ vật; `ROOM_AISLES` là các điểm rẽ khi tự đi.
- **Mức phải giữ** (`tests/room.test.mjs`, cả hai mùa): sàn đi được từ 66%, tâm hai món cách nhau từ 50, vùng bấm A từ 1.000 điểm vuông (cửa ra 700), lối đi từ 36, hình không chồng nhau, vùng chạm từ 40 điểm, đồ lớn áp lưng vào tường.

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
- **Nhật ký chuyến ghé:** `src/core/journey.js` nghe sự kiện `garden:*`, chỉ nằm trong RAM. Điều ước đi qua `keepPrivate()`, **không bao giờ** đặt vào sự kiện. Lá Tarot cũng qua đó để làm cuộn phim, và từ `feat/activity` thì sự kiện `tarot-draw` kèm mã lá để lưu lịch sử.
- **Chiếc hộp:** `src/game/old-box.js` (`BOX_TRIGGERS`), vị trí ở `OLD_BOX_SPOTS` trong `world.js`. Thêm vị trí thì thêm câu chỉ chỗ trong `OLD_BOX_COPY.places`. Không tính vào 3 bí mật.
- **Cuộn phim:** `src/ui/farewell.js`, `src/render/farewell.js` (`SCENES`, `makeKeepsakePhoto`). Thêm một loại việc: nghe sự kiện trong `journey.js`, thêm vào `PRIORITY`, thêm câu ở `FAREWELL_COPY.moments` và một cảnh trong `SCENES`.
- **Cảnh phim theo đúng việc khách làm:** mục `corners` giữ thêm `corner` (góc ghé gần nhất), mục `secret` giữ `items` (mã món theo thứ tự nhặt). Thêm một công trình thì thêm khung nhìn ở `CORNER_VIEW` trong `src/render/farewell.js`.
- **Phòng suy nghĩ:** `src/ui/thoughts.js`, nhạc ở `src/data/night-jazz.js`. Mở khi `nightFactor > 0.55` (khoảng 18h40 đến 6h10). Mỗi nhóm viết bao nhiêu câu cũng được.

## Một người bạn mùa đông (chỉ khi `WINTER`)

Kịch bản: [`docs/nguoi-tuyet.md`](../docs/nguoi-tuyet.md). Mùa thường `SNOWMAN_COPY` là `null`, nên module nào đọc nó lúc nạp phải chịu được `null`.

| Tệp | Việc |
|---|---|
| `src/game/snowman.js` | Trạng thái `snowman = { draft, done, peeked }`, luật lăn, dựng, tên, chốt, chọn câu thoại. Hàm thuần, thử được bằng Node. **Mọi con số chỉnh cảm giác chơi ở `SNOW_TUNE`** |
| `src/game/snow-yard.js` | Phần chạy theo khung hình: vào, rời sân, đẩy quả cầu, thả quả; Nam ló ra và Nam đi về |
| `src/ui/yard-hud.js` | Lớp chữ, nút trên sân (`#yard-hud` trong `index.html`), gồm nút Bỏ qua lúc chuyển cảnh |
| `src/ui/snowman.js` | Lời mời, khung trang trí → tên → tim → chuyện → ảnh (một `openMemoryRoom` duy nhất), trò chuyện |
| `src/game/cat-visit.js` | Mèo ghé chơi với bạn tuyết: mời, đi tới, dáng chơi, ra về. Chỗ đứng ở `SNOW_SPOT.visit`, các con số ở `TUNE` đầu tệp |
| `src/render/snowman.js` | Hình người tuyết hai cỡ (`drawFriend`, `drawFriendSmall`), quả tuyết ném (`tossPose`, `drawToss`), cảnh gần `drawSnowScene` |
| `src/render/snow-sky.js` | Vẽ ba phông ngày, hoàng hôn, đêm (`LOOKS`), dải sao và cực quang, rồi trộn theo giờ. Sân dùng `getTimeState()`, ảnh kỷ niệm và Cuộn phim dùng `timeStateAt(at)` từ `sky.js`. Đổi `SKY_STOPS` mùa đông thì xem lại `duskAt` |
| `src/render/snow-yard.js` | Vẽ sân theo từng bước, màn tuyết `drawSnowCurtain`, phần quanh cây thông |
| `src/render/snow-intro.js` | Vẽ sao bay, dấu chân, tuyết bật lên, quả cầu và hai người trong đoạn mở đầu |

- **Các bước của bản nháp:** `roll → stack → decorate → name → heart`. Tim đầy thì `completeSnowman()` chuyển `draft` thành `done` đúng một lần và phát `garden:snowman-complete` với `{ look, lean }`. **Tên bạn tuyết không bao giờ nằm trong sự kiện.**
- **Sau khi đã xong:** `wearLook()` thay diện mạo của `done` tại chỗ, `finishRestyle()` phát `garden:snowman-restyle`. Nặn bạn mới thì `draft` và `done` **cùng tồn tại**; đừng suy ra "đã xong" từ `snowman.done`, trong khung nặn hãy dùng biến `finished`.
- **Cảnh `snow_yard`:** khung chơi `320×320` (`SNOW_YARD`) nằm giữa ở mọi máy, máy tính vẽ thêm cảnh hai bên. Mèo, ao, hộp đồ cũ, phím `1–5`, ảnh đại diện và nút tiến độ đều nghỉ trong lúc này. Đang ở cảnh khác vườn thì so với `"outdoor_farm"`, đừng so với `"room_home"`.
- **Màn tuyết** dùng `sceneFade` để khóa thao tác trong lúc chuyển cảnh. Lần vào đầu có thêm `snow.intro` đếm giây ở pha `intro` sau `out → in`. `updateSnowIntro` phát tiếng và hiện lời theo các mốc `SNOW_TUNE.intro`. Bỏ qua, Esc và kết thúc tự nhiên đều gọi `endTransition()`. Nặn tiếp bỏ qua pha này. Giảm chuyển động chỉ dùng một nhịp mờ ngắn.
- **Trong vườn** (`SNOW_SPOT`): đứng trong 22 điểm quanh `(240,122)` hoặc `(274,128)` thì nút A chọn cây hoặc bạn tuyết trước mèo. Vùng chạm cũng xét trước Quầy bar và mèo. Đế bạn tuyết chỉ chặn đường khi đã nặn xong.
- **Khung `openMemoryRoom`** có thêm `exitOnly` (chỉ đóng bằng nút hoặc Esc) và `exitLabel`.

## Nhìn gần ở Quầy bar, xe tuần lộc, đồ nhỏ trong nhà

- **Cận cảnh quầy:** `src/render/bar-closeups.js` vẽ ảnh, sổ tay, cửa sổ, radio trên chính canvas của quầy. `look()` trong `src/ui/bar.js` bật, `screen()` tự tắt. Cửa sổ theo giờ thật, mùa và pha trăng.
- **Âm thanh:** `src/core/audio.js` (bộ trộn, `SFX`, `AMBIENT`), `foley.js` (từng tiếng động), `noise-layers.js` (2 lớp tiếng nền đều: gió hàng cây, tiếng ù), `src/game/garden-sounds.js` (mèo, cá, cú/chim, cây thông theo chỗ khách đứng; giãn cách ở `GAPS`). Nút nào không có tiếng riêng thì tự kêu `SFX.tap` (`src/ui/sound-controls.js`).
- **Ông già Noel bay ngang vườn:** `src/game/santa.js` (khi nào bay, từng nhịp; số chỉnh ở `SANTA_TUNE`), `santa-wishes.js` (khung giờ và rút lời chúc, hàm thuần), `src/render/santa.js`, `src/ui/santa.js` (thiệp), `src/core/santa-music.js`. Chữ ở `SANTA_COPY`. Xem thử: `?santa=1`.
- **Xe tuần lộc:** `src/render/sleigh.js`, dùng ở kính thiên văn (`callSleigh`) và Cuộn phim. Câu nhắc tới xe nằm ở vị trí `SLEIGH_LINE` trong `content.js`.
- **Đồ nhỏ trong nhà:** `ROOM_TOYS` (`world.js`), `ROOM_TOY_LINES` (`content.js`), `playToy()` (`interactions.js`). Ba bức tranh chỉ chạm hoặc bấm chuột, không giành nút A.
- **Tủ sách:** `BOOK_QUOTES` là câu trích từ sách có thật `{ text, book, author, at, from }`. Chỉ thêm câu đã đối chiếu được nguồn; có `from` nghĩa là câu tự dịch, thẻ sẽ ghi "dịch từ tiếng…". `nextBookQuote()` đi hết tủ rồi mới xáo lại.
- **Pha trăng:** `moonLit()` trong `sky.js` dùng chung cho trời ngoài vườn, kính thiên văn và cửa sổ quầy.

## Đổi mùa

Công tắc duy nhất: `<html data-season="winter">` trong `index.html`. Đổi thành `green` để về mùa thường. Xem thử không cần sửa file: `?season=green` hoặc `?season=winter`.

- **JS:** `src/data/season.js` đọc thuộc tính đó ra hằng `WINTER`; các module vẽ, âm thanh và va chạm rẽ nhánh theo hằng này.
- **Chữ:** `content.js` là bản mùa đông và bản chung. `content-green.js` chỉ ghi câu khác đi, theo vị trí phần tử, nên thêm/xóa phần tử trong mảng của `content.js` phải sửa số bên đó. `tests/season.test.mjs` bắt chữ mùa đông còn sót.
- **CSS:** khai báo riêng từng mùa bọc trong `:where([data-season="..."])` để không tăng độ ưu tiên.
- **Phải sửa tay khi đổi mùa thật sự** (ứng dụng chat không chạy JS khi lấy bản xem trước): `theme-color`, `title`, `description`, `og:title`, `og:description`, `og:image` (`src/share/green.png`), `og:image:alt` và biểu tượng trong `index.html`.
