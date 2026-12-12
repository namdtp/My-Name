# Kiến Trúc Kỹ Thuật — Nông Trại Của Minh (v1.1)

Toàn bộ ứng dụng nằm trong một file duy nhất: [`index.html`](../index.html) (HTML + CSS + JS inline, zero build, không ảnh ngoài).

## 1. Cấu trúc các lớp hiển thị

1. **Lớp nền bầu trời & thiên nhiên (`#bg-canvas`)**
   - Đọc thời gian thực `new Date()` qua `getTimeState()`.
   - Vẽ gradient pixel 14 dải màu nội suy qua 11 mốc giờ trong `SKY_STOPS`.
   - Mặt trời (`05:30–18:30`), mặt trăng (`18:00–06:00`) tính pha trăng gần đúng qua `getLunarPhase()`, sao lấp lánh, sao băng, mây trôi, chim ban ngày, núi, đồi, hàng thông, cối xay gió xoay, nhà xa tự bật đèn khi tối, hàng rào tiền cảnh và đom đóm đêm.
2. **Lớp bản đồ nông trại (`#game`)**
   - Thế giới logic: `640 × 384 px` (lưới `20 × 12` ô, mỗi ô `32 × 32 px`).
   - Nền tĩnh (cỏ hai sắc, bụi cỏ, hoa dại, đường đất, hàng rào trên, biển chỉ đường) được cache 1 lần vào offscreen canvas `mapCache` (`buildStaticMap()`).
   - Ánh sáng bản đồ (`ts.ambient`), phản chiếu mặt ao sen, cửa sổ sáng vàng và đom đóm quanh ao/vườn đồng bộ theo thời gian thực.
   - Thứ tự vẽ theo trục `y` (Y-sorting) cho công trình rắn, cây cối, 3 vật phẩm bí mật, Mèo Mướp và nhân vật người chơi.

## 2. Tọa độ công trình & thực thể trên bản đồ

| ID | Tên hiển thị | Ô `(tx, ty, tw, th)` | Va chạm | Điểm tương tác `(doorX, doorY)` | Vai trò |
|---|---|---|---:|---|---|
| `home` | Nhà của Minh | `2, 1, 4, 3` | Có | `128, 144` | Chặng 1: Giới thiệu bản thân |
| `shop` | Góc yêu thích | `9, 1, 4, 3` | Có | `352, 144` | Chặng 2: Đang nghe, chơi, món ăn |
| `crops` | Vườn đam mê | `3, 7, 5, 3` | Không | `176, 206` | Chặng 3: Sở thích + thang mức độ 5 ô |
| `board` | Bảng thông báo | `15, 2, 2, 2` | Có | `512, 144` | Chặng 4: Cột mốc cuộc sống |
| `mail` | Hộp thư | `16, 8, 1, 1` | Có | `528, 306` | Chặng 5: Link Instagram, TikTok, Email |
| `pond` | Ao sen | `12, 7, 4, 3` | Có | `448, 214` | Tương tác ném sỏi tạo sóng + quote theo khung giờ |

### Thực thể phụ & Easter Eggs
- **Mèo Mướp (`pet`):** NPC đi dạo dọc đường đất, vuốt ve (bán kính `32px`) → tim bay, âm thanh meo (nếu bật), xoay vòng `PET_LINES` và đi theo người chơi `10s`.
- **3 Vật phẩm bí mật (`SECRETS`):**
  - `clover` (🍀 Cỏ bốn lá) tại `(76, 332)`
  - `star` (⭐ Hạt sao rơi) tại `(438, 344)`
  - `key` (🔑 Chìa khóa đồng) tại `(588, 162)`
  - Tự động nhặt khi đi ngang qua (bán kính `18px`) hoặc chạm trực tiếp / bấm `A` (bán kính `26px`).

## 3. Luồng hành trình & Trạng thái (Game Journey)

1. **Onboarding:** Lần đầu mở trang (`!progress.seenWelcome`) hiện `openWelcomeDialog()` chào theo khung giờ thật + hướng dẫn 3 bước.
2. **Quest Flow (`QUEST_ORDER`):** `["home", "shop", "crops", "board", "mail"]`.
   - Không khóa cứng thứ tự; `getNextQuestId()` luôn trả về góc đầu tiên chưa ghé trong `QUEST_ORDER`.
   - Công trình mục tiêu hiện dấu `!` vàng nổi bật; mobile `320×320` vẽ thêm mũi tên la bàn ở rìa canvas nếu mục tiêu nằm ngoài khung nhìn.
   - Cuối mỗi hộp thoại công trình có hộp `Chặng tiếp theo` + nút tự dẫn nhân vật đi (`walkToBuilding()`).
3. **Mini-Ending:** Ngay khi đóng hộp thoại của góc thứ `5/5` lần đầu (`!progress.seenEnding`), `triggerMiniEnding()` bắn pháo hoa pixel (`launchCelebrationFireworks()`), phát nhạc fanfare 8-bit (nếu bật) và mở `openEndingDialog()` (**Lá Thư Bí Mật Của Minh**). Nếu tìm đủ `3/3` bí mật, mở thêm đoạn mật thư thưởng.

## 4. Hợp đồng dữ liệu nội dung & Lưu trữ

- **Nội dung dễ chỉnh sửa** ở đầu thẻ `<script>` trong `index.html`:
  - `D`: `{ home, shop, crops, board, mail }` với các thuộc tính `{ name, por, title, clue, html }`.
  - Các class CSS hỗ trợ trong `D.*.html`: `.tw` (typewriter), `.item`, `h3`, `small`, `.tag`, `.pips > i.f`, `.row`, `.btn`, `.btn-primary`.
  - `PET_LINES`, `POND_QUOTES`, `SECRETS`.
- **Lưu trạng thái `localStorage`:**
  - Key: `minh_farm_v1_1_state` (luôn bọc `try/catch`).
  - Schema: `{ visited: string[], secrets: string[], seenWelcome: boolean, seenEnding: boolean, petCount: number, pondCount: number }`.
- **Âm thanh (`SFX`):** Web Audio API tổng hợp 8-bit (`step`, `type`, `open`, `close`, `meow`, `plop`, `secret`, `fanfare`), **mặc định tắt** (`enabled = false`).
