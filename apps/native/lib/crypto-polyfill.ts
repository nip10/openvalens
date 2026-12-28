import { getRandomValues, randomUUID } from "expo-crypto";

/**
 * Hermes has no Web Crypto, so `globalThis.crypto` is undefined on phones and
 * every `crypto.randomUUID()` throws. This adds the two functions app and
 * shared code use, backed by expo-crypto, and only where they are missing.
 * `subtle` stays absent, so code that checks for it keeps its own fallback.
 * Imported first in the app entry.
 */
export function installCrypto(
  target: { crypto?: unknown },
  native: { getRandomValues: unknown; randomUUID: unknown },
): void {
  const existing = target.crypto as Record<string, unknown> | undefined;
  if (typeof existing?.randomUUID === "function" && typeof existing.getRandomValues === "function")
    return;
  Object.defineProperty(target, "crypto", {
    configurable: true,
    writable: true,
    enumerable: true,
    value: { ...existing, ...native },
  });
}

installCrypto(globalThis, { getRandomValues, randomUUID });
