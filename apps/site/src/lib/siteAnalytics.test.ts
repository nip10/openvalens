import { describe, expect, test } from "bun:test";

import { APP_STORE_URL, APP_URL, PLAY_STORE_URL, signupUrl } from "./site";
import { ctaOf, withoutQuery } from "./siteAnalytics";

describe("ctaOf", () => {
  test("a Cloud link carries the page language without changing attribution (#708)", () => {
    for (const [locale, language] of [
      ["en", "en"],
      ["pt", "pt-PT"],
    ] as const) {
      const url = new URL(signupUrl("devices", locale));
      expect(url.searchParams.get("lang")).toBe(language);
      expect(ctaOf(url.href)).toEqual({ target: "signup", section: "site-devices" });
    }
  });

  test("names the calls to action and keeps the link's own label", () => {
    expect(ctaOf(`${APP_URL}/signup?src=site-hero`)).toEqual({
      target: "signup",
      section: "site-hero",
    });
    expect(ctaOf(`${APP_URL}/login`)).toEqual({ target: "sign_in" });
    expect(ctaOf(`${APP_URL}/login?demo=true`)).toEqual({ target: "demo" });
    expect(ctaOf(APP_STORE_URL)).toEqual({ target: "app_store" });
    expect(ctaOf(PLAY_STORE_URL)).toEqual({ target: "play_store" });
  });

  test("ignores every other link", () => {
    for (const href of [
      `${APP_URL}/settings`,
      "https://openvalens.com/signup",
      "mailto:a@b.test",
      "#top",
    ]) {
      expect(ctaOf(href)).toBeNull();
    }
  });
});

describe("withoutQuery", () => {
  test("drops queries, fragments, the referring page and ad-click ids; keeps campaign tags", () => {
    const { properties } = withoutQuery<{ properties: Record<string, unknown> }>({
      properties: {
        $current_url: "https://openvalens.com/features?q=private#x",
        $session_entry_url: "https://openvalens.com/?token=1",
        $referrer: "https://news.example/thread/42?user=7",
        gclid: "abc",
        $session_entry_fbclid: "def",
        utm_source: "newsletter",
      },
    });
    expect(properties).toEqual({
      $current_url: "https://openvalens.com/features",
      $session_entry_url: "https://openvalens.com/",
      $referrer: "https://news.example/",
      utm_source: "newsletter",
    });
  });

  test("tool paths, titles, user values and campaign queries stay out of analytics", () => {
    const url =
      "https://openvalens.com/pt/tools/lab-units/glucose?utm_source=private&result=134#file";
    const { properties } = withoutQuery<{ properties: Record<string, unknown> }>({
      properties: {
        ...ctaOf(signupUrl("tools", "pt")),
        $pathname: "/pt/tools/lab-units/glucose",
        $current_url: url,
        $prev_pageview_url: url,
        $session_entry_url: url,
        $title: "Glucose",
        $set_once: { $initial_current_url: url },
        utm_source: "private",
        $session_entry_utm_campaign: "private",
      },
    });
    expect(properties).toEqual({
      target: "signup",
      section: "site-tools",
      $pathname: "/pt/tools",
      $current_url: "https://openvalens.com/pt/tools",
      $prev_pageview_url: "https://openvalens.com/pt/tools",
      $session_entry_url: "https://openvalens.com/pt/tools",
    });
  });

  test("leaves a direct visit alone", () => {
    expect(withoutQuery({ properties: { $referrer: "$direct" } }).properties).toEqual({
      $referrer: "$direct",
    });
  });
});
