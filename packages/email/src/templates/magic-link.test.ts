import { describe, expect, test } from "bun:test";

import { renderMagicLinkEmail } from "./magic-link";

const URL =
  "https://app.example/api/auth/magic-link/verify?token=abc123&callbackURL=https%3A%2F%2Fapp.example";

describe("renderMagicLinkEmail", () => {
  test("uses the exact subject", async () => {
    const email = await renderMagicLinkEmail({ url: URL, expiresInMinutes: 10 });

    expect(email.subject).toBe("Sign in to OpenValens");
  });

  test("html contains the sign-in link and expiry copy", async () => {
    const email = await renderMagicLinkEmail({ url: URL, expiresInMinutes: 10 });

    expect(email.html).toContain("Sign in");
    expect(email.html).toContain("expires in 10 minutes");
    // HTML-escaped ampersand, query string otherwise untouched.
    expect(email.html).toContain(
      'href="https://app.example/api/auth/magic-link/verify?token=abc123&amp;callbackURL=https%3A%2F%2Fapp.example"',
    );
  });

  test("text contains the fallback url and expiry copy", async () => {
    const email = await renderMagicLinkEmail({ url: URL, expiresInMinutes: 10 });

    expect(email.text).toContain(URL);
    expect(email.text).toContain("expires in 10 minutes");
  });

  test("falls back to the generic expiry copy without a duration", async () => {
    const email = await renderMagicLinkEmail({ url: URL });

    expect(email.text).toContain("expires soon");
  });

  test("never mangles the server-built query string", async () => {
    const email = await renderMagicLinkEmail({ url: URL, expiresInMinutes: 10 });

    expect(email.html).not.toContain("%3F");
    expect(email.html).not.toContain("%26");
  });

  test("the app's code: big in the body, in the text, never in the subject; the link stays", async () => {
    const email = await renderMagicLinkEmail({ url: URL, code: "042917", expiresInMinutes: 10 });
    expect(email.subject).toBe("Sign in to OpenValens");
    expect(email.html).toContain("042917");
    expect(email.html).toContain("Your sign-in code");
    expect(email.text).toContain("Your sign-in code: 042917");
    expect(email.text).toContain("Enter this code in the app");
    expect(email.text).toContain("the code and the link expire in 10 minutes");
    expect(email.text).toContain(URL);
  });

  test("the code email is translated", async () => {
    const email = await renderMagicLinkEmail(
      { url: URL, code: "042917", expiresInMinutes: 10 },
      { locale: "pt-PT" },
    );
    expect(email.text).toContain("042917");
    expect(email.text).not.toContain("Your sign-in code");
  });
});
