#!/usr/bin/env bun
/**
 * Builds the landing site with Astro (#576) into `dist/`, or into the
 * directory given. The `siteFiles` integration (`astro.config.ts`) then writes
 * `sitemap.xml` and `_headers` and fails the build on any finding of the
 * audit or the JSON-LD checks (`postbuild.ts`).
 *
 * Runs Astro through its JavaScript API, so it works under Bun without Node
 * (the site image's builder stage).
 *
 * Usage: bun scripts/build.ts [out-dir]
 */
import { join, resolve } from "node:path";

import { build } from "astro";

export const SITE_ROOT = join(import.meta.dir, "..");

export async function buildSite(outDir = join(SITE_ROOT, "dist")): Promise<void> {
  // Astro renders the pages from a bundle it writes inside the working
  // directory when `outDir` is outside it (tests build into a temporary
  // directory); from the site's directory that bundle resolves the site's
  // dependencies.
  const cwd = process.cwd();
  process.chdir(SITE_ROOT);
  try {
    await build({ root: SITE_ROOT, outDir: resolve(cwd, outDir), logLevel: "warn" });
  } finally {
    process.chdir(cwd);
  }
}

if (import.meta.main) {
  const outDir = resolve(process.argv[2] ?? join(SITE_ROOT, "dist"));
  await buildSite(outDir);
  console.log(`Built the landing site into ${outDir}`);
}
