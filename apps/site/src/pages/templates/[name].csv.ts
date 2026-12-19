/**
 * `/templates/<name>.csv` (#590, #622): each template's CSV, written at build
 * time from `lib/templates.ts`. nginx serves it as `text/csv` with
 * `Content-Disposition: attachment` (`deploy/default.conf.template`).
 */
import type { APIRoute, GetStaticPaths } from "astro";

import { downloadPaths, downloadResponse, type TemplateSpec } from "../../lib/templates";

export const getStaticPaths = (() => downloadPaths("en")) satisfies GetStaticPaths;

export const GET: APIRoute<{ spec: TemplateSpec }> = ({ props }) =>
  downloadResponse(props.spec, "en", "csv");
