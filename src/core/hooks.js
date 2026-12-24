// ============================================================================
// FRONTEND EVENT & EXTENSION BRIDGE (100% STATIC ON `main`, ZERO NETWORK CALLS)
// ============================================================================
// Cho phép nhánh backend cắm dịch vụ đo lường, tùy chọn quyền riêng tư và
// hộp thư riêng mà không gắn phụ thuộc server vào nhánh tĩnh `main`.

const listeners = new Map();
const slotExtensions = new Map();
const recentEvents = [];
const MAX_RECENT = 24;

export function onGardenEvent(type, handler) {
  if (typeof handler !== "function") return () => {};
  if (!listeners.has(type)) listeners.set(type, new Set());
  listeners.get(type).add(handler);
  return () => listeners.get(type)?.delete(handler);
}

export function emitGardenEvent(type, detail = {}) {
  const payload = { ...detail, type, ts: Date.now() };
  recentEvents.push(payload);
  if (recentEvents.length > MAX_RECENT) recentEvents.shift();

  for (const key of [type, "*"]) {
    const set = listeners.get(key);
    if (!set) continue;
    for (const fn of set) {
      try { fn(payload); } catch {}
    }
  }

  try {
    window.dispatchEvent(new CustomEvent(type, { detail: payload }));
  } catch {}
  return payload;
}

export function registerExtension(slot, mountFn) {
  if (!slot || typeof mountFn !== "function") return () => {};
  if (!slotExtensions.has(slot)) slotExtensions.set(slot, new Set());
  slotExtensions.get(slot).add(mountFn);
  return () => slotExtensions.get(slot)?.delete(mountFn);
}

export function mountExtensions(slot, container, context = {}) {
  if (!container) return [];
  const fns = slotExtensions.get(slot);
  if (!fns || fns.size === 0) return [];
  const mounted = [];
  for (const fn of fns) {
    try {
      const cleanup = fn(container, context);
      if (typeof cleanup === "function") mounted.push(cleanup);
    } catch {}
  }
  return mounted;
}

export function getRecentGardenEvents() {
  return recentEvents.slice();
}

export function exposeGardenBridge(getSnapshot, extras = {}) {
  try {
    window.NamGardenBridge = Object.freeze({
      version: "1.6-no-local-cache",
      localCacheEnabled: false,
      on: onGardenEvent,
      emit: emitGardenEvent,
      registerExtension,
      getRecentEvents: getRecentGardenEvents,
      getSnapshot: typeof getSnapshot === "function" ? getSnapshot : () => ({}),
      clearLocalCache: typeof extras.clearLocalCache === "function" ? extras.clearLocalCache : () => ({ local: [], session: [], total: 0 }),
      hydrateState: typeof extras.hydrateState === "function" ? extras.hydrateState : () => ({})
    });
  } catch {}
}
