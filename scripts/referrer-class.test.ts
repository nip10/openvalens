import { describe, expect, test } from "bun:test";

import { classifyReferrer, classifyUtmSource } from "./referrer-class";

describe("classifyReferrer (#584)", () => {
  test.each([
    ["https://chatgpt.com/", "ai_assistant"],
    ["https://www.perplexity.ai/search?q=x", "ai_assistant"],
    ["https://claude.ai/", "ai_assistant"],
    ["https://gemini.google.com/app", "ai_assistant"],
    ["https://copilot.microsoft.com/", "ai_assistant"],
    ["https://www.google.com/", "search"],
    ["https://www.google.pt/", "search"],
    ["https://google.co.uk/", "search"],
    ["https://www.bing.com/", "search"],
    ["https://duckduckgo.com/", "search"],
    ["https://www.ecosia.org/", "search"],
    ["https://news.ycombinator.com/item?id=1", "social"],
    ["https://old.reddit.com/r/selfhosted", "social"],
    ["https://t.co/abc", "social"],
    ["android-app://com.openai.chatgpt/", "ai_assistant"],
    ["android-app://com.google.android.googlequicksearchbox/", "search"],
    ["android-app://com.example.unknown/", "other"],
    ["https://openvalens.com/devices", "internal"],
    ["https://app.openvalens.com/login", "internal"],
    ["https://example.org/blog", "other"],
    ["https://notgoogle.com/", "other"],
  ] as const)("%s is %s", (referrer, expected) => {
    expect(classifyReferrer(referrer, null)).toBe(expected);
  });

  test("no referrer is direct", () => {
    expect(classifyReferrer("", null)).toBe("direct");
    expect(classifyReferrer("-", undefined)).toBe("direct");
  });

  test("a known utm_source wins over the referrer", () => {
    // ChatGPT adds utm_source=chatgpt.com to the links in its answers.
    expect(classifyReferrer("", "chatgpt.com")).toBe("ai_assistant");
    expect(classifyReferrer("https://www.google.com/", "chatgpt.com")).toBe("ai_assistant");
    expect(classifyReferrer("", "perplexity")).toBe("ai_assistant");
    expect(classifyReferrer("", "bluesky")).toBe("social");
  });

  test("an unknown utm_source counts as other only without a referrer", () => {
    expect(classifyReferrer("", "newsletter")).toBe("other");
    expect(classifyReferrer("https://www.bing.com/", "newsletter")).toBe("search");
  });
});

describe("classifyUtmSource", () => {
  test("reads hostnames and plain names", () => {
    expect(classifyUtmSource("www.Perplexity.ai")).toBe("ai_assistant");
    expect(classifyUtmSource("google_ads")).toBe("search");
    expect(classifyUtmSource("  ")).toBeUndefined();
    expect(classifyUtmSource("partner")).toBeUndefined();
  });
});
