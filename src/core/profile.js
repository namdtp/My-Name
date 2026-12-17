import { APPEARANCE_OPTIONS, DEFAULT_APPEARANCE, QUEST_ORDER, SECRETS } from "../data/content.js";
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

function createFreshProgress() {
  return {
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
}

// Trên nhánh `work`, không đọc/ghi localStorage; trạng thái chỉ giữ trong phiên
// hiện tại và đồng bộ ra sự kiện cầu nối để phiên bản Firebase xử lý lưu trữ.
export const progress = createFreshProgress();

export function getProgressSnapshot() {
  return {
    visited: [...progress.visited],
    secrets: [...progress.secrets],
    seenWelcome: Boolean(progress.seenWelcome),
    seenEnding: Boolean(progress.seenEnding),
    petCount: Number(progress.petCount) || 0,
    pondCount: Number(progress.pondCount) || 0,
    visitorName: progress.visitorName || "",
    profileSaved: Boolean(progress.profileSaved),
    appearance: { ...progress.appearance }
  };
}

export function hydrateProgress(remote) {
  if (!remote || typeof remote !== "object") return progress;
  const cleanName = typeof remote.visitorName === "string" ? remote.visitorName.trim().slice(0, 24).trim() : "";
  progress.visited = Array.isArray(remote.visited)
    ? [...new Set(remote.visited.filter((id) => typeof id === "string" && QUEST_ORDER.includes(id)))]
    : [];
  progress.secrets = Array.isArray(remote.secrets)
    ? [...new Set(remote.secrets.filter((id) => typeof id === "string" && SECRETS.some((s) => s.id === id)))]
    : [];
  progress.seenWelcome = Boolean(remote.seenWelcome);
  progress.seenEnding = Boolean(remote.seenEnding);
  progress.petCount = Math.max(0, Number(remote.petCount) || 0);
  progress.pondCount = Math.max(0, Number(remote.pondCount) || 0);
  progress.visitorName = cleanName;
  progress.profileSaved = Boolean(remote.profileSaved);
  progress.appearance = sanitizeAppearance(remote.appearance);
  return progress;
}

export function saveProgress() {
  // Không lưu localStorage — phát sự kiện state-sync để bản Firebase lưu nếu có kết nối
  emitGardenEvent("garden:state-sync", {
    scope: "profile",
    state: getProgressSnapshot()
  });
}

export function getVisitorName() {
  return progress.visitorName && progress.visitorName.trim()
    ? progress.visitorName.trim()
    : "bạn";
}

export function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Hook sạch sẵn sàng nối Firebase ở phiên bản có backend (chưa gửi mạng trên nhánh `work`)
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
