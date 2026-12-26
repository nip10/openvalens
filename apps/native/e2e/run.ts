#!/usr/bin/env bun
/**
 * Issue #302 — runs the Maestro suite on the iOS simulator or the Android
 * emulator from a clean seed, then the screenshot tour (light and dark, en and
 * pt-PT), and writes a dated, indexed screenshot folder.
 *
 *   bun run e2e:ios                        # whole suite + screenshots
 *   bun run e2e:android -- --build         # rebuild the app first
 *   bun run e2e:ios -- --flows 05,06       # some flows (state from 01-04 needed)
 *   bun run e2e:ios -- --no-screenshots    # suite only
 *   bun run e2e:ios -- --screenshots-only  # tour only (signs in first)
 *   bun run e2e:android -- --screenshots-only --variants en-light
 *   bun apps/native/e2e/run.ts stack       # just the seeded server, for writing flows
 *   bun run e2e:ios -- --store             # store screenshots (#307) into apps/native/store/
 *
 * See docs/mobile/e2e.md.
 */
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
} from "node:fs";
import { homedir } from "node:os";
import { basename, join } from "node:path";
import { parseArgs } from "node:util";

import { E2E, FLOWS_DIR, NATIVE_DIR, helperUrl, serverUrl } from "./config";
import {
  androidAppearance,
  androidBuildAndInstall,
  androidDevice,
  iosAppearance,
  iosBuildAndInstall,
  iosDevice,
  iosRegion,
  type Platform,
} from "./devices";
import { writeIndex } from "./screenshot-index";
import { startStack } from "./stack";

const { values, positionals } = parseArgs({
  args: process.argv.slice(2),
  allowPositionals: true,
  options: {
    build: { type: "boolean", default: false },
    flows: { type: "string" },
    "no-screenshots": { type: "boolean", default: false },
    "screenshots-only": { type: "boolean", default: false },
    variants: { type: "string" },
    keep: { type: "boolean", default: false },
    store: { type: "boolean", default: false },
  },
});

const mode = positionals[0];
const log = (message: string) => console.log(`[e2e] ${message}`);

function maestroBin(): string {
  const local = join(homedir(), ".maestro", "bin", "maestro");
  if (existsSync(local)) return local;
  return "maestro";
}

