/**
 * `/pt/templates/<nome>.xlsx` (#622): each template's Excel workbook in pt-PT,
 * written at build time from `lib/templates.ts`.
 */
import type { APIRoute, GetStaticPaths } from "astro";

import { downloadPaths, downloadResponse, type TemplateSpec } from "../../../lib/templates";

export const getStaticPaths = (() => downloadPaths("pt")) satisfies GetStaticPaths;

export const GET: APIRoute<{ spec: TemplateSpec }> = ({ props }) =>
  downloadResponse(props.spec, "pt", "xlsx");
