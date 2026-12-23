import { ACTIVITY } from "../src/services/activity-list.js";

const REQUEST_ID_RE = /^[A-Za-z0-9_-]{8,64}$/;
const MESSAGE_ID_RE = /^[A-Za-z0-9_-]{12,64}$/;
const CONSENT_VER_RE = /^[A-Za-z0-9._-]{1,16}$/;
const APPEARANCE_ID_RE = /^[A-Za-z0-9_-]{1,24}$/;
const APPEARANCE_KEYS = ["hat", "hair", "skin", "outfit"];
const SHA256_HEX_RE = /^[a-f0-9]{64}$/;
const ACTIVITY_DETAIL_RE = /^[\w:-]{1,40}$/;
const DAY_MS = 24 * 60 * 60 * 1000;

function badRequest(message) {
  const err = new Error(message);
  err.status = 400;
  return err;
}

function assertPlainObject(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw badRequest("Payload must be a JSON object");
  }
}

function assertAllowedKeys(body, allowed) {
  for (const key of Object.keys(body)) {
    if (!allowed.has(key)) {
      throw badRequest(`Unexpected field: ${key}`);
    }
  }
}

export function validateVisitPayload(body) {
  assertPlainObject(body);
  assertAllowedKeys(body, new Set(["requestId", "consentVersion", "kind"]));

  const kind = body.kind === undefined ? "start" : body.kind;
  if (kind !== "start" && kind !== "heartbeat") {
    throw badRequest("Invalid visit kind");
  }
  if (typeof body.consentVersion !== "string" || !CONSENT_VER_RE.test(body.consentVersion)) {
    throw badRequest("Invalid consentVersion");
  }
  if (kind === "start") {
    if (typeof body.requestId !== "string" || !REQUEST_ID_RE.test(body.requestId)) {
      throw badRequest("Invalid requestId");
    }
  } else if (body.requestId !== undefined) {
    if (typeof body.requestId !== "string" || !REQUEST_ID_RE.test(body.requestId)) {
      throw badRequest("Invalid requestId");
    }
  }
  return {
    kind,
    consentVersion: body.consentVersion,
    requestId: body.requestId || null
  };
}

export function validateProfilePayload(body) {
  assertPlainObject(body);
  assertAllowedKeys(body, new Set(["visitorName", "appearance", "consentVersion"]));
  if (typeof body.consentVersion !== "string" || !CONSENT_VER_RE.test(body.consentVersion)) {
    throw badRequest("Invalid consentVersion");
  }
  if (typeof body.visitorName !== "string") throw badRequest("Invalid visitorName");
  const visitorName = body.visitorName.replace(/[\p{Cc}\s]+/gu, " ").trim();
  if (visitorName.length > 24) throw badRequest("visitorName must be at most 24 characters");

  assertPlainObject(body.appearance);
  assertAllowedKeys(body.appearance, new Set(APPEARANCE_KEYS));
  const appearance = {};
  for (const key of APPEARANCE_KEYS) {
    const value = body.appearance[key];
    if (typeof value !== "string" || !APPEARANCE_ID_RE.test(value)) throw badRequest("Invalid appearance");
    appearance[key] = value;
  }
  return { visitorName, appearance, consentVersion: body.consentVersion };
}

const isCount = (value, min, max) => Number.isInteger(value) && value >= min && value <= max;

