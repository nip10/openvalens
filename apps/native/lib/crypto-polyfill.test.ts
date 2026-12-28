import { describe, expect, mock, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const ID = "12345678-1234-4234-8234-123456789abc";
const native = { randomUUID: () => ID, getRandomValues: <T>(array: T) => array };
mock.module("expo-crypto", () => native);
// Loaded after the mock: the real module pulls in React Native, which Bun cannot parse.
const { installCrypto } = await import("./crypto-polyfill");

describe("crypto on Hermes", () => {
  test("adds randomUUID and getRandomValues where there is no crypto", () => {
    const hermes: { crypto?: Crypto } = {};
    installCrypto(hermes, native);
    expect(hermes.crypto?.randomUUID()).toBe(ID);
    expect(hermes.crypto?.getRandomValues(new Uint8Array(2))).toHaveLength(2);
    expect(hermes.crypto?.subtle).toBeUndefined();
  });

  test("leaves a complete crypto alone", () => {
    const own = { randomUUID: () => "own", getRandomValues: () => null };
    const web = { crypto: own };
    installCrypto(web, native);
    expect(web.crypto).toBe(own);
  });

  test("the app entry loads it before anything else", () => {
    const entry = readFileSync(join(import.meta.dir, "../index.ts"), "utf8");
    expect(/import\s+(?:[^"]*from\s+)?"([^"]+)"/.exec(entry)?.[1]).toBe("./lib/crypto-polyfill");
  });
});
