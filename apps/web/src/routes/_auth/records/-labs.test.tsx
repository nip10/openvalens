import { describe, expect, mock, test } from "bun:test";
import { I18nProvider } from "@lingui/react";
import { englishI18n } from "@openvalens/i18n/testing";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderToStaticMarkup } from "react-dom/server";

// Loading the real `orpc` reads the server URL from `@/env`; the root test run
// has no web env unless an earlier file set one up.
mock.module("@/env", () => ({ ENV: { VITE_SERVER_URL: "https://health.example/" } }));

const { AddReadingForm } = await import("@/components/add-reading-form");

const MARKERS = [
  { code: "vitamin_d", displayName: "Vitamin D", unit: "ng/mL" },
  { code: "ldl_cholesterol", displayName: "LDL cholesterol", unit: "mg/dL" },
];

function render(markers = MARKERS) {
  return renderToStaticMarkup(
    <QueryClientProvider client={new QueryClient()}>
      <I18nProvider i18n={englishI18n}>
        <AddReadingForm markers={markers} onSaved={() => {}} />
      </I18nProvider>
    </QueryClientProvider>,
  );
}

describe("Labs add reading", () => {
  test("asks for the marker and does not default to the first one", () => {
    const html = render();
    expect(html).toInclude("Marker");
    expect(html).toInclude("Choose a marker");
    expect(html).not.toInclude("Vitamin D");
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*>Save<\/button>/);
  });

  test("a first result starts by adding its marker, with no unit chosen for the member (#642)", () => {
    const html = render([]);
    expect(html).not.toInclude("Choose a marker");
    expect(html).toInclude("New marker");
    expect(html).toInclude("Choose from the list");
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*>Save<\/button>/);
  });

  test("offers the report's reference range, optional: low, high and as printed (#640)", () => {
    const html = render();
    expect(html).toInclude("Reference range (optional)");
    expect(html).toMatch(/<label[^>]*for="lab-range-low"[^>]*>Low<\/label>/);
    expect(html).toMatch(/<label[^>]*for="lab-range-high"[^>]*>High<\/label>/);
    expect(html).toInclude('aria-label="Range as printed"');
    expect(html).toInclude("Or as printed, e.g. &lt; 5.0");
    // No per-result unit choice: a marker keeps the unit chosen when it was added (#642).
    expect(html).not.toInclude("Unit on your report");
  });
});
