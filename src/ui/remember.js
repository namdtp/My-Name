import { PRIVACY_COPY } from "../data/content.js";
import { registerExtension, onGardenEvent } from "../core/hooks.js";
import { progress, hydrateProgress } from "../core/profile.js";
import { isAnalyticsEnabled, onConsentChange, setAnalyticsConsent } from "../services/consent.js";
import { fetchRememberedVisitor, rememberVisitor } from "../services/profile.js";
import { initVisitsService } from "../services/visits.js";
import { loadingActive } from "./customizer.js";
import { isUiBlocking } from "./overlays.js";
import { renderHudAvatar } from "../render/avatars.js";
import { refreshHud, showToast } from "./hud.js";
import { mountMailboxComposer } from "./mailbox.js";

let backendReady = false;
let sync = () => {};

// Câu báo nằm ngay trên nút OK, ngoài vùng cuộn để luôn nhìn thấy
function mountSetupNote(slot, { form }) {
  const note = document.createElement("p");
  note.className = "remember-note";
  note.textContent = PRIVACY_COPY.setupNote;
  form.querySelector(".setup-foot").prepend(note);
  sync = () => { note.hidden = !backendReady; };
  sync();
}

// Khách quen không gặp lại màn tạo nhân vật nên thấy câu báo một lần trong thông báo nhỏ.
// Câu phải nằm trên màn hình đủ lâu, không bị thông báo khác đè, rồi mới lưu tiếp.
function showReturningNote() {
  const toast = document.getElementById("toast");
  const attempt = () => {
    if (isAnalyticsEnabled()) return;
    if (isUiBlocking() || document.hidden || toast.classList.contains("show")) return setTimeout(attempt, 500);
    showToast(PRIVACY_COPY.returningNote, 8000);
    setTimeout(() => {
      const seen = !isUiBlocking() && !document.hidden && toast.classList.contains("show") && toast.textContent === PRIVACY_COPY.returningNote;
      if (seen) setAnalyticsConsent(true);
      else attempt();
    }, 4000);
  };
  attempt();
}

// Lịch sử hành động không được làm chậm lúc vào vườn: chỉ tải khi khách đã được nhớ, vườn đã hiện
// và máy đang rảnh. Việc làm trong lúc chờ được chép lại từ các sự kiện gần nhất.
function loadActivityLater() {
  const stop = onConsentChange((snap) => {
    if (!snap.analytics) return;
    stop();
    const since = Date.now();
    const start = () => import("../services/activity.js").then((m) => m.initActivityService(since)).catch(() => {});
    const whenIdle = () => (window.requestIdleCallback ? requestIdleCallback(start, { timeout: 4000 }) : setTimeout(start, 1500));
    const whenShown = () => {
      if (loadingActive || document.readyState !== "complete") return setTimeout(whenShown, 500);
      whenIdle();
    };
    whenShown();
  });
}

/** Gắn backend vào game. Trả promise xong khi đã biết đây có phải khách quen không. */
export function initRemember() {
  registerExtension("setup", mountSetupNote);
  registerExtension("mailbox", (slot) => {
    if (backendReady) mountMailboxComposer(slot);
  });
  onGardenEvent("garden:setup-open", () => sync());
  onGardenEvent("garden:setup-submit", async () => {
    if (!backendReady) return;
    const saved = await rememberVisitor({
      visitorName: progress.visitorName,
      appearance: { ...progress.appearance }
    });
    if (!saved) showToast(PRIVACY_COPY.saveFailedToast, 3600);
  });
  initVisitsService();
  loadActivityLater();

  return fetchRememberedVisitor().then((data) => {
    backendReady = Boolean(data);
    if (!data?.known) return;
    hydrateProgress({
      visitorName: data.visitorName,
      appearance: data.appearance,
      profileSaved: true,
      seenWelcome: true
    });
    renderHudAvatar();
    refreshHud();
    if (!data.informed) showReturningNote();
  });
}
