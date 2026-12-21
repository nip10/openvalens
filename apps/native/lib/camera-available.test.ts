import { describe, expect, test } from "bun:test";

import { cameraAvailable } from "./camera-available";

describe("cameraAvailable", () => {
  test("a check that throws (iOS and Android) means try the camera", async () => {
    expect(
      await cameraAvailable(async () => {
        throw new Error("isAvailableAsync is not available on android");
      }),
    ).toBe(true);
  });

  test("an explicit answer is kept", async () => {
    expect(await cameraAvailable(async () => true)).toBe(true);
    expect(await cameraAvailable(async () => false)).toBe(false);
  });
});
