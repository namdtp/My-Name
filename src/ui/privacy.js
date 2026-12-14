import { PRIVACY_COPY } from "../data/content.js";
import {
  getConsentState,
  setAnalyticsConsent,
  deleteRemoteAnalyticsData,
  onConsentChange
} from "../services/consent.js";
import { showToast } from "./hud.js";

const consentCheckbox = document.getElementById("opt-analytics-consent");
const consentLabelText = document.getElementById("privacy-toggle-label");
const consentNoteText = document.getElementById("privacy-toggle-note");
const btnDeleteData = document.getElementById("btn-privacy-delete");

export function syncPrivacyUi() {
  const snap = getConsentState();
  if (consentCheckbox) consentCheckbox.checked = Boolean(snap.analytics);
  if (btnDeleteData) {
    btnDeleteData.hidden = !snap.guestToken;
  }
}

export function commitPrivacyChoiceFromSetup() {
  if (!consentCheckbox) return;
  const prev = getConsentState().analytics;
  const next = Boolean(consentCheckbox.checked);
  setAnalyticsConsent(next);
  if (prev && !next) {
    showToast(PRIVACY_COPY.revokedToast, 2600);
  }
}

export function initPrivacyUi() {
  if (consentLabelText) consentLabelText.textContent = PRIVACY_COPY.toggleLabel;
  if (consentNoteText) consentNoteText.textContent = PRIVACY_COPY.toggleNote;
  if (btnDeleteData) {
    btnDeleteData.textContent = PRIVACY_COPY.deleteBtn;
    btnDeleteData.addEventListener("click", async () => {
      if (btnDeleteData.disabled) return;
      if (typeof window.confirm === "function" && !window.confirm(PRIVACY_COPY.deleteConfirm)) {
        return;
      }
      btnDeleteData.disabled = true;
      await deleteRemoteAnalyticsData({ deleteMessages: false });
      btnDeleteData.disabled = false;
      syncPrivacyUi();
      showToast(PRIVACY_COPY.deletedToast, 3200);
    });
  }

  onConsentChange(syncPrivacyUi);
  syncPrivacyUi();
}
