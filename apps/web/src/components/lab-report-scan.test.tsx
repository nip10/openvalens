import { describe, expect, mock, test } from "bun:test";
import { I18nProvider } from "@lingui/react";
import type { ScanLabReportOutput } from "@openvalens/api/contracts/lab-report-drafts";
import { englishI18n } from "@openvalens/i18n/testing";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderToStaticMarkup } from "react-dom/server";

// Loading the real `orpc` reads the server URL from `@/env`; the root test run
// has no web env unless an earlier file set one up.
mock.module("@/env", () => ({ ENV: { VITE_SERVER_URL: "https://health.example/" } }));

const { LabReportReview } = await import("./lab-report-scan");

const MARKERS = [{ code: "blood_marker_glucose", displayName: "Glucose", unit: "mg/dL" }];

const DRAFT: ScanLabReportOutput = {
  status: "ready",
  labName: "Example Lab",
  collectedOn: "2026-12-01",
  rows: [
    {
      id: "row-0",
      printedName: "Glicose",
      marker: { kind: "existing", code: "blood_marker_glucose", name: "Glucose", unit: "mg/dL" },
      valueText: "92",
      value: 92,
      unit: "mg/dL",
      range: { low: 70, high: 100, text: null },
      collectedOn: null,
      problem: null,
    },
    {
      id: "row-1",
      printedName: "Glucose",
      marker: { kind: "existing", code: "blood_marker_glucose", name: "Glucose", unit: "mg/dL" },
      valueText: "5.1",
      value: 5.1,
      unit: "mmol/L",
      range: null,
      collectedOn: null,
      problem: "unit_mismatch",
    },
    {
      id: "row-2",
      printedName: "CRP",
      marker: { kind: "catalog", code: "hs_crp", name: "hs-CRP" },
      valueText: "< 0.5",
      value: null,
      unit: "mg/L",
      range: { low: null, high: null, text: "< 5" },
      collectedOn: null,
      problem: "censored",
    },
    {
      id: "row-3",
      printedName: "Ferritina",
      marker: { kind: "catalog", code: "ferritin", name: "Ferritin" },
      valueText: "45",
      value: 45,
      unit: "ng/mL",
      range: { low: null, high: null, text: "30 - 400" },
      collectedOn: null,
      problem: null,
    },
  ],
};

function render(draft = DRAFT) {
  return renderToStaticMarkup(
    <QueryClientProvider client={new QueryClient()}>
      <I18nProvider i18n={englishI18n}>
        <LabReportReview
          draft={draft}
          markers={MARKERS}
          onBack={() => {}}
          onDone={() => {}}
          onSaved={() => {}}
        />
      </I18nProvider>
    </QueryClientProvider>,
  );
}

const checkbox = (html: string, name: string) =>
  html.match(new RegExp(`<input[^>]*aria-label="Save ${name}"[^>]*>`, "g")) ?? [];

describe("Lab report review (#654)", () => {
  test("leads with the numbers and offers to save only the rows that can be saved", () => {
    const html = render();
    expect(html).toInclude("Example Lab");
    expect(html).toMatch(/92<span[^>]*>mg\/dL<\/span>/);
    expect(html).toInclude("Range 70–100");
    expect(html).toInclude("Range 30 - 400");
    // Glucose saved as is, Ferritin added on save: two results.
    expect(html).toInclude("Save 2 results");
    // The printed name is shown under the marker it was matched to.
    expect(html).toInclude("Glicose");
    expect(html).toInclude("Ferritina");
  });

  test("a result in another unit and one printed with < are skipped, with the reason", () => {
    const html = render();
    expect(html).toInclude("This marker is kept in another unit. Nothing is converted.");
    expect(html).toInclude("Printed with &lt; or &gt;, so it can&#x27;t be stored as a number.");
    const [kept, mismatched] = checkbox(html, "Glucose");
    expect(kept).toInclude('checked=""');
    expect(mismatched).not.toInclude('checked=""');
    expect(mismatched).toInclude('disabled=""');
    expect(checkbox(html, "hs-CRP")[0]).not.toInclude('checked=""');
    // The censored value is shown as printed and cannot be edited into a number.
    expect(html).toInclude("&lt; 0.5");
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*aria-label="Edit hs-CRP"/);
  });

  test("never presents a result as high or low", () => {
    const text = render().replace(/<[^>]+>/g, " ");
    expect(text).not.toMatch(/above|below|high|low|normal/i);
    expect(text).toInclude("Ranges are the ones printed on your report.");
  });

  test("with nothing to save the button is disabled", () => {
    const html = render({ ...DRAFT, rows: [DRAFT.rows[1]!, DRAFT.rows[2]!] });
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*>Save 0 results<\/button>/);
  });
});
