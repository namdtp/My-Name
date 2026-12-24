// In-memory sliding-window rate limiter at the API layer.
// Intentionally avoids Firestore reads/writes so spam bursts cannot drain Spark quotas.
const buckets = new Map();
const MAX_BUCKETS = 2000;

export function checkRateLimit(key, { limit, windowMs, nowMs = Date.now() }) {
  if (buckets.size > MAX_BUCKETS) {
    for (const [k, stamps] of buckets) {
      const fresh = stamps.filter((t) => nowMs - t < windowMs);
      if (fresh.length === 0) buckets.delete(k);
      else buckets.set(k, fresh);
    }
  }

  const prev = buckets.get(key) || [];
  const active = prev.filter((t) => nowMs - t < windowMs);
  if (active.length >= limit) {
    buckets.set(key, active);
    const oldest = active[0];
    const retryAfterSec = Math.max(1, Math.ceil((windowMs - (nowMs - oldest)) / 1000));
    return { allowed: false, retryAfterSec };
  }
  active.push(nowMs);
  buckets.set(key, active);
  return { allowed: true, retryAfterSec: 0 };
}

export function resetRateLimits() {
  buckets.clear();
}
