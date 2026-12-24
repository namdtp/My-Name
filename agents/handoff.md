# Nhật Ký Bàn Giao Giữa Các Hệ Thống (Handoff Log)

> File này lưu trạng thái thực tế mới nhất của repo để bất kỳ hệ thống AI hoặc thành viên nào tiếp nhận cũng có thể làm tiếp ngay mà không phải đoán mò.

## Trạng thái mới nhất — 2026-12-24 (Claude Code, mở quà dưới cây thông, `feat/firebase-v2`)

Theo yêu cầu chủ dự án: chạm vào cây thông trong nhà Nam thì nắp hộp quà bật ra, có pháo giấy, tiếng chuông và một cái ôm từ Nam.

- **Khung giờ** (`giftPhase` trong `src/game/santa-wishes.js`, giờ Việt Nam, năm nào cũng lặp lại): trước 23:00 ngày 24/12 hộp chỉ lắc và Nam hẹn giờ; từ đó tới 22:00 ngày 26/12 thì mở được; sau đó hộp nằm mở sẵn và Nam hẹn năm sau. Giờ bắt đầu do chủ dự án chốt, giờ kết thúc lấy trùng lời chúc của ông già Noel.
- **Xem thử trước giờ:** thêm `?gift=1` vào đường dẫn.
- **Diễn biến** (`src/game/tree-gift.js`, trạng thái ở `roomState.gift`): mở nắp → Nam đi tới cạnh khách → ôm khoảng 3 giây → Nam lùi ra. Khách bước đi, ngồi xuống hoặc mở hộp thoại thì dừng ngay. Chạm lại thì được ôm thêm. Hộp giữ trạng thái mở tới khi tải lại trang.
- **Câu chữ:** `TREE_GIFT_COPY` và `ROOM_TOY_LINES.tree` trong `content.js`; bong bóng thoại chứa tối đa 38 ký tự.
- **Giảm chuyển động:** không pháo giấy, không tim bay, hai người đứng ôm với một trái tim đứng yên. Mùa thường không có cây thông nên không đổi.
- **Lịch sử:** lưu `tree-gift` mỗi lần khách được Nam ôm (chủ dự án yêu cầu 2026-12-24); nhãn ở nhánh `feat/inbox`.
- **Câu trên nút OK** (chủ dự án chốt 2026-12-24): "Bấm OK là Nam biết sốp đã ghé qua và tìm được gì nha." Khách quen thấy câu tương tự một lần trong thông báo nhỏ rồi mới lưu tiếp; `CONSENT_VERSION` là `v7`.
- **Kiểm thử:** `tests/santa.test.mjs` (khung giờ) và `tests/e2e/tree-gift-check.cjs`. Chưa ai nghe tiếng chuông bằng tai, chưa thử trên iPhone và Instagram thật.

## Bản trước — 2026-12-23 (Codex, lưu lại lượt ghé khi API khởi động chậm)

- Màn tạo nhân vật luôn có lời báo trên nút OK của nhánh Firebase. Nếu lần đọc hồ sơ lúc tải trang lỗi, nút OK vẫn thử lưu, và báo lỗi rõ nếu lần lưu thất bại. Lưu hồ sơ thành công bật luồng lượt ghé và hoạt động.
- Chỉ lưu thư khi có hồ sơ đã xác nhận. `POST /api/messages` kiểm tra hồ sơ và tạo thư trong cùng giao dịch. Gửi lại đúng thư của cùng khách trả thành công với `attachedProfile: true`. Thư cũ không gắn hồ sơ và thư của khách khác không bị ghi đè. Khi xác nhận thất bại, giữ nội dung trong biểu mẫu đang mở. Game thêm `mail-sent` sau phản hồi xác nhận hồ sơ.
- Đã thử trên Chromium ở năm cỡ màn hình với lần đọc hồ sơ trả 503. Đã xác nhận luồng lưu hồ sơ, gửi thư có UID và ghi `mail-sent` cùng UID qua API dev với Firestore trong bộ nhớ. Chưa xác nhận cấu hình Vercel hoặc Firestore thật.

## Bản trước — 2026-12-23 (Codex, đổi lời báo lượt ghé)

Hai câu trong `PRIVACY_COPY` trên `feat/firebase-v2` chỉ báo rằng Nam biết khách đã ghé, theo yêu cầu của chủ dự án. Firebase vẫn lưu hồ sơ, hoạt động và thư theo luồng hiện tại. Phiên bản thông báo là `v6`. Đã kiểm tra màn tạo nhân vật trên năm cỡ màn hình và lời báo cho khách quay lại trên Chromium với API giả lập.

## Bản trước — 2026-12-23 (Claude Code, đưa `feat/activity` vào `feat/firebase-v2`)

Đã gộp theo yêu cầu chủ dự án, giữ nguyên ông già Noel, âm thanh và cờ vua mới. Phần gộp lưu những việc khách đã được nhớ làm trong vườn vào bộ sưu tập `activities`.

- **Luồng:** `src/services/activity.js` nghe sự kiện `garden:*`, gom trong RAM, gửi mỗi 30 giây và khi khách rời trang tới `api/activity.js`. Mỗi lượt chơi một tài liệu, tối đa 500 mục, gửi lại không trùng nhờ `seq`.
- **Danh sách hành động** nằm ở `src/services/activity-list.js`, dùng chung cho trình duyệt và máy chủ. Thêm hành động mới thì thêm một dòng ở đó và phát `emitGardenEvent("garden:…")`.
- **Ván cờ và máy game:** lưu lúc bắt đầu, kết quả và ván bỏ dở. Cờ: `chess:win:moves-24:undo-1` (kết quả tính theo khách, số nước khách đi, số lần đi lại). Máy game: `tetris:1200:lines-12:level-2`, `mole:320:hits-28`, thêm `:best` khi phá kỷ lục của lượt ghé. Có `start` mà không có kết quả nghĩa là khách rời trang giữa ván.
- **Quầy bar và Vườn đam mê:** ghi đủ: ngồi quầy, trả lời Nam, món đã uống, chuyện đã nghe, đồ đã xem, đĩa đã mở, rút Tarot, lấy hóa đơn; ghé và tưới từng luống, chụp ảnh, treo tranh, dạo, dựng cây, xem nụ, góc khám phá, gieo hoặc bỏ hạt; lưu và chia sẻ ảnh. Ngoài ra có món trong hộp đồ cũ, nhóm suy nghĩ đã đọc, xem Todolist, trò chuyện và ném tuyết, đổi ngoại hình.
- **Lá Tarot có lưu** (chủ dự án yêu cầu 2026-12-23): `tarot-draw` kèm mã lá (`art` trong `BAR_TAROT_CARDS`). Lượt rút trước đó không có tên lá.
- **Không ghi nội dung riêng:** tâm trạng, câu trả lời cho Nam, điều ước, loại hạt (mục đó khai `null`, máy chủ từ chối nếu có chi tiết). Không lưu IP.
- **Thư không còn ẩn danh:** biệt danh bắt buộc. Khung thư chỉ ghi "Thư chỉ Nam đọc được."; việc thư kèm hồ sơ khách (`visitorUid`) và phiên gửi (`mail-sent`) đã báo trong câu trên nút OK. Khách không được nhớ, hoặc chưa thấy câu báo, thì thư chỉ kèm biệt danh. Đừng suy ra người gửi các thư ẩn danh cũ.
- **Tốc độ tải:** phần lịch sử chỉ tải khi khách đã được nhớ, vườn đã hiện và máy rảnh (`loadActivityLater` trong `src/ui/remember.js`). `services/profile.js` được nạp trước `main.js` để hỏi máy chủ song song với lúc tải game.
- **Báo cho khách** (chủ dự án chốt 2026-12-23): chỉ một câu ngay trên nút OK (`PRIVACY_COPY.setupNote`), nói rõ có lưu việc khách làm, thư khách gửi và Nam xem được. Khách quen thấy câu đó một lần trong thông báo nhỏ, đủ 4 giây rồi mới lưu tiếp (`showReturningNote`). Câu này là chỗ báo duy nhất: **đừng bỏ hay rút ngắn mà vẫn lưu**; lưu thêm thứ mới thì sửa câu và tăng `CONSENT_VERSION` (đang là `v6`).
- **Đã bỏ** thẻ "đang nhớ" và nút "Quên mình đi". Khách nhắn xin xóa thì Nam xóa trong Firestore: tài liệu của khách trong `visitors`, các tài liệu cùng `uid` trong `activities`, và trường `visitorUid` ở `messages`. API `/api/privacy` còn đó nhưng game không gọi. Lịch sử giữ 90 ngày rồi `purge` dọn.
- **Xem lịch sử:** `npm run inbox` ở nhánh `feat/inbox`.
- **Kiểm thử:** `room-check` và `instagram-check` giờ chờ màn chuyển cảnh xong hẳn. Đừng dùng `waitForFunction(async …)`: Playwright coi Promise là "đúng" ngay nên không chờ gì.
- **Chưa làm:** chưa thử với Firestore thật. `firestore.indexes.json` có thêm mục bỏ chỉ mục cho `events`, cần `npm run deploy:firestore` để áp dụng; chưa chạy thì tính năng vẫn hoạt động.

## Bản trước — 2026-12-23 (Claude Code, làm lại âm thanh, `feat/firebase-v2`)

Theo yêu cầu chủ dự án. Mọi tiếng vẫn tổng hợp bằng Web Audio, không có tệp âm thanh.

- **Loa bật sẵn** từ cú chạm đầu tiên (trước đây mặc định tắt). Vào vườn, sau lời chào có câu nhắc bật tiếng (`UI_TOASTS.soundTip`), một lần mỗi lượt ghé. Tắt loa chỉ được nhớ trong lượt đó.
- **Luật riêng:** nhạc ông già Noel, bước chân, mèo không phụ thuộc loa bật hay chưa, chỉ im khi khách tự tay tắt loa.
- **Làm lại:** tiếng mèo (có khuôn miệng, thỉnh thoảng chỉ "meo" cụt, vuốt thì gừ gừ), sỏi rơi xuống ao ("tõm" trầm, tròn), cho cá ăn (lách tách nhẹ), bước chân theo tuyết/cỏ/gỗ, đặt quân cờ ("cộp" trầm, chắc, không có tiếng ồn cao).
- **Thêm:** leng keng khi mở cửa nhà và quầy bar, sột soạt khi vào vườn, bút viết rồi gói thư lúc đang gửi (khoảng 2 giây, lời báo đã gửi chờ hết tiếng; tắt loa thì không chờ), TV rè theo khoảng cách, tiếng "tách" ở mọi nút chưa có tiếng riêng, cá quẫy, cú đêm, chim ngày, đồ trang trí cây thông.
- **Tiếng nền mới:** gió hàng thông (mùa thường: gió tán cây) và tiếng ù êm, đều tắt sẵn. Lớp suối và tuyết/mưa đã làm rồi bỏ theo ý chủ dự án.
- **Hiệu năng:** nhạc nền dựng dần ở nền (`renderRecordSoftly`); khung hình lâu nhất lúc mở tiếng trên máy chậm 4 lần giảm từ 933 ms xuống khoảng 200 ms.
- **Ngồi ghế cạnh ao:** lại gần ghế dưới dù thì nút A (và phím E) là "Ngồi"; ngồi rồi thì thành "Ném sỏi". Trước đây chỉ ngồi được bằng cách chạm vào ghế.
- **Quân cờ vua vẽ lại:** `src/ui/chess-pieces.js`, lưới 18×18 có viền, sáng tối và nét khắc; sửa dáng quân thì sửa lưới chữ trong `SHAPES`.
- **Bí mật ở bàn cờ:** đánh xong hai ván cờ vua trong một lượt ghé thì Nam kể chuyện học cờ lại; nước đầu Nam luôn đi Mã b8 (bên phải của Nam, bên trái màn hình); câu chuyện giữ chữ "bên trái" theo ý chủ dự án (lời của chủ dự án, `BOARDGAME_COPY.chess.tale`). Kiểm thử: `tests/e2e/chess-tale-check.cjs`.
- **Kiểm thử:** `tests/e2e/sound-check.cjs`. **Chưa ai nghe bằng tai**, mới đo độ to, độ dài và dải tần; chưa thử trên iPhone và Instagram thật.

## Bản trước — 2026-12-23 (Claude Code, ông già Noel bay ngang vườn, `feat/firebase-v2`)

Theo yêu cầu chủ dự án: từ nhà Nam, sân tuyết, quầy bar hay Vườn đam mê ra lại vườn thì ngẫu nhiên có ông già Noel lái xe tuần lộc bay ngang.

- **Mạch:** "Hình như có gì đó đang tới…" → vườn và trời tối dần, nhạc nổi lên → xe bay qua bay lại 3 lượt dưới luồng đèn → lượt cuối thả quà, hiện một trong 30 lời chúc → xe khuất, nhạc nhỏ dần, vườn sáng lại. Cả màn khoảng 17 giây. Giảm chuyển động thì xe đứng yên một lượt. Có hộp thoại che thì chuyến bay đứng chờ.
- **Tần suất:** 40% mỗi lần ra vườn, hụt hai lần liền thì lần sau chắc chắn gặp (`SANTA_TUNE`).
- **Lời chúc chỉ có từ 22:00 24/12 tới 22:00 26/12**, giờ Việt Nam, năm nào cũng vậy, tính theo đồng hồ máy khách. Ngoài khung này xe vẫn bay nhưng không thả quà. Mùa thường (`green`) không có gì.
- **Nhạc tự phát:** câu đầu Jingle Bells kèm lục lạc. Nhạc nền đang bật thì nhường rồi phát lại. Khách tự tắt loa thì im.
- **Xem thử trước ngày 24:** thêm `?santa=1` vào đường dẫn, lần nào ra vườn cũng bay và có lời chúc.
- **Kiểm thử:** `tests/santa.test.mjs`, `tests/e2e/santa-check.cjs`.
- **Chưa kiểm:** tiếng trên iPhone và trong Instagram thật.

## Bản trước — 2026-12-23 (Claude Code, khung người tuyết và rà soát giao diện, `feat/firebase-v2`)

Theo yêu cầu chủ dự án, sửa khung hình bị cắt khi chơi với người tuyết rồi rà lại toàn bộ hộp thoại.

- **Khung người tuyết:** `openMemoryRoom` có thêm `fluid`: cảnh tự vẽ rộng cho kín khung, không còn dải trống hai bên; `draw` nhận thêm bề ngang mới, vùng chạm (`spot`) tự dời theo. Góc cây thông (`drawTreeCorner`) phóng 1,5 lần nên thấy trọn ngọn cây.
- **Máy tính:** Chiếc hộp đồ cũ, Căn phòng suy nghĩ, Cuộn phim và người tuyết hiện cảnh bên trái, lời và nút bên phải. Bản đồ phóng tới 2 lần trên màn lớn (trước tối đa 1,35), vẫn chừa 84px cho thông báo.
- **Điện thoại:** nút "Căn lại" nằm dưới "Về vườn", không che nhân vật. Bàn Tetris co theo chiều cao (`--arc-rest` trong `styles/arcade.css`) để hàng nút không bị chân máy che. Bàn cờ cũng co theo ở máy thấp.
- **Chữ và vùng chạm:** chữ 9–10,5px trong các hộp thoại lên 11px; nút ở bàn cờ, máy game và màn tạo nhân vật cao 40px (máy 320×568 giữ bản gọn). HUD giữ cỡ cũ nhưng vùng chạm rộng thêm.
- **Chưa kiểm:** điện thoại thật và Instagram thật.

## Bản trước — 2026-12-23 (Claude Code, màn tạo nhân vật chỉ còn nút OK, bỏ ô tick trong thư, `feat/firebase-v2`)

Theo yêu cầu chủ dự án, bỏ lời báo 🍪 và nút "Không lưu" ở màn tạo nhân vật. Bấm **OK** là lưu tên, nhân vật, lượt ghé và tỉnh/thành gần đúng.

- **Chủ dự án đã được báo và vẫn chọn:** khách không còn được báo hay từ chối trước khi lưu. Thông tin này chỉ còn ở thẻ "đang nhớ" khi chạm ảnh đại diện, kèm nút "Quên mình đi". `CONSENT_VERSION` lên `v3` để phân biệt với khách từng thấy lời báo.
- **Quên mình đi:** sau khi xóa, bấm OK trong cùng phiên không lưu lại (`forgotten` trong `src/ui/remember.js`). Lần ghé sau hỏi tên lại.
- **Thư riêng:** bỏ ô "Cho Nam xem số lần mình ghé…". Thư chỉ gồm tên khách tự điền và lời nhắn, không kèm lượt ghé hay vùng. API vẫn nhận `attachProfile` nhưng game không gửi nữa.
- **Bỏ nút "Thu hồi thư vừa gửi":** khách không tự xóa được thư đã gửi. **Thư được giữ mãi:** không đặt `expiresAt`, `purge` không đụng tới `messages`; muốn xóa thì Nam xóa trong Firestore. API `DELETE /api/messages` còn đó, nhưng game không tạo mã xóa nữa nên thư mới không thu hồi được.
- **Firebase thật:** chủ dự án đã nối được máy cá nhân với dự án `nam-port`. Vercel và Instagram trên điện thoại thật chưa thử.

## Bản trước — 2026-12-23 (Claude Code, đưa `feat/winter` vào `feat/firebase-v2`)

Theo yêu cầu chủ dự án, `feat/firebase-v2` giờ có toàn bộ game của `feat/winter` (tới `a822b4e`): phòng lục giác, Chiếc hộp đồ cũ, Cuộn phim, người tuyết, tủ sách 52 câu, cộng phần nhớ tên khách và hộp thư riêng. Chỉ xung đột ở tệp này. `feat/winter`, `feat/memories`, `work`, `main` giữ nguyên và **vẫn không có mã Firebase**.

