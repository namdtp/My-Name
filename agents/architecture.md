# Kiến Trúc Kỹ Thuật — Khu Vườn Của Nam (v1.3.1)

[`index.html`](../index.html) tải CSS từ `styles/` và khởi chạy [`src/main.js`](../src/main.js). Mỗi khung hình gọi `updateGame` trong `src/game/update.js` rồi `renderGame` trong `src/render/render.js`. Xem [bảng tra cứu tệp theo chức năng](../README.md#chỉnh-sửa-theo-chức-năng).

## 1. Cấu trúc các lớp hiển thị & Đa màn hình (`currentScene`)

1. **Màn hình 0 — Loading Splash (`#loading-screen`)**
   - Chạy thanh tải pixel mượt (~0.9s, rút gọn còn ~0.14s khi `prefers-reduced-motion`).
   - Khách ghé lần đầu (`!progress.profileSaved`) chuyển sang **Màn hình 1 (Tạo nhân vật)**; khách quay lại vào thẳng khu vườn kèm lời chào bằng tên đã lưu.
2. **Màn hình 1 — Tùy chỉnh nhân vật & Để lại tên (`#setup-screen`)**
   - Tiêu đề `"Chào bạn đã đến với khu vườn của Nam"`, khung xem trước sống động `#preview-canvas` (`48×48` phóng 2×), nút xoay 4 hướng (`↻ Xoay`) & phối ngẫu nhiên (`🎲`).
   - Tùy chọn 4 nhóm trong `APPEARANCE_OPTIONS`: Mũ/Phụ kiện (`straw`, `beanie`, `headband`, `none`), 6 màu tóc, 4 tông da, 6 bộ trang phục.
   - Ô nhập tên `"Bạn muốn để lại tên gì?"` (`#visitor-name-input`, `font-size: 16px` chống zoom iOS/Instagram IAB) + nút `OK ▶`. Có thể mở lại bất cứ lúc nào từ ảnh đại diện trên HUD (`#btn-avatar`) hoặc gương đứng trong nhà Nam.
3. **Lớp nền bầu trời / phòng tối (`#bg-canvas`)**
   - Khi ở `outdoor_farm`: đọc `new Date()` qua `getTimeState()`, vẽ bầu trời 14 dải màu, mặt trời/pha trăng (`getLunarPhase()`), sao băng, mây trôi mượt, chim, núi đồi, cối xay gió, nhà xa và đom đóm đêm.
   - Khi ở `room_home`: tự chuyển sang nền tối ấm kiểu *Eastward* (`#0b0912` → `#181120`) kèm quầng sáng trung tâm và hạt bụi ấm.
4. **Lớp thế giới game (`#game`) — 2 cảnh chuyển mượt (`transitionToScene`)**
   - **`outdoor_farm` (`640 × 384 px`, lưới `20 × 12` ô `32px`):** Nền địa hình hữu cơ 16-bit (`mapCache`), sprite cache cây sồi/thông/bụi, Ao sen bờ đá cong (`POND_RIM_CACHE`), 5 công trình, Mèo Mướp, 3 bí mật, tia nắng xiên ngày & quầng đèn vàng đêm.
   - **`room_home` (`320 × 320 px` cutaway gọn gàng, ấm cúng):** Offscreen cache `roomHomeCache` (mái gỗ xiên, tường kem sạch + lam gỗ, đèn tường ấm, sàn gỗ mật ong, thảm xanh bạc hà & thảm đàn, bàn làm việc gọn, cửa sổ có rèm, tủ sách, bể cá, đàn piano gỗ, sofa 2 chỗ, màn hình tivi trên kệ gỗ, cửa gạch nắng phía dưới).
     - Mobile (`320×320`): khóa camera `(0, 0)` hiển thị trọn căn phòng 1:1.
     - Desktop (`640×384`): vẽ căn phòng căn giữa tại offset `(160, 32)` trên nền tối `#0b0912`.
     - **Hoạt ảnh & ánh sáng động:** Cửa sổ đổi cảnh trời theo giờ thật + lá vườn đung đưa (ngày) ↔ trời sao/trăng khuyết (đêm); kính thiên văn đặt ngay sát cửa sổ; bể cá 3 chú cá bơi + bọt khí; tivi chuyển 3 kênh pixel động; nhân vật và Nam cùng ngồi trên sofa khi chơi cờ.

## 2. Tọa độ công trình & thực thể

### Ngoại cảnh (`outdoor_farm`)

| ID | Tên hiển thị | Ô `(tx, ty, tw, th)` | Va chạm | Điểm tương tác `(doorX, doorY)` | Vai trò |
|---|---|---|---:|---|---|
| `home` | Nhà của Nam | `2, 1, 4, 3` | Có | `128, 144` | Chặng 1: Cổng vào `room_home` gặp NPC Nam |
| `shop` | Góc yêu thích | `9, 1, 4, 3` | Có | `352, 144` | Chặng 2: Đang nghe, chơi, món ăn |
| `crops` | Vườn đam mê | `3, 7, 5, 3` | Không | `176, 206` | Chặng 3: Sở thích + thang mức độ 5 ô |
| `board` | Bảng thông báo | `15, 2, 2, 2` | Có | `512, 144` | Chặng 4: Cột mốc cuộc sống |
| `mail` | Hộp thư | `16, 8, 1, 1` | Có | `528, 306` | Chặng 5: Link Instagram, TikTok, Email |
| `pond` | Ao sen | `12, 7, 4, 3` | Có | `448, 214` | Tương tác ném sỏi tạo sóng + quote theo khung giờ |

### Trong phòng `room_home` (`ROOM_ACTORS`, tọa độ `320×320`)

| Thực thể | Tọa độ `(x, y)` | Tương tác |
|---|---|---|
| **NPC Nam & Bàn làm việc** (`nam`) | `(86, 138)` | Ngồi bàn làm việc, tự quay mặt khi lại gần; trò chuyện chào bằng tên người chơi, đánh dấu góc `home` (`1/5`). Khi người chơi ngồi sofa, Nam sang ngồi cạnh chơi cờ |
| **Bảng Todolist của Nam** (`todolist`) | `(57, 118)` | Bảng ghim treo trên tường cạnh bàn làm việc; mở danh sách việc (`NAM_TODOS`) kèm thanh tiến độ và nút `💪 Cổ vũ Nam!` |
| **Cửa sổ & Kính thiên văn** (`telescope`) | `(142, 128)` | Đặt ngay sát khung cửa sổ trung tâm; mở khung ngắm bầu trời đêm `#telescope-overlay` (`#sky-canvas` `320×240`) với dải ngân hà, pha trăng thật, 88 ngôi sao và gọi sao băng |
| **Tủ sách châm ngôn** (`bookshelf`) | `(197, 128)` | Kệ sách gỗ gọn gàng; mỗi lần tương tác rút ngẫu nhiên 1 câu châm ngôn trong `BOOK_QUOTES` kèm nút `📖 Mở trang khác` |
| **Bể cá thủy sinh** (`aquarium`) | `(251, 128)` | Bể cá phát sáng có 3 chú cá bơi & bọt khí; chạm để ngắm và rắc thức ăn làm cá bơi ùa lên |
| **Đàn Piano gỗ** (`piano`) | `(68, 210)` | Đàn đứng có phím trắng/đen và ghế đàn; mở đàn mini 8 phím (`Đô–Đô'`) để bấm chơi nhạc hoặc nghe khúc dạo |
| **Sofa & Bàn cờ mini** (`sofa`) | `(171, 196)` | Ngồi xuống sofa cùng Nam (`seatedOnSofa = true`) và mở `#boardgame-overlay` chơi **♟️ Cờ Vua** (`src/game/chess.js`) hoặc **⭕ Cờ Caro** (`src/game/caro.js`) |
| **Màn hình Tivi** (`tv`) | `(250, 204)` | TV màn rộng trên kệ gỗ; chạm để chuyển 3 kênh pixel động (`TV_CHANNELS`) |
| **Cửa gỗ lát gạch** (`exit`) | `(160, 274)` | Đi thẳng xuống hoặc bấm nút `← Ra vườn` (`#scene-exit-btn`) để quay lại `outdoor_farm` tại `(128, 154)` |

### Thực thể phụ & Easter Eggs (`outdoor_farm`)
- **Mèo Mướp (`pet`):** NPC đi dạo dọc đường đất, vuốt ve (bán kính `32px`) → tim bay, âm thanh meo (nếu bật), xoay vòng `PET_LINES` và đi theo người chơi `10s`.
- **3 Vật phẩm bí mật (`SECRETS`):** `clover` `(76, 332)`, `star` `(438, 344)`, `key` `(588, 162)` — tự nhặt khi đi ngang (`18px`) hoặc chạm/bấm `A` (`26px`).

## 3. Luồng hành trình, Điều hướng & Mini-Ending

1. **Quest Flow (`QUEST_ORDER`):** `["home", "shop", "crops", "board", "mail"]`.
   - `buildOutdoorWaypoints()` tự định tuyến qua các trục đường trống `(292, 160)`, `(566, 160)`, `(566, 306)` giúp bấm lối tắt mobile / chạm công trình không bị vướng ao sen hay hộp thư.
   - Bấm chặng tiếp theo hoặc lối tắt công trình ngoài trời khi đang trong `room_home` sẽ tự fade ra vườn rồi đi thẳng tới mục tiêu.
2. **Mini-Ending:** Đóng hộp thoại góc thứ `5/5` lần đầu → pháo hoa pixel + nhạc fanfare (nếu bật) + **Lá Thư Bí Mật Của Nam** chào đúng tên người chơi (kèm mật thư thưởng nếu đủ `3/3` bí mật).

## 4. Hợp đồng dữ liệu nội dung, Lưu trữ & Hook Firebase tương lai

- **Nội dung dễ cá nhân hóa** trong `src/data/content.js`: `D`, `PET_LINES`, `POND_QUOTES`, `TELESCOPE_QUOTES`, `BOOK_QUOTES`, `NAM_TODOS`, `SECRETS`, `APPEARANCE_OPTIONS`, `NAM_APPEARANCE`.
- **Lưu trạng thái `localStorage`:**
  - Key: `nam_garden_v2_state` (tự động migrate đọc lại từ `minh_farm_v1_1_state` nếu có, bọc `try/catch`).
  - Schema: `{ visited, secrets, seenWelcome, seenEnding, petCount, pondCount, visitorName, profileSaved, appearance: { hat, hair, skin, outfit } }`.
- **Hook sẵn sàng nối Firebase sau (`emitProfileSavedHook` — chưa gửi mạng trên `main`):**
  - Gán `window.NAM_GARDEN_PROFILE`, gọi `window.FarmProfileHook?.(payload)` và phát sự kiện `CustomEvent("farm:profile-saved", { detail: payload })` mỗi khi người chơi lưu/cập nhật tên & nhân vật.
- **Âm thanh (`SFX` & `AMBIENT`):**
  - Web Audio API 8-bit (`pick`, `page`, `wish`, `door`, `step`, `type`, `open`, `close`, `meow`, `plop`, `secret`, `fanfare`) kết hợp bộ âm thanh nền thiên nhiên tổng hợp (`AMBIENT`: tiếng lá xào xạc pink-noise LFO, tiếng dế, tiếng ếch, tiếng mèo kêu — tự dịu nhẹ hơn khi vào trong phòng).
  - **Mặc định TẮT** (`enabled = false`); bật/tắt chung bằng nút loa (`#btn-sound`) và tùy chỉnh từng lớp qua popover `#ambient-pop` (`🍃`).

