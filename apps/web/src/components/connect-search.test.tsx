import { describe, expect, test } from "bun:test";
import { I18nProvider } from "@lingui/react";
import { englishI18n } from "@openvalens/i18n/testing";
import { renderToStaticMarkup } from "react-dom/server";

import { ConnectSearch, type ConnectSearchProps } from "./connect-search";

function render(query: string, providers: ConnectSearchProps["providers"] = []): string {
  return renderToStaticMarkup(
    <I18nProvider i18n={englishI18n}>
      <ConnectSearch
        initialQuery={query}
        phoneLink="openvalens://server"
        serverUrl="https://x"
        providers={providers}
        busyProvider={null}
        onConnect={() => {}}
      />
    </I18nProvider>,
  );
}

describe("ConnectSearch", () => {
  test("starts with popular choices and no results", () => {
    const html = render("");
    expect(html).toContain("Popular choices");
    expect(html).toContain("Garmin");
    expect(html).not.toContain("Request a device or app");
  });

  test("a Bluetooth model leads to the phone app and says what syncs", () => {
    const html = render("Amazfit Balance 2");
    expect(html).toContain("Syncs over Bluetooth with the phone app.");
    expect(html).toContain("Steps · Heart rate · Sleep");
    expect(html).toContain("Use the phone app");
  });

  test("an account the server offers connects right here", () => {
    expect(render("oura", [{ provider: "oura", status: "not_connected" }])).toContain(">Connect<");
    const missing = render("oura");
    expect(missing).not.toContain(">Connect<");
    expect(missing).toContain("https://openvalens.com/export/oura");
  });

  test("no match says so and offers a public request", () => {
    const html = render("Nothing Watch 9000");
    expect(html).toContain("Not on the list.");
    expect(html).toContain("device-request.yml");
    expect(html).toContain("Requests are public.");
  });
});
