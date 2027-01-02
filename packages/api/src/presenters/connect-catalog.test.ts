import { describe, expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { join } from "node:path";

import { SCALE_CATALOG } from "./scale-catalog";
import { DIRECT_DEVICE_MODELS } from "@openvalens/health-record/direct-device-models";

import {
  connectAnswer,
  type ConnectContext,
  connectRequestUrl,
  type ConnectSource,
  type ConnectSurface,
  popularConnectNames,
  searchConnectSources,
} from "./connect-catalog";

const names = (query: string) => searchConnectSources(query).results.map((row) => row.name);
const find = (query: string, id: string): ConnectSource => {
  const row = searchConnectSources(query, 1000).results.find((source) => source.id === id);
  if (!row) throw new Error(`${id} not found for "${query}"`);
  return row;
};
const on = (surface: ConnectSurface, extra: Partial<ConnectContext> = {}): ConnectContext => ({
  surface,
  providers: [],
  ...extra,
});

describe("search", () => {
  test("every registered model is found by its own name", () => {
    const missing = DIRECT_DEVICE_MODELS.filter(
      (model) =>
        !searchConnectSources(model.displayName, 1000).results.some(
          (row) => row.id === `${model.family}:${model.modelId}`,
        ),
    );
    expect(missing).toEqual([]);
  });

  test("ignores case, accents, punctuation and spacing", () => {
    expect(names("t-rex 3")).toContain("Amazfit T-Rex 3");
    expect(names("trex3")).toContain("Amazfit T-Rex 3");
    expect(names("óura")).toEqual(["Oura"]);
    expect(names("mi band 8")).toContain("Xiaomi Smart Band 8");
  });

  test("finds apps by the devices people own, ahead of the models", () => {
    expect(names("apple watch")[0]).toBe("Apple Health");
    expect(names("galaxy watch")[0]).toBe("Samsung Health");
    expect(names("pixel watch")[0]).toBe("Fitbit (Google Health)");
    expect(names("garmin")[0]).toBe("Garmin Connect");
    expect(names("xiaomi")[0]).toBe("Mi Fitness");
  });

  test("supported models come before experimental ones", () => {
    const flags = searchConnectSources("garmin", 1000).results.flatMap((row) =>
      row.kind === "device" ? [row.experimental] : [],
    );
    expect(flags).toContain(false);
    expect(flags.lastIndexOf(false)).toBeLessThan(flags.indexOf(true));
  });

  test("caps the results and says how many there are", () => {
    const { results, total } = searchConnectSources("garmin");
    expect(results).toHaveLength(8);
    expect(total).toBeGreaterThan(100);
  });

  test("nothing for an empty or unknown search", () => {
    expect(searchConnectSources("  -- ")).toEqual({ results: [], total: 0 });
    expect(searchConnectSources("zzgarbage").total).toBe(0);
  });

  test("every popular name finds something", () => {
    for (const surface of ["web", "ios", "android"] as const)
      for (const name of popularConnectNames(surface)) expect(names(name)).not.toEqual([]);
  });
});

describe("answers", () => {
  test("all bridge families are searchable and the phone respects platform restrictions", () => {
    for (const [id, [name, mode]] of Object.entries(SCALE_CATALOG)) {
      const source = find(name, "scale:" + id);
      expect(connectAnswer(source, on("web")).action).toBeNull();
      expect(connectAnswer(source, on("android")).action).toBe("scan");
      expect(connectAnswer(source, on("ios")).action).toBe(
        mode === "paired_android" ? null : "scan",
      );
    }
    for (const [term, id] of [
      ["MIBFS", "miBody"],
      ["S400", "s400"],
      ["Fitindex", "qn"],
      ["MorphoScan", "msc04"],
      ["ES-WBE28", "renpho"],
    ] as const) {
      expect(find(term, "scale:" + id).kind).toBe("device");
    }
  });

  test("Arboleaf CS10K searches show the experimental Bluetooth check and bridge instructions", () => {
    for (const query of ["arboleaf", "CS10K", "Arboleaf CS-10K"]) {
      const source = find(query, "check:arboleaf_cs10k");
      expect(source).toMatchObject({ name: "Arboleaf CS10K", experimental: true });
      for (const surface of ["ios", "android", "web"] as const) {
        expect(connectAnswer(source, on(surface))).toMatchObject({
          action: surface === "web" ? "phone_app" : "scan",
          metrics: [],
          connected: false,
        });
      }
    }
  });

  test("the phone's own health store asks for access until it is connected", () => {
    const apple = find("apple health", "apple_health");
    expect(connectAnswer(apple, on("ios")).action).toBe("health_access");
    expect(connectAnswer(apple, on("ios", { healthConnected: true }))).toMatchObject({
      action: null,
      connected: true,
    });
    expect(connectAnswer(apple, on("android")).action).toBeNull();
    expect(connectAnswer(apple, on("web")).action).toBe("phone_app");
  });

  test("an account connects on the web only when the server offers it", () => {
    const oura = find("oura", "oura");
    const offered = { providers: [{ provider: "oura", status: "not_connected" }] } as const;
    expect(connectAnswer(oura, on("web", offered)).action).toBe("connect_account");
    expect(connectAnswer(oura, on("ios", offered)).action).toBeNull();
    expect(connectAnswer(oura, on("web")).action).toBe("phone_app");
    expect(connectAnswer(oura, on("web", { providers: null })).action).toBe("phone_app");
    expect(
      connectAnswer(oura, on("web", { providers: [{ provider: "oura", status: "active" }] })),
    ).toMatchObject({ action: null, connected: true });
  });

  test("a Bluetooth Classic watch is never offered on iPhone", () => {
    const watch = find("huawei watch gt 5", "huawei:huawei_watch_gt_5");
    expect(connectAnswer(watch, on("ios")).action).toBeNull();
    expect(connectAnswer(watch, on("android")).action).toBe("scan");
  });

  test("models that sync no records offer no button anywhere", () => {
    for (const [query, id] of [
      ["hrm 200", "garmin:garmin_hrm_200"],
      ["pebble steel", "pebble:pebble_steel"],
    ] as const)
      for (const surface of ["web", "ios", "android"] as const)
        expect(connectAnswer(find(query, id), on(surface))).toMatchObject({
          action: null,
          metrics: [],
        });
  });

  test("the iPhone limit shows on iPhone and web, not on Android", () => {
    const pebble = find("pebble time 2", "pebble:pebble_time_2");
    expect(connectAnswer(pebble, on("ios")).note).not.toBeNull();
    expect(connectAnswer(pebble, on("web")).note).not.toBeNull();
    expect(connectAnswer(pebble, on("android")).note).toBeNull();
  });

  test("every guide link has a guide", () => {
    const root = join(import.meta.dir, "../../../../docs/help/export");
    const letters = "abcdefghijklmnopqrstuvwxyz".split("");
    const apps = new Map(
      letters
        .flatMap((letter) => searchConnectSources(letter, 1000).results)
        .filter((row) => row.kind === "app")
        .map((row) => [row.id, row]),
    );
    expect(apps.size).toBeGreaterThan(10);
    for (const app of apps.values())
      expect({ app: app.id, guide: existsSync(join(root, `${app.guide}.md`)) }).toEqual({
        app: app.id,
        guide: true,
      });
  });

  test("a request carries only the name, shortened", () => {
    const url = new URL(connectRequestUrl(` ${"x".repeat(200)} `));
    expect(url.searchParams.get("name")).toBe("x".repeat(80));
    expect(url.searchParams.get("template")).toBe("device-request.yml");
  });
});
