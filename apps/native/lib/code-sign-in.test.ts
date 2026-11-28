import { describe, expect, test } from "bun:test";

import {
  cleanEmailCode,
  CODE_SIGN_IN_PATH,
  EMAIL_CODE_SIGN_IN_PATH,
  isCompleteEmailCode,
  SIGN_UP_CODE_PATH,
  signInWithCode,
  signInWithEmailCode,
  signUpWithEmailCode,
  type CodeSignInFetch,
} from "./code-sign-in";

describe("signInWithCode", () => {
  test("posts the normalised email and trimmed code to the code endpoint", async () => {
    const calls: unknown[] = [];
    const fetcher: CodeSignInFetch = async (path, options) => {
      calls.push([path, options]);
      return { error: null };
    };
    expect(await signInWithCode(fetcher, { email: " A@Example.test ", code: " code-123 " })).toBe(
      "signed-in",
    );
    expect(calls).toEqual([
      [CODE_SIGN_IN_PATH, { method: "POST", body: { email: "a@example.test", code: "code-123" } }],
    ]);
  });

  test("every refusal is the same outcome; only the rate limit is told apart", async () => {
    const answer =
      (error: { status?: number } | null): CodeSignInFetch =>
      async () => ({ error });
    const input = { email: "a@example.test", code: "x" };
    expect(await signInWithCode(answer({ status: 401 }), input)).toBe("refused");
    expect(await signInWithCode(answer({ status: 404 }), input)).toBe("refused");
    expect(await signInWithCode(answer({ status: 429 }), input)).toBe("rate-limited");
    const throws: CodeSignInFetch = async () => {
      throw new Error("offline");
    };
    expect(await signInWithCode(throws, input)).toBe("refused");
  });
});

describe("emailed codes", () => {
  const recorder = (error: { status?: number; code?: string } | null = null) => {
    const calls: unknown[] = [];
    const fetcher: CodeSignInFetch = async (path, options) => {
      calls.push([path, options]);
      return { error };
    };
    return { calls, fetcher };
  };

  test("the field keeps only the six digits of what was typed or pasted", () => {
    expect(cleanEmailCode(" 123 456 ")).toBe("123456");
    expect(cleanEmailCode("12-34-56-78")).toBe("123456");
    expect(cleanEmailCode("abc")).toBe("");
    expect(isCompleteEmailCode("123456")).toBe(true);
    expect(isCompleteEmailCode("12345")).toBe(false);
  });

  test("sign-in posts the cleaned code to the email-code endpoint", async () => {
    const { calls, fetcher } = recorder();
    expect(await signInWithEmailCode(fetcher, { email: " A@Example.test", code: "123 456" })).toBe(
      "signed-in",
    );
    expect(calls).toEqual([
      [
        EMAIL_CODE_SIGN_IN_PATH,
        { method: "POST", body: { email: "a@example.test", code: "123456" } },
      ],
    ]);
  });

  test("sign-up posts to the sign-up code endpoint", async () => {
    const { calls, fetcher } = recorder();
    expect(await signUpWithEmailCode(fetcher, { email: "new@example.test", code: "654321" })).toBe(
      "signed-in",
    );
    expect(calls).toEqual([
      [SIGN_UP_CODE_PATH, { method: "POST", body: { email: "new@example.test", code: "654321" } }],
    ]);
  });

  test("refusals, the rate limit and an account without a session are told apart only as needed", async () => {
    const input = { email: "a@example.test", code: "123456" };
    expect(await signUpWithEmailCode(recorder({ status: 401 }).fetcher, input)).toBe("refused");
    expect(await signUpWithEmailCode(recorder({ status: 429 }).fetcher, input)).toBe(
      "rate-limited",
    );
    expect(
      await signUpWithEmailCode(
        recorder({ status: 500, code: "SIGN_UP_SESSION_NOT_STARTED" }).fetcher,
        input,
      ),
    ).toBe("account-ready");
    expect(
      await signInWithEmailCode(
        recorder({ status: 500, code: "SIGN_UP_SESSION_NOT_STARTED" }).fetcher,
        input,
      ),
    ).toBe("refused");
  });
});
