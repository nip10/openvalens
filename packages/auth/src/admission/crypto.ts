import {
  createHash,
  createHmac,
  randomBytes,
  randomInt,
  randomUUID,
  timingSafeEqual,
} from "node:crypto";

/**
 * Admission credential cryptography (Issue #63).
 *
 * All secrets come from the platform CSPRNG. Setup and invitation bearers are
 * 32 random bytes rendered as base64url (256 bits); email proof codes are 16
 * random bytes (128 bits). Only SHA-256 digests are ever persisted, and the
 * digest input is domain separated so a setup secret, an invitation bearer and
 * an email code can never collide even if their raw values coincide.
 *
 * Nothing here reads the environment or performs I/O.
 */

export const SETUP_DOMAIN = "openvalens:admission:setup:";
export const INVITATION_DOMAIN = "openvalens:admission:invitation:";
export const CODE_DOMAIN = "openvalens:admission:code:";
export const EMAIL_LOCK_DOMAIN = "openvalens:admission:email:";
/** Issue #294 — public sign-up link tokens (Cloud only). */
export const SIGN_UP_DOMAIN = "openvalens:admission:sign-up:";
/** Sign-up codes the app asks for (Apple Guideline 4: sign up in the app). */
export const SIGN_UP_CODE_DOMAIN = "openvalens:admission:sign-up-code:";
/** Emailed sign-in codes the app asks for alongside a magic link. */
export const SIGN_IN_CODE_DOMAIN = "openvalens:auth:sign-in-code:";

/** Digits in an emailed one-time code. */
export const EMAIL_CODE_LENGTH = 6;

/** 32 CSPRNG bytes → base64url, 256 bits of entropy. */
export function generateSetupSecret(): string {
  return randomBytes(32).toString("base64url");
}

/** 32 CSPRNG bytes → base64url, 256 bits of entropy. */
export function generateInvitationSecret(): string {
  return randomBytes(32).toString("base64url");
}

/** 16 CSPRNG bytes → base64url, 128 bits of entropy. */
export function generateProofCode(): string {
  return randomBytes(16).toString("base64url");
}

function sha256Hex(input: string): string {
  return createHash("sha256").update(input, "utf8").digest("hex");
}

export function hashSetupSecret(secret: string): string {
  return sha256Hex(SETUP_DOMAIN + secret);
}

export function hashInvitationSecret(secret: string): string {
  return sha256Hex(INVITATION_DOMAIN + secret);
}

export function hashProofCode(code: string): string {
  return sha256Hex(CODE_DOMAIN + code);
}

/** 32 CSPRNG bytes → base64url, 256 bits of entropy. */
export function generateSignUpSecret(): string {
  return randomBytes(32).toString("base64url");
}

export function hashSignUpSecret(secret: string): string {
  return sha256Hex(SIGN_UP_DOMAIN + secret);
}

/**
 * A short numeric one-time code, uniform over every value (CSPRNG
 * `randomInt`, no modulo bias). Short enough to type from an email; the
 * callers make up for the small space with single use, a short expiry and a
 * hard cap on wrong guesses per email.
 */
export function generateEmailCode(): string {
  return randomInt(0, 10 ** EMAIL_CODE_LENGTH)
    .toString()
    .padStart(EMAIL_CODE_LENGTH, "0");
}

/**
 * The code as typed, or `null` when it cannot be one: spaces and dashes are
 * dropped (people copy "123 456"), anything else must be exactly the digits.
 */
export function normalizeEmailCode(input: unknown): string | null {
  if (typeof input !== "string" || input.length > 32) return null;
  const digits = input.replace(/[\s-]/g, "");
  return new RegExp(`^\\d{${EMAIL_CODE_LENGTH}}$`).test(digits) ? digits : null;
}

/**
 * The stored form of an emailed code: HMAC-SHA256 under a server-only key,
 * over the domain, the canonical email and the code. A six-digit code has too
 * few values for a bare hash to protect it, so without the key a copy of the
 * database cannot be turned back into a live code; binding the email means a
 * digest never matches for another address.
 */
export function hashEmailCode(
  key: string,
  domain: string,
  canonicalEmail: string,
  code: string,
): string {
  return createHmac("sha256", key)
    .update(`${domain}${canonicalEmail}\u0000${code}`, "utf8")
    .digest("hex");
}

/**
 * The HMAC key for emailed codes, derived from the server secret
 * (`BETTER_AUTH_SECRET`) so no new setting is needed and the raw secret is
 * never used for anything but this derivation.
 */
export function deriveEmailCodeKey(serverSecret: string): string {
  return createHmac("sha256", serverSecret).update("openvalens:email-code-key:v1").digest("hex");
}

const HASH_PATTERN = /^[0-9a-f]{64}$/;

/**
 * A persisted digest is always a lowercase 64-character hex string. Anything
 * else (a malformed or absent column) is not a valid hash and must be treated
 * as an authority failure without echoing the offending value.
 */
export function isHashFormat(value: unknown): value is string {
  return typeof value === "string" && HASH_PATTERN.test(value);
}

/**
 * Constant-time comparison of two persisted digests. Invalid or mismatched
 * formats return `false` without revealing which side failed.
 */
export function constantTimeHashEquals(a: unknown, b: unknown): boolean {
  if (!isHashFormat(a) || !isHashFormat(b)) {
    return false;
  }
  const left = Buffer.from(a, "hex");
  const right = Buffer.from(b, "hex");
  if (left.length !== right.length) {
    return false;
  }
  return timingSafeEqual(left, right);
}

/** Opaque identifiers for users, grants and security events. */
export function newId(): string {
  return randomUUID();
}