- **Lời thoại:** `PRIVACY_COPY`, `MAILBOX_COPY` và lỗi trong `api/messages.js` đổi sang "sốp" hoặc trung tính. Bài kiểm thử xưng hô giờ quét cả `api/messages.js`.
- **Dọn dữ liệu:** `purgeExpiredRecords()` lặp theo lô 100 tới khi hết, tối đa 2.000 bản ghi mỗi loại một lần chạy và dừng sau 8 giây. Còn sót thì trả `hasMore: true`, lần chạy sau dọn tiếp. Trước đây mỗi ngày chỉ xóa được 100.
- **Thử trên điện thoại cùng Wi-Fi:** dùng `npm run dev:lan`. **Đừng chạy `python -m http.server` khi thư mục có `.env.local`**, vì nó cho người cùng mạng tải khóa Firebase.
- **Kiểm thử:** chạy `npm ci` trước `node --test tests/*.test.mjs`. `instagram-check` bỏ qua lỗi 404 của `/api/` khi chạy bằng máy chủ tĩnh; lỗi khác vẫn bị bắt.
- **Chưa kiểm:** Firestore và Vercel thật, cron trên Production, cookie trong Instagram trên điện thoại thật.
- **Bước tiếp theo:** tạo Firestore, điền khóa trên Vercel (**chỉ cho Production** để bản xem thử không ghi vào dữ liệu thật) theo [hướng dẫn](../docs/firebase-setup-spark.md), rồi thử nhập tên → tải lại → vào thẳng vườn. Sửa đổi game vẫn làm ở `feat/memories`/`feat/winter` rồi `git merge` sang đây, không làm ngược lại. Nếu sau này gộp nhánh này vào `feat/winter` rồi lên `main`, Firebase sẽ đi theo.

## Bản trước — 2026-12-23 (Claude Code, tủ sách trích từ sách thật)

Theo yêu cầu chủ dự án, tủ sách không còn là mẩu Nam kể mà là 52 câu trích từ 41 cuốn sách có thật (`BOOK_QUOTES` trong `src/data/content.js`), kèm tên sách, tác giả, người nói. Các mẩu cũ của Nam còn ở [`docs/ux-writing-v1.md`](../docs/ux-writing-v1.md).

- **Đối chiếu bằng tìm kiếm web**, chưa so với sách in. 40 câu của sách nước ngoài là bản tự dịch, thẻ ghi rõ "dịch từ tiếng…". Bốn câu (Andersen, Collodi, Tolstoy, Coelho) dịch qua bản tiếng Anh, thẻ ghi "dịch từ bản tiếng Anh".
- **Nên so lại với sách in tiếng Việt:** hai câu *Chuyện con mèo dạy hải âu bay* (lấy từ trang trích dẫn Goodreads) và câu *Totto-chan bên cửa sổ* (lấy từ một bài cảm nhận), câu *Vừa nhắm mắt vừa mở cửa sổ* (trang trích dẫn), câu *Lão Hạc* (các bản chép khác dấu câu), và tên tiếng Việt của *Anh chàng Hobbit*, *Sư tử, Phù thủy và Tủ quần áo*, *Phù thủy, phù thủy*, *Chuyện rừng xanh, tập hai*.
- **Đã bỏ vì không chắc chữ:** *Momo*, *Thỏ nhung*, *Mắt biếc*, *Cây cam ngọt của tôi*, *Thép đã tôi thế đấy*.
- **Đừng thêm câu trôi nổi trên mạng.** Ví dụ "cả thế giới là một khu vườn" là lời trong phim *The Secret Garden*, không có trong sách.

## Bản trước — 2026-12-23 (Claude Code, chuyện thật của Nam và phần hình còn thiếu)

Có trên cả `feat/memories` và `feat/winter`. `work`, `main`, `feat/firebase-v2` giữ nguyên.

### Đã làm

1. **Lời thoại.** Commit `dee79e8` (16/12) từng thay lời thật của Nam bằng lời kể mẫu. Giờ chuyện của Nam lấy lại từ [`docs/ux-writing-v1.md`](../docs/ux-writing-v1.md), cộng ba câu Nam sửa ngày 23/12 (cờ vua, bóng rổ, bản đồ Việt Nam). Giữ trang trí Giáng sinh, Tarot không đổi.
   - **Xưng hô:** Nam nói "toi – sốp". Tâm sự và lá thư dùng "mình – cậu". Nút và hướng dẫn trung tính. Có bài kiểm thử chặn Nam gọi khách là "bạn".
   - **Hai chuyện riêng nhất** (người từng đi cùng, "từng thấy mình là người xấu") cố ý không đưa vào.
2. **Chữ khớp hình, đồ trong nhà bấm được.** Xe tuần lộc bay ngang trăng, sừng của Husky, quả châu trong bể cá. Lò sưởi, cây thông, ổ mèo, ba bức tranh đều phản ứng khi chạm. Sửa **pha trăng bị ngược** (trăng tròn từng vẽ tối).
3. **Cuộn phim và Quầy bar.** Phim vẽ đúng góc vừa ghé, đúng món bí mật đã nhặt. Chạm ảnh, sổ tay, cửa sổ, radio thì thấy cận cảnh.
4. **Người tuyết giai đoạn 5.** Ném tuyết, đổi đồ, nặn bạn mới, mèo ghé chơi ([kịch bản](../docs/nguoi-tuyet.md)).

### Nam cần xác nhận trước khi cho khách xem

- Sữa còn đúng năm tuổi không.
- "Bốn năm UX/CX", "ba năm trước học dữ liệu", "vừa chuyển sang phân tích dữ liệu" còn đúng không.
- Câu về Mực đã đổi "cái hôn bất ngờ vừa rồi ấy" thành "cái hôn lén của bé ấy" cho hợp với món đồ trong hộp.

### Câu đùa do agent viết, chờ Nam duyệt (đều ở `src/data/content.js`)

| Chỗ | Tên trong tệp |
|---|---|
| Đồ nhỏ trong nhà | `ROOM_TOY_LINES` |
| Cá bơi quanh quả châu | `AQUARIUM_LINES`, câu cuối |
| Rình xe tuần lộc | `TELESCOPE_COPY`, `TELESCOPE_QUOTES` ở vị trí `SLEIGH_LINE` |
| Việc Giáng sinh trong Todolist | dòng `NAM_TODOS.splice` |
| Câu mùa đông của mèo | `PET_DIALOGS` |
| Lời theo ly bí mật | `BAR_SECRET_DRINKS` |
| Bạn tuyết khi chơi tiếp | `SNOWMAN_COPY`, từ `playAsk` tới `cats` |

### QA (Chromium)

51/51 unit test. `room-check` 10/10 (chạy từng mùa), `memories-check` 5/5 (thêm bốn cận cảnh ở quầy), `instagram-check` 5/5 cho từng mùa, `snowman-check` 6 cỡ màn hình cùng hai lượt không có nút A (thêm ném tuyết, đổi đồ, nặn bạn mới rồi bỏ dở, vuốt mèo đang ghé chơi). Đã xem ảnh chụp các hình mới.

**Chưa kiểm:** điện thoại thật, Instagram thật, nghe bằng tai.

## Bản trước — 2026-12-23 (Claude Code, nút thao tác trong sân tuyết khi không có nút A)

Máy tính và máy tính bảng ẩn cần gạt lẫn nút A, nên khách lăn đủ 100% mà không biết làm gì tiếp. Giờ có nút vàng `#yard-act`: **Đưa về giữa sân** (chỉ khi đủ 100%), **Đặt xuống**, **Giữ dáng này**. Có trên cả `feat/memories` và `feat/winter`.

- Nhãn lấy từ `yardAction()`, bấm gọi `pressYard()`, giống hệt nút A. Phím E, Enter, Space vẫn dùng được.
- CSS chỉ hiện nút trong đúng điều kiện màn hình mà `styles/controls.css` ẩn `.mobile-controls`. **Đổi một bên thì phải đổi bên kia.** Lúc dựng, nút nằm góc phải để không che đế người tuyết.
- **QA:** 45/45 unit test. `snowman-check` đạt 6 cỡ màn hình, thêm hai lượt chỉ dùng chuột (`1280×800`) và chỉ dùng ngón tay (`820×1180`). `memories-check` 5/5, `instagram-check` 5/5. `room-check` 10/10 khi chạy từng mùa; chạy cả hai mùa một lúc dễ hỏng ở "tap tv" do quá tải, thêm tham số `winter` hoặc `green` để tách.

## Bản trước — 2026-12-23 (Claude Code, gộp `feat/memories` vào `feat/winter`)

Theo yêu cầu chủ dự án, `feat/winter` giờ chứa toàn bộ `feat/memories` tới `ebddf8a`: đổi mùa, phòng lục giác, Chiếc hộp đồ cũ, Cuộn phim, Căn phòng của những suy nghĩ, Một người bạn mùa đông. Gộp không xung đột, mã giống hệt `feat/memories`. Vẫn không có mã Firebase. `work`, `main`, `feat/firebase-v2` giữ nguyên, nên `feat/firebase-v2` **chưa có** các phần này.

- Chưa thử trên điện thoại thật.

## Bản trước — 2026-12-23 (Claude Code, review `832b882` và sửa ba lỗi nhỏ)

Chỉ trên `feat/memories`. Review commit mở đầu mùa đông và tối ưu hoạt ảnh: luồng chơi chạy đúng, không có lỗi chặn. Đã sửa:

- **Trời chiều trong sân tuyết.** Trước đó sân xanh như giữa trưa tới 17:30, trong khi trời ngoài vườn đã ngả hồng từ sau 15:00. `src/render/snow-sky.js` giờ có ba phông trong `LOOKS` (ngày, hoàng hôn, đêm). `duskAt(h)` bám theo `SKY_STOPS` mùa đông, có bài kiểm thử giữ hai bên khớp nhau.
- **Ảnh và Cuộn phim cùng một bầu trời.** Mục `snowman` trong `src/core/journey.js` ghi thêm `at`. Cả hai dùng `timeStateAt(at)` mới tách ra từ `getTimeState()`. Sự kiện `garden:snowman-complete` giữ nguyên.
- **Vườn đam mê, nút Chụp lại** (lỗi có từ trước): khung ngắm đứng im sau khi chụp lại. Lần đầu và chụp lại giờ cùng đi qua `openCamera()` trong `src/ui/garden.js`.

**QA (Chromium):** `node --test tests/*.test.mjs` 45/45. `snowman-check` (6 cỡ màn hình, mùa xanh, hộp đồ cũ), `memories-check` 5/5 (thêm bước chụp lại, báo hỏng trên code cũ), `room-check` 10/10, `instagram-check` 5/5. Đã xem hình lúc 12:00, 16:30, 17:30, 18:30, 23:00. Chạy từng bộ e2e một, chạy chung nhiều bộ dễ quá giờ.

**Bước tiếp theo:** thử trên điện thoại thật trong Instagram (độ mượt, bàn phím đặt tên, nhịp tiếng lúc quả cầu chạm tuyết).

## Bản trước — 2026-12-23 (Codex, mở đầu Một người bạn mùa đông)

Trên `feat/memories`, lần bấm **Chơi luôn** đầu tiên có thêm 6 giây sau khi màn tuyết mở hết. Tổng thời gian vào sân khoảng 9 giây. Xem [kịch bản](../docs/nguoi-tuyet.md) và [phần vẽ](../src/render/snow-intro.js).

- Sao lượn trên sân, rơi xuống tuyết, quả cầu nảy rồi lăn về phía khách. Khi sao đậu trên mũ, Nam nói “Ơ, nó chọn sốp rồi :v”. Câu nằm ở `SNOWMAN_COPY.chosen`, thời lượng và hai mốc âm thanh ở `SNOW_TUNE.intro`.
- Nút Bỏ qua và Esc vào thẳng lượt lăn. Nặn tiếp và giảm chuyển động đều bỏ cảnh mới. Hình vẽ trong đoạn này không thay đổi tiến độ hoặc vị trí quả cầu thật.
- Sân dùng giờ địa phương như ngoài vườn. Ban ngày có nắng, mây và trời xanh. Ban đêm có dải sao và cực quang. Ảnh giữ ánh sáng lúc trao tim. Đã kiểm tra ở 13:00, 18:00 và 23:00 trên Chromium, mở lại ảnh sau khi đổi giờ cho cùng kết quả điểm ảnh.
- Đã thử nhịp 30, 60 và 120 Hz bằng Node. Khi kiểm tra trên điện thoại thật, chú ý vị trí thoại và nhịp âm thanh lúc quả cầu chạm tuyết.

## Bản trước — 2026-12-23 (Codex, tối ưu hoạt ảnh)

Đã kéo `feat/memories` về `3dcf3de`. Đợt này chỉ chỉnh cục bộ trên nhánh đó. Giữ nguyên lời thoại, các bước chơi và âm thanh.

- `src/main.js` vẫn nhận điều khiển theo từng nhịp màn hình khi chơi. `activeMotion()` trong `src/game/update.js` phân biệt lúc cần vẽ liên tục với lúc đứng nghỉ (30 khung/giây, 15 khi giảm chuyển động). `src/core/frame-rate.js` quản lý nhịp vẽ và dừng các cảnh phụ bị ẩn.
- Camera theo thời gian thực, bước chân khách theo quãng đường. Điều chỉnh nhịp cá bơi, ném sỏi, Nam ló ra, màn tuyết, lăn và đặt cầu. Chữ chạy giữ trọn dấu tiếng Việt và emoji. Máy xếp hình chỉ vẽ lại khi có thay đổi.
- `src/render/pose-cache.js` giữ số lượng hình có giới hạn cho khách, Nam, mèo và ba món bí mật. Dùng lại các lớp hình của cửa sổ, đèn, cực quang, kính thiên văn và mặt quầy. Nếu thêm trang phục hay tư thế, kiểm tra cả khóa lưu hình và biên của khung vẽ.
- Kiểm tra bằng `node --test tests/*.test.mjs` đạt 42/42. Trên Chromium, các bộ kiểm thử Cuộn phim (5 lượt), trong nhà (10 lượt), Instagram mô phỏng (10 lượt) và người tuyết (6 cỡ màn hình, thêm mùa xanh và hộp đồ cũ) đều đạt. So sánh 1.168 tư thế nhân vật và mèo trên nền trong suốt, không thấy điểm ảnh khác bản gốc.
- Đo 60 khung cảnh đêm sau 30 khung làm nóng, tại 390×680. Số lệnh vẽ Canvas trung bình mỗi lần gọi `renderGame` giảm từ 684 xuống 420 ngoài vườn, 636 xuống 385 trong nhà và 777 xuống 238 ở sân tuyết. Phép đếm gồm cả các lớp vẽ tạm. FPS và chi phí ghép lớp trên thiết bị thật vẫn cần đo riêng.
- Đo lại riêng bằng `tests/bench/frame-cost.js` trên Chromium với mùa đông, 120 khung sau 30 khung làm nóng cho mỗi cảnh, ngày và đêm, 390×680 và 1280×800. So với `3dcf3de`, thời gian CPU trung bình của 12 trường hợp từ 1,56 xuống 1,11 ms/khung. Một số lượt gần như ngang nhau, phòng ban đêm tăng khoảng 0,03–0,04 ms.
- Bước tiếp theo là thử trên điện thoại thật trong Instagram, nhất là khi mở bàn phím đặt tên, giữ nút trao tim và chuyển ứng dụng rồi quay lại. Chưa nghe thử âm thanh trên thiết bị.

## Bản trước — 2026-12-22 (Claude Code, Một người bạn mùa đông: nặn người tuyết cùng Nam, giai đoạn 0–4)

**Nhánh:** chỉ `feat/memories`. Theo yêu cầu chủ dự án, **chưa gộp và không đụng** `feat/winter`, `work`, `main`, `feat/firebase-v2`. Chưa tạo PR.

### Đã làm

Kịch bản đang chạy: [`docs/nguoi-tuyet.md`](../docs/nguoi-tuyet.md). Bảng tệp và các quy tắc kỹ thuật: mục "Một người bạn mùa đông" trong [`architecture.md`](./architecture.md).

- **Chơi trọn từ đầu tới cuối:** Nam ló ra sau cây thông → lời mời → màn tuyết → lăn ba quả cầu → dựng → trang trí → đặt tên → trao trái tim → ba nhịp chuyện và 3 giây im lặng → ảnh 1080×1920 → bạn tuyết đứng lại trong vườn, trò chuyện được, Nam vẫy tay đi về.
- **Rời giữa chừng:** quay lại là làm tiếp đúng bước đó.
- **Cuộn phim** có thêm cảnh "Nặn người tuyết cùng Nam".
- **Thay đổi ở phần có sẵn:** bỏ người tuyết trang trí cũ ở `(240,358)`; chiếc hộp đồ cũ biết chờ khi cảnh không có chỗ đặt; `readMove()` trong `controls.js` dùng chung cho vườn và sân; khung kỷ niệm có thêm `exitOnly`.
- **Ảnh chia sẻ** vẽ lại cả hai mùa. Ngoài người tuyết cũ đã bỏ, ảnh có thêm biển "Ra về" vì cổng làm sau lần vẽ trước.

### Chủ dự án đã chốt

- Bỏ chuyện cờ, thay bằng "càng thân, Nam càng ít nói". Sofa và quân cờ cũ giữ nguyên chữ.
- Khác bản 2.1: không phóng gần camera, thay bằng tuyết khép về phía cây; khung trang trí không đóng khi chạm nền; tay "vẫy chào" vẫy được cả khi tay kia cầm đồ.
- Ly chocolate nóng trong `docs/ux-writing-v1.md` có cùng ý "thân rồi thì im re". Khi đưa ly đó vào game thì đổi câu mở.

### Số để chỉnh cảm giác chơi (`SNOW_TUNE` trong `src/game/snowman.js`)

| | Đế | Thân | Đầu |
|---|---|---|---|
| Quãng lăn (điểm) | 420 | 300 | 180 |
| Tốc độ đẩy khi đã lớn (đi bộ là 112) | 70 | 80 | 95 |

