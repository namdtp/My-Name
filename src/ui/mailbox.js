import { MAILBOX_COPY } from "../data/content.js";
import { progress } from "../core/profile.js";
import { isAnalyticsEnabled, getGuestToken } from "../services/consent.js";
import {
  generateRandomId,
  sendPrivateMessage,
  recallPrivateMessage,
  getLastSentReceipt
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

  const showAttachOpt = Boolean(isAnalyticsEnabled() && getGuestToken());
  const defaultAlias = progress.visitorName ? progress.visitorName.slice(0, 40) : "";
  const existingReceipt = getLastSentReceipt();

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
        <input id="mb-alias" name="alias" type="text" maxlength="40" class="mb-input"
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
      ${showAttachOpt ? `
        <label class="mb-check">
          <input id="mb-attach" type="checkbox" />
          <span>${MAILBOX_COPY.attachProfileLabel}</span>
        </label>
      ` : ""}
      <div id="mb-status" class="mb-status" role="status" aria-live="polite" hidden></div>
      <div class="mb-actions">
        <button id="mb-submit" type="submit" class="btn btn-primary mb-submit">${MAILBOX_COPY.submitBtn}</button>
        <button id="mb-recall" type="button" class="btn mb-recall" ${existingReceipt?.deleteToken ? "" : "hidden"}>${MAILBOX_COPY.recallBtn}</button>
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
  const attachInput = card.querySelector("#mb-attach");
  const statusEl = card.querySelector("#mb-status");
  const submitBtn = card.querySelector("#mb-submit");
  const recallBtn = card.querySelector("#mb-recall");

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

  bodyInput.addEventListener("input", () => {
    updateCounter();
    if (statusEl.classList.contains("is-error")) setStatus("", "");
  });
  updateCounter();

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const cleanBody = bodyInput.value.trim();
    if (!cleanBody || cleanBody.length > 500) {
      setStatus("error", MAILBOX_COPY.emptyErr);
      try { bodyInput.focus(); } catch {}
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = MAILBOX_COPY.sendingBtn;
    setStatus("", "");

    try {
      const res = await sendPrivateMessage({
        messageId: pendingMessageId,
        alias: aliasInput.value,
        body: cleanBody,
        attachProfile: Boolean(attachInput && attachInput.checked),
        website: hpInput.value
      });
      // Reset draft and rotate messageId only AFTER server confirms storage!
      bodyInput.value = "";
      updateCounter();
      pendingMessageId = generateRandomId("msg");
      if (res.deleteToken) recallBtn.hidden = false;
      setStatus("ok", `${MAILBOX_COPY.sentTitle} ${MAILBOX_COPY.sentNote}`);
      SFX.secret();
      vibrate(18);
      showToast(MAILBOX_COPY.sentTitle, 3200);
    } catch (err) {
      // Keep draft untouched so user can retry!
      const msg = err.status === 429 || (err.status === 400 && err.message)
        ? err.message
        : MAILBOX_COPY.offlineErr;
      setStatus("error", msg);
      SFX.close();
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = MAILBOX_COPY.submitBtn;
    }
  });

  recallBtn.addEventListener("click", async () => {
    const receipt = getLastSentReceipt();
    if (!receipt || !receipt.deleteToken) {
      recallBtn.hidden = true;
      return;
    }
    recallBtn.disabled = true;
    try {
      await recallPrivateMessage(receipt);
      recallBtn.hidden = true;
      setStatus("ok", MAILBOX_COPY.recalledMsg);
      SFX.pick();
      showToast(MAILBOX_COPY.recalledMsg, 2800);
    } catch (err) {
      setStatus("error", err.message || "Không thể thu hồi thư lúc này.");
    } finally {
      recallBtn.disabled = false;
    }
  });
}
