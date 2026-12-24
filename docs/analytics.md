# Optional product analytics

Product analytics is off by default. The server sends nothing to PostHog unless
`ANALYTICS_ENABLED=true`, `POSTHOG_PROJECT_TOKEN` is set, the operator has
disabled IP capture in the actual PostHog EU project, and the user has opted in
through their own account preference. `POSTHOG_IP_CAPTURE_DISABLED=true` is an
operator attestation only: it does not change PostHog project settings. Do not
set it until IP capture has actually been disabled in that project. The endpoint
is fixed to `https://eu.i.posthog.com/i/v0/e/`; no host override is supported.
Use a project token, not a PostHog personal/admin API secret.

The only accepted event name is `preferences_opened`, sent once when a
consenting user opens the analytics preference. Payloads contain only
the event name, a fresh random distinct ID generated for that single event, and
`$process_person_profile: false`. That ID is never stored, reused, or linked to
an account, device, organization, or session. There are no health values,
preferences, routes, free text, headers, or request identifiers in event data.
Users have explicitly approved PostHog retaining each event and its ephemeral
ID. No client SDK, autocapture, replay, identify, alias, group, retry, queue, or
local event history is used.

The server does not forward the user's IP address, user agent, cookies, or
correlation IDs as event properties. PostHog can still observe the network IP of
the server making the request; this is not anonymous collection and must not be
described as such. Provider delivery is a single bounded request with no retry.

Consent is stored per user, defaulting to false. Each capture checks and locks
the user's current consent row immediately before dispatch. A capture already
ordered before a revocation commits can finish; the revocation waits for that
bounded in-flight dispatch, and no capture ordered after the committed
revocation is sent. A missing consent row, database error, unavailable
configuration, or provider failure prevents successful capture. Disabling
analytics is always allowed even while the provider is unavailable. Deleting a
user cascades their consent row; export includes the consent preference only.
Preference reads and writes report database failures as safe API errors rather
than substituting `false`; a write is acknowledged only after the database write
and authoritative readback succeed. If the optional analytics service is absent,
preference reads report unavailable/false, but preference writes fail rather
than claiming a durable change. Enabling while analytics is unavailable also
fails without writing an enabled preference.

Availability or a successful HTTP acknowledgement is not evidence that the
PostHog project has the promised privacy configuration. Operators must verify
the EU project's IP-capture setting independently before attesting.

## Search and AI visibility

This section is about OpenValens Cloud and the website (`openvalens.com`).
Self-hosted instances have none of it. Every instance, Cloud or self-hosted,
sends `X-Robots-Tag: noindex, nofollow`, so it stays out of search results
(#578). Its `robots.txt` blocks only `/api/`: a crawler must fetch a page to
see the `noindex`.

The website loads no analytics script and sends `Referrer-Policy: no-referrer`,
so the app never sees where a sign-up came from. These measures work within
those rules (#584):

| What                                    | Where                                                                                               |
| --------------------------------------- | --------------------------------------------------------------------------------------------------- |
| Google search queries, clicks, indexing | [Google Search Console](https://search.google.com/search-console), property `openvalens.com` (#579) |
| Bing and Copilot citations              | [Bing Webmaster Tools](https://www.bing.com/webmasters), the **AI Performance** report              |
| Visits by referrer class, AI crawlers   | Daily counts from the website's nginx access log (below)                                            |
| Sign-up page arrivals by website link   | The same counts from the web app's access log: `/signup` page views by `src`                        |
| Whether AI answers mention OpenValens   | The monthly [AI answer panel](research/ai-answer-panel.md)                                          |

### Daily counts from the access log

[`scripts/site-traffic-report.ts`](../scripts/site-traffic-report.ts) reads
nginx access-log lines and prints daily counts (UTC):

- page views per page, by referrer class: `ai_assistant` (chatgpt.com,
  `utm_source=chatgpt.com`, perplexity.ai, claude.ai, gemini.google.com,
  copilot.microsoft.com, …), `search`, `social`, `direct`, `internal` (from an
  OpenValens page) and `other`;
- the `utm_source` and `src` values of those page views;
- fetches by crawler and page: `OAI-SearchBot`, `ChatGPT-User`, `GPTBot`,
  `Claude-SearchBot`, `Claude-User`, `ClaudeBot`, `PerplexityBot`,
  `Perplexity-User`, `DuckAssistBot`, `Applebot`, `CCBot`, `Googlebot` and
  `Bingbot`. Other automation is one unnamed total. `Google-Extended` and
  `Applebot-Extended` are robots.txt names only and never fetch.

It never outputs IP addresses, people's user agents, query values other than
`utm_source` and `src`, or path segments that look like ids or tokens (they
become `:id`). The report holds no personal data, so it can be kept and shared.

Run it on the server against the container's stdout. Coolify names each
container after its resource's uuid, which the Coolify UI shows. Access lines go
to stdout and errors to stderr.

```sh
# The website: visits by referrer class and crawler fetches, last 7 days
docker logs --since 168h "$(docker ps -q --filter name=<openvalens-site uuid>)" 2>/dev/null \
  | bun scripts/site-traffic-report.ts --json-out "site-$(date -u +%F).json"

# The web app: /signup arrivals by src (the website's sign-up links carry src=site-<section>)
docker logs --since 168h "$(docker ps -q --filter name=<openvalens-web uuid>)" 2>/dev/null \
  | bun scripts/site-traffic-report.ts --json-out "app-$(date -u +%F).json"
```

Without Bun on the host, save the log first (`docker logs … > site.log`) and
run `bun scripts/site-traffic-report.ts site.log` from a checkout. The script
prints Markdown by default; `--format json` prints JSON instead, and
`--json-out <file>` also writes the JSON. A container's log is gone once the
container is replaced on the next deploy, so run it weekly and keep the JSON.

How to read it:

- The website sends no referrer, so a click from one website page to the next
  counts as `direct`. On the home page `direct` is mostly real; on inner pages
  it is mostly clicks from the home page.
- AI assistants often send no referrer either. ChatGPT adds
  `utm_source=chatgpt.com` to its links, which counts as `ai_assistant`.
- `ChatGPT-User`, `Claude-User` and `Perplexity-User` fetch a page while a
  person is asking that assistant something. `OAI-SearchBot`,
  `Claude-SearchBot` and `PerplexityBot` build the engines' search indexes.
  An engine that never fetches the website cannot cite it.

### Sign-ups by website link

`src` counts the people who reached `/signup` from each website link. Whether
they finished signing up is not linked to `src`: a new account has not turned
on analytics yet, so the consent-gated events above cannot carry it. The
onboarding totals in **Admin › Settings** count all sign-ups.
