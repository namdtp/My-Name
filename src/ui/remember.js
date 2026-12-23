import { PRIVACY_COPY } from "../data/content.js";
import { registerExtension, onGardenEvent } from "../core/hooks.js";
import { progress, hydrateProgress } from "../core/profile.js";
import { isAnalyticsEnabled } from "../services/consent.js";
import { fetchRememberedVisitor, rememberVisitor, forgetVisitor } from "../services/profile.js";
import { initVisitsService } from "../services/visits.js";
import { initActivityService } from "../services/activity.js";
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
  initActivityService();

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
