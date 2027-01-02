import "@/testing/varlock-test-setup";
import { describe, expect, mock, test } from "bun:test";
import { I18nProvider } from "@lingui/react";
import { createAppI18n } from "@openvalens/i18n";
import { englishI18n } from "@openvalens/i18n/testing";
import { firstLogKinds, phoneAppLink } from "@openvalens/api/presenters/onboarding";
import type { ReactNode } from "react";
import { renderToStaticMarkup as renderMarkup } from "react-dom/server";

mock.module("@tanstack/react-router", () => ({
  createFileRoute: () => (options: unknown) => options,
  Link: ({
    children,
    to,
    hash,
    params,
  }: {
    children: ReactNode;
    to: string;
    hash?: string;
    params?: Record<string, string>;
  }) => {
    const path = Object.entries(params ?? {}).reduce(
      (current, [key, value]) => current.replace(`$${key}`, value),
      to,
    );
    return <a href={hash ? `${path}#${hash}` : path}>{children}</a>;
  },
  useNavigate: () => () => {},
}));

const { SetupCardSetting } = await import("./finish-setup-card");
const { AgeBody, ConnectBody, ConsentBody, FirstLogCards, ModulesBody, StepFrame } =
  await import("./onboarding-steps");
const { ServerChecklistView } = await import("./server-checklist");
const { serverAddress } = await import("@/utils/server-address");

function render(node: ReactNode): string {
  return renderMarkup(<I18nProvider i18n={englishI18n}>{node}</I18nProvider>);
}
const noop = () => {};

test("Settings links to all six tools without scoring privacy choices", () => {
  const html = render(<SetupCardSetting />);
  for (const item of ["first_log", "connect", "modules", "basics", "goal", "privacy"])
    expect(html).toContain(`href="/setup/${item}"`);
  expect(html).not.toContain("of 6");
  expect(html).not.toContain("(done)");
});

