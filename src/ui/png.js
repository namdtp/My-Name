import { PNG_COPY } from "../data/content.js";
import { emitGardenEvent } from "../core/hooks.js";

// Trình duyệt tích hợp của app (Instagram, Facebook, TikTok, Zalo...) thường bỏ qua `download` và
// không có Web Share cho tệp. Ở đó KHÔNG được điều hướng sang ảnh vì tiến trình chỉ nằm trong RAM.
const IN_APP_RE = /Instagram|FBAN|FBAV|FB_IAB|FBIOS|Line\/|TikTok|musical_ly|Zalo|Snapchat/i;
export function isInAppBrowser() {
  try { return IN_APP_RE.test(navigator.userAgent || ""); } catch { return false; }
}

let stylesAdded = false;
function ensureStyles() {
  if (stylesAdded) return;
  stylesAdded = true;
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = new URL("../../styles/png-preview.css", import.meta.url).href;
  document.head.append(link);
}

let openPreview = null;

// Bản xem ảnh ngay trong trang: nhấn giữ để lưu, hoặc chụp màn hình. Dùng <dialog> showModal()
// để luôn nằm trên các hộp thoại Quầy bar / Vườn đam mê (cùng top layer).
// Ảnh xem trước dùng data URL (tự chứa) thay vì blob URL: nhiều WebView xử lý "nhấn giữ để lưu" ở
// tầng hệ thống/ứng dụng chủ và không đọc được blob: gắn với trang.
function blobToDataUrl(blob) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => resolve(URL.createObjectURL(blob));
    reader.readAsDataURL(blob);
  });
}

export async function showImagePreview(blob) {
  openPreview?.close();
  ensureStyles();
  const opener = document.activeElement;
  const url = await blobToDataUrl(blob);
  const dlg = document.createElement("dialog");
  dlg.className = "png-preview";
  dlg.setAttribute("aria-label", PNG_COPY.previewAlt);

  const hint = document.createElement("p");
  hint.className = "png-preview-hint";
  hint.textContent = PNG_COPY.previewHint;
  const img = document.createElement("img");
  img.className = "png-preview-img";
  img.alt = PNG_COPY.previewAlt;
  img.src = url;
  const close = document.createElement("button");
  close.type = "button";
  close.className = "btn btn-primary png-preview-close";
  close.textContent = PNG_COPY.closeBtn;
  close.addEventListener("click", () => dlg.close());
  dlg.append(hint, img, close);

  // Esc chỉ đóng bản xem ảnh, không lan lên bộ lắng nghe phím của hộp thoại bên dưới.
  dlg.addEventListener("keydown", (e) => { if (e.key === "Escape") e.stopPropagation(); });
  dlg.addEventListener("click", (e) => {
    // Chỉ đóng khi chạm ra ngoài khung (nền tối), không phải khoảng đệm bên trong.
    const r = dlg.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dlg.close();
  });
  dlg.addEventListener("close", () => {
    if (url.startsWith("blob:")) URL.revokeObjectURL(url);
    dlg.remove();
    if (openPreview === dlg) openPreview = null;
    try { opener?.focus?.(); } catch {}
  });

  document.body.append(dlg);
  openPreview = dlg;
  try { dlg.showModal(); } catch { dlg.setAttribute("open", ""); }
  try { close.focus({ preventScroll: true }); } catch {}
}

export function pngActions(canvas, status, filename) {
  ensureStyles(); // nạp CSS bản xem ảnh sớm để lần mở đầu không bị lộ ảnh chưa định dạng
  // Chuẩn bị tệp trước khi bấm để Web Share còn giữ được thao tác người dùng.
  const blobReady = new Promise((resolve) => {
    try { canvas.toBlob((b) => resolve(b || null), "image/png"); } catch { resolve(null); }
  });

  function say(message, withViewLink = false) {
    status.textContent = message;
    if (!withViewLink) return;
    const view = document.createElement("button");
    view.type = "button";
    view.className = "png-status-link";
    view.textContent = PNG_COPY.viewBtn;
    view.addEventListener("click", async () => {
      const b = await blobReady;
      if (b) showImagePreview(b);
    });
    status.append(" ", view);
  }

  const image = filename.replace(/\.png$/, "");

  async function download() {
    const blob = await blobReady;
    if (!blob) return say(PNG_COPY.failed);
    emitGardenEvent("garden:image-save", { image });
    if (isInAppBrowser()) {
      say(PNG_COPY.previewOpened);
      return showImagePreview(blob);
    }
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.rel = "noopener";
    link.hidden = true;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
    // Trình duyệt không cho biết tải xong hay chưa, nên luôn kèm lối thoát "Xem ảnh".
    say(PNG_COPY.saved, true);
  }

  async function share() {
    const blob = await blobReady;
    if (!blob) return say(PNG_COPY.failed);
    const file = new File([blob], filename, { type: "image/png" });
    try {
      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file] });
        emitGardenEvent("garden:image-share", { image });
        return say(PNG_COPY.shared);
      }
    } catch (error) {
      if (error?.name === "AbortError") return;
    }
    // navigator.share() đã dùng hết thao tác người dùng. showModal() không có thao tác sẽ bị Chrome gộp
    // chung "close watcher" với hộp thoại bên dưới: một lần Esc/Back sẽ đóng cả Quầy bar. Vì vậy chỉ tự mở
    // khi còn thao tác; nếu không, để người dùng bấm "Xem ảnh" (cho thao tác mới).
    const active = navigator.userActivation ? navigator.userActivation.isActive : true;
    if (active) {
      say(PNG_COPY.shareUnsupported);
      showImagePreview(blob);
    } else {
      say(PNG_COPY.shareUnsupported, true);
    }
  }

  return { download, share };
}
