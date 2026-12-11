/** `/robots.txt` (#577); the policy is in `lib/robots.ts`. */
import type { APIRoute } from "astro";

import { renderRobotsTxt } from "../lib/robots";

export const GET: APIRoute = () =>
  new Response(renderRobotsTxt(), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
