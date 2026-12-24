# AGENTS.md — Khu Vườn Của Nam (`My-Name`)

> Tài liệu chuẩn hóa cho mọi hệ thống AI coding agent (Antigravity, Codex, Claude Code, Cursor, GitHub Copilot, Windsurf, Gemini CLI...) và cộng tác viên khi làm việc trên repo này.

## 1. Tổng quan nhanh

- **Dự án:** **Khu Vườn Của Nam** — trang giới thiệu cá nhân (link-in-bio) tương tác phong cách pixel art *Stardew Valley*, tối ưu cho trình duyệt tích hợp trong **Instagram (mobile dọc)** và tương thích đầy đủ máy tính.
- **Giai đoạn hiện tại (Phase 1 — trên nhánh `main`):** Hoàn thiện & tối ưu **hành trình trải nghiệm game (v1.3.1)** với ES modules. **Chưa tích hợp Firebase ở phase này.**
- **Giai đoạn sau (Phase 2 — trên nhánh `feat/firebase-v2`):** Backend Firebase Cloud Firestore (gói Spark): nhớ tên khách quen bằng cookie đã ký, lượt ghé, vùng gần đúng, hộp thư riêng; không lưu IP. `feat/firebase-analytics` là bản thử nghiệm cũ. Không merge vào `main` trừ khi chủ dự án yêu cầu.

## 2. Cấu trúc thư mục & tài liệu `agents/`

```text
My-Name/
├── AGENTS.md                 # Điểm vào chuẩn cho mọi AI agent (file này)
├── README.md                 # Giới thiệu dự án cho người đọc trên GitHub
├── index.html                # Khung HTML, tải CSS và src/main.js
├── src/                      # data, core, game, render, ui
├── styles/                   # CSS theo chức năng
└── agents/                   # Bộ tài liệu ngữ cảnh chia nhỏ để đa hệ thống phối hợp
    ├── README.md             # Bản đồ & cách dùng thư mục agents/
    ├── architecture.md       # Kiến trúc kỹ thuật, tọa độ bản đồ, state machine & object D
    ├── conventions.md        # Ràng buộc thiết kế, mobile-first, QA checklist & quy ước Git
    ├── roadmap.md            # Lộ trình v1.1 -> v1.3 và kế hoạch nối Phase 2 (Firebase)
    └── handoff.md            # Nhật ký bàn giao hiện trạng để hệ thống khác tiếp nối ngay
```

**Trước khi sửa code**, hãy đọc nhanh:
1. `agents/architecture.md` — hiểu cấu trúc các module, bản đồ `640×384`, 5 công trình + Ao sen + 3 bé mèo (Sữa, Mực, Husky) + 3 bí mật.
2. `agents/conventions.md` — nắm các quy tắc bất di bất dịch (ES modules, không tràn mobile `390×844`, Web Audio mặc định tắt, trợ năng).
3. `agents/handoff.md` — xem chính xác trạng thái gần nhất và các việc đang chờ làm tiếp.

## 3. Các nguyên tắc bất di bất dịch (Hard Constraints)

1. **Tách theo chức năng:** Giữ HTML trong `index.html`, CSS trong `styles/` và ES modules trong `src/`; không thêm bundler (Vite/Webpack), không framework UI, không file ảnh ngoài (ngoại lệ duy nhất: hai ảnh chia sẻ đường dẫn trong `src/share/`, vì `og:image` bắt buộc là tệp ảnh; vẽ lại bằng `tests/e2e/share-image.mjs`). Tài nguyên ngoài duy nhất là Google Font `IBM Plex Mono` (có fallback `ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`).
2. **Ưu tiên Mobile dọc (Instagram In-App Browser — chuẩn Thumb-Zone):**
   - Khung nhìn mobile là `320×320` đo động theo `.stage-wrap` + `visualViewport`; vùng trên giữ gọn 2 hàng HUD (`<= 80px`), vùng dưới (Thumb Zone) gồm joystick ảo (`128px`, tự thu `110px` trên màn hình thấp `<= 700px`) và nút `A` (`84px` / `74px`) đa chạm + `safe-area-inset`.
   - Hộp thoại hiển thị dạng **Bottom Sheet** (vuốt xuống để đóng, chạm để hiện nhanh chữ chạy `.tw`), khóa `overscroll-behavior` tránh trượt đóng nhầm WebView Instagram, vùng chạm chính `>= 40–44px`, không tràn ngang ở `360px–390px`.
