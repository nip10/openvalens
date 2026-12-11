# Comparison research

Sourced research for the `/compare/` section of openvalens.com (#589, epic #576). On 2026-12-11 the owner lifted the #445 "never name competitors" rule for that section only. These files are the data: the site renders them as the `/compare` pages at build time. `apps/site/src/lib/comparisonResearch.ts` parses them, and `apps/site/src/lib/comparisons.ts` holds only each page's own copy (title, summary, where OpenValens is different, switching, questions), so a claim is changed here, not in the site.

These documents compare product features, prices and policies. They are not clinical guidance.

## Method

- **One file per competitor**, named `<slug>.md`, with front matter: `name`, `slug`, `checked` (the date every claim was last verified), `category` and `url`.
- **Every competitor claim has a source URL that was fetched on the `checked` date.** Sources are the competitor's own pricing, help, docs, privacy or code pages first, and reputable press second. A claim that couldn't be verified from a fetched page is left out and listed under "Not verified". Nothing is filled in from memory.
- **Prices** carry the currency and region of the page they came from. Prices vary by country and change often, so check them again before publishing.
- **OpenValens values** come from this repository on the `checked` date: `README.md`, the landing site (`apps/site/src`), `docs/` and the device support list (`packages/health-record/src/device-support-status.ts`).
- **"Where they're better" is required.** An honest list is what makes a comparison page credible to readers and to AI search engines. Each page also says who should pick which.
- **Wording.** Every file passes the site's banned-term scan (`BANNED_TERMS` in `apps/site/scripts/wording-rules.ts`), quotes included. Competitor wording that uses a banned term is paraphrased or trimmed. A competitor's data-sharing practice is stated only when its own policy says so, in neutral words, and only when it matters to the comparison; no page makes claims about what a competitor does with data beyond its own policy. To scan a file, match each line (URLs removed) against `BANNED_TERMS`.
- **The site parses these files**, so keep the format: the five-column claims table (`Attribute | <product> | OpenValens | Source | Quote or note`), exactly one `https://` URL in each Source cell, no `|` inside a cell, and the `##` headings as they are. A file that breaks the format fails the site build with its name. After editing a file, run `bun run --cwd apps/site lastmod` so the pages' dates follow.
- **Gadgetbridge is not a "vs" page.** OpenValens's direct-Bluetooth protocol work builds on Gadgetbridge's, so its page is "Gadgetbridge and OpenValens" and explains how the two fit together. Coordinate with its maintainers before publishing it (#589).

## Re-checking

- Re-verify every claim **quarterly**: fetch each source again, update values and quotes, and set `checked` to that day.
- The site build **warns when `checked` is more than 120 days old** and **fails when it is more than 180 days old**, so a missed quarter shows up before a page goes stale and a stale page can't be published.
- When a source moves or disappears, find the competitor's current page. If the claim can't be verified any more, remove it rather than keep an old value.
- When OpenValens changes (price, export formats), update the OpenValens column in every file in the same change.
- **Device counts are tokens, not numbers:** write `{{supported}}` for the number of Supported models, and `{{supported:<family>}}` or `{{experimental:<family>}}` for one family's (the family keys in `packages/health-record/src/direct-device-models.ts`, such as `garmin`, `huawei`, `zepp_os`, `colmi_ring`). The site fills in the count from the code when it builds the `/compare` pages, so adding a device never needs an edit here. A typed-out count fails the site tests.

## Index

Ordered by fit, as in #589.

| Page                                | Category                     | Checked    | Notes                                                                                                                                      |
| ----------------------------------- | ---------------------------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| [Garmin Connect](garmin-connect.md) | Wearable companion app       | 2026-12-11 | support.garmin.com blocks automated fetches; Connect+ prices come from Garmin's US press release (March 2025).                             |
| [Zepp (Amazfit)](zepp.md)           | Wearable companion app       | 2026-12-11 | Zepp Aura price is from the US Amazfit page only.                                                                                          |
| [Huawei Health](huawei-health.md)   | Wearable companion app       | 2026-12-11 | Health+ prices are from press and app store listings; Huawei's own pages show none.                                                        |
| [Gadgetbridge](gadgetbridge.md)     | Open-source companion app    | 2026-12-11 | Not a "vs" page. Coordinate with the maintainers before publishing.                                                                        |
| [MyFitnessPal](myfitnesspal.md)     | Food diary                   | 2026-12-11 | Two official MyFitnessPal pages disagree on the Premium annual price.                                                                      |
| [Cronometer](cronometer.md)         | Food diary                   | 2026-12-11 |                                                                                                                                            |
| [Exist](exist.md)                   | Personal tracker             | 2026-12-11 | Hosting country is not stated in its privacy policy.                                                                                       |
| [Bearable](bearable.md)             | Symptom and mood tracker     | 2026-12-11 |                                                                                                                                            |
| [Fasten Health](fasten-health.md)   | Self-hosted health records   | 2026-12-11 | Fasten OnPrem's repository is archived, and the open-source app no longer imports from providers.                                          |
| [Oura and WHOOP](oura-whoop.md)     | Ring and strap subscriptions | 2026-12-11 | The facts don't support a "drop the subscription" page; see the file's summary for the narrower angle. whoop.com blocks automated fetches. |
