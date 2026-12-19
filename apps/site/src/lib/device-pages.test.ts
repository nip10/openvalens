/**
 * The device hubs and model pages (#586), without a build: every family has a
 * hub, the model-page bar holds, slugs are stable and unique, and no copy
 * claims iPhone sync the data does not give. `scripts/build.test.ts` checks
 * the built pages.
 */
import { describe, expect, test } from "bun:test";

import {
  ALLOWED_PHRASES,
  BANNED_TERMS,
  BANNED_TERMS_PT,
  ALLOWED_PHRASES_PT,
} from "../../scripts/wording-rules";
import { devices as pt } from "../i18n/pt-PT/devices";
import {
  deviceMetrics,
  FAMILY_CAPABILITIES,
} from "../../../../packages/health-record/src/device-capabilities";
import { isGadgetbridgeExperimental } from "../../../../packages/health-record/src/device-catalog";
import {
  deviceDataPath,
  devicePlatformSupport,
  directDevicePlatformList,
} from "../../../../packages/health-record/src/device-platform-support";
import { deviceSupport } from "../../../../packages/health-record/src/device-support-status";
import { FEATURED_MODEL_GROUPS } from "./device-model-groups";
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
  featuredFacts,
  featuredPageFacts,
  groupProblems,
  hasModelPage,
  keepAndLose,
  meetsModelBar,
  modelAnswer,
  modelDescription,
  modelHeading,
  modelPageFacts,
  modelPageModels,
  modelPageOf,
  modelPages,
  modelPath,
  modelRowNote,
  modelSlug,
  pageTitle,
  upstreamStatus,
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
      ...modelPages().flatMap((page) => featuredPageFacts(page).map((fact) => fact.text)),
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
  test("a model gets a page only when it is Supported and has a fact its hub doesn't state, or names a popular-model page", () => {
    const grouped = new Set(FEATURED_MODEL_GROUPS.flatMap((group) => group.models));
    const named = new Set(FEATURED_MODEL_GROUPS.map((group) => group.models[0]));
    for (const model of directDevicePlatformList()) {
      const facts = modelPageFacts(model);
      expect({ model: model.modelId, page: hasModelPage(model) }).toEqual({
        model: model.modelId,
        page: grouped.has(model.modelId)
          ? named.has(model.modelId)
          : model.support.status === "supported" && facts.length > 0,
      });
      expect(meetsModelBar(model)).toBe(model.support.status === "supported" && facts.length > 0);
    }
    const pages = modelPages();
    expect(pages.length).toBeGreaterThan(0);
    for (const page of pages.filter((entry) => !entry.group)) {
      expect(page.models).toEqual([page.model]);
      expect(page.model.support.status).toBe("supported");
      expect(modelPageFacts(page.model).length).toBeGreaterThan(0);
    }
  });

  test("page paths are unique, and every model on a page links to it", () => {
    const paths = modelPageModels().map(modelPath);
    expect(new Set(paths).size).toBe(paths.length);
    for (const page of modelPages()) {
      expect(page.slug).toMatch(/^[a-z0-9][a-z0-9-]*$/);
      for (const model of page.models) {
        expect(modelPageOf(model)).toBe(page);
        expect(modelPath(model)).toBe(`${hubPath(page.model.family)}/${page.slug}`);
      }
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

describe("popular model pages (#628): every fact comes from the device data", () => {
  const featured = () => modelPages().filter((page) => page.group);

  test("every group is buildable: registered models that sync, alike, on one page each", () => {
    for (const group of FEATURED_MODEL_GROUPS) {
      expect({ group: group.models[0], problems: groupProblems(group) }).toEqual({
        group: group.models[0],
        problems: [],
      });
    }
    const ids = FEATURED_MODEL_GROUPS.flatMap((group) => group.models);
    expect(new Set(ids).size).toBe(ids.length);
    expect(featured().length).toBe(FEATURED_MODEL_GROUPS.length);
  });

  test("no model with connection checks only, or that the app can't reach, is on a page", () => {
    for (const page of modelPages()) {
      for (const model of page.models) {
        expect({ model: model.modelId, path: deviceDataPath(model) }).not.toEqual({
          model: model.modelId,
          path: "connection_only",
        });
        expect(deviceDataPath(model)).not.toBe("unreachable");
        expect(deviceMetrics(model).length).toBeGreaterThan(0);
      }
    }
  });

  test("every model on a page syncs on the same phones, over the same path, with the same records", () => {
    for (const page of featured()) {
      for (const model of page.models) {
        expect({ model: model.modelId, platforms: devicePlatformSupport(model) }).toEqual({
          model: model.modelId,
          platforms: devicePlatformSupport(page.model),
        });
        expect([...deviceMetrics(model)]).toEqual([...deviceMetrics(page.model)]);
        expect(deviceDataPath(model)).toBe(deviceDataPath(page.model));
      }
    }
  });

  test("the facts are the registry's: path, key, status and Gadgetbridge's flag", () => {
    for (const page of featured()) {
      const facts = featuredFacts(page);
      expect(facts.dataPath).toBe(deviceDataPath(page.model));
      expect(facts.needsKey).toBe(
        FAMILY_CAPABILITIES[page.model.family].setup.includes("auth_key"),
      );
      const experimental = page.models
        .filter((model) => deviceSupport(model).status === "experimental")
        .map((model) => model.modelId)
        .sort();
      expect(
        facts.experimental.flatMap((entry) => entry.models.map((m) => m.modelId)).sort(),
      ).toEqual(experimental);
      for (const { reason, models } of facts.experimental) {
        for (const model of models)
          expect(deviceSupport(model)).toEqual({ status: "experimental", reason });
      }
      expect(facts.supportedOverUpstream.map((model) => model.modelId)).toEqual(
        page.models
          .filter(
            (model) =>
              deviceSupport(model).status === "supported" &&
              isGadgetbridgeExperimental(model.modelId),
          )
          .map((model) => model.modelId),
      );
      for (const model of page.models) {
        expect(upstreamStatus(model) === "experimental").toBe(
          isGadgetbridgeExperimental(model.modelId),
        );
      }
    }
  });

  test("the words state those facts, in both languages", () => {
    for (const page of featured()) {
      const facts = featuredFacts(page);
      const [english, portuguese] = [featuredPageFacts(page), pt.featuredPageFacts(page)];
      expect(portuguese.map((fact) => fact.kind)).toEqual(english.map((fact) => fact.kind));
      const text = (kind: string, list = english) =>
        list.find((fact) => fact.kind === kind)?.text ?? "";
      expect(text("transport")).toContain(
        facts.dataPath === "bt_classic" ? "Bluetooth Classic" : "Bluetooth LE",
      );
      expect(
        text("key").startsWith(facts.needsKey ? "It needs its pairing key" : "It needs no"),
      ).toBe(true);
      expect(text("key", portuguese).startsWith(facts.needsKey ? "Precisa" : "Não precisa")).toBe(
        true,
      );
      if (page.models.length > 1) {
        for (const model of page.models) {
          expect(text("variants")).toContain(model.displayName);
          expect(text("variants", portuguese)).toContain(model.displayName);
        }
        expect(text("variants")).toContain(`covers ${page.models.length} models`);
      } else {
        expect(text("variants")).toBe("");
      }
      for (const { models } of facts.experimental) {
        const line = english
          .filter((fact) => fact.kind === "experimental")
          .map((fact) => fact.text)
          .join(" ");
        if (page.models.length > 1)
          for (const model of models) expect(line).toContain(model.displayName);
      }
      expect(english.some((fact) => fact.kind === "upstream")).toBe(
        facts.supportedOverUpstream.length > 0,
      );
    }
    // A page that passes the bar alone has none of these.
    for (const page of modelPages().filter((entry) => !entry.group)) {
      expect(featuredPageFacts(page)).toEqual([]);
    }
  });

  test("names, titles and descriptions: the page name, and 160 characters at most in both languages", () => {
    for (const page of modelPages()) {
      expect(modelHeading(page.model)).toContain(page.name);
      expect(pt.modelHeading(page.model)).toContain(page.name);
      for (const description of [modelDescription(page.model), pt.modelDescription(page.model)]) {
        expect({ page: page.slug, length: description.length <= 160 }).toEqual({
          page: page.slug,
          length: true,
        });
        expect(description).toContain(page.name);
      }
    }
  });

  test("the pt-PT copy passes the pt-PT wording rules", () => {
    const texts = modelPages().flatMap((page) => [
      pt.modelHeading(page.model),
      pt.modelDescription(page.model),
      pt.modelAnswer(page.model),
      ...pt.modelPageFacts(page.model).map((fact) => fact.text),
      ...pt.featuredPageFacts(page).map((fact) => fact.text),
    ]);
    const hits: string[] = [];
    for (const text of texts) {
      const scanned = ALLOWED_PHRASES_PT.reduce((rest, phrase) => rest.replace(phrase, " "), text);
      for (const term of BANNED_TERMS_PT) if (term.test(scanned)) hits.push(`${term}: ${text}`);
    }
    expect(hits).toEqual([]);
  });
});
