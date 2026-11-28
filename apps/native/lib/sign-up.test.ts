import { describe, expect, test } from "bun:test";

import {
  acceptedEverything,
  signUpRequestInput,
  signUpRequestProblem,
  socialSignUpData,
} from "./sign-up";

const all = { terms: true, privacy: true, healthData: true };

describe("app sign-up", () => {
  test("needs all three acknowledgements, each on its own", () => {
    expect(acceptedEverything(all)).toBe(true);
    for (const missing of ["terms", "privacy", "healthData"] as const) {
      expect(acceptedEverything({ ...all, [missing]: false })).toBe(false);
      expect(
        signUpRequestInput({
          email: "a@example.test",
          acceptance: { ...all, [missing]: false },
          healthDataConsentVersion: "h-1",
        }),
      ).toBeNull();
    }
  });

  test("the request says it is the app, so the email carries a code", () => {
    expect(
      signUpRequestInput({
        email: " new@example.test ",
        acceptance: all,
        healthDataConsentVersion: "h-1",
        locale: "pt-PT",
      }),
    ).toEqual({
      email: "new@example.test",
      acceptedLegal: true,
      acceptedHealthDataConsent: true,
      healthDataConsentVersion: "h-1",
      client: "app",
      locale: "pt-PT",
    });
  });

  test("Google and Apple get the same acceptance as additional data", () => {
    expect(socialSignUpData({ acceptance: all, healthDataConsentVersion: "h-1" })).toEqual({
      acceptLegal: true,
      acceptedHealthDataConsent: true,
      healthDataConsentVersion: "h-1",
    });
    expect(
      socialSignUpData({ acceptance: { ...all, terms: false }, healthDataConsentVersion: "h-1" }),
    ).toBeNull();
  });

  test("request failures are sorted by code only", () => {
    expect(signUpRequestProblem({ code: "RATE_LIMITED" })).toBe("rate-limited");
    expect(signUpRequestProblem({ code: "EMAIL_UNAVAILABLE" })).toBe("email-unavailable");
    expect(signUpRequestProblem({ code: "INVALID_INPUT" })).toBe("invalid");
    expect(signUpRequestProblem(new Error("offline"))).toBe("failed");
    expect(signUpRequestProblem(null)).toBe("failed");
  });
});