export function validateActivityPayload(body) {
  assertPlainObject(body);
  assertAllowedKeys(body, new Set(["consentVersion", "sessionId", "events"]));
  if (typeof body.consentVersion !== "string" || !CONSENT_VER_RE.test(body.consentVersion)) {
    throw badRequest("Invalid consentVersion");
  }
  if (typeof body.sessionId !== "string" || !REQUEST_ID_RE.test(body.sessionId)) throw badRequest("Invalid sessionId");
  if (!Array.isArray(body.events) || !isCount(body.events.length, 1, 50)) throw badRequest("events must hold 1 to 50 items");

  const events = body.events.map((event) => {
    assertPlainObject(event);
    assertAllowedKeys(event, new Set(["seq", "action", "detail", "count", "ago"]));
    if (!Object.hasOwn(ACTIVITY, event.action)) throw badRequest("Unknown action");
    if (!isCount(event.seq, 0, 100_000) || !isCount(event.count, 1, 999)) throw badRequest("Invalid seq or count");
    if (!Number.isInteger(event.ago) || event.ago < 0) throw badRequest("Invalid ago");
    if (event.detail !== undefined && (typeof event.detail !== "string" || !ACTIVITY_DETAIL_RE.test(event.detail))) {
      throw badRequest("Invalid detail");
    }
    // Mục không khai chi tiết thì không được kèm gì, để nội dung riêng tư không lọt vào
    if (event.detail && !ACTIVITY[event.action]) throw badRequest("Unexpected detail");
    return {
      seq: event.seq,
      action: event.action,
      ...(event.detail ? { detail: event.detail } : {}),
      count: event.count,
      ago: Math.min(event.ago, DAY_MS)
    };
  });
  return { consentVersion: body.consentVersion, sessionId: body.sessionId, events };
}

export function validateMessageCreatePayload(body) {
  assertPlainObject(body);
  assertAllowedKeys(
    body,
    new Set(["messageId", "body", "alias", "attachProfile", "deleteTokenHash", "website"])
  );

  // Honeypot field must remain empty (blocks automated form spam cleanly)
  if (body.website !== undefined && String(body.website).trim() !== "") {
    throw badRequest("Invalid submission");
  }

  if (typeof body.messageId !== "string" || !MESSAGE_ID_RE.test(body.messageId)) {
    throw badRequest("Invalid messageId");
  }

  if (typeof body.body !== "string") {
    throw badRequest("Message body is required");
  }
  const cleanBody = body.body.replace(/\r\n/g, "\n").trim();
  if (cleanBody.length < 1 || cleanBody.length > 500) {
    throw badRequest("Message body must be 1 to 500 characters");
  }

  let cleanAlias = null;
  if (body.alias !== undefined && body.alias !== null && body.alias !== "") {
    if (typeof body.alias !== "string") throw badRequest("Invalid alias");
    cleanAlias = body.alias.replace(/\s+/g, " ").trim();
    if (cleanAlias.length > 40) {
      throw badRequest("Alias must be at most 40 characters");
    }
    if (!cleanAlias) cleanAlias = null;
  }

  const attachProfile = body.attachProfile === true;
  if (body.attachProfile !== undefined && typeof body.attachProfile !== "boolean") {
    throw badRequest("attachProfile must be boolean");
  }

  let deleteTokenHash = null;
  if (body.deleteTokenHash !== undefined && body.deleteTokenHash !== null && body.deleteTokenHash !== "") {
    if (typeof body.deleteTokenHash !== "string" || !SHA256_HEX_RE.test(body.deleteTokenHash)) {
      throw badRequest("Invalid deleteTokenHash");
    }
    deleteTokenHash = body.deleteTokenHash;
  }

  return {
    messageId: body.messageId,
    body: cleanBody,
    alias: cleanAlias,
    attachProfile,
    deleteTokenHash
  };
}

export function validateMessageDeletePayload(body) {
  assertPlainObject(body);
  assertAllowedKeys(body, new Set(["messageId", "deleteToken"]));

  if (typeof body.messageId !== "string" || !MESSAGE_ID_RE.test(body.messageId)) {
    throw badRequest("Invalid messageId");
  }
  if (typeof body.deleteToken !== "string" || body.deleteToken.length < 16 || body.deleteToken.length > 128) {
    throw badRequest("Invalid deleteToken");
  }
  return {
    messageId: body.messageId,
    deleteToken: body.deleteToken
  };
}

export function validatePrivacyPayload(body) {
  assertPlainObject(body);
  assertAllowedKeys(body, new Set(["action", "deleteMessages"]));

  if (body.action !== "revoke" && body.action !== "delete") {
    throw badRequest("action must be 'revoke' or 'delete'");
  }
  if (body.deleteMessages !== undefined && typeof body.deleteMessages !== "boolean") {
    throw badRequest("deleteMessages must be boolean");
  }
  return {
    action: body.action,
    deleteMessages: body.deleteMessages === true
  };
}
