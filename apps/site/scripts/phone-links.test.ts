import { expect, test } from "bun:test";
import { androidAssetLinks } from "./phone-links";

test("only a configured Play signing certificate can verify Android app links", () => {
  expect(androidAssetLinks(undefined)).toEqual([]);
  expect(() => androidAssetLinks("invalid")).toThrow();
  const sha256 = Array(32).fill("a2").join(":");
  expect(androidAssetLinks(sha256)[0]?.target).toEqual({
    namespace: "android_app",
    package_name: "com.openvalens.app",
    sha256_cert_fingerprints: [sha256.toUpperCase()],
  });
});
