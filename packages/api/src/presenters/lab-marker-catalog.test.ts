import { describe, expect, test } from "bun:test";
import { setupI18n } from "@lingui/core";

import { serverI18n } from "@openvalens/i18n/server";

import {
  LAB_MARKER_CATALOG,
  catalogLabMarkerFor,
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

  test("finds the catalog marker a name refers to, by code or by name in either language (#659)", () => {
    const i18ns = [serverI18n("en"), serverI18n("pt-PT")];
    const code = (name: string) => catalogLabMarkerFor(name, i18ns)?.code;
    expect(code("ferritin")).toBe("ferritin");
    expect(code("blood marker ferritin")).toBeUndefined();
    expect(code("Vitamin D")).toBe("vitamin_d");
    expect(code("Vitamin D (25-OH)")).toBe("vitamin_d");
    expect(code("LDL cholesterol")).toBe("ldl");
    expect(code("Glicose")).toBe("glucose");
    expect(code("Ferritina")).toBe("ferritin");
    expect(code("Cortisol")).toBeUndefined();
    expect(code("!!!")).toBeUndefined();
  });
});
