/** `/changelog.xml`: the Atom feed of the releases on `/changelog` (#446). */
import type { APIRoute } from "astro";

import { readReleases, renderChangelogFeed } from "../lib/changelog";

export const GET: APIRoute = () =>
  new Response(renderChangelogFeed(readReleases()), {
    headers: { "Content-Type": "application/atom+xml; charset=utf-8" },
  });
