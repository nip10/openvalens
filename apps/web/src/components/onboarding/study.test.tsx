import "@/testing/varlock-test-setup";
import { expect, test } from "bun:test";
import { I18nProvider } from "@lingui/react";
import { englishI18n } from "@openvalens/i18n/testing";
import { renderToStaticMarkup } from "react-dom/server";
import { eligibleOwner, ExitPreview, studyVariant, TrialPreview } from "./study";
import type { BillingStatus } from "@/components/billing-plan-view";

test("research variants require both loopback endpoints, a synthetic account and an explicit choice", () => {
  const base = ["localhost", "http://127.0.0.1:3410", "qa@example.com", "trial"] as const;
  expect(studyVariant(...base)).toBe("trial");
  for (const [index, value] of [
    "app.openvalens.com",
    "https://api.openvalens.com",
    "user@real.invalid",
    "other",
  ].entries()) {
    const args = [...base] as [string, string, string, string];
    args[index] = value;
    expect(studyVariant(...args)).toBeNull();
  }
  expect(studyVariant(base[0], base[1], base[2], null)).toBeNull();
});
test("no prompt for an invited member, an ended trial, a demo or self-hosting", () => {
  const state = {
    viewer: "owner",
    mode: "cloud",
    level: "full",
    state: "trialing",
    graceEndsAt: null,
    ownerName: null,
  } as const;
  expect(eligibleOwner(state)).toBe(true);
  for (const change of [
    { viewer: "member" },
    { mode: "self-hosted" },
    { level: "read_only" },
    { state: "ended" },
    { demo: true },
  ] as const)
    expect(eligibleOwner({ ...state, ...change })).toBe(false);
});
test("no plan estimate without trusted billing evidence, no question until intentional exit", () => {
  const plan = {
    viewer: "owner",
    access: "full",
    status: "trialing",
    prices: { monthly: { amount: 600, currency: "eur" } },
    canSubscribe: true,
    trialEndsAt: "2026-01-02T10:00:00Z",
  } as BillingStatus;
  for (const change of [
    { viewer: "member" },
    { prices: { monthly: null, annual: null } },
    { access: "read_only" },
    { trialEndsAt: "bad" },
    { canSubscribe: false },
    { plan: "annual" },
    { trialEndsAt: "2025-01-01T10:00:00Z" },
  ] as const)
    expect(
      renderToStaticMarkup(
        <I18nProvider i18n={englishI18n}>
          <TrialPreview plan={{ ...plan, ...change }} now={Date.parse("2026-01-01")} />
        </I18nProvider>,
      ),
    ).toBe("");
  const html = renderToStaticMarkup(
    <I18nProvider i18n={englishI18n}>
      <ExitPreview />
    </I18nProvider>,
  );
  expect(html).toContain("Finish this session");
  expect(html).not.toContain("What made");
  expect(html).not.toContain("input");
});
