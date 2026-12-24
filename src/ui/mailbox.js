import { MAILBOX_COPY } from "../data/content.js";
import { progress } from "../core/profile.js";
import { emitGardenEvent } from "../core/hooks.js";
import { isAnalyticsEnabled } from "../services/consent.js";
import {
  generateRandomId,
  sendPrivateMessage
} from "../services/messages.js";
import { SFX } from "../core/audio.js";
import { vibrate, showToast } from "./hud.js";

function escapeAttr(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/**
 * Mounts the "Viết thư riêng gửi Nam" form inside the Mailbox dialog body (#dlg-body).
 * Draft content is preserved on network failure; confirmation appears only after server 200/201.
 */
export function mountMailboxComposer(container) {
  if (!container) return;

  const defaultAlias = progress.visitorName ? progress.visitorName.slice(0, 40) : "";

  const card = document.createElement("section");
  card.className = "mailbox-card";
  card.setAttribute("aria-labelledby", "mb-title");

  card.innerHTML = `
    <div class="mb-head">
      <h3 id="mb-title" class="mb-title">${MAILBOX_COPY.heading}</h3>
      <p class="mb-sub">${MAILBOX_COPY.subtitle}</p>
    </div>
    <form id="mb-form" class="mb-form" novalidate>
      <div class="mb-field">
        <label for="mb-alias" class="mb-label">${MAILBOX_COPY.aliasLabel}</label>
        <input id="mb-alias" name="alias" type="text" maxlength="40" required class="mb-input"
          value="${escapeAttr(defaultAlias)}" placeholder="${escapeAttr(MAILBOX_COPY.aliasPlaceholder)}" />
      </div>
      <div class="mb-field">
        <div class="mb-label-row">
          <label for="mb-body" class="mb-label">${MAILBOX_COPY.bodyLabel}</label>
          <span id="mb-counter" class="mb-counter">0/500</span>
        </div>
        <textarea id="mb-body" name="body" rows="3" maxlength="500" class="mb-textarea"
          placeholder="${escapeAttr(MAILBOX_COPY.bodyPlaceholder)}"></textarea>
      </div>
      <input id="mb-hp" name="website" type="text" class="mb-hp" tabindex="-1" autocomplete="off" aria-hidden="true" />
      <div id="mb-status" class="mb-status" role="status" aria-live="polite" hidden></div>
      <div class="mb-actions">
        <button id="mb-submit" type="submit" class="btn btn-primary mb-submit">${MAILBOX_COPY.submitBtn}</button>
      </div>
    </form>
  `;

  // Insert directly before the clue box (or at the bottom of #dlg-body)
  const clueBox = container.querySelector(".clue-box");
  if (clueBox) container.insertBefore(card, clueBox);
  else container.appendChild(card);

  const form = card.querySelector("#mb-form");
  const aliasInput = card.querySelector("#mb-alias");
  const bodyInput = card.querySelector("#mb-body");
  const counterEl = card.querySelector("#mb-counter");
  const hpInput = card.querySelector("#mb-hp");
  const statusEl = card.querySelector("#mb-status");
  const submitBtn = card.querySelector("#mb-submit");

  // Reuse the same messageId across retries of the same unsent draft so duplicate network retries never create 2 docs
  let pendingMessageId = generateRandomId("msg");

  function setStatus(type, text) {
    statusEl.hidden = !text;
    statusEl.className = `mb-status${type ? ` is-${type}` : ""}`;
    statusEl.textContent = text || "";
  }

  function updateCounter() {
    const len = bodyInput.value.trim().length;
    counterEl.textContent = `${len}/500`;
  }

  aliasInput.addEventListener("input", () => {
    if (statusEl.classList.contains("is-error")) setStatus("", "");
  });
  bodyInput.addEventListener("input", () => {
    updateCounter();
    if (statusEl.classList.contains("is-error")) setStatus("", "");
  });
  updateCounter();

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!aliasInput.value.trim()) {
      setStatus("error", MAILBOX_COPY.aliasErr);
      try { aliasInput.focus(); } catch {}
      return;
    }
    const cleanBody = bodyInput.value.trim();
    if (!cleanBody || cleanBody.length > 500) {
      setStatus("error", MAILBOX_COPY.emptyErr);
      try { bodyInput.focus(); } catch {}
      return;
    }

    // Hồ sơ có thể vừa lưu xong trong lúc khách đang mở hộp thư.
    if (!isAnalyticsEnabled()) {
      setStatus("error", MAILBOX_COPY.profileErr);
      return;
    }
    submitBtn.disabled = true;
    submitBtn.textContent = MAILBOX_COPY.sendingBtn;
    setStatus("", "");
    const pen = SFX.writeLetter();
    const sealed = new Promise((done) => setTimeout(done, pen.ms)); // chờ nghe gói xong thư rồi mới báo

    try {
      const sent = await sendPrivateMessage({
        messageId: pendingMessageId,
        alias: aliasInput.value,
        body: cleanBody,
        website: hpInput.value
      });
      emitGardenEvent("garden:mail-sent", { messageId: sent.messageId });
      await sealed;
      // Reset draft and rotate messageId only AFTER server confirms storage!
      bodyInput.value = "";
      updateCounter();
      pendingMessageId = generateRandomId("msg");
      setStatus("ok", `${MAILBOX_COPY.sentTitle} ${MAILBOX_COPY.sentNote}`);
      SFX.secret();
      vibrate(18);
      showToast(MAILBOX_COPY.sentTitle, 3200);
    } catch (err) {
      pen.stop();
      // Keep draft untouched so user can retry!
      const msg = err.status === 401
        ? MAILBOX_COPY.profileErr
        : [400, 409, 429].includes(err.status) && err.message
        ? err.message
        : MAILBOX_COPY.offlineErr;
      setStatus("error", msg);
      SFX.close();
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = MAILBOX_COPY.submitBtn;
    }
  });
}
