# Khu Vườn Của Nam · Sơ đồ trang và luồng tương tác

Bản v1.5 · Đối chiếu với [`3c82e55`](https://github.com/namdtp/My-Name/tree/3c82e55) trên `main` và `work` ngày 13/12/2026 · [Hướng dẫn Vercel](./vercel.md)

Trang có **một đường dẫn `/`**. [index.html](../index.html) nạp [src/main.js](../src/main.js). Hai cảnh trên canvas là khu vườn ngoài trời và phòng khách. Quầy bar, Vườn đam mê và các nội dung khác mở trong giao diện của trang. Các tên như `home`, `shop` là mã tiến độ nội bộ.

## 1. Bản đồ chức năng

```mermaid
flowchart LR
    URL["/ · Hồ sơ"] --> Farm["Bản đồ"]
    Farm --> Main["5 góc tính tiến độ"]
    Farm --> Side["Khám phá tự do"]
    Farm --> Hud["Điều khiển và hồ sơ"]
    Main --> A["1 · Nhà của Nam"]
    Main --> B["2 · Quầy bar"]
    Main --> C["3 · Vườn đam mê"]
    Main --> D["4 · Bảng thông báo"]
    Main --> E["5 · Hộp thư"]
    Side --> S["Ao cá · 3 mèo · 3 bí mật"]
    Hud --> H["Ngoại hình · Loa · Tiến độ"]
    Main -->|Đóng góc thứ năm| Letter["Lá Thư Bí Mật"]
```

Các phím 1–5 là lối tắt trên máy tính. Có thể ghé các góc theo thứ tự bất kỳ. Nút **Đi tới** chọn góc đầu tiên còn thiếu theo thứ tự [QUEST_ORDER](../src/data/content.js). Chạm vào bản đồ để nhân vật đi tới đích, hoặc dùng joystick trên điện thoại và WASD/phím mũi tên trên máy tính.

## 2. Khởi động, hồ sơ và điều khiển

```mermaid
flowchart TD
    Start["Tải trang"] --> Read{"Có hồ sơ?"}
    Read -->|Có| Map["Vào vườn"]
    Read -->|Chưa| Pick["Mũ, tóc, da, quần áo và tên"]
    Pick --> Save["Lưu trên trình duyệt"]
    Save --> Map
    Map -->|Chạm ảnh đại diện| Edit["Sửa nhân vật"]
    Edit -->|Lưu| Save
    Edit -->|Hủy| Map
```

Tên dài tối đa 24 ký tự. Nếu để trống, lời thoại gọi người chơi là “bạn”. Loa bật sẵn, kêu từ cú chạm đầu tiên. Nút tiến độ gợi ý góc chưa ghé và mở lại thư sau khi đủ 5/5.

Nguồn · [Tạo nhân vật](../src/ui/customizer.js) · [Hồ sơ](../src/core/profile.js) · [Điều khiển](../src/game/input.js)

## 3. Nhà của Nam · phím 1

```mermaid
flowchart LR
    Room["Phòng khách"]
    Room -->|Chọn Nam| Talk["Trò chuyện"]
    Talk --> Mark["Ghi nhận home"]
    Room --> Sofa["Sofa"]
    Sofa --> Board["Cờ vua hoặc Caro với Nam"]
    Room --> Arcade["Máy game"]
    Arcade --> Games["Tetris hoặc Đập chuột"]
    Games --> Score["Lưu kỷ lục trên máy"]
    Room --> Read["Tủ sách · Todolist"]
    Room --> View["Kính thiên văn"]
    Room --> Play["TV 3 kênh · Bể cá"]
    Room --> Exit["Cửa ra vườn"]
```

**Vào nhà chưa tính điểm.** Chỉ khi mở lời chào của Nam, `openBuildingDialog("home")` mới ghi nhận lượt ghé. Chạm Nam hoặc bấm 1 lần nữa trong phòng để trò chuyện. Bể cá cho phép cho cá ăn và kính thiên văn đổi cảnh theo giờ.

Nguồn · [Chuyển cảnh](../src/game/scene.js) · [Tương tác](../src/game/interactions.js) · [Sofa](../src/ui/board-games.js) · [Máy game](../src/ui/arcade.js) · [Kính thiên văn](../src/ui/telescope.js)

## 4. Quầy bar · phím 2

```mermaid
flowchart TD
    Open["Mở quầy · ghi nhận shop"] --> Sit["Ngồi xuống"]
    Sit --> Mood["Chọn 1 trong 4 tâm trạng"]
    Mood --> Menu["Gợi ý món · tự chọn trong 6 món"]
    Menu --> Mix["Pha chế hoặc nhận ly ngay"]
    Mix --> Story["Nghe chuyện và chọn câu trả lời"]
    Story -->|Kể thêm| Topics["Chọn chủ đề"]
    Topics --> Story
    Story --> Tarot["Bốc Tarot · 22 lá"]
    Tarot -->|Đã có ly| Bill
    Tarot --> Card["Đọc thông điệp · lưu ảnh"]
    Mix -->|Đã có ly| Bill["Hóa đơn 0đ"]
    Bill --> PNG["Lưu hoặc chia sẻ PNG"]
    Bill -->|Ngồi thêm| Topics
    Bill --> Tarot
    Bill -->|Còn góc chưa ghé| Next["Đi tới góc tiếp theo"]
    Open --> Objects["Khám phá đồ vật, nghe đĩa, nhìn ra cửa sổ"]
    Open -->|Rời quầy| Back["Trở về vườn"]
```

Sáu lựa chọn gồm Cà phê sữa đá, Matcha đá, Soda cam, Chocolate nóng, Mocktail tím và Nam chọn cho bạn. Lựa chọn cuối lấy ngẫu nhiên một câu chuyện. Âm nhạc, Tarot và hóa đơn đều tùy chọn. Người chơi có thể rời quầy trước khi gọi món.

Nguồn · [Trạng thái quầy](../src/ui/bar.js) · [Hóa đơn](../src/ui/receipt.js) · [Tarot](../src/render/tarot.js) · [Chia sẻ ảnh](../src/ui/png.js)

## 5. Vườn đam mê · phím 3

```mermaid
flowchart LR
    Open["Ghi nhận crops"] --> Pick["Chọn luống"]
    Pick -->|Tưới lần đầu| Story["Chuyện của cây"]
    Pick -->|Đã tưới| Story
    Story --> A["Hướng dương → Chụp Polaroid"]
    Story --> B["Tulip → Vẽ biển pixel 8×8"]
    Story --> C["Bạc hà → 3 cung đường"]
    Story --> D["Xương rồng → Dựng cây"]
    Story --> E["Anh đào → Mở 3 nụ hoa"]
    Open --> Seed["Chậu thứ 6 · hạt cá nhân"]
    Open --> Extras["Cây lớn, nấm, ong, mèo và bướm"]
    Open --> Exit["Đi tiếp hoặc về bản đồ"]
```

**Số cây đã tưới và số góc đã ghé là hai bộ đếm riêng.** Có thể mở lại từng luống từ Nhật ký. Mở khu vườn đã tính một góc, kể cả khi chưa tưới cây nào.

### Hạt giống cá nhân

```mermaid
flowchart TD
    Pot["Chậu thứ 6"] --> Has{"Đã có hạt?"}
    Has -->|Chưa| Type["Chọn loại hạt"]
    Type --> Text["Viết lời nhắn từ 1 đến 80 ký tự"]
    Text --> Sow["Gieo hạt"]
    Sow -->|Tưới nước| Save["Lưu hạt"]
    Sow -->|Hủy| Back["Về vườn"]
    Save --> Card["Thẻ hạt giống"]
    Has -->|Có| Card
    Card --> Image["Lưu hoặc chia sẻ PNG"]
    Card --> Delete["Xác nhận xóa trên máy"]
    Delete --> Pot
```

Nguồn · [Màn hình vườn](../src/ui/garden.js) · [Trò chơi](../src/ui/garden-games.js) · [Dữ liệu vườn](../src/core/garden.js) · [Vẽ thẻ](../src/render/garden-cards.js)

## 6. Bảng thông báo và Hộp thư · phím 4 và 5

```mermaid
flowchart TD
    Farm["Bản đồ"] -->|4| Board["Mở bảng · ghi nhận board"]
    Board --> Years["Đọc các cột mốc 2026, 2025, 2024"]
    Farm -->|5| Mail["Mở hộp thư · ghi nhận mail"]
    Mail --> Contact["Instagram · TikTok · Ứng dụng email"]
    Years --> Close["Đóng hoặc chọn Đi tới"]
    Mail --> Close
    Close -->|Còn thiếu| Farm
    Close -->|Vừa đủ 5 góc| Letter["Lá Thư Bí Mật"]
```

Hộp thư mở liên kết ngoài hoặc `mailto:`. Trang không nhận, gửi hay lưu tin nhắn trên máy chủ. Kiểm tra `CONTACT` trong [content.js](../src/data/content.js) trước khi phát hành.

## 7. Khám phá tự do ngoài trời

```mermaid
flowchart LR
    Farm["Bản đồ"] --> Pond["Đến bờ hoặc ngồi ghế"]
    Pond --> Feed["B hoặc F · Cho cá ăn"]
    Pond --> Stone["A hoặc E · Ném sỏi"]
    Feed --> Fish["Cá bơi tới thức ăn"]
    Stone --> Ripple["Nước bắn và sóng lan"]
    Pond -->|Di chuyển ra xa| Leave["Ẩn điều khiển ao"]
    Farm --> Cats["Sữa · Mực · Husky"]
    Cats --> Pet["Vuốt ve → Mèo đi theo"]
    Farm --> Secret["Cỏ bốn lá · Hạt sao rơi · Chìa khóa đồng"]
    Secret --> Bonus["Đủ 3 → Thưởng trong thư"]
```

Ao cá hoạt động trực tiếp trên bản đồ. Cho ăn và ném sỏi có thể lặp lại tùy ý bằng B/A trên điện thoại hoặc F/E trên PC. Chạm mặt nước để chọn điểm ném. Khi có mèo đến gần, bấm Space trên PC hoặc chạm mèo trên điện thoại. Các hành động ở ao và lượt vuốt mèo được đếm riêng. Không cần nhặt bí mật để đạt 5/5.

Nguồn · [Ao cá](../src/game/pond.js) · [Chọn đối tượng gần nhất](../src/game/collision.js) · [Tương tác](../src/game/interactions.js)

## 8. Tiến độ và kết thúc

```mermaid
flowchart TD
    Open["Mở nội dung của một góc"] --> New{"Mã góc mới?"}
    New -->|Có| Add["Thêm vào visited và lưu"]
    New -->|Không| Same["Giữ nguyên số góc"]
    Add --> Fifth{"Vừa đạt 5/5 lần đầu?"}
    Fifth -->|Chưa| Resume["Tiếp tục khám phá"]
    Same --> Resume
    Fifth -->|Có| Pending["Chờ đóng hộp thoại hoặc rời quầy, vườn"]
    Pending --> Fire["Hiệu ứng chúc mừng"]
    Fire --> Letter["Mở Lá Thư Bí Mật"]
    HUD["Chạm tiến độ khi đã đủ 5/5"] --> Letter
    Letter --> Check{"Đủ 3 bí mật?"}
    Check -->|Có| Bonus["Hiện từ khóa thưởng"]
    Check -->|Chưa| Hint["Gợi ý số món còn thiếu"]
    Bonus --> Contact["Liên hệ Nam hoặc đóng thư"]
    Hint --> Contact
```

Nếu đã đọc thư rồi mới nhặt đủ ba món, chạm **5/5** để đọc lại phần thưởng. Thử lộ trình nhanh trên PC bằng cách bấm **1**, đợi vào phòng, bấm **1** lần nữa để nói chuyện với Nam. Đóng lời chào, sau đó lần lượt mở và đóng **2**, **3**, **4**, **5**.

Nguồn · [Ghi nhận góc và mở thư](../src/ui/dialogs.js) · [Lối đi tự động](../src/game/navigation.js) · [Phím tắt và HUD](../src/game/input.js)

## 9. Dữ liệu đi đâu?

| Dữ liệu | Khóa localStorage | Khi nào thay đổi |
| --- | --- | --- |
| Nhân vật, góc, bí mật, lượt vuốt mèo và tương tác ao, trạng thái thư | `nam_garden_v2_state` | Lưu nhân vật, khám phá hoặc hoàn thành |
| Luống cây, tranh pixel và hạt cá nhân | `nam_passion_garden_v1` | Chăm cây, vẽ, tưới hoặc xóa hạt |
| Kỷ lục máy game | `nam_arcade_scores_v1` | Cập nhật điểm cao |

Dữ liệu gắn với trình duyệt và nguồn trang web. Localhost, URL Preview, tên miền production và tên miền riêng có vùng lưu riêng. Bản này chưa đồng bộ Firebase. Ảnh PNG được tạo trong trình duyệt.
