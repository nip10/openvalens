import { describe, expect, test } from "bun:test";

import {
  exportGuideHeading,
  exportGuideName,
  exportGuideRelated,
  helpCta,
  helpRepoPath,
  helpRoute,
  siteHref,
  sourceLinks,
} from "./help";

describe("helpRoute", () => {
  test("maps help Markdown to site paths", () => {
    expect(helpRoute("docs/help/export/garmin.md")).toBe("/export/garmin");
    expect(helpRoute("docs/help/export/README.md")).toBe("/export");
    expect(helpRoute("docs/help/templates/blood-test-tracker.md")).toBe(
      "/templates/blood-test-tracker",
    );
    expect(helpRoute("docs/help/preventive-care/us.md")).toBe("/preventive-care/us");
  });

  test("has no page for other files", () => {
    expect(helpRoute("docs/help/ai-apps/claude-ai.md")).toBeUndefined();
    expect(helpRoute("docs/help/preventive-care/README.md")).toBeUndefined();
    // The templates' downloads are written at build time, not kept in docs/help (#622).
    expect(helpRoute("docs/help/templates/blood-test-tracker.csv")).toBeUndefined();
    expect(helpRoute("docs/wearables.md")).toBeUndefined();
  });
});

describe("siteHref", () => {
  const from = "docs/help/export/garmin.md";

  test("turns relative help links into site paths, keeping the anchor", () => {
    expect(siteHref("apple-health.md", from)).toBe("/export/apple-health");
    expect(siteHref("./health-connect.md#scheduled", from)).toBe(
      "/export/health-connect#scheduled",
    );
    expect(siteHref("../templates/blood-test-tracker.md", from)).toBe(
      "/templates/blood-test-tracker",
    );
    expect(
      siteHref(
        "https://openvalens.com/templates/blood-test-tracker.xlsx",
        "docs/help/templates/blood-test-tracker.md",
      ),
    ).toBe("/templates/blood-test-tracker.xlsx");
    expect(siteHref("README.md", from)).toBe("/export");
  });

  test("sends other repository files to GitHub", () => {
    expect(siteHref("../../wearables.md", from)).toBe(
      "https://github.com/nip10/openvalens/blob/main/docs/wearables.md",
    );
    expect(siteHref("../ai-apps/claude-ai.md#setup", from)).toBe(
      "https://github.com/nip10/openvalens/blob/main/docs/help/ai-apps/claude-ai.md#setup",
    );
  });

  test("makes links to this site root-relative and leaves the rest alone", () => {
    expect(siteHref("https://openvalens.com/devices", from)).toBe("/devices");
    expect(siteHref("https://openvalens.com", from)).toBe("/");
    expect(siteHref("https://support.garmin.com/en-US/?faq=x", from)).toBe(
      "https://support.garmin.com/en-US/?faq=x",
    );
    expect(siteHref("https://openvalens.com.evil.example/x", from)).toBe(
      "https://openvalens.com.evil.example/x",
    );
    expect(siteHref("mailto:hello@openvalens.com", from)).toBe("mailto:hello@openvalens.com");
    expect(siteHref("#sources", from)).toBe("#sources");
  });
});

test("helpRepoPath finds the docs/help path of a file on disk", () => {
  expect(helpRepoPath("/repo/docs/help/export/garmin.md")).toBe("docs/help/export/garmin.md");
  expect(helpRepoPath("C:\\repo\\docs\\help\\export\\garmin.md")).toBe(
    "docs/help/export/garmin.md",
  );
  expect(helpRepoPath("/repo/apps/site/src/pages/index.astro")).toBeUndefined();
});

test("sourceLinks labels each source with the page's link text, or its host", () => {
  const markdown =
    "See [NHS: Cervical screening](https://www.nhs.uk/tests-and-treatments/cervical-screening/).";
  expect(
    sourceLinks(
      ["https://www.nhs.uk/tests-and-treatments/cervical-screening/", "https://www.dgs.pt/x"],
      markdown,
    ),
  ).toEqual([
    {
      href: "https://www.nhs.uk/tests-and-treatments/cervical-screening/",
      label: "NHS: Cervical screening",
    },
    { href: "https://www.dgs.pt/x", label: "dgs.pt" },
  ]);
});

test("export guide headings and names come from the front matter title", () => {
  expect(exportGuideHeading("Export your Garmin data")).toBe("How to export your Garmin data");
  expect(exportGuideName("Export your Zepp (Amazfit) data")).toBe("Zepp (Amazfit)");
});

test("an export guide links its maker's device hub only when hubs are built", () => {
  expect(exportGuideRelated("garmin", true)[0]).toEqual({
    href: "/devices/garmin",
    label: "Use your Garmin with OpenValens over Bluetooth",
  });
  expect(exportGuideRelated("zepp", true)[0]!.href).toBe("/devices/amazfit");
  expect(exportGuideRelated("huawei-health", false)[0]!.href).toBe("/devices");
  expect(exportGuideRelated("oura", true).map((link) => link.href)).not.toContain("/devices");
});

test("the call to action never says a file can be imported", () => {
  for (const [section, slug] of [
    ["export", "garmin"],
    ["export", undefined],
    ["templates", "blood-test-tracker"],
    ["templates", "food-diary"],
    ["templates", "food-and-symptom-diary"],
    ["templates", "blood-pressure-log"],
    ["templates", "body-measurement-tracker"],
    ["templates", "preventive-care-checklist"],
    ["templates", undefined],
  ] as const) {
    expect(helpCta(section, slug, "x").text).toContain("can’t import");
  }
});
