import { describe, expect, test } from "bun:test";
import { setupI18n } from "@lingui/core";

import {
  LAB_MARKER_CATALOG,
  customLabMarkerCode,
  labMarkerCatalogEntry,
  labMarkerName,
} from "./lab-marker-catalog";
import { labMarkerPanel } from "./labs";

describe("lab marker catalog (#642)", () => {
  test("codes are unique and every unit list has a unit", () => {
    const codes = LAB_MARKER_CATALOG.map((entry) => entry.code);
    expect(new Set(codes).size).toBe(codes.length);
    for (const entry of LAB_MARKER_CATALOG) {
      expect(entry.code).toMatch(/^[a-z0-9_]+$/);
      expect(entry.units.length).toBeGreaterThan(0);
    }
  });

  test("a catalog marker lands in a named panel, except the few listed under Other", () => {
    const other = LAB_MARKER_CATALOG.filter((entry) => labMarkerPanel(entry.code) === "other").map(
      (entry) => entry.code,
    );
    expect(other).toEqual(["testosterone", "psa"]);
  });

  test("finds an entry with or without the blood_marker_ prefix", () => {
    expect(labMarkerCatalogEntry("blood_marker_ferritin")?.units).toEqual(["ng/mL", "µg/L"]);
    expect(labMarkerCatalogEntry("ferritin")?.code).toBe("ferritin");
    expect(labMarkerCatalogEntry("cortisol")).toBeUndefined();
  });

  test("names a catalog marker from the catalog and any other marker by its stored name", () => {
    const i18n = setupI18n({ locale: "en", messages: { en: {} } });
    expect(labMarkerName(i18n, { code: "blood_marker_vitamin_d", displayName: "Vitamin D" })).toBe(
      "Vitamin D (25-OH)",
    );
    expect(labMarkerName(i18n, { code: "blood_marker_cortisol", displayName: "Cortisol" })).toBe(
      "Cortisol",
    );
  });

  test("turns a typed name into a code", () => {
    expect(customLabMarkerCode("Cortisol (morning)")).toBe("cortisol_morning");
    expect(customLabMarkerCode("  Ácido fólico ")).toBe("acido_folico");
    expect(customLabMarkerCode("Folate")).toBe("folate");
    expect(customLabMarkerCode("!!!")).toBeNull();
    expect(customLabMarkerCode("皮质醇")).toBeNull();
    expect(customLabMarkerCode("x".repeat(80))?.length).toBe(60);
  });
});
