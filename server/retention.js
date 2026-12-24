import { Timestamp } from "./firebase-admin.js";

export const SESSION_GAP_MS = 30 * 60 * 1000;                  // 30 minutes inactivity window
export const VISIT_START_TTL_MS = 24 * 60 * 60 * 1000;         // 24 hours idempotency lock
export const VISITOR_INACTIVE_TTL_MS = 90 * 24 * 60 * 60 * 1000; // 90 days inactive visitors
export const ACTIVITY_TTL_MS = 90 * 24 * 60 * 60 * 1000;       // 90 days of activity history
// Thư trong `messages` được giữ mãi: không đặt hạn và không dọn, kể cả thư cũ còn trường expiresAt.

// Một lần chạy xóa tối đa 20 lô mỗi loại và dừng sau 8 giây: đủ cho nhiều khách,
// mà không vượt giờ chạy của hàm Vercel hay 20.000 lượt xóa mỗi ngày của gói Spark.
const MAX_ROUNDS = 20;
const TIME_BUDGET_MS = 8000;

async function deleteAll(db, query, limit, deadline) {
  let deleted = 0;
  for (let round = 0; round < MAX_ROUNDS && Date.now() < deadline; round++) {
    const snap = await query.get();
    if (!snap.empty) {
      const batch = db.batch();
      for (const doc of snap.docs) batch.delete(doc.ref);
      await batch.commit();
      deleted += snap.size;
    }
    if (snap.size < limit) return { deleted, hasMore: false };
  }
  return { deleted, hasMore: true };
}

/**
 * Deletes expired records in small Spark-safe batches (no Firestore TTL / Blaze required).
 * `hasMore` = stopped at the round or time limit; the next run continues.
 */
export async function purgeExpiredRecords(db, { nowMs = Date.now(), batchLimit = 100 } = {}) {
  const limit = Math.max(1, Math.min(200, Number(batchLimit) || 100));
  const deadline = Date.now() + TIME_BUDGET_MS;
  const now = Timestamp.fromMillis(nowMs);
  const expired = (name, field, cutoff) => deleteAll(db, db.collection(name).where(field, "<=", cutoff).limit(limit), limit, deadline);
  const [visitStarts, activities, visitors] = await Promise.all([
    expired("visitStarts", "expiresAt", now),
    expired("activities", "expiresAt", now),
    expired("visitors", "lastActiveAt", Timestamp.fromMillis(nowMs - VISITOR_INACTIVE_TTL_MS))
  ]);
  return {
    deleted: { visitStarts: visitStarts.deleted, activities: activities.deleted, visitors: visitors.deleted },
    hasMore: visitStarts.hasMore || activities.hasMore || visitors.hasMore
  };
}