function localDate(): string {
  if (process.env.E2E_DATE) return process.env.E2E_DATE;
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

type TourVariant = { locale: "en" | "pt-PT"; theme: "light" | "dark"; name: string };
const ALL_TOUR_VARIANTS: readonly TourVariant[] = [
  { locale: "en", theme: "light", name: "en-light" },
  { locale: "en", theme: "dark", name: "en-dark" },
  { locale: "pt-PT", theme: "light", name: "pt-PT-light" },
  { locale: "pt-PT", theme: "dark", name: "pt-PT-dark" },
];

function selectedTourVariants(): readonly TourVariant[] {
  if (!values.variants) return ALL_TOUR_VARIANTS;
  const wanted = values.variants
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
  const byName = new Map(ALL_TOUR_VARIANTS.map((v) => [v.name, v]));
  const picked: TourVariant[] = [];
  for (const name of wanted) {
    const match = byName.get(name);
    if (!match) {
      throw new Error(
        `unknown tour variant "${name}" (expected one of: ${ALL_TOUR_VARIANTS.map((v) => v.name).join(", ")})`,
      );
    }
    picked.push(match);
  }
  return picked;
}

async function maestro(
  device: string,
  platform: Platform,
  args: string[],
  env: Record<string, string>,
) {
  const envArgs = Object.entries({
    SERVER_URL: serverUrl(),
    HELPER_URL: helperUrl(),
    PLATFORM: platform,
    ...env,
  }).flatMap(([key, value]) => ["-e", `${key}=${value}`]);
  const proc = Bun.spawn([maestroBin(), "--device", device, "test", ...envArgs, ...args], {
    cwd: NATIVE_DIR,
    env: {
      ...process.env,
      MAESTRO_CLI_NO_ANALYTICS: "1",
      MAESTRO_CLI_ANALYSIS_NOTIFICATION_DISABLED: "true",
    },
    stdout: "inherit",
    stderr: "inherit",
  });
  return proc.exited;
}

function selectedFlows(): string[] {
  const all = readdirSync(join(FLOWS_DIR, "flows"))
    .filter((name) => name.endsWith(".yaml"))
    .sort();
  if (!values.flows) return all.map((name) => join(FLOWS_DIR, "flows", name));
  const wanted = values.flows.split(",").map((part) => part.trim());
  return all
    .filter((name) => wanted.some((prefix) => name.startsWith(prefix)))
    .map((name) => join(FLOWS_DIR, "flows", name));
}

/**
 * Copies every `takeScreenshot` file of a Maestro output tree into `dest`.
 * Run folders are timestamped and walked in sorted order, so when the same
 * name was shot by several runs of a day the latest one wins.
 */
function collectScreenshots(maestroOut: string, dest: string): number {
  if (!existsSync(maestroOut)) return 0;
  mkdirSync(dest, { recursive: true });
  let count = 0;
  const walk = (dir: string) => {
    for (const name of readdirSync(dir).sort()) {
      const path = join(dir, name);
      if (path === dest) continue;
      if (statSync(path).isDirectory()) walk(path);
      else if (name.endsWith(".png") && basename(dir) === "takeScreenshot") {
        cpSync(path, join(dest, name));
        count += 1;
      }
    }
  };
  walk(maestroOut);
  return count;
}

/**
 * Copies a store run's `store-NN-name.png` files where the stores expect them:
 * App Store `store/app-store/screenshots/<locale>/iphone-6.9/` and Play
 * `store/play/<locale>/images/phoneScreenshots/` (the fastlane `supply`
 * layout, numbered 1.png, 2.png… in display order).
 */
function copyStoreScreenshots(maestroOut: string, platform: Platform, locale: "en" | "pt-PT") {
  const storeLocale = locale === "en" ? "en-US" : "pt-PT";
  const storeDir = join(NATIVE_DIR, "store");
  const dir =
    platform === "ios"
      ? join(storeDir, "app-store", "screenshots", storeLocale, "iphone-6.9")
      : join(storeDir, "play", storeLocale, "images", "phoneScreenshots");
  const staging = join(maestroOut, "collected");
  rmSync(staging, { recursive: true, force: true });
  collectScreenshots(maestroOut, staging);
  if (!existsSync(staging)) return { dir, count: 0 };
  const shots = readdirSync(staging)
    .filter((name) => name.startsWith("store-") && name.endsWith(".png"))
    .sort();
  if (shots.length === 0) return { dir, count: 0 };
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  shots.forEach((name, index) => {
    const target = platform === "ios" ? name.replace(/^store-/, "") : `${index + 1}.png`;
    cpSync(join(staging, name), join(dir, target));
  });
  return { dir, count: shots.length };
}

type FlowResult = { name: string; passed: boolean; message: string };

function junitResults(file: string): FlowResult[] {
  if (!existsSync(file)) return [];
  const xml = readFileSync(file, "utf8");
  const results: FlowResult[] = [];
  for (const match of xml.matchAll(
    /<testcase[^>]*name="([^"]*)"[^>]*?(\/>|>([\s\S]*?)<\/testcase>)/g,
  )) {
    const body = match[3] ?? "";
    const failure =
      /<(?:failure|error)[^>]*message="([^"]*)"/.exec(body) ??
      /<(?:failure|error)[^>]*>([^<]*)/.exec(body);
    results.push({
      name: match[1] ?? "?",
      passed: !/<(failure|error)/.test(body),
      message: (failure?.[1] ?? "")
        .replace(/&quot;/g, '"')
        .replace(/&amp;/g, "&")
        .trim(),
    });
  }
  return results;
}

