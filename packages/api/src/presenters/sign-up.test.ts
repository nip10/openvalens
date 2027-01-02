import { describe, expect, test } from "bun:test";

import { signUpAvailability } from "./sign-up";

const document = { url: "https://legal.example/policy", version: "1" };
const cloud = {
  mode: "cloud",
  signUp: true,
  terms: document,
  privacy: document,
  healthDataConsent: document,
};

describe("registration availability", () => {
  test("a failed request disables even cached forms, while self-host stays closed", () => {
    expect(signUpAvailability(undefined, true).state).toBe("failed");
    expect(signUpAvailability(cloud, true).state).toBe("failed");
    expect(signUpAvailability({ ...cloud, mode: "self-hosted" }, false).state).toBe("disabled");
    expect(signUpAvailability({ ...cloud, signUp: false }, false).state).toBe("disabled");
  });

  for (const field of ["terms", "privacy", "healthDataConsent"]) {
    test(`missing or unreadable ${field} prevents registration, a changed version resets the form`, () => {
      for (const value of [
        null,
        undefined,
        { ...document, url: "" },
        { ...document, version: " " },
        { ...document, url: "javascript:void(0)" },
      ]) {
        expect(signUpAvailability({ ...cloud, [field]: value }, false).state).toBe("missing");
      }
      const ready = signUpAvailability(cloud, false);
      const changed = signUpAvailability(
        { ...cloud, [field]: { ...document, version: "2" } },
        false,
      );
      expect(ready.state).toBe("ready");
      expect(changed.key).not.toEqual(ready.key);
    });
  }
});
