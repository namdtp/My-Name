import { initializeApp, cert, getApps } from "firebase-admin/app";
import { getFirestore, FieldValue, Timestamp } from "firebase-admin/firestore";
import { loadLocalEnv } from "./env.js";

let cachedDb = null;
let overrideDb = null;

export function setDbOverride(db) {
  overrideDb = db;
}

export function resetDbForTest() {
  overrideDb = null;
  cachedDb = null;
}

function resolveServiceAccount() {
  if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    const parsed = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
    if (parsed.private_key) {
      parsed.private_key = parsed.private_key.replace(/\\n/g, "\n");
    }
    return parsed;
  }
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY;
  if (projectId && clientEmail && privateKey) {
    return {
      projectId,
      clientEmail,
      privateKey: privateKey.replace(/\\n/g, "\n")
    };
  }
  return null;
}

/**
 * Returns a Cloud Firestore instance via Firebase Admin SDK.
 * - Automatically targets the local Emulator when `FIRESTORE_EMULATOR_HOST` is set.
 * - Uses Service Account credentials from environment / `.env.local` in production.
 */
export function getDb() {
  if (overrideDb) return overrideDb;
  if (cachedDb) return cachedDb;

  loadLocalEnv();

  const existing = getApps()[0];
  let app = existing;
  if (!app) {
    if (process.env.FIRESTORE_EMULATOR_HOST) {
      app = initializeApp({
        projectId: process.env.FIREBASE_PROJECT_ID || "demo-nam-port"
      });
    } else {
      const sa = resolveServiceAccount();
      if (!sa) {
        const err = new Error(
          "Firebase credentials missing. Set FIRESTORE_EMULATOR_HOST for local emulator or configure FIREBASE_PROJECT_ID / FIREBASE_CLIENT_EMAIL / FIREBASE_PRIVATE_KEY in .env.local."
        );
        err.code = "FIREBASE_NOT_CONFIGURED";
        throw err;
      }
      app = initializeApp({
        credential: cert(sa),
        projectId: sa.projectId || sa.project_id
      });
    }
  }

  cachedDb = getFirestore(app);
  return cachedDb;
}

export { FieldValue, Timestamp };