async function main() {
  if (mode === "stack") {
    const stack = await startStack({ metro: false, logDir: join(E2E.outDir, "logs") });
    log(`server ${serverUrl()}, helper ${helperUrl()}; Ctrl-C to stop`);
    const stop = async () => {
      await stack.stop();
      process.exit(0);
    };
    process.on("SIGINT", () => void stop());
    process.on("SIGTERM", () => void stop());
    await new Promise(() => {});
  }
  if (mode !== "ios" && mode !== "android") {
    console.error(
      "usage: run.ts <ios|android|stack> [--build] [--flows 01,02] [--no-screenshots] [--screenshots-only] [--keep]",
    );
    process.exit(2);
  }
  const platform: Platform = mode;
  const date = localDate();
  const runDir = join(E2E.outDir, "runs", date, platform);
  const shotsRoot = join(E2E.outDir, "screenshots", date);
  mkdirSync(runDir, { recursive: true });

  const device = platform === "ios" ? await iosDevice() : await androidDevice();
  log(`device ${device}`);
  if (platform === "ios") await iosBuildAndInstall(device, values.build);
  else await androidBuildAndInstall(device, values.build);
  const setAppearance = (theme: "light" | "dark") =>
    platform === "ios" ? iosAppearance(device, theme) : androidAppearance(device, theme);
  await setAppearance("light");
  // iOS formats some dates with the phone's region: match it to each run's
  // language (Android follows the app language already).
  const setRegion = (locale: "en" | "pt-PT") =>
    platform === "ios" ? iosRegion(device, locale) : Promise.resolve();

  const stack = await startStack({ metro: false, logDir: join(runDir, "logs") });
  let failed = false;
  try {
    let results: FlowResult[] = [];
    // ─── Store screenshots (#307) ────────────────────────────────
    if (values.store) {
      for (const locale of ["en", "pt-PT"] as const) {
        log(`store screenshots: ${locale}`);
        await setRegion(locale);
        const out = join(runDir, "store", locale);
        await maestro(
          device,
          platform,
          [
            "--format",
            "junit",
            "--output",
            join(out, "report.xml"),
            "--test-output-dir",
            out,
            join(FLOWS_DIR, "store", "store-screenshots.yaml"),
          ],
          { LOCALE: locale },
        );
        results.push(
          ...junitResults(join(out, "report.xml")).map((r) => ({
            ...r,
            name: `Store screenshots ${locale}`,
          })),
        );
        const copied = copyStoreScreenshots(out, platform, locale);
        log(`${copied.count} store screenshots in ${copied.dir}`);
      }
      await setRegion("en");
    }

    // ─── The suite ───────────────────────────────────────────────
    if (!values["screenshots-only"] && !values.store) {
      const flows = selectedFlows();
      const report = join(runDir, "report.xml");
      // The flows read English: a tour stopped mid-run leaves the region pt_PT.
      await setRegion("en");
      log(`running ${flows.map((f) => basename(f)).join(", ")}`);
      await maestro(
        device,
        platform,
        [
          "--format",
          "junit",
          "--output",
          report,
          "--test-output-dir",
          join(runDir, "maestro"),
          // Explicit files run in this order, one after the other, sharing
          // the app session.
          ...flows,
        ],
        {},
      );
      results = junitResults(report);
      const shots = collectScreenshots(join(runDir, "maestro"), join(shotsRoot, platform, "flows"));
      log(`${shots} flow screenshots`);
    }

    // ─── The screenshot tour ─────────────────────────────────────
    if (!values["no-screenshots"] && !values.store) {
      let lastLocale: "en" | "pt-PT" | null = null;
      for (const { locale, theme, name: variant } of selectedTourVariants()) {
        if (locale !== lastLocale) {
          await setRegion(locale);
          lastLocale = locale;
        }
        log(`screenshot tour: ${variant}`);
        await setAppearance(theme);
        const out = join(runDir, "tour", variant);
        const code = await maestro(
          device,
          platform,
          [
            "--format",
            "junit",
            "--output",
            join(out, "report.xml"),
            "--test-output-dir",
            out,
            join(FLOWS_DIR, "screenshots", "tour.yaml"),
          ],
          { LOCALE: locale, THEME: theme, PREFIX: variant, VARIANT: variant },
        );
        const tour = junitResults(join(out, "report.xml"));
        results.push(...tour.map((r) => ({ ...r, name: `Screenshot tour ${variant}` })));
        if (code !== 0 && tour.length === 0)
          results.push({
            name: `Screenshot tour ${variant}`,
            passed: false,
            message: `exit ${code}`,
          });
        const shots = collectScreenshots(out, join(shotsRoot, platform, variant));
        log(`${shots} screenshots for ${variant}`);
      }
      await setAppearance("light");
      await setRegion("en");
      const index = writeIndex(shotsRoot);
      log(`screenshot index: ${index}`);
    }

    // ─── Summary ─────────────────────────────────────────────────
    console.log(`\n[e2e] ${platform} results`);
    for (const result of results) {
      console.log(
        `  ${result.passed ? "PASS" : "FAIL"}  ${result.name}${result.passed ? "" : `  (${result.message})`}`,
      );
    }
    failed = results.length === 0 || results.some((result) => !result.passed);
    console.log(`\n[e2e] artifacts: ${runDir}`);
    console.log(`[e2e] screenshots: ${shotsRoot}`);
  } finally {
    if (values.keep) {
      log("--keep: the stack stays up; Ctrl-C to stop");
      await new Promise(() => {});
    }
    await stack.stop();
  }
  process.exit(failed ? 1 : 0);
}

await main();
