/**
 * `/pt/templates/<nome>.csv` (#622): each template's CSV in pt-PT, written at
 * build time from `lib/templates.ts`: semicolons, decimal commas and a byte
 * order mark, as Excel in Portuguese reads a CSV.
 */
import type { APIRoute, GetStaticPaths } from "astro";

import { downloadPaths, downloadResponse, type TemplateSpec } from "../../../lib/templates";

export const getStaticPaths = (() => downloadPaths("pt")) satisfies GetStaticPaths;

export const GET: APIRoute<{ spec: TemplateSpec }> = ({ props }) =>
  downloadResponse(props.spec, "pt", "csv");