Dựng tính theo bán kính quả bên dưới: lệch tới 15% là cân, tới 45% là nghiêng, hơn nữa là trượt. Trượt 2 lần thì Nam xin đỡ. Quả cầu tự đung đưa ±4 điểm, tắt khi giảm chuyển động. Giữ tim 1,5 giây, im lặng 3 giây, tên 24 ký tự. Đây là số khởi điểm, chưa ai chơi thử bằng tay trên điện thoại.

### Đã kiểm tra

- `node --test tests/*.test.mjs`: 39 đạt, trong đó 8 bài mới ở `tests/snowman.test.mjs` (đủ 60 tổ hợp mắt, tay, đồ cầm).
- `tests/e2e/snowman-check.cjs`: chơi thật bằng Chromium ở `1280×800`, `390×844`, `390×680`, `375×667`, `360×740` (giảm chuyển động), `320×568`. Có cảm ứng, bàn phím, rời rồi nặn tiếp, Sữa đứng sát, vào nhà lúc Nam đang về, bốn kiểu ẩn/hiện tên trên ảnh, bàn phím ảo giả lập, hộp đồ cũ gọi từ trong sân, mùa thường không có dấu vết. Hai cỡ đầu lăn đủ quãng cả ba quả, bốn cỡ còn lại chỉ lăn đoạn cuối cho nhanh.
- Chạy lại `memories-check`, `room-check`, `instagram-check`: đều đạt.
- Vẽ sân khoảng 0,7–0,8 ms mỗi khung hình trên máy kiểm thử, ngang khu vườn.

```bash
python3 -m http.server 8765
NODE_PATH=$(npm root -g) node tests/e2e/snowman-check.cjs http://localhost:8765/ [thư mục ảnh] [một cỡ, ví dụ 390x680]
```

Mở thử: `http://localhost:8765/?season=winter`, đi tới gốc cây thông cạnh Quầy bar, bấm A hoặc E.

### Chưa kiểm được ở đây

- Điện thoại thật: cảm giác đẩy quả cầu bằng cần gạt, giữ nút trao tim, gõ tên có dấu bằng bàn phím tiếng Việt.
- Instagram iOS và Android: nhấn giữ để lưu ảnh, bàn phím che màn hình.
- Nghe thật tiếng gió, tiếng tuyết, tiếng máy ảnh (mới, chưa đo độ to).

### Đang chờ Nam

- Chơi thử rồi cho biết quãng lăn dài hay ngắn, dựng khó hay dễ.
- Quyết định khi nào gộp `feat/memories` vào nhánh khác. Gộp xong mới xem được bản xem trước đường dẫn thật.

### Việc kế tiếp

1. Chỉnh `SNOW_TUNE` theo phản hồi trên máy thật.
2. Giai đoạn 5: đã xong ngày 23/12.
3. Nhớ bạn tuyết qua các lần ghé cần Firebase, làm ở `feat/firebase-v2`, không làm ở nhánh này.

## Bản trước — 2026-12-22 (Claude Code, phòng lục giác và vẽ lại đồ vật trong nhà Nam)

- **Đã làm** (bảng tọa độ ở mục "Trong phòng `room_home`" của `architecture.md`):
  - Phòng trong nhà thành hình lục giác, đồ lớn áp lưng vào ba mảng tường sau (tủ sách, bàn, bể cá xoay theo tường chéo; máy game cạnh tivi); cửa ra chuyển xuống cạnh dưới. Nhà ngoài vườn giữ nguyên.
  - Vẽ lại toàn bộ đồ vật cùng một góc nhìn (`src/render/room-props.js`). Tivi quay ra ngoài, thấy hình 3 kênh theo mùa. Thêm tranh bốn mèo, khu vườn, núi hoàng hôn, ổ mèo, giày và ô.
  - Vị trí mọi món gom về `ROOM_LAYOUT` trong `src/data/world.js`. Sửa lỗi khách đứng sau đồ vật mà vẫn đè lên trước.
  - Cần gạt: trượt dọc tường chéo, lách qua góc đồ vật. Tivi báo đúng tên kênh đang hiện.
- **Đo được (trước → nay):** sàn đi được 54–58% → khoảng 72%; hai món gần nhau nhất 6 → 52 điểm; vùng bấm A nhỏ nhất 82 → 1.300; lối hẹp nhất 26 → 40.
- **Kiểm tra:** `tests/room.test.mjs` và `tests/e2e/room-check.cjs` (chạm từng món, rồi đi tới từng món chỉ bằng cần gạt + nút A) đạt 5 cỡ màn hình × 2 mùa; các bài cũ đều đạt.
- **Chưa kiểm:** điện thoại thật.

## Bản trước — 2026-12-22 (Claude Code, Chiếc hộp đồ cũ, Cuộn phim ra về, Căn phòng của những suy nghĩ)

- **Đã làm** (chi tiết ở mục "Kỷ niệm" trong `architecture.md`):
  - **Chiếc hộp đồ cũ:** mỗi lượt bốc ngầm một trong 5 việc; khách làm đúng việc đó thì hộp hiện ở chỗ ngẫu nhiên. Bên trong có 6 món.
  - **Cuộn phim:** cổng "Ra về" ở mép nam và nút trong lá thư 5/5. Phim chỉ kể việc khách đã làm, cuối phim có ảnh 1080×1920. Tên, lá Tarot, điều ước mặc định không lên ảnh.
  - **Căn phòng của những suy nghĩ:** bàn làm việc trong nhà, chỉ mở ban đêm, có nhạc jazz riêng. Ban ngày Nam hẹn tối quay lại.
  - Vuốt Mực thỉnh thoảng được hôn lén.
- Chữ của `OLD_BOX_ITEMS` và `NIGHT_THOUGHTS` đã điền ngày 23/12, bỏ cơ chế `draft`. **Không tự bịa kỷ niệm.**
- **Kiểm tra:** `tests/memories.test.mjs`, `tests/e2e/memories-check.cjs` (5 cỡ màn hình, đủ 5 việc gọi hộp, UA Instagram, giảm chuyển động), các bài kiểm thử cũ đều đạt. Nhạc jazz −32,5 LUFS, ngang đĩa nhạc.
- **Chưa kiểm:** điện thoại thật, nghe thật bằng tai.
- **Quy ước nhánh (chủ dự án chốt):** tính năng game mới làm ở `feat/memories`, tách từ `feat/winter`, **không có mã Firebase**. `feat/firebase-v2` chỉ dành cho phần kết nối Firebase, không đưa tính năng game mới vào khi chưa được yêu cầu.

  ```text
  main → work → feat/winter ─┬─ feat/memories      (game: đổi mùa, sửa âm thanh, ba tính năng mới)
                             └─ feat/firebase-v2   (kết nối Firebase)
  ```

## Bản trước — 2026-12-22 (Claude Code, trả nợ: đổi mùa, hình cây, ảnh chia sẻ, âm lượng)

- **Đổi mùa chạy thật:** sửa `data-season` trong `index.html` (xem mục "Đổi mùa" ở `architecture.md`). Mùa thường lấy lại hình, chữ, CSS, tiếng nền của `work`, giữ các bản sửa lỗi sau này. Mèo Xám có ở cả hai mùa; đồ Noel chỉ có ở mùa đông.
- **Vườn đam mê:** vẽ lại Hoa tuyết, Cây tầm gửi, Cây trạng nguyên, Mầm sương giá cho khớp tên.
- **Ảnh chia sẻ:** `src/share/{winter,green}.png` cùng thẻ `og:image`, `twitter:card`. Địa chỉ tuyệt đối theo `namthugian.vercel.app`; đổi tên miền thì sửa lại.
- **Âm thanh:** tiếng nền mùa đông trước đây câm hoàn toàn (`AMBIENT` gọi biến nằm trong `SFX`), đã sửa. Nhạc nền từ khoảng −57 lên −34 LUFS, đĩa nhạc từ −41 lên −32 LUFS, đỉnh dưới −18 dBFS.
- **Kiểm tra:** so từng điểm ảnh hai mùa với `feat/winter` và `work` (chỉ khác 4 cây vẽ lại), test tự động, `tests/e2e/instagram-check.cjs` đạt 5 cỡ màn hình ở cả hai mùa.
- **Chưa kiểm:** Instagram trên điện thoại thật, nghe thật bằng tai, bản xem trước đường dẫn sau khi lên `main`.

## Bản trước — 2026-12-22 (Claude Code, bàn giao toàn dự án: `feat/firebase-v2` có game mùa đông và nhớ tên khách quen)

- **Đã xong:** khách bấm "OK, nhớ mình" ở lần đầu, các lần sau vào thẳng vườn. Nhận diện bằng cookie `nam_guest` đã ký (HttpOnly, 90 ngày). Lưu tên, nhân vật, lượt ghé, tỉnh/thành gần đúng; **không lưu và không nhận diện bằng IP**. Chi tiết ở mục ngay bên dưới.
- **Kiểm tra:** `node --test tests/*.test.mjs` 18 đạt, 1 bỏ qua; `backend.test.mjs` trên Firestore Emulator 8/8; Playwright 6 viewport đủ luồng mới / quay lại / sửa / quên / từ chối. Vercel deploy thành công.
- **Đang chờ chủ dự án:** tạo Firestore và điền biến môi trường trên Vercel theo `docs/firebase-setup-spark.md`. Trước khi có khóa, API trả 503 và game chạy như bản tĩnh.
- **Chưa kiểm:** Firebase và Vercel thật, cron dọn dữ liệu trên Production, cookie trong Instagram trên điện thoại thật.
- **Bước tiếp theo:** khi đã có khóa, nhập tên → tải lại trang → phải vào thẳng vườn; kiểm `visitors` trong Firestore có `lastCity` và không có IP. Đưa sửa đổi game từ `feat/winter` sang bằng `git merge`, không làm ngược lại.

## Bản trước — 2026-12-22 (Claude Code, bàn giao toàn dự án: `feat/winter` là bản game mới nhất)

- **Đã xong gần đây:** khối Tarot trở lại đúng câu của `work`; bỏ từ khóa của 22 lá (66 thông điệp giữ nguyên); tên lá trên PNG tách 2 dòng. Chữ mùa đông ngoài Tarot giữ nguyên theo ý chủ dự án.
- **Kiểm tra:** `tests/core.test.mjs` 11/11; 66 thông điệp Tarot trên 6 viewport (`320×568` → `1280×800`) không tràn, không lỗi console.
- **Chưa kiểm:** Instagram trên điện thoại thật, nghe thật âm thanh, nhấn giữ để lưu ảnh.
- **Còn nợ:** hằng `WINTER` trong `src/data/season.js` chưa được module nào đọc, nên chưa tắt được giao diện Giáng sinh; chưa có `og:image` khi chia sẻ link.
- **Ý tưởng đã gợi ý, chủ dự án chưa chọn:** hộp quà đếm ngược dưới cây thông, tự đổi mùa theo ngày, câu cá ở ao, Nam ngồi cùng ở ghế cạnh ao, thói quen riêng từng mèo, thiệp gửi qua link.
- **Bước tiếp theo:** thử trên điện thoại thật, rồi gộp vào `main` khi được duyệt. (Quy ước nhánh mới: xem mục trên cùng.)
- **Bản đồ nhánh** (`A → B` nghĩa là B chứa toàn bộ A): `main` → `work` → `feat/winter` → `feat/firebase-v2`.

  | Nhánh | Commit code | Nội dung |
  |---|---|---|
  | `main` | `7623912` | Bản ổn định 14/12. Liên hệ vẫn là mẫu (`instagram.com`, `hello@example.com`) |
  | `work` | `01ae6bd` | Lời thoại mới, liên hệ thật, món bí mật quầy bar, tối ưu FPS, không lưu `localStorage` |
  | `feat/winter` | `6aa89e1` | **Bản game mới nhất**: giao diện Giáng sinh, mèo Xám, nhạc Noel, Tarot bỏ từ khóa |
  | `feat/firebase-v2` | `6c956c5` | Game mùa đông + backend: nhớ tên khách, lượt ghé, hộp thư riêng |
  | `chore/env-setup` | `af400b7` | Chỉ thêm `.agents/environment.json`, PR số 1 đang mở |
  | `feat/passion-garden`, `feat/firebase-analytics` | `87a01a6`, `9e51f32` | Không dùng nữa: nhánh đầu đã gộp hết vào `main`, nhánh sau đã có `feat/firebase-v2` thay thế |

## Bản trước — 2026-12-22 (Claude Code, gộp bản mùa đông vào `feat/firebase-v2` và thêm nhớ tên khách quen, trên `claude/adoring-curie-35aiqe`)

- **Gộp:** `feat/firebase-v2` + `feat/winter`. Backend cắm qua `registerExtension`/`onGardenEvent` trong [`src/ui/remember.js`](../src/ui/remember.js), nên `main.js` chỉ thêm vài dòng.
- **Nhớ khách:** lần đầu bấm "OK, nhớ mình" → `POST /api/profile` lưu tên, nhân vật, quốc gia/vùng/thành phố. Lần sau `GET /api/profile` đọc cookie `nam_guest` (HttpOnly, đã ký) khi đang loading (chờ tối đa 4s) rồi vào thẳng vườn. "Không lưu" thì không gửi gì. Bấm ảnh đại diện → "Quên mình đi" để xóa.
- **Không dùng IP để nhận diện và không lưu IP** (Wi‑Fi chung trùng IP, 4G đổi IP). Trạng thái consent chỉ trong RAM, không có `localStorage`.
- **Sửa kèm:** xóa dữ liệu thất bại không còn báo thành công; lượt ghé đầu vẫn được đếm sau khi lưu hồ sơ; `vercel.json` build ra `dist` và có cron dọn dữ liệu.
- **Kiểm tra:** `node --test tests/*.test.mjs` 18 đạt, 1 bỏ qua (cần emulator); `backend.test.mjs` trên Firestore Emulator thật 8/8; Playwright 6 viewport đủ luồng mới / quay lại / sửa / quên / từ chối, 0 lỗi console, 0 tràn ngang; chạy không có API vẫn như bản tĩnh.
- **Chưa kiểm:** Firebase và Vercel thật (chưa có khóa), cookie trong Instagram trên điện thoại thật.

## Bản trước — 2026-12-22 (Claude Code, lấy lại nội dung Tarot của `work` cho bản mùa đông, nhánh `claude/adoring-curie-35aiqe`)

- **Thay đổi:** `BAR_TAROT_COPY` trong `src/data/content.js` (`introPrompt`, `cardFooter`) trở lại đúng câu của `work`. `BAR_TAROT_CARDS` (22 lá, 66 thông điệp) vốn đã giống `work`. Theo yêu cầu chủ dự án, đã bỏ trường `keywords` của 22 lá cùng chỗ hiển thị trong hộp thoại, thẻ PNG và CSS; tên lá trên PNG tách 2 dòng (Anh / Việt) để không bị ép ngang. Các câu mùa đông ngoài khối Tarot giữ nguyên.
- **Kiểm tra:** `node --check`, `node --test tests/core.test.mjs` và bốc bài thật trên Chromium ở 5 viewport.
- **Bước tiếp theo:** chủ dự án xác nhận những phần nội dung mùa đông khác cần sửa; nhánh `feat/winter` chưa có thay đổi này.

## Bản trước — 2026-12-21 (Claude Sonnet 5.5, sửa mèo xuyên ao, mèo luân phiên ở bar, âm thanh pha chế, kính thiên văn mùa đông, trên `feat/winter`, chưa commit)

- **Mèo xuyên Ao cá:** `update.js` cho mèo di chuyển bằng `stepWalker()` mới trong `collision.js` (dùng `isBlocked`, trượt theo trục, khi chạm thẳng vào ao thì đi theo tiếp tuyến elip có độ lệch nhỏ ra ngoài, nhớ chiều trong `cat.slide`); lực đẩy tách mèo không còn đẩy vào ao/nhà. Test `pond: no walker...` trong `tests/core.test.mjs` (mèo theo sau đi xuyên ao 4 hướng + mọi spawn/waypoint đi được).
- **Bar:** `BAR_CATS` trong `content.js`; mỗi lần `openBar` một bé (Sữa → Mực → Husky → Xám, xoay vòng trong RAM) nằm trên quầy, `drawBar(..., cat)` có bảng màu từng bé; aria-label, menu Khám phá, lời kể, tiếng meo theo bé. Xám: lời thoại mới (mèo nhà Thanh, 6kg, gửi chơi vườn Nam).
- **Âm thanh quầy bar:** `SFX.brew(kind)` (espresso, latte, milk, shake, tea), `SFX.cupClink()`, `SFX.barAmbience()` trong `audio.js`; trường `brew` trên từng món (`BAR_DRINKS`, `BAR_SECRET_DRINKS`). Bấm "Phục vụ ngay" hoặc rời bar thì mờ dần; tắt loa thì không tạo node.
- **Kính thiên văn:** ban ngày là hoàng hôn mùa đông (núi tuyết, hồ băng, nhà gỗ khói ấm, thông phủ tuyết, tuyết rơi); ban đêm thêm đồi tuyết, thông phủ tuyết, tuyết rơi. Lời thoại/nhãn cập nhật.
- **Kiểm tra:** `node --check` toàn bộ, `node --test tests/core.test.mjs` 11/11; Chrome: 4 bé xoay đúng, kính thiên văn ban ngày đúng hình, 0 lỗi console, các kiểu `brew` chạy không lỗi.
- **Kiểm thêm (Chrome headless CDP):** 5 viewport (`390×844`, `390×680`, `375×667`, `360×740`, `1280×800`): 0 tràn ngang, 0 lỗi console, câu thoại Xám dài nhất, Quầy bar, kính thiên văn đều nằm gọn trong màn hình; `tests/e2e/export-check.mjs` chạy đủ 35 dòng như bản trước; Xám đi theo quanh ao trong vòng lặp game thật (khoảng cách tối thiểu tới ao 5.0); kính thiên văn ban đêm đã xem.
- **Chưa kiểm:** nghe thật âm thanh (độ to, độ dễ chịu); `prefers-reduced-motion`; thiết bị/Instagram IAB thật.