describe("first run screens", () => {
  test("Step N of 2, with Skip only when the screen offers it", () => {
    const required = render(
      <StepFrame
        titleId="t"
        title="Before you start"
        progress={{ index: 1, total: 2, label: "Before you start" }}
        onContinue={noop}
      />,
    );
    expect(required).toContain("Step 1 of 2: Before you start");
    expect(required).not.toContain(">Skip<");
    const optional = render(
      <StepFrame
        titleId="t"
        title="Your first entry"
        progress={{ index: 2, total: 2, label: "Your first entry" }}
        onSkip={noop}
        onBack={noop}
      />,
    );
    expect(optional).toContain(">Skip<");
    expect(optional).toContain(">Back<");
    // A card item's screen has no counter.
    expect(render(<StepFrame titleId="t" title="A few basics" onContinue={noop} />)).not.toContain(
      "Step ",
    );
  });

  test("the age check uses the profile's question and shows the under-18 rule", () => {
    const html = render(
      <AgeBody value={{ state: "recorded", value: "under_18" }} onChange={noop} />,
    );
    expect(html).toContain("Are you 18 or older?");
    expect(html).toContain("Yes, I&#x27;m 18 or older");
    expect(html).toContain("adult-only personalisation stays off");
  });

  test("Portuguese onboarding keeps the age explanation and navigation in Portuguese (#708)", () => {
    const html = renderMarkup(
      <I18nProvider i18n={createAppI18n("pt-PT")}>
        <StepFrame titleId="t" title="Antes de começar" onBack={noop}>
          <AgeBody value={{ state: "declined" }} onChange={noop} />
        </StepFrame>
      </I18nProvider>,
    );
    expect(html).toContain("Tem 18 anos ou mais?");
    expect(html).toContain("Nunca tentamos adivinhar a sua idade.");
    expect(html).toContain(">Voltar<");
  });

  test("the consent shows its version and the privacy policy", () => {
    const html = render(
      <ConsentBody
        currentVersion="2026-11"
        privacyUrl="https://example.org/privacy"
        checked={false}
        onCheckedChange={noop}
      />,
    );
    expect(html).toContain("Consent version: 2026-11");
    expect(html).toContain('href="https://example.org/privacy"');
    expect(html).toContain("I agree to this health data processing.");
  });

  test("first log: three cards, and Water says it turns water logging on", () => {
    const kinds = firstLogKinds({ enabledModules: null });
    const off = render(<FirstLogCards kinds={kinds} plainWaterEnabled={false} onPick={noop} />);
    expect(off).toContain("Weight");
    expect(off).toContain("Water");
    expect(off).toContain("Last night&#x27;s sleep");
    expect(off).toContain("Saving turns on water logging");
    const on = render(<FirstLogCards kinds={kinds} plainWaterEnabled={true} onPick={noop} />);
    expect(on).not.toContain("Saving turns on water logging");
    expect(render(<FirstLogCards kinds={[]} plainWaterEnabled={null} onPick={noop} />)).toContain(
      "can&#x27;t add entries",
    );
  });

  test("connect expands only the chosen route and the app link works without scanning", () => {
    const choose = (route: "phone" | "bluetooth" | "account" | null) =>
      render(
        <ConnectBody
          initialRoute={route}
          phoneLink={phoneAppLink("https://app.openvalens.com")}
          serverUrl="https://app.openvalens.com"
          providers={[
            { provider: "oura", displayName: "Oura", status: "not_connected" },
            { provider: "whoop", displayName: "WHOOP", status: "active" },
          ]}
          busyProvider={null}
          onConnect={noop}
        />,
      );
    const initial = choose(null);
    expect(initial).toContain("Find a watch or ring");
    expect(initial).toContain("Import phone data");
    expect(initial).toContain("Link a supported account");
    expect(initial).not.toContain("Wearable accounts");
    expect(initial).not.toContain('role="img"');
    const phone = choose("phone");
    expect(phone).toContain('role="img"');
    expect(phone).toContain('<path d="M');
    expect(phone).toContain('href="https://openvalens.com/phone"');
    expect(phone).toContain("Open the app");
    expect(phone).toContain("Sign in with the same account");
    expect(phone).toContain("play.google.com");
    expect(phone).toContain("apps.apple.com");
    expect(phone).not.toContain("What do you use?");
    const device = choose("bluetooth");
    expect(device).toContain("What do you use?");
    expect(device).not.toContain("Wearable accounts");
    const account = choose("account");
    expect(account).not.toContain("Open the app");
    expect(account).toContain("Oura");
    expect(account).toContain(">Connect Oura<");
    expect(account).not.toContain(">Connect WHOOP<");
  });

  test("the server address is absolute, without a trailing slash", () => {
    expect(serverAddress("https://api.example.org/", "https://app.example.org")).toBe(
      "https://api.example.org",
    );
    expect(serverAddress("/api", "https://app.example.org")).toBe("https://app.example.org/api");
  });

  test("module cards show the chosen ones pressed and explain the coach", () => {
    const html = render(
      <ModulesBody
        focus={{ state: "recorded", value: ["nutrition"] }}
        onFocusChange={noop}
        modules={["food"]}
        onToggleModule={noop}
      />,
    );
    expect(html.match(/aria-pressed="true"/g)?.length).toBe(2);
    expect(html).toContain("The coach also needs AI to be turned on for this server");
  });
});

describe("server checklist", () => {
  test("links to the existing admin pages and shows reported readiness", () => {
    const html = render(
      <ServerChecklistView
        state={{
          emailDelivery: false,
          backups: "ok",
          aiProviderConfigured: true,
          workspaceAiOn: false,
        }}
        onContinue={noop}
      />,
    );
    expect(html).toContain('href="/admin/settings"');
    expect(html).toContain('href="/admin/invitations"');
    expect(html).toContain('href="/settings#ai"');
    expect(html).toContain("Not set up");
    expect(html).toContain("Backups healthy");
    expect(html).toContain("Provider set, AI off");
  });
});
