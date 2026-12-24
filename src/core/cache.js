import { STORAGE_KEY, LEGACY_STORAGE_KEY } from "../data/world.js";

// ============================================================================
// TỰ ĐỘNG XÓA CACHE CỤC BỘ (KHÔNG LƯU THÔNG TIN NGƯỜI DÙNG TRÊN TRÌNH DUYỆT)
// ============================================================================
// Toàn bộ trạng thái phiên chỉ giữ tạm trong RAM; việc lưu bền vững được
// bàn giao cho lớp Firebase thông qua window.NamGardenBridge.

const KNOWN_GAME_KEYS = [
  STORAGE_KEY,
  LEGACY_STORAGE_KEY,
  "nam_passion_garden_v1",
  "nam_bar_secrets_v1",
  "nam_board_scores_v1",
  "nam_arcade_scores_v1",
  "nam_privacy_v1",
  "nam_last_message_v1",
  "nam_garden_consent_v1",
  "nam_garden_last_message_v1"
];

const GAME_KEY_PREFIXES = ["nam_", "minh_farm_"];

function isGameStorageKey(key) {
  if (typeof key !== "string") return false;
  if (KNOWN_GAME_KEYS.includes(key)) return true;
  return GAME_KEY_PREFIXES.some((prefix) => key.startsWith(prefix));
}

function purgeStorageArea(storage) {
  const removed = [];
  if (!storage) return removed;
  try {
    const keysToRemove = new Set(KNOWN_GAME_KEYS);
    for (let i = 0; i < storage.length; i++) {
      const k = storage.key(i);
      if (isGameStorageKey(k)) keysToRemove.add(k);
    }
    for (const k of keysToRemove) {
      if (storage.getItem(k) !== null) {
        storage.removeItem(k);
        removed.push(k);
      }
    }
  } catch (_) {
    // Ignore blocked storage in incognito / Instagram In-App Browser
  }
  return removed;
}

export function clearLocalGameCache() {
  const removedLocal = purgeStorageArea(window.localStorage);
  const removedSession = purgeStorageArea(window.sessionStorage);

  // Also clear any Cache Storage buckets for this origin if supported
  try {
    if (typeof window !== "undefined" && "caches" in window && window.caches?.keys) {
      window.caches.keys()
        .then((names) => Promise.all(names.map((name) => window.caches.delete(name))))
        .catch(() => {});
    }
  } catch (_) {}

  return {
    local: removedLocal,
    session: removedSession,
    total: removedLocal.length + removedSession.length
  };
}

let lifecycleBound = false;

export function initNoLocalCacheGuard() {
  const result = clearLocalGameCache();
  if (!lifecycleBound && typeof window !== "undefined") {
    lifecycleBound = true;
    const onLeave = () => { clearLocalGameCache(); };
    window.addEventListener("pagehide", onLeave);
    window.addEventListener("beforeunload", onLeave);
  }
  return result;
}