## Bản trước — 2026-12-21 (Claude Sonnet 5.5, giao diện mùa đông / Giáng sinh toàn bộ trên `work`, chưa commit)

- **Đã làm:** chuyển toàn bộ game sang mùa đông. Chung: [`src/data/season.js`](../src/data/season.js) (bảng màu `WINTER_PALETTE`, `lightColor`). Ngoại cảnh: `terrain.js` (nền tuyết, người tuyết, quà, xe trượt), `sky.js` (trời đông, cực quang, núi tuyết), `buildings.js` (mái tuyết, đèn dây, vòng nguyệt quế, cây sồi giữa vườn thành cây thông Noel), `pond.js` (ao không đóng băng, có mảng băng), [`src/render/snow.js`](../src/render/snow.js) mới (tuyết rơi: 48 hạt mobile / 90 desktop, 18 hạt khi `prefers-reduced-motion`). Trong nhà: `interior.js`, `room-art.js` (cây thông, lò sưởi, tất, vòng hoa; thêm vật cản cây thông vào `ROOM_SOLIDS` ở `world.js`). Quầy bar, vườn: `render/bar.js`, `garden.js`, `garden-cards.js`. Nhân vật: nón `santa` và `reindeer`, khăn đỏ, mèo đội nón; 3 vật phẩm bí mật giữ id `clover`/`star`/`key` nhưng thành kẹo gậy, ngôi sao, chuông vàng. Kịch bản/nội dung tiếng Việt trong `content.js` viết lại theo Giáng sinh; thêm bài Jingle Bells và `christmasPlaylist` trong `christmas.js`. Âm thanh: [`src/core/bgm.js`](../src/core/bgm.js) mới (nhạc Noel lặp, chỉ chạy sau khi bấm loa, tạm dừng khi ẩn tab hoặc khi đĩa nhạc ở quầy bar phát); 4 lớp nền giữ khóa cũ nhưng đổi thành gió tuyết, chuông xe tuyết, lửa lách tách, chuông nhà thờ. UI: toàn bộ `styles/*.css` và `index.html` đổi sang xanh đêm, kem, đỏ, xanh lá, vàng.
- **Kiểm tra:** `node --check` toàn bộ OK; `node --test tests/core.test.mjs` 10/10 PASS (thêm 1 test hợp đồng nón/bí mật/playlist). Chrome tại `localhost`, viewport 575×593 (bố cục mobile): 0 lỗi console qua onboarding, ngoại cảnh ngày và đêm (giả lập `Date.now`), phòng khách, quầy bar, vườn đam mê; bấm loa thì BGM chạy; rAF p95 `16.8ms`, 0/240 khung > 20ms; không tràn ngang.
- **Chưa kiểm:** nghe thật âm thanh (độ to, chuyển bài); `390×680`, `375×667`, `360×740` và desktop `1280×800` thật (cửa sổ trình duyệt không resize được); `prefers-reduced-motion`; độ tương phản chữ đo thực tế (hook impeccable báo nhiều mục, một số `attribution unknown`); tarot, kính thiên văn, Cờ Vua/Caro, Arcade dưới màu mới; thẻ PNG xuất ra.
- **Lưu ý:** sprite cây trong vườn đam mê chưa đổi theo tên mới (ví dụ "Cây thông con" vẫn vẽ hoa hướng dương). `NAM_APPEARANCE.hat` và `DEFAULT_APPEARANCE.hat` đã đặt `santa`. Pine/bụi được phủ tuyết ở cả `terrain.js` lẫn `buildings.js` (`snowify`), nhìn ổn nhưng có thể gộp.
- **Sửa lỗi chạm nhanh trên mobile (mở rồi đóng ngay):** nhiều hành động chạy ở `pointerdown` (nút A, chạm canvas) và mở overlay/dialog phủ dưới ngón tay; `click` lúc nhả rơi vào nền (đóng nhầm) hoặc vào nút bên trong (kích hoạt nhầm, ví dụ "Ngồi xuống" ở quầy bar). Sửa chung trong `src/game/controls.js`: listener `click` giai đoạn capture bỏ qua mọi click mà `pointerdown` bắt đầu ở phần tử không liên quan (cùng phần tử, cha hoặc con thì giữ; bàn phím `detail===0` và phần tử đã bị gỡ khỏi DOM thì giữ). Đã thử bằng chuỗi sự kiện pointer: tủ sách, kính thiên văn, Todolist, sofa, máy game, bảng thông báo, hộp thư, vườn đam mê, quầy bar đều giữ nguyên sau khi nhả; chạm thật vào nút trong hộp thoại và chạm nền để đóng vẫn hoạt động. Chưa thử trên điện thoại thật.
- **Bước tiếp theo:** chạy ma trận viewport thật, kiểm `prefers-reduced-motion`, nghe thử âm thanh, đo contrast, rồi commit khi chủ dự án đồng ý.

## Bản cùng ngày — 2026-12-21 (Claude Sonnet 5.5, hoàn thiện Lưu PNG / Chia sẻ ảnh trên `work`, chưa commit)

- **Vấn đề:** [`src/ui/png.js`](../src/ui/png.js) (dùng ở hóa đơn, Tarot, 3 thẻ Vườn đam mê) chỉ dùng `a[download]` + data URL và khi không chia sẻ được thì chỉ hiện chữ bảo "chọn Lưu PNG" — vòng lặp vô ích trong trình duyệt Instagram/Facebook/TikTok (bỏ qua `download`, không có Web Share cho tệp). Điều hướng sang ảnh không dùng được vì trạng thái chỉ nằm trong RAM. Đo trước khi sửa: trên Chrome desktop tải PNG **vẫn chạy**; lỗi trong IAB thật không giả lập được, nên bản sửa mang tính phòng thủ.
- **Đã làm:** viết lại `png.js` giữ nguyên API `pngActions(canvas, status, filename)` (không phải sửa `bar.js`/`garden.js`): tải bằng blob URL (thu hồi sau 30s) và luôn kèm nút **Xem ảnh**; nhận diện IAB (`Instagram|FBAN|FBAV|Line|TikTok|Zalo...`) thì mở ngay bản xem ảnh; chia sẻ chờ blob sẵn sàng, có phản hồi "Đã chia sẻ", `AbortError` im lặng, các lỗi/thiếu API khác mở bản xem ảnh. Bản xem ảnh là `<dialog>` `showModal()` (nằm trên hộp thoại Quầy bar/Vườn), nhấn giữ để lưu hoặc chụp màn hình, Esc/nền/nút Đóng (44px) đều đóng, trả focus, thu hồi URL. Mới: [`styles/png-preview.css`](../styles/png-preview.css) (tự nạp từ `png.js` lần đầu dùng, không sửa `index.html`), `PNG_COPY` trong `content.js`, [`tests/e2e/export-check.mjs`](../tests/e2e/export-check.mjs).
- **Kiểm tra (Chrome headless + CDP, bản HEAD kèm các tệp trên, CSP bật):** 5 vị trí xuất ảnh × 6 tình huống = 30/30 đúng: tải ra tệp PNG đúng kích thước (`1080×1920` hóa đơn/Tarot/thẻ hạt giống, `960×888` ảnh chụp, `800×800` tranh pixel); UA Instagram → mở bản xem ảnh, không tải, `location` không đổi; `share` giả lập nhận `File` `image/png` đúng tên và kích thước; không có share / `NotAllowedError` → bản xem ảnh; `AbortError` → im lặng. Chrome thật: bản xem ảnh nằm trên Quầy bar, vừa viewport cao `657px`; click thật rồi Esc chỉ đóng bản xem ảnh, Quầy bar còn mở, focus về nút gọi. Lưu ý quan trọng: `navigator.share()` tiêu thụ thao tác người dùng; nếu sau đó `showModal()` chạy không còn thao tác thì Chrome gộp "close watcher" với hộp thoại bên dưới và một lần Esc/Back đóng cả Quầy bar. Vì vậy khi chia sẻ thất bại mà `navigator.userActivation.isActive` là false, `png.js` KHÔNG tự mở bản xem ảnh mà hiện link **Xem ảnh** (bấm vào cho thao tác mới). Đã kiểm bằng click thật: link → mở bản xem ảnh (ảnh là data URL) → Esc chỉ đóng bản xem ảnh, Quầy bar còn mở. Bản chụp trên cây làm việc thật (kèm giao diện mùa đông của phiên khác, CSP bật, không bypass): 36/36 ô đúng, kích thước tệp đúng, chỉ có 1 lỗi log là Chrome chặn `navigator.vibrate` khi chưa có chạm (chỉ do tự động hóa). Tệp `downloads.html` 0B xuất hiện lẻ tẻ trong thư mục tải của harness không đi kèm sự kiện `Browser.downloadWillBegin` nào, nên không do `png.js` tạo ra.
- **Chưa kiểm:** nhấn giữ lưu ảnh trong Instagram IAB iOS/Android thật, khung chia sẻ hệ điều hành thật, tải trong Android IAB; chưa chạy qua nút bấm thật trong Quầy bar/Vườn (đã gọi đúng hàm và canvas thật); chưa kiểm dưới giao diện mùa đông đầy đủ (thẻ PNG dùng bản vẽ của bản mùa đông).

## Bản trước cùng ngày — 2026-12-21 (Claude Sonnet 5.5, củng cố bảo mật tĩnh, đồng bộ tài liệu & thêm test trên `work`)

- **Đã làm (chưa commit):**
  - [`index.html`](../index.html): thêm CSP qua `<meta>` (`script-src 'self'`, chỉ Google Fonts là nguồn ngoài, `style-src-attr 'unsafe-inline'` vì `todo-bar` và `--caro-n` dùng thuộc tính `style` trong `innerHTML`, `object-src 'none'`, `base-uri 'none'`) và `<meta name="referrer">`.
  - [`vercel.json`](../vercel.json) mới: header CSP (giống meta, thêm `frame-ancestors 'self'`), HSTS, `nosniff`, Referrer-Policy, Permissions-Policy (không chặn `web-share`/`fullscreen`). **Chưa triển khai nên chưa kiểm bằng `curl -sI`.**
  - [`.gitignore`](../.gitignore) mới (`.env*`, `*.pem`, `.claude/settings.local.json`, `scratch/`...).
  - Sửa mô tả sai cho `work` ở `README.md`, `agents/architecture.md`, `docs/vercel.md` (không còn `localStorage`, bỏ TikTok, liên hệ thật).
  - [`tests/core.test.mjs`](../tests/core.test.mjs): thêm test `hooks` (**9/9 PASS**).
- **Kiểm tra:** `node --check` toàn bộ OK; Chromium `localhost:8765` có CSP, listener `securitypolicyviolation` ghi **0 vi phạm** qua tạo nhân vật, Todolist (thanh `199px`), Tủ sách, Hộp thư, Cờ Caro 11 cột, Cờ Vua 64 ô, Quầy bar, Vườn đam mê, `pngActions`. Chưa thử tải/chia sẻ PNG thật, Tarot, kính thiên văn, mobile `390×680`.
- **Benchmark FPS đã vào repo (không dependency):** [`tests/bench/frame-cost.js`](../tests/bench/frame-cost.js) (`runFrameBench()` đo CPU JS của `updateGame`/`renderGame`/`drawBackdrop`; `runCadenceBench(ms, hour)` đo nhịp rAF của vòng lặp thật, gồm cả raster/composite) và [`tests/bench/run-cdp.mjs`](../tests/bench/run-cdp.mjs) (chạy Chrome headless cài sẵn, giả lập `390×680` DPR 2 mobile, đặt CPU throttle qua CDP: `python3 -m http.server 8765 & node tests/bench/run-cdp.mjs --rates=1,4,8 --ms=6000 [--hide=bg,filters,hud]`).
- **Kết quả (đo trên bản HEAD sạch `01ae6bd`, `390×680`, DPR 2, canvas `640×640`, ngoại cảnh, 6s/lần; harness xác nhận thế giới đang vẽ thật: `setupOpen=false`, `loadingActive=false`, canvas thay đổi giữa hai lần chụp):** nhịp rAF ở **1× / 4× / 8× CPU** đều `p95 16.7–16.8ms`; số khung `> 33ms`: 0 / 0 / 1; số khung `> 20ms` trên ~360: 0 / 1 / 2 (ngày) và 0 / 0 / 8 (đêm, 8×). **Throttle đã được chứng minh áp dụng** bằng vòng lặp hiệu chuẩn cố định: `20ms → 86ms (4.3×) → 309ms (15×)`. JS mỗi khung dưới ~`0.5ms`, ở ngưỡng phân giải timer.
- **Giới hạn của phép đo (quan trọng):** `Emulation.setCPUThrottlingRate` chỉ làm chậm luồng chính của renderer; raster, GPU và compositor vẫn chạy full tốc độ, và Chrome headless raster khác GPU điện thoại. Kết luận chỉ là: **chi phí luồng chính không phải nút thắt tới 4× (8× bắt đầu có vài khung rớt)**; không loại trừ được rớt khung do raster/GPU hoặc trình duyệt Instagram. **Vấn đề p95 `33ms` cũ chưa được tái hiện và chưa được "sửa"**: không đổi mã render. Số đo cũ `9–12/84` khung rớt là có thật ở lần đo trước, nguyên nhân chưa xác định.
- **Chưa đo bản giao diện mùa đông** (`snow.js`, `season.js` và các thay đổi vẽ liên quan chưa nằm trong HEAD `01ae6bd`); hạt tuyết là chi phí mỗi khung mới đáng nghi nhất. CSP chưa được kiểm tra với bản đó.
- **Bước tiếp theo:** (1) chạy lại `node tests/bench/run-cdp.mjs --rates=1,4,8` sau khi bản mùa đông được commit; (2) test trên Instagram IAB thật; (3) nếu máy thật còn rớt khung, dùng `--hide=bg` / `--hide=filters` / `--hide=hud` để loại trừ từng yếu tố (runner tự bỏ qua CSP và kiểm tra phần tử đã thật sự bị ẩn).

## Bản trước — 2026-12-17 (Antigravity / `/ponytail`, sửa trọn bộ 12 mục review: logic, an toàn, tối ưu FPS, dọn code & thêm `node:test` trên `work`)

- **Nhánh hiện tại:** `work` (đã hoàn tất trọn bộ 5 đợt sửa 12 mục review, qua toàn bộ QA + audit hậu chỉnh sửa và push lên `origin/work`; 100% tĩnh, không lưu cache cục bộ, giữ nguyên liên hệ thật `@nvon.5` / `dotranphuongnam@gmail.com` và 0 mã Firebase).
- **Đợt 1 — Logic & an toàn (đã xong mục 2, 3, 4, 5, 7, 8, 9):**
  - [`src/core/profile.js`](../src/core/profile.js): `hydrateProgress()` lọc trùng bằng `new Set` và đối chiếu `QUEST_ORDER.includes(id)` để chặn khóa trùng hoặc khóa prototype (`"toString"`).
  - [`src/ui/dialogs.js`](../src/ui/dialogs.js): Quản lý `endingTimer` (hủy khi mở hộp thoại/công trình khác và chỉ mở Lá Thư Bí Mật khi `!isUiBlocking()`); giữ đúng `lastFocusEl` khi mở lồng Tủ sách (`if (!dialogOpen)`).
  - [`src/ui/arcade.js`](../src/ui/arcade.js): Gom `handleTetrisOver()` dùng chung cho cả rơi tự động lẫn thả cứng/mềm (`Space`/`ArrowDown`) để luôn phát `garden:arcade-score`, rung và bật bóng thoại Nam.
  - [`src/ui/bar.js`](../src/ui/bar.js) & [`src/core/audio.js`](../src/core/audio.js): Chỉ ghi nhận mở khóa món bí mật (`openedSecrets`) trong `serve()` khi ly thật sự được phục vụ; bọc `try/catch` cho `SFX.rain()`/`stopRecord()` và tạm dừng nốt nhạc đĩa cổ điển khi `document.hidden`.
  - [`src/game/input.js`](../src/game/input.js): Dùng chung `isUiBlocking()` cho `#btn-avatar` và `#btn-progress`.
- **Đợt 2 — Tối ưu khung hình & chống giật mobile (đã xong mục 1, 6, 12):**
  - [`src/main.js`](../src/main.js): Tạm dừng nền và vòng lặp thế giới phía sau `#setup-screen`, `#loading-screen` và `#telescope-overlay` (`worldPaused`), đồng thời giới hạn nhịp preview tạo nhân vật ở `24fps` (`setupPreviewDue`).
  - [`src/render/render.js`](../src/render/render.js), [`src/render/pond.js`](../src/render/pond.js), [`src/render/buildings.js`](../src/render/buildings.js): Cache sprite ánh đèn (`LAMP_GLOW_SPRITE`, `POND_LAMP_GLOW`) và viền tối (`getVignetteCache`), cắt vùng vẽ `mapCache`/tint theo camera, loại bỏ mảng 32 canvas `cropFrames` (giữ 1 luống tĩnh + vẽ động 12 ngọn cây bằng `drawSwayingCrops`).
  - [`src/render/sky.js`](../src/render/sky.js), [`src/render/avatars.js`](../src/render/avatars.js), [`src/render/animals.js`](../src/render/animals.js): Cache nền trời tĩnh (`bgSkyCache`) & đường chân trời (`bgHorizonCache`) theo `(scene, w, h, minute)`, và cache độ rộng tên nhân vật / 3 bé mèo (reset sau `document.fonts.ready`).
  - **Đo lại benchmark `4× CPU` (`390×680`, DPR 2 — trước → sau):**
    - `SETUP_SCREEN`: `46.06ms` (`p95 66.6ms`, `29/35` > 33ms) → **`16.66ms`** (`p95 16.7ms`, **`0/97`** > 33ms, khóa 60 FPS).
    - `OUTDOOR_NIGHT`: `37.83ms` (`p95 50.1ms`, `26/53` > 33ms) → **`24.02ms`** (`p50 16.8ms`, `p95 33.4ms`, `9/84` > 33ms).
    - `OUTDOOR_DAY`: `35.73ms` (`p95 50.0ms`, `max 66.6ms`, `20/56` > 33ms) → **`24.80ms`** (`p95 33.4ms`, `max 33.4ms`, `12/81` > 33ms).
    - `TELESCOPE_OPEN`: `26.86ms` (`38/60` > 20ms) → **`19.76ms`** (`p50 16.7ms`, `1/81` > 33ms).
    - `ROOM_HOME_NIGHT`: `17.01ms` → **`16.49ms`** (`0/98` > 20ms); `BAR_OPEN`: `16.53ms` → **`16.51ms`** (`0/97` > 20ms).