3. **Desktop / màn hình ngang:** Hiển thị toàn bộ bản đồ `640×384`, điều khiển bằng `WASD` / mũi tên, `E`/`Enter`/`Space`, phím nhanh `1–5`, hộp thoại căn giữa.
4. **Dễ cá nhân hóa (1 module nội dung duy nhất):** Toàn bộ nội dung chữ, liên kết, thực đơn Quầy bar, câu chuyện Vườn đam mê, châm ngôn, Todolist, kênh TV và ngoại hình giữ gọn trong **`src/data/content.js`** (`CONTACT`, `D`, `BAR_CONTENT`, `GARDEN_CONTENT`, `BOOK_QUOTES`, `NAM_TODOS`, `TV_CHANNELS`, `SECRETS`, `APPEARANCE_OPTIONS`...).
5. **Trải nghiệm & Trợ năng:**
   - Âm thanh Web Audio API (`SFX`) **bật sẵn** (chủ dự án yêu cầu ngày 2026-12-23, chỉ ở nhánh này), bắt đầu kêu từ cú chạm đầu tiên vì trình duyệt chặn tiếng trước đó. Nút loa tắt được mọi tiếng. Nhạc ông già Noel, bước chân và mèo có luật riêng: không phụ thuộc loa bật hay chưa, chỉ im khi khách tự tay tắt loa (`ownRule` trong `src/core/audio.js`).
   - Tôn trọng `prefers-reduced-motion`, dùng `:focus-visible` để không hiện khung focus thô khi chạm cảm ứng, và bọc `localStorage` / `navigator.vibrate` trong `try/catch`.
   - Hộp thoại có `role="dialog"`, `aria-modal="true"`, đóng bằng `Esc`/nền tối/vuốt xuống (mobile), trả focus về đúng phần tử cũ.
6. **Không động vào Firebase trên `main`:** Giữ nhánh `main` sạch phần backend cho đến khi chuyển sang Phase 2.

## 4. Lệnh chạy thử & kiểm thử

Không cần bước build hay cài dependency cho nhánh `main`:

```bash
# Chạy server tĩnh kiểm thử local
python3 -m http.server 8765
# Mở http://localhost:8765/
```

Nhánh `feat/firebase-v2` có backend, dùng Node thay cho máy chủ Python:

```bash
npm ci
npm run dev        # hoặc npm run dev:lan để thử trên điện thoại cùng Wi-Fi
npm test
```

**Không chạy `python -m http.server` khi thư mục có `.env.local`**: nó phục vụ cả tệp chứa khóa Firebase.

Sau mọi thay đổi giao diện hoặc gameplay, **bắt buộc** kiểm tra:
- Không có lỗi JS trên browser console (`node --check` cho từng module).
- Ma trận viewport: Desktop (`1280×800`), Mobile chuẩn (`390×844`), **Instagram IAB (`390×680`)** và Mobile nhỏ (`375×667` / `360×740`) — không tràn ngang HUD, joystick & nút A không bị che, Bottom Sheet cuộn mượt.
- Luồng hành trình: Onboarding → di chuyển / lối tắt 5 góc → mở lần lượt 5 góc → Mini-Ending (5/5) + tương tác 3 bé mèo Sữa/Mực/Husky, Ao sen, 3 bí mật.

## 5. Quy ước bàn giao giữa các hệ thống

Khi hoàn thành một đợt chỉnh sửa, hãy cập nhật ngắn gọn mục **Trạng thái mới nhất** trong `agents/handoff.md` (ngày, hệ thống/người thực hiện, thay đổi chính, kết quả QA, bước tiếp theo) để agent hoặc cộng tác viên sau tiếp nối mượt mà.
