/**
 * `/templates/blood-test-tracker.csv` (#590): the blood test tracker template,
 * served as the file in `docs/help/templates`, byte for byte. nginx serves it
 * as `text/csv` with `Content-Disposition: attachment` (`deploy/default.conf.template`).
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";

import type { APIRoute } from "astro";

import { BLOOD_TEST_TRACKER_CSV } from "../../lib/help";

declare const __REPO_ROOT__: string | undefined;

const REPO_ROOT =
  typeof __REPO_ROOT__ === "string"
    ? __REPO_ROOT__
    : join(import.meta.dirname, "..", "..", "..", "..", "..");

export const GET: APIRoute = () =>
  new Response(readFileSync(join(REPO_ROOT, BLOOD_TEST_TRACKER_CSV.file)), {
    headers: { "Content-Type": "text/csv; charset=utf-8" },
  });
