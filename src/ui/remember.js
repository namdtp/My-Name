import { PRIVACY_COPY } from "../data/content.js";
import { registerExtension, onGardenEvent } from "../core/hooks.js";
import { progress, hydrateProgress } from "../core/profile.js";
import { isAnalyticsEnabled, onConsentChange } from "../services/consent.js";
import { fetchRememberedVisitor, rememberVisitor, forgetVisitor } from "../services/profile.js";
import { initVisitsService } from "../services/visits.js";
import { loadingActive } from "./customizer.js";
import { renderHudAvatar } from "../render/avatars.js";
import { refreshHud, showToast } from "./hud.js";
import { mountMailboxComposer } from "./mailbox.js";

let backendReady = false;
let forgotten = false; // Khách vừa bấm "Quên mình đi": hết phiên này không lưu lại nữa
let sync = () => {};

// Thẻ chỉ hiện với khách đã được nhớ (chạm ảnh đại diện để sửa), kèm nút xóa dữ liệu.
function mountRememberCard(slot) {
  const card = document.createElement("div");
  card.className = "remember-card";
  const note = document.createElement("p");
  note.className = "remember-note";
  note.textContent = PRIVACY_COPY.rememberedNote;
  const forgetBtn = document.createElement("button");
  forgetBtn.type = "button";
  forgetBtn.className = "remember-forget";
  forgetBtn.textContent = PRIVACY_COPY.deleteBtn;
  card.append(note, forgetBtn);
  slot.append(card);

  forgetBtn.addEventListener("click", async () => {
    if (!window.confirm(PRIVACY_COPY.deleteConfirm)) return;
    forgetBtn.disabled = true;
    const ok = await forgetVisitor();
    forgetBtn.disabled = false;
    if (ok) forgotten = true;
    sync();
    showToast(ok ? PRIVACY_COPY.deletedToast : PRIVACY_COPY.deleteFailedToast, 3200);
  });

  sync = () => { card.hidden = !isAnalyticsEnabled(); };
  sync();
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
  registerExtension("setup", mountRememberCard);
  registerExtension("mailbox", (slot) => {
    if (backendReady) mountMailboxComposer(slot);
  });
  onGardenEvent("garden:setup-open", () => sync());
  onGardenEvent("garden:setup-submit", async () => {
    if (!backendReady || forgotten) return;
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
  });
}