- **Đợt 3 — Gộp code lặp & dọn code/CSS chết (đã xong mục 10):**
  - [`src/ui/overlays.js`](../src/ui/overlays.js) & [`src/ui/dialogs.js`](../src/ui/dialogs.js): Mở rộng `bindSheetSwipe` hỗ trợ nhiều tay cầm + callback `canDrag`/`onDrag`/`onReset`, xóa khối vuốt bottom-sheet lặp 43 dòng trong `dialogs.js`.
  - [`src/game/entities.js`](../src/game/entities.js), [`src/game/update.js`](../src/game/update.js), [`src/data/content.js`](../src/data/content.js): Xóa `spawnNotes`, `namNpc.trail` và 3 chuỗi `D.home/board/mail.clue` không còn dùng.
  - [`styles/dialogs.css`](../styles/dialogs.css) & [`styles/room.css`](../styles/room.css): Xóa các class CSS chết `.nam-quote-bar`, `.nam-quote-badge`, `.quote-page-label`, `.todo-note`. (`WAVE3_SYNTAX_OK`, `ZERO_DEAD_REFS`).
- **Đợt 4 — Bộ kiểm thử tự động không dependency (đã xong mục 11):**
  - Thêm [`tests/core.test.mjs`](../tests/core.test.mjs) chạy bằng `node --test` (8 test phủ `hydrateProgress` + chống khóa prototype, `clearLocalGameCache`, ràng buộc `CONTACT`/`QUEST_CLUES`/`BAR_SECRET_DRINKS` và 4 engine Cờ Vua/Caro/Tetris/Đập chuột) — **8/8 PASS** (`0.28s`). Đồng thời chỉnh `hydrateProgress` trong [`src/core/profile.js`](../src/core/profile.js) cắt sạch khoảng trắng cuối sau `slice(0, 24)`.
- **Đợt 5 — Kiểm thử toàn diện & `/ponytail-review` + `/ponytail-audit` hậu chỉnh sửa:**
  - `node --check` toàn bộ 57 module `src/**/*.js`, `node --test tests/core.test.mjs` (**8/8 PASS**), 0 mã Firebase/`fetch(`/TikTok, 0 truy cập `localStorage.`/`sessionStorage.` ngoài `src/core/cache.js`, 0 sink bảo mật (`eval`, `document.write`, link `_blank` thiếu `rel="noopener"`), 0 timer `setInterval` rò rỉ.
  - Playwright 3 bộ: `qa_work_release.py` (**7/7 viewport PASS**, HUD mobile `80px`), `qa_secret_bar.py` (**7/7 viewport + `prefers-reduced-motion` + 8/8 món bí mật PASS**), `qa_wave1_regressions.py` (**PASS**: hủy rót giữa chừng Quầy bar không mở khóa sớm, phục vụ xong mới mở `1/8`, `#btn-avatar` bị chặn bởi `isUiBlocking()`, vuốt `#sheet-handle` dùng chung `bindSheetSwipe`, mở lồng Tủ sách trả đúng focus về nút mở).
  - Rà soát hậu chỉnh sửa theo `/ponytail-review` & `/ponytail-audit`: giữ `LAMP_GLOW_SPRITE` nội bộ trong `render.js`, xác nhận tọa độ `drawSwayingCrops` khớp từng pixel, xác nhận mọi `setInterval` đều kiểm tra `document.hidden` và được dọn sạch khi đóng overlay.
  - **Bước tiếp theo gợi ý:** Test thực tế trên Instagram In-App Browser (iOS/Android thật) trước khi quyết định merge `work` sang `main` hoặc nối Phase 2 Firebase.

## Bản trước — 2026-12-16 (Antigravity, đưa bản chuốt thoại + UI/UX P0–P2 + Ô bí mật Quầy bar lên nhánh `work`, giữ liên hệ thật & không lưu cache)

- **Nhánh hiện tại:** `work` (100% tĩnh, không chứa mã Firebase hay lời gọi mạng; giữ nguyên liên hệ thật Instagram `@nvon.5` / `dotranphuongnam@gmail.com`, đã bỏ TikTok và giữ trọn cơ chế tự xóa cache cục bộ `src/core/cache.js` — mọi trạng thái phiên nằm trong RAM).
- **3 nhóm thay đổi chính:**
  1. **Chuốt câu thoại & gom toàn bộ văn bản UI về `src/data/content.js`:**
     - Thêm gợi ý nhiệm vụ động theo điểm dừng tiếp theo (`QUEST_CLUES`, `QUEST_CLUE_COPY`) luôn khớp nút CTA xanh và chỉ báo `"Chặng cuối rồi!"` khi còn đúng 1 góc.
     - Gom các chuỗi UI rải rác về `src/data/content.js` (`DIALOG_COPY`, `UI_TOASTS`, `TELESCOPE_COPY`, `BOARDGAME_COPY`, `ARCADE_COPY.overlay`, `BAR_COPY`, `BAR_TAROT_COPY`, `GARDEN_COPY`), chỉnh đồng nhất xưng hô `"mình / Nam / bạn"`, `phòng khách nhỏ`, lời kính thiên văn ban ngày, `Chiếu vua`, `HẾT CHỖ RỒI!`, nhãn `Ra vườn` và nút ảnh PNG (`💾 Lưu PNG` / `📤 Chia sẻ`).
     - Giữ nguyên `CONTACT` thật (`https://www.instagram.com/nvon.5/`, `dotranphuongnam@gmail.com`), bỏ nút/link TikTok ở Hộp thư & Lá Thư Bí Mật, giữ câu nhắc lưu PNG thay vì lưu trên trình duyệt cho Vườn đam mê.
  2. **Sửa trọn bộ lỗi UI/UX P0, P1 và P2:**
     - **Chống bẫy thoát cửa phòng khách (`src/game/scene.js`, `src/game/collision.js`):** Spawn khách `(244, 192)`, Nam `(206, 194)`, `exit.maxR = 24` để vừa vào nhà nút `A` hiện `Chào`.
     - **Popover âm thanh nền khi tắt loa (`src/core/audio.js`, `src/ui/sound-controls.js`, `styles/audio.css`, `index.html`):** Chip nét đứt `.selected-muted` (`aria-pressed="false"`) kèm ghi chú trạng thái; chạm chip bất kỳ tự bật loa tổng và giữ lớp âm đó bật ngay lần đầu; `#btn-ambient-close` `34×34px`.
     - **Tối ưu `#setup-screen` trên `320×568` & `390×680` (`styles/customizer.css`):** Chống gãy dòng `↻ Xoay`, xếp 6 swatch/hàng không chạm nhãn, `#visitor-name-input` trọn vẹn trong màn hình đầu.
     - **Trợ năng, vuốt đóng & chuẩn vùng chạm (`src/ui/overlays.js`, `src/game/input.js`, `src/ui/bar.js`, `src/ui/garden.js`, `styles/*.css`, `index.html`):** `trapFocusIn` cho 5 modal/sheet, `bindSheetSwipe` bám tay cho Quầy bar & Vườn đam mê, focus container modal (`tabindex="-1"`), `#btn-avatar` `34px` (HUD mobile đúng `80px`), `#scene-exit-btn` (`Ra vườn →`) góc trên phải, tab Cờ/Arcade & ô mực Vườn đam mê `36–38px`, `.sky-foot` 2 hàng `<= 400px`, đồng bộ `#bar-sound`/`#passion-sound`, thanh phím tắt desktop (`.desktop-hint`), xào 3 lá Tarot khác nhau thật sự cho `Lá I / II / III`.
  3. **Ô bí mật Quầy bar theo tâm trạng (`src/data/content.js`, `src/render/bar.js`, `src/ui/bar.js`, `src/ui/receipt.js`, `styles/bar.css`, `styles/motion.css`, `src/core/cache.js`):**
     - Chuyển ô thứ 6 thành **`✨ Ô bí mật`** (`drawSecretDrinkIcon` ly tím mạ vàng có dấu `?` & sao), gắn `id` ổn định cho mọi món.
     - Thêm 8 món bí mật trong `BAR_SECRET_DRINKS` (2 món riêng cho mỗi tâm trạng) + `BAR_MOOD_TWISTS` khi mở chéo tâm trạng; giữ bộ sưu tập món bí mật trong **RAM phiên hiện tại** (phát `garden:state-sync` cho Firebase, thêm `nam_bar_secrets_v1` vào danh sách tự dọn của `src/core/cache.js`).
     - Nâng cấp `drawDrink()` hỗ trợ ly 2 tầng màu (`topColor`) và 7 topping pixel riêng (`cream`, `boba`, `berry`, `citrus`, `marshmallow`, `star`, `foam`); hiển thị thẻ `.bar-secret-card` (`✨ MÓN BÍ MẬT · X/8`, `Hợp: <tâm trạng>`, `Topping`, `Điều chế`), nút `✨ Thử ly bí mật khác` và in `★ MÓN BÍ MẬT` + `+ <topping>` lên Hóa đơn 0đ PNG.
- **Kết quả kiểm thử:**
  - `node --check` toàn bộ 57 module trong `src/` (`SYNTAX_OK`), 0 mã Firebase/`fetch(`/API mạng, 0 lệnh đọc/ghi `localStorage`/`sessionStorage` ngoài `src/core/cache.js`, 0 link TikTok/placeholder.
  - Playwright trên **7 viewport** (`1280×800`, `720×520`, `390×844`, `390×680` Instagram IAB, `375×667`, `360×740`, `320×568`) + `prefers-reduced-motion`: **PASS 100%** (trọn hành trình 5/5 + Ô bí mật 8/8 + kiểm tra `localStorage.length === 0` + liên hệ thật; 0 lỗi console, 0 tràn ngang, HUD mobile `80px`).

## Bản trước — 2026-12-14 (Antigravity, tự động xóa cache cục bộ trên nhánh `work` & bàn giao lưu trữ cho bản Firebase)

- **Nhánh hiện tại:** `work` (100% tĩnh, không lưu cache cục bộ trên trình duyệt; mọi việc lưu trữ bền vững sẽ do phiên bản Firebase đảm nhận qua `window.NamGardenBridge`).
- **Thay đổi chính:**
  - **Tự động xóa sạch cache cục bộ ([`src/core/cache.js`](../src/core/cache.js), [`src/main.js`](../src/main.js), [`index.html`](../index.html)):**
    - Thêm `clearLocalGameCache()` và `initNoLocalCacheGuard()` tự động xóa toàn bộ khóa game cũ/mới (`nam_garden_v2_state`, `minh_farm_v1_1_state`, `nam_passion_garden_v1`, `nam_board_scores_v1`, `nam_arcade_scores_v1`, `nam_privacy_v1`, và mọi khóa prefix `nam_` / `minh_farm_`) trong `localStorage`, `sessionStorage` cùng Cache Storage khi mở trang và khi rời trang (`pagehide` / `beforeunload`), bọc an toàn trong `try/catch`.
    - Bổ sung thẻ `<meta http-equiv="Cache-Control" content="no-store, no-cache, must-revalidate" />` và `Pragma: no-cache` trong `index.html`.
  - **Giữ trạng thái trong RAM phiên chơi & mở cầu nối cho Firebase ([`src/core/profile.js`](../src/core/profile.js), [`src/core/garden.js`](../src/core/garden.js), [`src/ui/board-games.js`](../src/ui/board-games.js), [`src/ui/arcade.js`](../src/ui/arcade.js), [`src/core/hooks.js`](../src/core/hooks.js), [`src/data/content.js`](../src/data/content.js)):**
    - Gỡ toàn bộ đọc/ghi `localStorage` khỏi hồ sơ người chơi (`profile.js`), Vườn đam mê (`garden.js`), tỷ số Cờ vua/Caro (`board-games.js`) và kỷ lục Máy game thùng (`arcade.js`).
    - Mở rộng `window.NamGardenBridge` (`version: "1.6-no-local-cache"`, `localCacheEnabled: false`, `clearLocalCache`, `hydrateState`) và phát các sự kiện đồng bộ (`garden:cache-cleared`, `garden:state-sync`, `garden:garden-save`) để nhánh Firebase cắm lưu/khôi phục trực tiếp lên Firestore mà không dùng cache trình duyệt.
    - Cập nhật ghi chú gieo hạt (`GARDEN_COPY.seedComposeHint`, `GARDEN_COPY.storageBlocked`) nhắc tải ảnh PNG thay vì nói lưu trong trình duyệt.
- **Kết quả kiểm thử:**
  - `node --check` toàn bộ `src/**/*.js` (`SYNTAX_OK`), không còn lệnh đọc/ghi `localStorage`/`sessionStorage` ngoài bộ dọn `src/core/cache.js`.
  - Chạy trọn **6 bộ Playwright** (`qa_no_local_cache.py`, `qa_dialogue_pond_tarot.py`, `qa_room_nam_polite.py`, `qa_frontend_polish.py`, `qa_full_release.py`, `qa_arcade.py`) trên **7 viewport**: **PASS 100% (0 lỗi console, 0 tràn ngang)** — xác nhận tự xóa 7 khóa cũ lúc tải trang, 0 khóa bị ghi mới trong suốt quá trình chơi, tải lại trang reset sạch về màn tạo nhân vật `0/5 góc`, và `NamGardenBridge.hydrateState()` hoạt động chuẩn cho bản Firebase.

## Bản trước — 2026-12-14 (Antigravity, tách thoại Nam vs mô tả trong nhà, ngôi kể mèo, chuyện Ao cá & giữ nguyên Tarot bản cũ trên nhánh `work`)

- **Nhánh hiện tại:** `work` (100% tĩnh, chưa gắn Firebase; đã push tại `4ab1a39`).
- **4 nhóm chỉnh sửa chính (`src/data/content.js`, `src/game/scene.js`, `src/game/interactions.js`, `src/game/input.js`, `src/ui/dialogs.js`, `src/ui/telescope.js`, `src/ui/arcade.js`, `src/ui/board-games.js`, `src/ui/bar.js`, `index.html`, `styles/dialogs.css`, `styles/room.css`, `styles/telescope.css`, `styles/arcade.css`, `styles/hud.css`):**
  1. **Tách rạch ròi lời thoại của Nam với mô tả đồ vật / cảnh / chỉ dẫn trong nhà:**
     - **Vào phòng khách (`scene.js` + `ROOM_TOASTS`):** Toast hệ thống chuyển sang mô tả trung tính (`🏡 Đã vào phòng khách nhà Nam...`), còn lời chào của Nam hiện trực tiếp qua bóng thoại pixel trên đầu Nam (`setNamRoomSpeech`).
     - **Bể cá, Tivi & 3 Bí mật (`interactions.js`):** Tách rõ mô tả cảnh/kênh bên trái với `Nam: “...”` bên phải (`AQUARIUM_SCENE_LINES` + `AQUARIUM_LINES` đồng bộ bóng thoại đầu Nam; `TV_CHANNELS` tách `desc` và `comment`).
     - **Tủ sách, Bảng việc, Bảng thông báo, Hộp thư (`dialogs.js`, `dialogs.css`, `room.css`):** Gắn thanh thoại có badge `Nam` (`.nam-quote-bar` / `.nam-quote-badge`) cho lời Nam nói, tách khỏi nhãn trang ghi chú kẹp trong sách (`.quote-page-label`), tiêu đề/mô tả đồ vật trung tính (`Tủ sách của Nam`, `Danh sách việc của Nam` + `.todo-note`), và hộp điều hướng `.clue-box` (`Gợi ý tiếp theo:`).
     - **Kính thiên văn, Máy game thùng & Sofa (`index.html`, `telescope.js`, `arcade.js`, `board-games.js`, `telescope.css`, `arcade.css`):** Gắn badge `Nam` cho khung thoại `#sky-caption` và `.arc-speech-box` đồng nhất với Sofa; tiêu đề, trạng thái lượt (`Lượt bạn`), tỷ số (`Bạn 0–0 Nam`), hướng dẫn và overlay máy game giữ trung tính.
  2. **Đổi chủ ngữ lời thoại mèo đúng vai kể của mèo:** Viết lại toàn bộ 15 câu trong `PET_DIALOGS` (`sua`, `muc`, `husky`), cùng `BAR_KEEPSAKES.cat` và `GARDEN_DISCOVERIES.cat` sang ngôi kể thứ nhất của từng bé mèo (gọi Nam là `anh Nam`, giữ nguyên tính cách và chi tiết thật — không còn lẫn `"toi nuôi"`).
  3. **Giữ nguyên bộ thông điệp Tarot bản gốc:** Khôi phục nguyên văn `BAR_TAROT_COPY`, toàn bộ 22 lá / 66 thông điệp `BAR_TAROT_CARDS` từ bản cũ (`211e603`) và dòng chân thẻ `— Dành riêng cho {visitor} trước khi rời quầy` trong `src/ui/bar.js`.
  4. **Bổ sung chuỗi câu chuyện cho Ao cá (`POND_STORIES`, `POND_QUOTES`, `interactions.js`, `input.js`, `hud.css`):**
     - Lần tương tác đầu tiên với Ao cá (ngồi ghế, cho cá ăn `F`/`B` hoặc ném sỏi `E`/`A`) kể câu chuyện ký ức ao cá của bà (`POND_STORIES.intro`).
     - Các lượt tiếp theo luân phiên kể chuỗi câu chuyện riêng cho **Ngồi ghế dưới ô** (`POND_QUOTES[period]` + 3 kỷ niệm `POND_STORIES.seat`), **Cho cá ăn** (4 câu `POND_STORIES.feed`) và **Ném sỏi** (4 câu `POND_STORIES.stone`), có giãn nhịp `900ms` chống nháy khi bấm nhanh và không chặn thao tác lặp.
     - Neo toast mobile `.stage-wrap.toast-above` ở `top: 2px` (`@media (max-width: 619px)` trong `styles/hud.css`) để toast câu chuyện nhiều dòng không đè lên thanh HUD trên Instagram IAB `390×680`.
