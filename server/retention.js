import { Timestamp } from "./firebase-admin.js";

export const SESSION_GAP_MS = 30 * 60 * 1000;                  // 30 minutes inactivity window
export const VISIT_START_TTL_MS = 24 * 60 * 60 * 1000;         // 24 hours idempotency lock
export const VISITOR_INACTIVE_TTL_MS = 90 * 24 * 60 * 60 * 1000; // 90 days inactive visitors
export const MESSAGE_TTL_MS = 180 * 24 * 60 * 60 * 1000;       // 180 days mailbox retention

async function deleteQueryBatch(db, query) {
  const snap = await query.get();
  if (snap.empty) return { deleted: 0, hasMore: false };
  const batch = db.batch();
  for (const doc of snap.docs) {
    batch.delete(doc.ref);
  }
  await batch.commit();
  return { deleted: snap.size, hasMore: snap.size > 0 };
}

/**
 * Deletes expired records in small Spark-safe batches (no Firestore TTL / Blaze required).
 */
export async function purgeExpiredRecords(db, { nowMs = Date.now(), batchLimit = 100 } = {}) {
  const limit = Math.max(1, Math.min(200, Number(batchLimit) || 100));
  const nowTs = Timestamp.fromMillis(nowMs);
  const visitorCutoffTs = Timestamp.fromMillis(nowMs - VISITOR_INACTIVE_TTL_MS);

  const visitStartsRes = await deleteQueryBatch(
    db,
    db.collection("visitStarts").where("expiresAt", "<=", nowTs).limit(limit)
  );
  const visitorsRes = await deleteQueryBatch(
    db,
    db.collection("visitors").where("lastActiveAt", "<=", visitorCutoffTs).limit(limit)
  );
  const messagesRes = await deleteQueryBatch(
    db,
    db.collection("messages").where("expiresAt", "<=", nowTs).limit(limit)
  );

  return {
    deleted: {
      visitStarts: visitStartsRes.deleted,
      visitors: visitorsRes.deleted,
      messages: messagesRes.deleted
    },
    hasMore:
      visitStartsRes.deleted >= limit ||
      visitorsRes.deleted >= limit ||
      messagesRes.deleted >= limit
  };
}
