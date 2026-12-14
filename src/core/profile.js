import { APPEARANCE_OPTIONS, DEFAULT_APPEARANCE, D, SECRETS, SETUP_COPY } from "../data/content.js";
import { STORAGE_KEY, LEGACY_STORAGE_KEY } from "../data/world.js";
import { emitGardenEvent } from "./hooks.js";

export function sanitizeAppearance(raw) {
  const src = raw && typeof raw === "object" ? raw : {};
  return {
    hat: APPEARANCE_OPTIONS.hats.includes(src.hat) ? src.hat : DEFAULT_APPEARANCE.hat,
    hair: APPEARANCE_OPTIONS.hairs.some((h) => h.id === src.hair) ? src.hair : DEFAULT_APPEARANCE.hair,
    skin: APPEARANCE_OPTIONS.skins.some((s) => s.id === src.skin) ? src.skin : DEFAULT_APPEARANCE.skin,
    outfit: APPEARANCE_OPTIONS.outfits.some((o) => o.id === src.outfit) ? src.outfit : DEFAULT_APPEARANCE.outfit
  };
}

const STORAGE_DEFAULT = {
  visited: [],
  secrets: [],
  seenWelcome: false,
  seenEnding: false,
  petCount: 0,
  pondCount: 0,
  visitorName: "",
  profileSaved: false,
  appearance: { ...DEFAULT_APPEARANCE }
};

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return { ...STORAGE_DEFAULT, visited: [], secrets: [], appearance: { ...DEFAULT_APPEARANCE } };
    const parsed = JSON.parse(raw);
    const cleanName = typeof parsed.visitorName === "string" ? parsed.visitorName.trim().slice(0, 24) : "";
    return {
      visited: Array.isArray(parsed.visited) ? parsed.visited.filter((id) => D[id]) : [],
      secrets: Array.isArray(parsed.secrets) ? parsed.secrets.filter((id) => SECRETS.some((s) => s.id === id)) : [],
      seenWelcome: Boolean(parsed.seenWelcome),
      seenEnding: Boolean(parsed.seenEnding),
      petCount: Number(parsed.petCount) || 0,
      pondCount: Number(parsed.pondCount) || 0,
      visitorName: cleanName,
      profileSaved: Boolean(parsed.profileSaved),
      appearance: sanitizeAppearance(parsed.appearance)
    };
  } catch (_) {
    return { ...STORAGE_DEFAULT, visited: [], secrets: [], appearance: { ...DEFAULT_APPEARANCE } };
  }
}

export function saveProgress() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch (_) {
    // Ignore blocked storage in incognito/webview
  }
}

export const progress = loadProgress();

export function getVisitorName() {
  return progress.visitorName && progress.visitorName.trim()
    ? progress.visitorName.trim()
    : SETUP_COPY.defaultGuestName;
}

export function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Hook sạch sẵn sàng nối Firebase ở giai đoạn sau (chưa gửi mạng ở phase này)
export function emitProfileSavedHook(source = "setup") {
  const payload = {
    name: progress.visitorName || "",
    displayName: getVisitorName(),
    appearance: { ...progress.appearance },
    savedAt: new Date().toISOString(),
    source
  };
  window.NAM_GARDEN_PROFILE = payload;
  try {
    if (typeof window.FarmProfileHook === "function") {
      window.FarmProfileHook(payload);
    }
  } catch (_) {}
  try {
    window.dispatchEvent(new CustomEvent("farm:profile-saved", { detail: payload }));
  } catch (_) {}
  emitGardenEvent("garden:profile-saved", payload);
}