- **Kết quả kiểm thử:**
  - `node --check` toàn bộ `src/**/*.js` đạt 100%, không có mã mạng/Firebase trên `work`.
  - Chạy trọn **5 bộ Playwright** (`qa_dialogue_pond_tarot.py`, `qa_room_nam_polite.py`, `qa_frontend_polish.py`, `qa_full_release.py`, `qa_arcade.py`) trên **7 viewport** (`1280×800`, `720×520`, `390×844`, `390×680`, `375×667`, `360×740`, `320×568`): **PASS 100% (0 lỗi console, 0 tràn ngang, 0 đè HUD)** và đã kiểm tra trực quan toàn bộ ảnh chụp Ao cá, Tủ sách, Bảng việc, Kính thiên văn, Máy game, Tarot bản cũ trên PC & Mobile.

## Bản trước — 2026-12-14 (Antigravity, gộp `main` vào `work` & đưa Bản thoại 01 vào game trên nhánh `work`)

- **Nhánh hiện tại:** `work` (đã gộp toàn bộ cải tiến frontend mới nhất từ `main` `7623912` vào `work` tại `211e603`, giữ 100% tĩnh không gắn mã Firebase).
- **Kiểm tra & đưa trọn bộ Bản thoại 01 (`docs/ux-writing-v1.md`) vào game:**
  - **Trung tâm nội dung (`src/data/content.js`):** Cập nhật toàn bộ lời thoại và chữ hiển thị ở cả 7 nhóm — `SETUP_COPY`, `D` (Nhà của Nam lần đầu & gặp lại, Bảng thông báo UX/CX → Phân tích dữ liệu, Hộp thư bản liên kết liên hệ), `ENDING_COPY` (Lá thư cuối đầy đủ + Tái bút mật khẩu `Mèo Sữa 3 sao`), `LOADING_STEPS`, `PET_DIALOGS` (5 câu mới cho mỗi bé Sữa / Mực / Husky), `POND_QUOTES` & `POND_COPY` (kèm phản ứng lần đầu cho ăn / ném sỏi), `SECRETS`, `ROOM_TOASTS`, `BOOKSHELF_COPY` & 10 trang `BOOK_QUOTES` (ẩn dòng tác giả), `TODOLIST_COPY` & 6 mục `NAM_TODOS`, `TV_CHANNELS`, `AQUARIUM_LINES`, `TELESCOPE_QUOTES`/`SKY_WISH_LINES`/`SUNSET_LINES`, `BOARDGAME_COPY`, `ARCADE_COPY`, 6 ly `BAR_DRINKS` + 4 `BAR_MOODS` + 3 `BAR_CONVERSATIONS` + 22 lá / 66 lời nhắn `BAR_TAROT_CARDS`, 5 cây `GARDEN_PLANTS` + 3 nụ `GARDEN_DREAMS` + 3 `GARDEN_WALKS` + 6 `GARDEN_SEEDS`, và `NAM_ROOM_REACTIONS`.
  - **Đồng bộ giao diện & hành vi (`index.html`, `src/core/profile.js`, `src/ui/customizer.js`, `src/ui/dialogs.js`, `src/ui/board-games.js`, `src/ui/arcade.js`, `src/ui/telescope.js`, `src/ui/bar.js`, `src/ui/receipt.js`, `src/ui/garden.js`, `src/ui/garden-games.js`, `src/render/garden-cards.js`, `src/ui/png.js`, `src/ui/hud.js`, `src/game/interactions.js`, `src/game/scene.js`, `src/game/collision.js`):**
    - Đổi tên mặc định khi để trống từ `"bạn"` sang `"sốp"` (`getVisitorName()`), phân biệt màn hình tạo mới (`Hê ló sốp :v` / `Vào vườn ▶`) với sửa nhân vật (`Sốp muốn đổi gì nè?` / `Lưu thay đổi`) và thông báo khách quay lại (`Ò, {tên} về chơi rồi kìa :3`).
    - Phân biệt lượt đầu vs gặp lại tại Nhà của Nam; ẩn `.quote-author` khi trang tủ sách không có tác giả; giữ nguyên thông báo luật cờ (`Chiếu`, `Chiếu hết`, `Hết nước đi`) và dùng câu mở ngắn ở Sofa để trọn bàn 8×8 không bị cắt mép trên `320×568`.
    - Thêm tự động ngắt 2 dòng cho lời chúc trên thẻ PNG hạt giống (`seedCard()` trong `src/render/garden-cards.js`), hiện lưu ý trước khi chia sẻ thẻ (`Ảnh có cả lời sốp vừa viết. Nhớ xem lại trước khi gửi nha.`), cập nhật câu dự phòng chia sẻ ảnh trong `src/ui/png.js` và đổi `Mời {tên}` trên hóa đơn 0đ.
    - Giữ riêng bản Hộp thư liên kết liên hệ trên `work` (chưa đưa phần gửi thư riêng / quyền riêng tư của nhánh `feat/firebase-v2`).
- **Kết quả kiểm thử:**
  - `node --check` toàn bộ `src/**/*.js` (`SYNTAX_OK`), kiểm tra không có `fetch(`/Firebase/Firestore/`/api/` trên `work`.
  - Chạy trọn **5 bộ Playwright** (`qa_ux_writing_v1.py`, `qa_room_nam_polite.py`, `qa_frontend_polish.py`, `qa_full_release.py`, `qa_arcade.py`) trên **7 viewport** (`1280×800`, `720×520`, `390×844`, `390×680` Instagram IAB, `375×667`, `360×740`, `320×568`) + `prefers-reduced-motion`: **PASS 100% (0 lỗi console, 0 tràn ngang)** và đã duyệt trực quan ảnh chụp Cổng, Nhà của Nam, Bảng thông báo, Sofa Cờ vua `320×568`, Thẻ hạt giống 80 ký tự `320×568` và Lá thư cuối.
- **Liên hệ thật đã cập nhật (`CONTACT` trong `src/data/content.js` & `src/ui/dialogs.js`):** Đã gắn Instagram (`https://www.instagram.com/nvon.5/`) và email (`dotranphuongnam@gmail.com`), đồng thời gỡ bỏ nút/liên kết TikTok khỏi Hộp thư và Lá thư cuối. Nam chỉ cần rà lại nhanh 3 chi tiết thời gian (tuổi bé Sữa, mốc UX/CX → phân tích dữ liệu, mục tiêu 5 năm) trước khi xuất bản.

## Bản trước — 2026-12-14 (Antigravity, cải tiến Frontend trên nhánh `main` & cầu nối sẵn sàng nối backend)

- **Nhánh hiện tại:** Đã gộp `main` (`7623912`) vào `work` để đồng bộ bản cải tiến frontend mới nhất cùng tài liệu kiến trúc và bản thảo thoại `docs/ux-writing-v1.md`. Nhánh backend Spark-safe **`feat/firebase-v2`** (`fc48ee0`) tách riêng trên GitHub.
- **3 nhóm cải tiến chính từ `main`:**
  1. **Tối ưu UI/UX Mobile & Instagram IAB (`src/ui/dialogs.js`, `styles/dialogs.css`, `src/ui/arcade.js`, `src/ui/sound-controls.js`, `styles/board-games.css`, `index.html`):**
     - Chuyển listener kết thúc chữ chạy `.tw` trong hộp thoại từ `pointerdown` sang `click` để không gây giật bố cục làm hụt thao tác bấm nút/link sớm trên màn hình cảm ứng.
     - Nâng cấp vuốt đóng Bottom Sheet theo cả khoảng kéo lẫn vận tốc (`dy > 76 || (dy > 40 && velocity > 0.45)`), làm mờ nền theo độ kéo và làm nổi thanh nắm `.dialog.is-dragging .sheet-handle span`.
     - Thêm điều khiển vuốt/chạm trực tiếp trên khung Tetris (`#arc-tetris-canvas`): kéo ngang dịch khối, chạm xoay, vuốt nhanh xuống thả cứng, kéo chậm thả mềm.
     - Bổ sung nút loa (`#bg-btn-sound`, mặc định TẮT, đồng bộ 2 chiều với `#btn-sound` và `#arc-btn-sound`) cùng responsive chân hộp thoại gọn gàng cho `320×568` trong modal Cờ Vua / Cờ Caro.
     - Đã gỡ bỏ thanh gợi ý nổi `#hint-line` (`.hint-line`) ở mép dưới khung game để bản đồ và phòng khách thoáng hơn; nút `A` trên mobile vẫn giữ nguyên trạng thái sáng + nhãn động (`Kênh`, `Chơi`, `Vào`...) và gợi ý Ao cá `#pond-hint` trên PC vẫn giữ nguyên.
  2. **Phòng khách sống động hơn, Nam đi theo lịch sự không cản tương tác & hoạt ảnh 3 bé mèo (`src/game/entities.js`, `src/game/collision.js`, `src/game/input.js`, `src/game/navigation.js`, `src/game/scene.js`, `src/game/interactions.js`, `src/game/update.js`, `src/render/interior.js`, `src/render/animals.js`, `src/render/render.js`, `src/ui/board-games.js`, `src/data/content.js`):**
     - **Chống cản trở khi Nam đi theo trong phòng khách (`room_home`):** Tách ưu tiên tương tác thành 2 tầng (`findNearestInteractive` ưu tiên tuyệt đối cả 8 khu vực/đồ vật trước Nam, chỉ gợi ý chào Nam khi đứng ở khoảng trống); đảo thứ tự vùng chạm trong `input.js` để 8 khu vực nội thất luôn nhận cú chạm trước Nam; nâng cấp `updateNamFollower` dùng 6 điểm đứng thoáng quanh lối đi bàn trà (`NAM_HOST_SPOTS`), giữ khoảng cách lịch sự (`>= 34px`), tự tránh đường khi người chơi tiến lại gần hoặc chọn điểm đích gần Nam, nhưng vẫn đứng chờ khi người chơi chủ động chạm vào Nam (`forNam`) để trò chuyện.
     - Thêm bóng thoại phản ứng pixel phía trên Nam trong `room_home` (`setNamRoomSpeech`, nội dung tập trung tại `NAM_ROOM_REACTIONS` trong `src/data/content.js`) khi khách cho cá ăn, chuyển kênh TV, mở tủ sách, xem kính thiên văn, lập kỷ lục máy game hoặc xong ván cờ.
     - Thêm bảng tỷ số đối đầu lưu cục bộ (`Bạn X–Y Nam`, khóa `nam_board_scores_v1` bọc `try/catch`) trong góc Sofa Cờ Vua / Cờ Caro.
     - Nâng cấp hoạt ảnh 3 bé mèo Sữa, Mực, Husky trong `drawPet()`: dáng cuộn tròn ngủ gật kèm chữ `z` nổi có viền đậm, tự tỉnh dậy khi người chơi đi sát (`< 34px`) hoặc vuốt ve, mắt cười `^ ^` + má hồng + vẫy đuôi nhanh khi vừa được vuốt, và ánh sáng mắt nhẹ ban đêm cho Mực (vàng hổ phách) & Husky (xanh băng).
  3. **Cầu nối sự kiện & vị trí mở rộng UI sẵn sàng gắn backend (`src/core/hooks.js`, `src/main.js`, `src/core/profile.js`, `src/ui/customizer.js`, `src/ui/dialogs.js`, `src/ui/bar.js`, `styles/base.css`, `index.html`, `src/data/content.js`):**
     - Thêm module tĩnh `src/core/hooks.js` và API `window.NamGardenBridge` (`on`, `emit`, `registerExtension`, `getRecentEvents`, `getSnapshot`) phát các sự kiện hành trình chuẩn hóa (`garden:boot`, `garden:setup-open`, `garden:setup-submit`, `garden:profile-saved`, `garden:first-move`, `garden:corner-visit`, `garden:completed-all`, `garden:outbound-click`, `garden:bar-served`, `garden:pet-cat`, `garden:pond-action`, `garden:secret-collect`, `garden:boardgame-finish`, `garden:arcade-score`).
     - Đặt sẵn 2 vùng chứa mở rộng rỗng tự ẩn bằng `.ext-slot:empty { display: none; }` (`#setup-ext-slot` ở màn hình chọn tên và `#mailbox-ext-slot` ở Hộp thư) cùng thuộc tính `data-outbound` trên các link ra ngoài để nhánh backend cắm vào không xung đột.
- **Kết quả kiểm thử:**
  - `node --check` toàn bộ `src/**/*.js` (`SYNTAX_OK`), kiểm tra không có `fetch(`/Firebase/Firestore/`/api/` trên `main`.
  - Chạy trọn 4 bộ Playwright (`qa_room_nam_polite.py`, `qa_frontend_polish.py`, `qa_full_release.py`, `qa_arcade.py`) trên 7 viewport (`1280×800`, `720×520`, `390×844`, `390×680` Instagram IAB, `375×667`, `360×740`, `320×568`) + `prefers-reduced-motion`: **PASS 100% (0 lỗi console, 0 tràn ngang)** và đã duyệt trực quan ảnh chụp Nam giữ khoảng cách ở Máy game, Bể cá, Tivi (IAB `390×680`), mèo ngủ/cười và modal cờ.

## Bản trước — 2026-12-14 (Codex, tổng hợp kiến trúc)

- [Kiến trúc tổng thể](../docs/architecture.md) là tài liệu chính cho v1.5 và đề xuất v1.6–2.1. README liên kết tới sơ đồ trang, hướng dẫn Vercel và lộ trình Firebase. [Kiến trúc game](architecture.md) giữ chi tiết tọa độ và module.
- Đề xuất dùng Vercel Functions, Firebase Auth và Firestore. Tách mã khách, vùng gần đúng, nhật ký IP tùy chọn và thư. Nhật ký IP mặc định tắt, thời hạn đề xuất 7 ngày, cần xác nhận mục đích, quyền đọc và cách xóa trước khi bật.
- Chỉ cập nhật Markdown trên `work`. Đã kiểm tra 14 sơ đồ Mermaid và các liên kết nội bộ. Chưa gộp mã thử nghiệm, bật Firebase, triển khai dịch vụ hoặc thu thập thông tin khách. Khi bắt đầu viết mã, làm theo tiêu chí v1.6 trong [lộ trình](../docs/firebase-roadmap.md).

## Bản trước — 2026-12-13 (Codex, thiết kế Firebase)

- Thêm [lộ trình Firebase](../docs/firebase-roadmap.md) và cập nhật phần backend của roadmap. Mục tiêu là thống kê phiên, khu vực gần đúng và thư riêng với tùy chọn liên kết.
- Đối chiếu `main` tại `3c82e55` với `feat/firebase-analytics` tại `9e51f32`. Sáu kiểm thử giả lập của bản cũ đã chạy đạt. Thiết kế mới chưa được triển khai. Chưa thay đổi mã game, cấu hình dịch vụ hoặc dữ liệu khách.
- Khi bắt đầu triển khai, thống nhất thông báo dữ liệu, thời gian lưu và thử API trên môi trường riêng.

## Bản trước — 2026-12-13 (Codex, sơ đồ và hướng dẫn Vercel)

- Đã tải đủ 5 nhánh từ GitHub và cập nhật `work` bằng fast-forward từ `8e786c5` lên `3c82e55`. `origin/main` và `origin/work` cùng commit. Nhánh Firebase vẫn tách riêng.
- [Sơ đồ trang](../docs/so-do-trang.md) gồm 9 sơ đồ Mermaid cho hành trình, các nhóm tính năng và điều kiện mở thư. [Hướng dẫn Vercel](../docs/vercel.md) có cấu hình web tĩnh, quy trình Preview → Production và các bước kiểm tra. README liên kết tới cả hai tài liệu.
- Đã kiểm tra cú pháp 55 module và chạy bản tĩnh trích từ `origin/main` qua HTTP trên Chromium. Tải đủ 55 JS và 15 CSS, thử 6 món, kết thúc 5/5, chuyển từ quầy sang vườn, 3 mèo, Ao cá và 3 bí mật. Đã mô phỏng chia sẻ PNG và bỏ tải font ngoài trong bài kiểm thử.
- Chưa triển khai Vercel. Kiểm tra `CONTACT` trong `src/data/content.js` trước khi chia sẻ vì Instagram, TikTok và email còn dùng giá trị mẫu.

## Bản trước — 2026-12-13 (Antigravity, tổng kiểm thử `work` & merge vào `main`)

- **Nhánh hiện tại:** Đã pull `origin/work` đến `8e786c5`, kiểm thử toàn diện toàn bộ tính năng v1.5, sửa 2 lỗi cạnh vùng tương tác Ao cá trên `work`, merge sạch `work` vào `main` và đồng bộ cả `work` lẫn `main` lên GitHub (`feat/firebase-analytics` vẫn tách riêng).
- **Chỉnh sửa sau kiểm thử (`src/game/pond.js`, `src/game/collision.js`, `src/game/navigation.js`, `README.md`):**
  - **Không để vùng ghế Ao cá tràn lên lối vào Quầy bar (`pondRange()` trong `src/game/pond.js`):** Chỉ tính khoảng cách tới hai ghế khi nhân vật ở vùng ghế trở xuống (`player.y >= POND.seatY - 16`), tránh việc đi ngang sau lưng ô sọc trước cửa Quầy bar (`y ≈ 172`) bị bật nhầm nút Ao cá `A/B` hoặc phím `E` ném sỏi thay vì vào Quầy bar.
  - **Vuốt mèo bình thường khi ngồi ghế / đứng sát bờ Ao cá (`findNearestInteractive()` trong `src/game/collision.js`):** Khi công trình gần nhất là Ao cá (`closest?.isPond`), vẫn ưu tiên phát hiện 3 bé mèo Sữa / Mực / Husky trong bán kính `32px` (vì Ao cá đã có phím `F`/`E` trên PC và cặp nút `B`/`A` riêng trên mobile), giúp hiện đúng gợi ý `Space · Vuốt ve mèo ...` (PC) và `Chạm ... để vuốt ve 🐱` (mobile).
  - Cập nhật chú thích cũ (`piano` → `arcade`) ở `src/game/navigation.js` và đồng bộ mô tả 3 bé mèo, Ao cá mở rộng & hiệu ứng Đập chuột trong `README.md`.
