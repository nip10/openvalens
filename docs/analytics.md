# Product analytics

The server sends nothing to PostHog unless `ANALYTICS_ENABLED=true`,
`POSTHOG_PROJECT_TOKEN` is set and the operator has disabled IP capture in the
actual PostHog EU project. `POSTHOG_IP_CAPTURE_DISABLED=true` is an operator
attestation only: it does not change PostHog project settings. The endpoint is
fixed to `https://eu.i.posthog.com/i/v0/e/`; no host override is supported. Use a
project token, not a PostHog personal/admin API secret.

With those set, `DEPLOYMENT_MODE` decides the default for an account that has
never touched the setting:

- `cloud`: on, until the person turns off **Settings › Share usage analytics**;
- `self-hosted`: off, until the person turns it on.

A saved choice always wins over the default.

## Events

| Event                  | When                                                                                |
| ---------------------- | ----------------------------------------------------------------------------------- |
| `signed_up`            | First activity of an account under 48 hours old, dated when the account was created |
| `onboarding_completed` | Setup is finished                                                                   |
| `user_active`          | The first request of an account on a UTC day                                        |
| `subscription_started` | An account's first paid or trial Stripe subscription is recorded                    |
| `preferences_opened`   | The analytics setting is opened; the only event a client may ask for                |

Demo accounts and impersonated sessions send no activity events. A payload holds
the event name, its time, `platform` (`web`, `ios` or `android`) where known, an
event UUID that lets PostHog drop duplicates, `$process_person_profile: false`,
`$geoip_disable: true` and a `distinct_id`. The id is an HMAC of the account id
under a key derived from `BETTER_AUTH_SECRET`: stable for an account, and only
this server can compute it. Rotating that secret changes every id. This is
pseudonymous, not anonymous, and must not be described as anonymous.

There are no health values, feature names, preferences, routes, free text, IP
addresses, user agents, cookies or request identifiers in event data. PostHog
sees the server's network IP. No client SDK, autocapture, replay, identify,
alias, group, retry or queue is used in the apps.

The choice is stored per user. Each capture checks and locks the user's current
row immediately before dispatch, so no capture ordered after a committed opt-out
is sent; one already in flight can finish. A database error, unavailable
configuration or provider failure prevents capture. Disabling analytics is always
allowed, even while the provider is unavailable; enabling it then fails without
writing a preference. Deleting a user cascades their row, and export includes it.
Preference reads and writes report database failures as safe API errors rather
than substituting a value.

Availability or a successful HTTP acknowledgement is not evidence that the
PostHog project has the promised privacy configuration. Operators must verify
the EU project's IP-capture setting independently before attesting.

## Search and AI visibility

This section is about OpenValens Cloud and the website (`openvalens.com`).
Self-hosted instances have none of it. Every instance, Cloud or self-hosted,
sends `X-Robots-Tag: noindex, nofollow`, so it stays out of search results
(#578). Its `robots.txt` blocks only `/api/`: a crawler must fetch a page to
see the `noindex`.

The website counts page views and `cta_clicked` (sign-up, sign-in, demo and store
links, with the link's `src` label as `section`) in PostHog, without cookies or
browser storage (`apps/site/src/scripts/analytics.ts`). Events go to `/relay` on
the website, which nginx passes to PostHog's EU cloud. PostHog tells visitors
apart with a hash whose salt it deletes daily, so one person on two days counts
as two visitors. Only `openvalens.com` sends events; browsers with Do Not Track or
Global Privacy Control send none, and neither does the health export viewer,
whose CSP refuses every connection. The project must keep **cookieless server hash
mode** on, or PostHog drops these events.

The website sends `Referrer-Policy: no-referrer`, so the app never sees where a
sign-up came from. These measures add to the page views (#584):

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

`src` labels requests to `/signup` from website links. Reloads and retries
can repeat a request. The website and app use separate identifiers. The
`signed_up` event requires recent authenticated activity. For account
creation use the instance's actual account cohort under **Admin ›
Settings** count sign-ups.

### Weekly Cloud acquisition review

Use the same seven complete UTC days for each source. Keep all inputs and
outputs in an approved private directory. Only aggregate site activity goes
into the first table. No medical terms, raw page names, tokens, identities,
emails or app content belong in this report.

1. Run `bun scripts/cloud-acquisition.ts query 2026-12-26` with the desired
   start date. Run the resulting read-only HogQL in the **website** project
   with matching filters. Save just the pipe-separated header and rows in
   `site.psv`. Each row has an event page and a session entry page. The two
   tables count the same events, weighted by event volume. A placement such
   as `header` conveys neither page. Every valid export must reconcile to
   the window total. Keep missing families in the unknown bucket.
2. Collect aggregate search impressions and organic clicks from Search Console,
   listing views and first installs separately from Play Console and App Store
   Connect, and new Cloud accounts from the instance. Use the same exclusions
   as [onboarding totals](self-hosting/privacy.md#onboarding-totals). Keep a
   combined count under `all` when platform or language is unavailable.
   Mark the release under test. Split periods with different releases.
3. For each release, use aggregate crash-free sessions and total sessions
   from the error tracker. Count launch failures before the first screen,
   registration request failures, verification failures and first save
   failures separately. A failure belongs to its earliest failing operation.
   Ignore explicit cancellations, offline queue acknowledgements and retries
   of the same error. Avoid downloading messages, traces, URLs and payloads.
   If a group cannot be classified safely, leave it unavailable.
4. Save the aggregate rows as `totals.json`. Use an empty array if no
   additional sources are available. Missing fields are unavailable. A zero
   means the source was checked and reported zero. This synthetic example
   shows the accepted keys.

```json
[
  {
    "platform": "all",
    "language": "all",
    "release": "unknown",
    "searchImpressions": 500,
    "organicClicks": 31,
    "cloudAccounts": 9
  },
  {
    "platform": "android",
    "language": "pt",
    "release": "1.5.3",
    "listingViews": 12,
    "firstInstalls": 4,
    "sessions": 24,
    "crashFreeSessions": 23,
    "launchErrors": 1,
    "registrationErrors": null,
    "verificationErrors": 0,
    "firstSaveErrors": 0
  }
]
```

5. Run the report locally. The optional final argument is a complete web
   **app** nginx log for that week. Omit it if incomplete. Omit the site
   file or use `-` when that source is missing.

```sh
bun scripts/cloud-acquisition.ts report 2026-12-26 "$private/totals.json" "$private/site.psv" "$private/app.log" > "$private/review.md"
```

Compare matching platform, language and release windows only. Investigate
new service failures first. Check reach when impressions and installs fall.
Check the relevant page or listing when exposure holds but actions fall.
Check admission when requests arrive but creation falls. Never turn these
separate populations into a user-level conversion rate. Measure activation,
deliberate return and first payment exclusively inside the instance.
