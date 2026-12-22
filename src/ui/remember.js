import { PRIVACY_COPY } from "../data/content.js";
import { registerExtension, onGardenEvent } from "../core/hooks.js";
import { progress, hydrateProgress } from "../core/profile.js";
import { isAnalyticsEnabled } from "../services/consent.js";
import { fetchRememberedVisitor, rememberVisitor, forgetVisitor } from "../services/profile.js";
import { initVisitsService } from "../services/visits.js";
import { renderHudAvatar } from "../render/avatars.js";
import { refreshHud, showToast } from "./hud.js";
import { mountMailboxComposer } from "./mailbox.js";

let backendReady = false;
let declined = false;
let sync = () => {};

function mountRememberCard(slot, { form }) {
  const okBtn = form.querySelector("#btn-setup-ok");
  const foot = form.querySelector(".setup-foot");

  const card = document.createElement("div");
  card.className = "remember-card";
  const note = document.createElement("p");
  note.className = "remember-note";
  const forgetBtn = document.createElement("button");
  forgetBtn.type = "button";
  forgetBtn.className = "remember-forget";
  forgetBtn.textContent = PRIVACY_COPY.deleteBtn;
  card.append(note, forgetBtn);

  const declineBtn = document.createElement("button");
  declineBtn.type = "button";
  declineBtn.className = "btn";
  declineBtn.textContent = PRIVACY_COPY.declineBtn;
  okBtn.before(declineBtn);

  declineBtn.addEventListener("click", () => {
    declined = true;
    form.requestSubmit();
  });

  forgetBtn.addEventListener("click", async () => {
    if (!window.confirm(PRIVACY_COPY.deleteConfirm)) return;
    forgetBtn.disabled = true;
    const ok = await forgetVisitor();
    forgetBtn.disabled = false;
    sync();
    showToast(ok ? PRIVACY_COPY.deletedToast : PRIVACY_COPY.deleteFailedToast, 3200);
  });

  sync = () => {
    const remembered = isAnalyticsEnabled();
    const askChoice = backendReady && !remembered;
    // Khách mới: lời báo nằm ngay trên hai nút để luôn thấy trước khi chọn.
    // Khách đã nhớ: thẻ kèm nút xóa. Không có máy chủ: giữ nguyên như bản tĩnh.
    note.textContent = remembered ? PRIVACY_COPY.rememberedNote : PRIVACY_COPY.note;
    note.remove();
    card.remove();
    if (askChoice) foot.prepend(note);
    else if (remembered) {
      card.prepend(note);
      slot.append(card);
    }
    declineBtn.hidden = !askChoice;
    form.classList.toggle("asks-remember", askChoice);
    okBtn.textContent = askChoice ? PRIVACY_COPY.rememberBtn : PRIVACY_COPY.okBtn;
  };
  sync();
}

/** Gắn backend vào game. Trả promise xong khi đã biết đây có phải khách quen không. */
export function initRemember() {
  registerExtension("setup", mountRememberCard);
  registerExtension("mailbox", (slot) => {
    if (backendReady) mountMailboxComposer(slot);
  });
  onGardenEvent("garden:setup-open", () => {
    declined = false;
    sync();
  });
  onGardenEvent("garden:setup-submit", async () => {
    if (!backendReady || declined) return;
    const saved = await rememberVisitor({
      visitorName: progress.visitorName,
      appearance: { ...progress.appearance }
    });
    if (!saved) showToast(PRIVACY_COPY.saveFailedToast, 3600);
  });
  initVisitsService();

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