- **Kết quả kiểm thử toàn diện (0 lỗi console, 0 tràn ngang):**
  - Kiểm tra cú pháp `node --check` toàn bộ `src/**/*.js` (`SYNTAX_OK`), kiểm tra không có Firebase / ảnh ngoài / thiếu CSS hay `localStorage`/`vibrate` chưa bọc `try/catch`.
  - Chạy lại trọn bộ **6 kịch bản Playwright** (`qa_full_release.py`, `qa_unified_work.py`, `qa_bar_tarot.py`, `qa_arcade.py`, `qa_mole_fx.py`, `qa_cats.py`) trên **7 viewport** (`1280×800`, `720×520`, `390×844`, `390×680` Instagram IAB, `375×667`, `360×740`, `320×568`) cùng `prefers-reduced-motion`: 110/110 tuyến đi thông suốt, cả 5 góc + Phòng khách (Cờ/Caro, Tetris, Đập chuột + hiệu ứng búa/chuột/bom, TV, bể cá, kính thiên văn, tủ sách, Todolist) + Quầy bar (6 món, nhạc Giáng sinh 8-bit, 22 lá Tarot/66 thông điệp, Hóa đơn 0đ) + Vườn đam mê + 3 bé mèo Sữa/Mực/Husky + Ao cá (ghế gỗ, `F`/`E` & `B`/`A`) + 3 bí mật + Mini-Ending 5/5 đều **PASS 100%**.

## Bản trước — 2026-12-13 (Codex, điều khiển Ao cá trên nhánh `work`)

- Điện thoại có hai nút tròn bên phải khi gần ao. B cho cá ăn, A ném sỏi. Người chơi vẫn chạm được vào mèo và có thể giữ joystick khi bấm A/B. Rời ao sẽ ẩn B và trả A về thao tác theo vị trí.
- Trên PC đã bỏ các nút Ao cá. Góc dưới bên phải chỉ hiện lời nhắc nhỏ cho F và E. Khi mèo đến gần, E vẫn ném sỏi và Space dùng để vuốt mèo. Lời nhắc không nhận sự kiện chuột.
- Đã kiểm tra bằng Chromium với kích thước từ 320×568 đến 1280×800, gồm các lần chạm liên tiếp, giữ joystick, chuyển ghế và di chuyển ra khỏi ao. Cần kiểm tra thêm đa chạm trong Instagram WebView trên điện thoại thật.

## Bản trước — 2026-12-13 (Codex, tương tác tự do tại Ao cá trên nhánh `work`)

- Bỏ cảnh cận và hộp thoại Ao cá. Khi nhân vật ở gần bờ hoặc ghế, người chơi có thể bấm “Cho cá ăn” và “Ném sỏi” liên tiếp ngay trên bản đồ. Chạm nước để chọn điểm ném. Chạm một trong hai ghế để ngồi, di chuyển để đứng dậy.
- `src/game/pond.js` quản lý từng lần ném. `src/render/pond.js` vẽ đường bay, nước bắn, gợn sóng và phản ứng của cá. `src/ui/pond.js` điều khiển hai nút. Mỗi thao tác cho ăn hoặc ném sỏi tăng `pondCount`, giữ nguyên tiến độ 5/5.
- Playwright trên Chromium đã kiểm tra 12 lượt tương tác ở mỗi kích thước từ 320×568 đến 1280×800, cả hai ghế, mèo đến gần, giảm chuyển động và cảnh đêm. Đã kiểm tra riêng cửa sổ 720×520, 132 tuyến đi, kết thúc 5/5, ba mèo, ba bí mật và Quầy bar.
- Bước tiếp theo là thử cảm giác chạm liên tục trong Instagram WebView trên điện thoại thật.

## Bản trước — 2026-12-13 (Codex, Ao cá trên nhánh `work`)

- Dời cả hai ghế và ô che lên 18 px, sang trái 4 px để chừa một dải cỏ trước bờ đá. Đã căn lại đèn, vùng chạm và khung cảnh cận, kiểm tra lại 6 kích thước và 132 tuyến đi.
- Mở rộng Ao cá từ 128×96 lên 160×112 px. Thêm hai ghế gỗ, ô sọc, hoa và cỏ ven bờ. Chạm vào ao, ô hoặc từng ghế, hoặc đứng gần bờ và bấm A/E để mở cảnh cận.
- Trong “Chiếc ghế bên cạnh”, nhân vật có thể cho cả đàn cá ăn hoặc thả sỏi để cá cam đáp lại bằng bong bóng. Lời mở đầu thay đổi theo giờ. Sửa nội dung ở `POND_COPY` và `POND_QUOTES` trong `src/data/content.js`, bố cục ở `src/data/world.js`, đồ họa ở `src/render/pond.js` và tương tác ở `src/ui/pond.js`.
- Giữ nguyên tiến độ 5/5 và khóa lưu `pondCount`. Chỉnh đường đi quanh bờ, điểm dừng của Mực và Husky, lối tới hộp thư và hạt sao.
- Playwright trên Chromium đã kiểm tra sáu kích thước từ 320×568 đến 1280×800, hai ghế, cả hai lựa chọn, đóng hộp thoại, chế độ giảm chuyển động và cảnh đêm. Mô phỏng 132 tuyến đi giữa 12 điểm đều tới đích. Đã kiểm tra lại kết thúc 5/5, ba mèo, ba bí mật và Quầy bar.
- Bước tiếp theo là thử thao tác chạm trong Instagram WebView trên điện thoại thật.

## Bản trước — 2026-12-13 (Codex, tối ưu giao diện và hiệu năng trên nhánh `work`)

- Đã kéo `work` đến `0b795f9`. Nhánh này chứa toàn bộ `feat/passion-garden` và 5 commit tiếp theo.
- `src/core/layout.js` giữ tọa độ logic 320×320 hoặc 640×384, dùng bộ đệm tối đa 2× cho bản đồ và 2× cho Quầy bar. Vẽ sprite theo pixel gốc, lọc khi hiển thị. HUD gọn hơn, thông báo nằm trên bản đồ khi đủ chỗ, Tarot xếp ngang trên màn hình thấp.
- `src/render/feedback.js` vẽ đường chấm và đích đến ở vườn lẫn trong nhà. Thêm lá rơi, phản hồi khi chọn và hỗ trợ giảm chuyển động. Chạm mèo đang đi sẽ theo đúng bé đã chọn. Nút tương tác xét khoảng cách khi mèo đứng sát cửa.
- `src/core/frame-rate.js` điều tiết nhịp vẽ bầu trời, Quầy bar và Vườn đam mê. Tái sử dụng lớp công trình, phông quán và luống cây. Ngừng vẽ bản đồ sau máy game, trò chơi bàn và các hộp thoại toàn màn hình. HUD và bảng điểm chỉ cập nhật khi đổi dữ liệu.
- So với `0b795f9`, đo trên Chromium ở 390×680 và 1280×800, mỗi cảnh 50 khung hình. Số lần gọi `fillRect` trung bình trên canvas của từng cảnh giảm khoảng 62% ở bản đồ, 43% ở quán và 90–91% ở vườn. Lúc máy game chờ, số thay đổi danh sách nút DOM trong 50 khung giảm từ 460 xuống 0. Các số này đo công việc lặp, không đại diện cho mức tăng FPS.
- Đã kiểm tra cú pháp 52 module và Playwright trên 6 kích thước từ 320×568 đến 1280×800, có chế độ giảm chuyển động và mô phỏng cảm ứng. Đạt các luồng di chuyển, đổi kích thước, tưới cây, 6 đồ uống, Tarot, máy game, 5/5, 3 mèo, ao sen và 3 bí mật. Cả 66 thông điệp Tarot vừa khung trên 320×568, 375×667 và 390×680 với font dự phòng trong bài kiểm tra.
- Tiếp theo nên thử trong Instagram WebView trên thiết bị thật, nhất là máy Android cấu hình thấp và khi tải xong IBM Plex Mono.

## Bản trước — 2026-12-13 (Antigravity, nhánh `work` — 3 bé mèo Sữa · Mực · Husky + Hiệu ứng Đập chuột + Máy game thùng + Tarot + 1 Module Nội Dung)

- **Nhánh hiện tại:** `work` (đã đồng bộ các bản nâng cấp hiệu ứng Đập chuột và 3 bé mèo Sữa · Mực · Husky lên `origin/work`; `feat/firebase-analytics` vẫn tách riêng).
- **Mới nhất — 3 bé mèo trong vườn (`src/game/entities.js`, `update.js`, `collision.js`, `input.js`, `interactions.js`, `src/render/animals.js`, `render.js`, `bar.js`, `garden.js`, `src/data/content.js`, `src/core/audio.js`):**
  - Mèo cam “Mướp” đổi thành **mèo mướp tên Sữa** (lông kem-nâu xám có sọc, chữ “M” trên trán, tất trắng). Đã đổi màu cả mèo ngủ trên quầy Bar và trong Vườn đam mê. Mọi chữ “Mướp” hiển thị đã đổi sang “Sữa”.
  - Thêm **Mực** (mèo đen mắt vàng hổ phách) và **Husky** (mèo xám, mặt nạ trắng, mắt xanh băng). `pets[]` gồm 3 bé, mỗi bé có waypoint, tốc độ, giọng meo (`SFX.meow(pitch)`) và lời thoại riêng (`PET_DIALOGS.sua/muc/husky` trong `content.js`). `pet` và `PET_LINES` vẫn là alias của bé Sữa.
  - Vuốt bé gần nhất (bán kính `32px`, chạm `24px`). Bé đó đi theo `10s`, khi nhiều bé cùng theo thì giãn khoảng cách theo thứ tự; có bước tách nhau để các bé không chồng lên nhau. Mỗi bé có nhãn tên nhỏ trên đầu.
  - **Kiểm thử:** `node --check` + Playwright `scratch/qa_cats.py` trên 6 viewport (vuốt từng bé → toast đúng tên + bé đi theo, không tràn ngang): **PASS, 0 lỗi**. Chạy lại `qa_arcade.py` để kiểm tra hồi quy.
- **Trước đó — Nâng cấp hiệu ứng âm thanh & hình ảnh cho Đập chuột (`src/core/audio.js`, `src/game/whack-mole.js`, `src/ui/arcade.js`, `index.html`, `styles/arcade.css`, `src/ui/sound-controls.js`):**
  - **Hiệu ứng gõ búa (`drawHammerSwing` + `SFX.hammerThud`):** Búa đồ chơi pixel đỏ-vàng vung từ trên đập mạnh xuống hố đã chạm kèm vòng sóng va chạm, tia sao `BONK` và tiếng búa gỗ gõ xuống (thân búa trầm + tiếng cộc gỗ bandpass).
  - **Chuột kêu khi bị gõ (`SFX.moleSqueak` + biểu cảm bị gõ):** Giữ nhịp hit-hold ngắn (`0.18s`) để thấy rõ chuột nhắm tịt mắt `><`, há miệng kêu, sao quay choáng trên đầu, chữ `"Chít! +10"` / `"Chít! +30 ★"` và tiếng chuột kêu `"chít chít!"` 8-bit (bản chuột vàng có thêm hợp âm lấp lánh).
  - **Bom nổ khi bị gõ (`drawBombExplosion` + `SFX.bombExplode`):** Quả cầu lửa pixel 3 tầng có viền đậm + vòng sóng nổ + tia chớp trắng + tia lửa bắn tung tóe + khói đen bốc lên + vệt cháy sém quanh hố + rung màn hình giảm chấn (`±5.5px`, tự tắt khi `REDUCED_MOTION`) + lóe đỏ + `"💥 BÙM! -15"` cùng tiếng nổ sub-bass & nhiễu lọc Web Audio.
  - **Nút bật/tắt loa ngay trong máy game (`#arc-btn-sound`):** Đồng bộ 2 chiều với `#btn-sound` ở HUD (vẫn giữ mặc định TẮT theo quy tắc `AGENTS.md`), gọn vừa 1 hàng ngay cả ở màn hình nhỏ `320×568`.
- **Trước đó — Đổi đàn Piano góc trái phòng khách thành Máy chơi game thùng (`arcade`):**
  - **Đồ họa & điều hướng phòng (`src/render/room-art.js`, `src/render/interior.js`, `src/data/world.js`):** Thay chiếc piano ở góc dưới trái (`x: 25..67, y: 210..266`) bằng máy game thùng 16-bit đỏ anh đào – chàm kèm ghế đôn, màn hình CRT hoạt ảnh gạch rơi, quầng sáng đèn xanh tím và biểu tượng tay cầm khi đứng gần (`ROOM_ACTORS.arcade`).
  - **2 mini-game ES modules thuần (`src/game/tetris.js`, `src/game/whack-mole.js`, `src/ui/arcade.js`, `styles/arcade.css`):**
    - **🧱 Tetris:** Bàn `10×20`, 7 khối gạch chuẩn (7-bag), wall kicks, bóng rơi (ghost piece), ô xem trước khối tiếp theo, tăng cấp độ; hỗ trợ phím mũi tên/`WASD`/`Space`/`P` lẫn 5 nút bấm cảm ứng trên mobile.
    - **🐹 Đập chuột (Whack-a-Mole):** Sân cỏ `3×3` (9 hố) trong `30` giây gồm chuột nâu (`+10`), chuột vàng vương miện (`+30`), bom đỏ (`-15`), combo nhân điểm `×2/×3`, chạm trực tiếp `pointerdown` hoặc phím `1–9`.
    - Lưu kỷ lục hai trò chơi cục bộ trong `localStorage` (`nam_arcade_scores_v1`, bọc `try/catch`); lời thoại tập trung tại `ARCADE_COPY` trong `src/data/content.js`.
  - **Kiểm thử:** `node --check` + unit/audio check + Playwright **6 viewport** (`1280×800`, `390×844`, `390×680` Instagram IAB, `375×667`, `360×740`, `320×568`): **PASS (0 lỗi, 0 tràn ngang)**.
- **0. Bốc bài Tarot tại Quầy bar (`src/render/tarot.js`, `src/ui/bar.js`, `src/data/content.js`, `styles/bar.css`):**
  - Thêm bộ **22 lá Ẩn Chính (Major Arcana 0–XXI)** vào `BAR_TAROT_CARDS` trong `src/data/content.js`, mỗi lá có tên song ngữ, bảng màu riêng, từ khóa và **3 thông điệp ngẫu nhiên** (tổng 66 thông điệp) để dễ chỉnh sửa tập trung.
  - Tạo renderer pixel thuần `src/render/tarot.js` vẽ mặt lưng bài mạ vàng (`drawTarotBack`), 22 biểu tượng pixel art 16-bit riêng cho từng lá (`drawTarotFront`), và ảnh lưu niệm `1080×1920` PNG (`makeTarotPrint`) chia sẻ qua `pngActions`.
  - Xuất hiện tự nhiên trong lúc trò chuyện trước khi rời Quầy bar: ngay sau câu đáp của Nam (`🔮 Bốc bài Tarot`), trong mục `Ngồi thêm một lát`, trong màn hình `Hóa đơn 0đ`, trong `Khám phá quầy`, và chạm trực tiếp vào bộ bài Tarot đặt trên quầy gỗ bên cạnh Mướp (`[data-object="tarot"]`).
- **1. Gom toàn bộ nội dung về 1 module duy nhất (`src/data/content.js`):**
  - Hợp nhất toàn bộ nội dung từ `src/data/bar.js`, `src/data/garden.js` cùng các chuỗi hardcode rải rác trong `src/ui/bar.js`, `src/ui/receipt.js`, `src/ui/garden.js`, `src/ui/garden-games.js`, `src/render/garden-cards.js`, `src/ui/telescope.js`, `src/ui/board-games.js`, `src/ui/dialogs.js`, `src/ui/customizer.js`, `src/ui/sound-controls.js` về **`src/data/content.js`** (chia 7 mục có mục lục rõ ràng + object tổng `CONTENT`, đồng thời re-export `christmasRecords` từ `src/data/christmas.js`).
  - Đã xóa `src/data/bar.js` và `src/data/garden.js`; trong `src/data/` nay chỉ còn đúng 3 file gọn gàng: `content.js` (100% nội dung chỉnh sửa), `world.js` (tọa độ/va chạm bản đồ), `christmas.js` (mảng nốt MIDI 8-bit).
- **2. Tối ưu đồng bộ UI/UX across Phòng khách, Quầy bar, Vườn đam mê & HUD:**
  - **Đồng nhất ngoại hình nhân vật Nam:** Vẽ lại sprite Nam trong `src/render/garden.js` trùng khớp `NAM_APPEARANCE` (tóc vàng mật không mũ rơm, áo kem + yếm xanh khu vườn cúc vàng + mầm lá nhỏ) để Nam nhất quán ở cả Phòng khách, Quầy bar lẫn Vườn đam mê.
  - **Vườn đam mê:** Sửa lỗi căn lệch chữ Polaroid trong `photo()` (`src/render/garden-cards.js`, dùng `IBM Plex Mono` & căn giữa `x=120, y=204`); giảm mật độ hoa nhỏ gây nhiễu trên cỏ để 6 luống cây nổi bật rõ hơn; thêm hiệu ứng mở modal/sheet mượt, viền gợi ý khi rê/focus lên đồ vật ẩn, thanh cuộn & khoảng an toàn đáy.
  - **Quầy bar:** Nâng cấp 6 nút thực đơn đồ uống sang **Flexbox** (`.bar-drink-btn`) căn hàng thẳng tắp từ `320px` đến `1280px`; thêm điểm lấp lánh tinh tế trên đĩa nhạc, sổ tay, bộ bài Tarot, ảnh, radio; bổ sung `aria-modal="true"`, thanh nắm vuốt xuống đóng trên mobile (`< 620px`) và sửa lỗi nháy chuyển màu trên thẻ `★ Nam gợi ý`.
  - **HUD, Board Games & Customizer:** Tinh chỉnh `#toast` gọn hơn, tăng vùng chạm mobile cho pill âm thanh (`40px`) trong khi giữ tổng HUD chỉ `73px` (`<= 80px`), bảo vệ nút tiến độ khi sub-room đang mở, hỗ trợ wrap header Cờ Vua/Caro ở `320px` và tăng nhẹ độ thoải mái ô màu customizer.
