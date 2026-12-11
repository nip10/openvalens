/**
 * The device hubs and model pages (#586), without a build: every family has a
 * hub, the model-page bar holds, slugs are stable and unique, and no copy
 * claims iPhone sync the data does not give. `scripts/build.test.ts` checks
 * the built pages.
 */
import { describe, expect, test } from "bun:test";

import { ALLOWED_PHRASES, BANNED_TERMS } from "../../scripts/wording-rules";
import { directDevicePlatformList } from "../../../../packages/health-record/src/device-platform-support";
import {
  DIRECT_DEVICE_FAMILIES,
  type DirectDeviceFamily,
} from "../../../../packages/health-record/src/direct-device-models";
import {
  BT_CLASSIC_TEXT,
  CAVEAT_TEXT,
  CAPTURE_TEXT,
  CONNECTION_ONLY_TEXT,
  FAMILY_ORDER,
  FAMILY_PAGES,
  familyAnswer,
  familyFaqs,
  familyModels,
  familyOfSlug,
  familyPlatformSummaries,
  hasModelPage,
  keepAndLose,
  modelAnswer,
  modelDescription,
  modelHeading,
  modelPageFacts,
  modelPageModels,
  modelRowNote,
  modelSlug,
  pageTitle,
  setupSteps,
  UNAVAILABLE_TEXT,
} from "./device-pages";
import { FAMILY_SLUGS, hubPath } from "./devices";

function allCopy(family: DirectDeviceFamily): string[] {
  const page = FAMILY_PAGES[family];
  const { keep, lose } = keepAndLose(family);
  return [
    page.heading,
    page.description,
    familyAnswer(family),
    ...familyFaqs(family).flatMap((faq) => [faq.question, faq.answer]),
    ...keep,
    ...lose,
    ...setupSteps(family).map((step) => step.text),
    ...familyPlatformSummaries(family).map((summary) => summary.line),
    ...familyModels(family).map(modelRowNote),
  ];
}

describe("brand hubs", () => {
  test("every family has one hub with a readable, unique slug", () => {
    expect([...FAMILY_ORDER].sort()).toEqual([...DIRECT_DEVICE_FAMILIES].sort());
    const slugs = FAMILY_ORDER.map((family) => FAMILY_SLUGS[family]);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const family of FAMILY_ORDER) {
      expect(FAMILY_SLUGS[family]).toMatch(/^[a-z][a-z0-9-]*[a-z0-9]$/);
      expect(familyOfSlug(FAMILY_SLUGS[family])).toBe(family);
      expect(hubPath(family)).toBe(`/devices/${FAMILY_SLUGS[family]}`);
    }
  });

  test("descriptions fit in 160 characters", () => {
    for (const family of FAMILY_ORDER) {
      const { description } = FAMILY_PAGES[family];
      expect({ family, length: description.length <= 160 }).toEqual({ family, length: true });
    }
  });

  test("a hub only says 'works on iPhone and Android' when every model is the same on both", () => {
    for (const family of FAMILY_ORDER) {
      const same = familyModels(family).every(
        (model) =>
          model.platforms.ios.level === model.platforms.android.level &&
          !model.platforms.ios.caveat,
      );
      if (!same) expect(familyAnswer(family)).not.toContain("works on iPhone and Android");
    }
  });

  test("the copy passes the wording rules", () => {
    const texts = [
      ...FAMILY_ORDER.flatMap(allCopy),
      ...Object.values(CAVEAT_TEXT),
      ...Object.values(CAPTURE_TEXT),
      BT_CLASSIC_TEXT,
      CONNECTION_ONLY_TEXT,
      UNAVAILABLE_TEXT,
      ...modelPageModels().flatMap((model) => [
        modelHeading(model),
        modelDescription(model),
        modelAnswer(model),
        ...modelPageFacts(model).map((fact) => fact.text),
      ]),
    ];
    const hits: string[] = [];
    for (const text of texts) {
      const scanned = ALLOWED_PHRASES.reduce((rest, phrase) => rest.replace(phrase, " "), text);
      for (const term of BANNED_TERMS) if (term.test(scanned)) hits.push(`${term}: ${text}`);
    }
    expect(hits).toEqual([]);
  });
});

describe("model pages: the minimum-content bar", () => {
  test("a model gets a page only when it is Supported and has a fact its hub doesn't state", () => {
    for (const model of directDevicePlatformList()) {
      const facts = modelPageFacts(model);
      expect({ model: model.modelId, page: hasModelPage(model) }).toEqual({
        model: model.modelId,
        page: model.support.status === "supported" && facts.length > 0,
      });
    }
    const pages = modelPageModels();
    expect(pages.length).toBeGreaterThan(0);
    for (const model of pages) {
      expect(model.support.status).toBe("supported");
      expect(modelPageFacts(model).length).toBeGreaterThan(0);
    }
  });

  test("model slugs are unique within their hub and stable", () => {
    for (const family of FAMILY_ORDER) {
      const slugs = familyModels(family).map(modelSlug);
      expect(new Set(slugs).size).toBe(slugs.length);
      for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9][a-z0-9-]*$/);
    }
    const edge = directDevicePlatformList().find((model) => model.modelId === "garmin_edge_540")!;
    expect(modelSlug(edge)).toBe("edge-540");
  });

  test("titles name the model and the maker app; descriptions fit in 160 characters", () => {
    const long: string[] = [];
    for (const model of modelPageModels()) {
      const title = pageTitle(modelHeading(model));
      expect(title).toContain(model.displayName);
      if (title.length > 60) long.push(title);
      expect({ model: model.modelId, length: modelDescription(model).length <= 160 }).toEqual({
        model: model.modelId,
        length: true,
      });
    }
    if (long.length > 0) console.warn(`Model page titles over 60 characters:\n${long.join("\n")}`);
    const edge = directDevicePlatformList().find((model) => model.modelId === "garmin_edge_540")!;
    expect(pageTitle(modelHeading(edge))).toBe(
      "Garmin Edge 540 without Garmin Connect | OpenValens",
    );
  });

  test("a page never says iPhone sync for a model that doesn't sync on iPhone", () => {
    for (const model of modelPageModels()) {
      if (model.platforms.ios.level === "sync") continue;
      const copy = [modelAnswer(model), modelDescription(model)].join(" ");
      expect(copy).not.toContain("iPhone");
      expect(modelPageFacts(model).map((fact) => fact.kind)).toContain("ios_connection_only");
    }
  });
});
