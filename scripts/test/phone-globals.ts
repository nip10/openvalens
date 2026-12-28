/**
 * Bun preload for the native app's tests: takes away what Bun has and a phone
 * does not, so code that needs it fails here and not in someone's hand. In
 * every release up to 1.5.1 `crypto.randomUUID()` threw on phones and passed
 * in Bun: goals, doses and new devices could not be saved.
 *
 * The list is what our engine's source does not define (Hermes tag
 * hermes-v250829098.0.17, include/hermes/VM/PredefinedStrings.def; React Native
 * 0.86), less what React Native, Expo and lib/i18n/polyfills.ts add. Check it
 * again when React Native is upgraded. FinalizationRegistry, SharedArrayBuffer
 * and Atomics are missing on phones too, but test tools need them.
 */
const web = globalThis.crypto;

// What lib/crypto-polyfill.ts installs before the app starts: no `subtle`.
Object.defineProperty(globalThis, "crypto", {
  configurable: true,
  writable: true,
  value: {
    randomUUID: () => web.randomUUID(),
    getRandomValues: <T extends ArrayBufferView>(array: T) => web.getRandomValues(array as never),
  },
});

export const MISSING_ON_PHONES: [owner: object, names: string[]][] = [
  [Array.prototype, ["toSorted"]],
  [Object.getPrototypeOf(Uint8Array.prototype), ["toSorted"]],
  [Array, ["fromAsync"]],
  [Object, ["groupBy"]],
  [Map, ["groupBy"]],
  [Intl, ["RelativeTimeFormat", "ListFormat", "Segmenter", "DisplayNames", "DurationFormat"]],
];

for (const [owner, names] of MISSING_ON_PHONES)
  for (const name of names) Reflect.deleteProperty(owner, name);