- **Kết quả kiểm thử:**
  - `node --check` trên toàn bộ ES modules trong `src/`: **PASS**.
  - Playwright 6 viewport (`1280×800`, `390×844`, Instagram IAB `390×680`, `375×667`, `360×740`, `320×568`): **PASS** toàn bộ 22 lá Tarot + 66 thông điệp + xuất PNG `1080×1920` + trọn luồng 5/5 góc → **Lá Thư Bí Mật** (0 lỗi console/pageerror, 0 tràn ngang, HUD mobile `73px`).
- **Bước tiếp theo:** Nam duyệt lại nội dung thật trong `src/data/content.js` (link `CONTACT`, lời kể bar/Tarot/vườn, `NAM_TODOS`), push `work` hoặc merge `work` → `main` khi sẵn sàng.

---

## Bản trước — 2026-12-13 (Codex, `feat/passion-garden`)

**Tiếp tục phát triển trên `feat/passion-garden`** để có cả Quầy bar và Vườn đam mê tương tác. Bản game đã đẩy lên GitHub ở [`34d1f56`](https://github.com/namdtp/My-Name/commit/34d1f56). `main` vẫn là nhánh mặc định. Chưa hợp nhất tính năng vườn vào `work` hay `main`. Các mục “Bản trước” bên dưới là nhật ký theo thời điểm, kể cả các kế hoạch đã hoàn thành sau đó.

### 1. Các nhánh đã đối chiếu với GitHub

Kho [namdtp/My-Name](https://github.com/namdtp/My-Name) có 5 nhánh tại thời điểm bàn giao. Các mã dưới đây là mốc đối chiếu, có thể thay đổi sau lần đẩy tiếp theo.

| Nhánh | Commit | Quan hệ và phạm vi |
| --- | --- | --- |
| [`main`](https://github.com/namdtp/My-Name/tree/main) | `d11fca1` | Đã tách mô-đun, có phòng khách, trò chơi sofa và kính thiên văn. Đã bỏ thanh hướng dẫn `quest-wrap`. |
| [`work`](https://github.com/namdtp/My-Name/tree/work) | `559305f` | Chứa toàn bộ `main` và thêm 7 commit. Đã bỏ hai thanh điều hướng nhanh, thêm Quầy bar, nhạc Giáng sinh và chế độ dọc. Vườn vẫn là danh sách sở thích. |
| [`feat/passion-garden`](https://github.com/namdtp/My-Name/tree/feat/passion-garden) | `34d1f56` | Tách trực tiếp từ `559305f`, thêm 1 commit. Đây là bản game đầy đủ nhất trong 5 nhánh. |
| [`feat/firebase-analytics`](https://github.com/namdtp/My-Name/tree/feat/firebase-analytics) | `9e51f32` | Tách từ `729a8ad`. Có mã theo dõi lượt ghé và các chặng, demo, quy tắc Firestore, kiểm thử và `docs/firebase-setup-guide.md`. Chưa tích hợp vào ba nhánh game trên. |
| [`chore/env-setup`](https://github.com/namdtp/My-Name/tree/chore/env-setup) | `8a25dd9` | Tách từ `f77744f`, chỉ bổ sung `.agents/environment.json` cho môi trường phát triển. |

**Khi nhận việc**, kiểm tra thay đổi chưa lưu trước khi chuyển nhánh. Bản clone trong môi trường Codex chỉ cấu hình fetch `main` mặc định. Dùng lệnh sau để lấy đủ nhánh mà không đổi cấu hình Git lâu dài. Nếu máy đã có nhánh local, `git switch` sẽ chọn lại nhánh đó.

```bash
git status -sb
git remote -v
git ls-remote --symref origin HEAD "refs/heads/*"
git fetch --no-tags origin "refs/heads/*:refs/remotes/origin/*"
git branch -avv
git switch feat/passion-garden
git log -1 --oneline
git log --oneline origin/main..origin/feat/passion-garden
```

Nếu đây là lần đầu lấy nhánh và Git không tự tạo nhánh local, dùng `git switch -c feat/passion-garden origin/feat/passion-garden`. Để cập nhật nhánh đang làm việc khi cây làm việc sạch, dùng `git pull --ff-only origin feat/passion-garden`. Nếu lịch sử đã phân kỳ, xem các commit hai phía trước khi quyết định cách hợp nhất.

### 2. Chạy thử và phân biệt phiên bản

Từ thư mục chứa `index.html` (máy Windows của Nam dùng `D:\Game\My-Name`), chạy `python -m http.server 8765 --bind 0.0.0.0` để thử trong LAN tin cậy. Nếu chỉ kiểm tra trên máy tính, thay địa chỉ bind bằng `127.0.0.1`. Không cần bundler, cài npm hay Firebase.

- Trên máy tính mở `http://localhost:8765/`. Điện thoại cùng Wi-Fi dùng IPv4 hiện tại của máy chủ, ví dụ `http://192.168.1.12:8765/` nếu IP chưa đổi. Địa chỉ khác nhau có vùng lưu trình duyệt riêng.
- Nếu timeout, kiểm tra IP, mạng Wi-Fi riêng tư, tiến trình lắng nghe TCP 8765, quy tắc tường lửa Private/LocalSubnet và VPN. Trước đây máy chủ đã nhận `GET / 200` từ LAN nhưng người dùng vẫn báo timeout. Chưa xác định nguyên nhân cuối cùng.
- Sau khi chuyển nhánh, tải lại bằng `Ctrl+F5`. Phím `2` mở Quầy bar, phím `3` mở vườn sáu luống. Nếu thấy danh sách sở thích, đối chiếu nhánh, commit và thư mục đang phục vụ. Điện thoại dùng joystick, nút A hoặc chạm công trình.

### 3. Kiến trúc và luồng điều khiển

Đọc [AGENTS.md](../AGENTS.md), [quy ước](conventions.md), [kiến trúc nền](architecture.md) và [định hướng hình ảnh](visual-direction.md). Tài liệu kiến trúc v1.4.4 mô tả nền game và Quầy bar. Phần dưới bổ sung các thay đổi đến `34d1f56`.

| Khi cần sửa | Tệp và trách nhiệm |
| --- | --- |
| Khởi động, giao diện | [index.html](../index.html) khai báo canvas, HUD, điều khiển, hộp thoại và CSS theo tính năng. [src/main.js](../src/main.js) khởi tạo chế độ dọc, input, nhân vật, âm thanh, layout và màn chào. Mã chạy bằng ES modules gốc của trình duyệt. |
| Cấu hình, nội dung | [world.js](../src/data/world.js) định nghĩa kích thước, công trình, vị trí tương tác và khóa lưu chung. [content.js](../src/data/content.js) chứa `D`, `QUEST_ORDER`, hồ sơ, liên hệ, bí mật và nội dung phòng. Giữ nguyên ID khi đổi tên hiển thị. |
| Bản đồ và chuyển cảnh | [layout.js](../src/core/layout.js) quản lý camera. Ngoại cảnh 640×384, vùng nhìn điện thoại 320×320, nhà 320×320. [scene-state.js](../src/game/scene-state.js) giữ `currentScene` và `sceneFade`. [scene.js](../src/game/scene.js) chuyển giữa `outdoor_farm` và `room_home`. |
| Điều khiển và di chuyển | Trong `src/game/`, `input.js` nhận phím và chạm, `controls.js` xử lý joystick, `navigation.js` chọn điểm đi, `collision.js` kiểm tra va chạm và mục tiêu, `interactions.js` xử lý tương tác. `entities.js` giữ nhân vật và hiệu ứng. |
| Vòng lặp và hình ảnh | `requestAnimationFrame` giới hạn `dt` ở 0,05 giây. [update.js](../src/game/update.js) cập nhật game, [render.js](../src/render/render.js) phối cảnh từ các mô-đun bầu trời, địa hình, nhà, nhân vật và động vật trong `src/render/`. |
| Hộp thoại và tiến trình | [dialogs.js](../src/ui/dialogs.js) điều phối lượt ghé và kết thúc. [overlays.js](../src/ui/overlays.js) chặn thao tác xuyên giao diện. `hud.js`, `customizer.js`, `telescope.js`, `board-games.js` quản lý các màn riêng. Luật cờ nằm trong `src/game/chess.js` và `caro.js`. |
| Âm thanh và điện thoại | [audio.js](../src/core/audio.js) cung cấp `SFX` và `AMBIENT`, [sound-controls.js](../src/ui/sound-controls.js) đồng bộ loa. [portrait.js](../src/ui/portrait.js) thử khóa dọc sau lần bấm đầu trên thiết bị cảm ứng cạnh ngắn ≤550 px. Khi không khóa được, `#portrait-guide` nhắc xoay dọc và giữ bước hiện tại. |

**Luồng 5 góc.** `QUEST_ORDER` gợi ý `home → shop → crops → board → mail`. Khách có thể đi khác thứ tự. `openBuildingDialog(id)` ghi nhận lần ghé đầu, lưu tiến trình, cập nhật HUD rồi mở giao diện phù hợp. `getNextQuestId()` chọn góc chưa ghé đầu tiên. Khi vừa đạt 5/5, `finishVisit()` mở Lá Thư Bí Mật sau khi đóng giao diện. Không bắt buộc hoàn tất mini game hay gieo hạt để tính chặng.

**Hai giao diện riêng.** `shop` mở `<dialog id="room_shop">`, `crops` mở `<dialog id="passion">`. Cả hai có canvas và vòng vẽ riêng, giữ nguyên `currentScene`. Vòng lặp bản đồ tạm ngừng cập nhật khi một trong hai hộp thoại hoặc hướng dẫn xoay dọc đang mở. Khi đóng, dọn vòng vẽ, bộ hẹn giờ và âm thanh riêng, gọi hàm kết thúc lượt. Nút đi tiếp phát `bar:next` hoặc `garden:next` cho `input.js` gọi `walkToBuilding()`.

### 4. Phần đã triển khai và nơi chỉnh sửa

**Quầy bar · phím 2**

- [Dữ liệu](../src/data/content.js#L316) gồm 4 tâm trạng, 5 đồ uống và lựa chọn “Nam chọn cho bạn”, câu chuyện, phản hồi, đồ vật, lời nhắn và lời chúc. [Điều khiển](../src/ui/bar.js), [vẽ quầy](../src/render/bar.js) và [bố cục](../styles/bar.css) tách riêng. Khách chọn món, xem pha chế, trò chuyện, khám phá đĩa nhạc, radio, ảnh, sổ tay, cửa sổ, Mướp và nhận [hóa đơn 0 đồng](../src/ui/receipt.js).
- Màn hình thấp thu gọn cảnh quầy. Khi nội dung dài, chỉ khung nội dung cuộn, hai câu trả lời bám đáy. Đã bỏ cả thanh điều hướng nhanh desktop lẫn mobile.
- [Bản nhạc](../src/data/christmas.js) chứa nốt, hợp âm, BPM của *Silent Night* và *It's Beginning to Look a Lot Like Christmas*. [Bộ tổng hợp](../src/core/chiptune.js) dựng vòng lặp Web Audio mono 22.050 Hz. Mức chốt ở `559305f` là `recordGain = 0.05 * 10 ** (3 / 20)`, `tempoScale = 0.85`. So với `91223cb`, nhạc tăng 3 dB, chậm 15%, giữ cao độ, dài lần lượt 65,16 và 72,79 giây. Ba đĩa cũ ở “Đĩa khác”. Chọn bài có thể bật loa đang tắt. Đổi bài, dừng, tắt loa hoặc rời quầy đều dừng đĩa cũ.

**Vườn đam mê · phím 3**

- [Dữ liệu](../src/data/content.js#L801) chứa `plants`, `dreams`, `walks`, `seeds` và `inks`. [Điều khiển](../src/ui/garden.js) quản lý chọn luống, tưới, nhật ký, gieo hạt, loa và thoát. [Cảnh vườn](../src/render/garden.js) vẽ canvas 240×184 theo giờ, nhà kính, Nam, Mướp, ong, bướm, nấm, cây lớn, bình tưới và đom đóm ban đêm. [CSS](../styles/garden.css) bố trí các nút chạm và bảng thao tác.
- [Mini game](../src/ui/garden-games.js) gồm kéo khung ngắm chụp cảnh trong game ở luống hướng dương, vẽ biển 8×8 treo tại nhà kính ở luống tulip, chọn một trong ba chuyến đi ở luống bạc hà. Xương rồng cho dựng cây, anh đào mở ba dự định. Bộ đếm tưới 5 cây độc lập với 5 góc bản đồ.
- Chậu thứ sáu cho chọn 1 trong 6 hạt, nhập tối đa 80 ký tự, gieo rồi tưới để lưu. Chỉ giữ một hạt cá nhân, có xác nhận xóa để gieo lại. [Tạo ảnh](../src/render/garden-cards.js) xuất ảnh chụp 960×888, tranh 800×800 và thẻ hạt giống 1080×1920. [png.js](../src/ui/png.js) dùng chung với hóa đơn, hỗ trợ tải PNG và Web Share khi trình duyệt cho phép.

### 5. Dữ liệu và việc còn lại

| Phạm vi | Nơi lưu | Lưu ý |
| --- | --- | --- |
| Hồ sơ và bản đồ | [profile.js](../src/core/profile.js) · `nam_garden_v2_state` | Đọc dự phòng `minh_farm_v1_1_state`. Lưu tên, ngoại hình, trạng thái chào và kết thúc, góc đã ghé, bí mật, số lần tương tác mèo và ao. |
| Vườn | [garden.js](../src/core/garden.js) · `nam_passion_garden_v1` | `watered`, `straight`, `buds`, `pixels`, `seed` (loại, tên, ngày, lời nhắn). Dữ liệu dùng chung trên cùng trình duyệt và cùng origin, không tách theo tên khách. Khi không ghi được, chỉ giữ trong bộ nhớ trang. |
| Quầy bar | Bộ nhớ của lượt ghé | Không lưu đơn nước, tâm trạng hoặc hội thoại sau khi đóng. Trạng thái đã ghé `shop` vẫn thuộc tiến trình chung. |

- **Nội dung cần Nam duyệt.** Soát lời kể mẫu của Quầy bar và Vườn đam mê, ước mơ, `CONTACT`, `NAM_TODOS` và liên kết thật trước khi phát hành.
- **Firebase đang chờ.** `emitProfileSavedHook()` cung cấp `window.NAM_GARDEN_PROFILE`, `window.FarmProfileHook` và sự kiện `farm:profile-saved`. Hiện chưa gửi hồ sơ hoặc hạt giống lên Firestore. Xem [roadmap](roadmap.md) cho khách quen Quầy bar và giai đoạn 5 của vườn. Tách dữ liệu cá nhân khỏi phân tích lượt ghé. Chỉ công khai hoa và lời ước khi khách đồng ý, không tự động nhập các hạt cũ vào vườn chung.

### 6. Kiểm thử và các mốc thay đổi

Kết quả sau được ghi nhận trong các lượt triển khai trước. Các kịch bản Playwright chạy ngoài repo, chưa có bộ kiểm thử giao diện đi kèm nhánh này.

- Chromium với phông dự phòng ở 1280×800, 390×844, 390×680, 375×667, 360×740 và 320×568. Đã thử tương tác từng luống, ba mini game, gieo và xóa hạt, tải lại, chặn ghi, vuốt đóng, thoát giữa lúc tưới, tải PNG, mô phỏng chia sẻ và phương án tải thay thế.
- Đã thử sáu lựa chọn đồ uống, đổi và dừng nhạc, nội dung dài, hóa đơn, đi từ quầy sang vườn, mở thư khi quầy hoặc vườn là chặng cuối. Mèo, ao và ba bí mật đã thử bằng cách đặt nhân vật tại điểm tương tác.
- **Cần thử trên máy thật** với phông IBM Plex Mono, loa điện thoại, bàn phím khi nhập điều ước, vùng an toàn, xoay dọc và chia sẻ tệp từ Instagram. Kiểm tra lại sau mỗi thay đổi ở `input.js`, `dialogs.js` hoặc `main.js`.

| Mốc Git | Thay đổi |
| --- | --- |
| `c178ae1` | Tách game thành ES modules và CSS theo chức năng. |
| `1058ae4`, `05a789c` | Sofa cờ vua và caro, phòng khách, Nam đi theo, TV và kính thiên văn ngày đêm. |
| `d11fca1`, `e051533` | Lần lượt bỏ thanh hướng dẫn hành trình và hai thanh điều hướng nhanh. |
| `4c055af`, `4fa4ba0` | Quầy bar v1.4.4, hóa đơn, giao diện dọc và cuộn nội dung. |
| `0237b3f`, `b77e528`, `91223cb`, `559305f` | Thêm hai đĩa Giáng sinh, làm mềm âm sắc, hạ về mức nền, sau đó tăng 3 dB và giảm tốc độ 15%. |
| `34d1f56` | Vườn đam mê giai đoạn 0–4, tách tiện ích PNG dùng chung và ghi lộ trình giai đoạn 5. |

---

## Bản trước — 2026-12-13 (Codex, `feat/passion-garden`)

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
