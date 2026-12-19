/**
 * `/templates/<name>.xlsx` (#622): each template's Excel workbook, written at
 * build time from `lib/templates.ts` (`lib/spreadsheet.ts`). nginx serves it
 * with its Office media type, as a download (`deploy/default.conf.template`).
 */
import type { APIRoute, GetStaticPaths } from "astro";

import { downloadPaths, downloadResponse, type TemplateSpec } from "../../lib/templates";

export const getStaticPaths = (() => downloadPaths("en")) satisfies GetStaticPaths;

export const GET: APIRoute<{ spec: TemplateSpec }> = ({ props }) =>
  downloadResponse(props.spec, "en", "xlsx");
