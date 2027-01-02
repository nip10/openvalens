# Cloud discovery pilot

This is a local implementation and a plan for testing with consent. It records no new analytics. The scoped examples contain fixed, fabricated records. They do not start a demo session or copy any state to registration.

## Reproduce the checks

From the repository root, run `bun run --cwd apps/site build`, `bun run --cwd apps/site check-types` and `bun run --cwd apps/site test`. Serve the static output locally with clean URLs. Use English and European Portuguese at 320, 390 and 1440 CSS pixels. Repeat the narrow checks with 150% text. Disable network access outside loopback and inspect the links without following them.

1. Tab to Menu, press Enter, find sign-in, the other language and self-hosting, then press Escape. Check focus returns to Menu. With JavaScript disabled the links stay visible. Scroll and confirm the header leaves the viewport.
2. On the Huawei hub, identify the Bluetooth Classic and older pairing limits before choosing a model. On the Mi Fitness alternatives article, explain the key requirement and steps-only limit, then open the Xiaomi model table. Check access to the full article without a trial.
3. On Edge Explore, explain the iPhone limit and alternative and the Android workout path. Find the hardware caveat before registration. Open the sample ride with Enter or touch and find the workout and the clean account link. In a separate local, empty test account, verify the sample is absent.
4. Calculate with fabricated inputs in the HOMA-IR calculator and glucose converter. Open the record example after the result. Inspect the Mi Fitness export guide example and explain why the file cannot be imported. Add a synthetic query to each page and confirm the account links contain only the static placement and language. Open a fabricated fixture in the private export viewer and verify zero outbound requests and no body offer.
5. On home and signup, ask when the trial ends, what it costs, whether charging is automatic and which actions remain. Check support for a fresh install and a saved server, including wrong email, expired messages, and older builds.

## Review evidence before publication

The public test steps are at `/devices#verification` and `/pt/devices#verification`. Review the opt-in hardware form for the exact model and phone, OS, firmware, app version, date, and whether a first record was present exactly once after reopening. Omit unsupported or ambiguous reports. Enter only the reviewed fields in `REVIEWED_CHECKS`. Never include values, files, raw logs, account or report identifiers, keys, or device addresses. A failed first sync has an empty list of synced record types. Deduplicate reports of the same attempt. An independent repeat attempt counts separately. A verified combination counts once per model, platform, phone, OS, firmware and app version. A successful test of one record or variant does not verify others.

The signed-out site uses a static price snapshot. When billing changes, compare it with the two price fields from the owner billing response using `bun apps/site/scripts/check-cloud-offer.ts` with that anonymous price object on standard input. Example fixture only:

```json
{ "monthly": { "amount": 799, "currency": "eur" }, "annual": { "amount": 6900, "currency": "eur" } }
```

Check the published VAT-inclusive offer, terms and both locales against the configured Stripe prices before release. An unavailable price is an unknown. Do not send customer records or secrets to the script.

## Decide whether to expand

Compare one change at a time with the prior template on equivalent release windows. Use existing aggregate search clicks, page views, and **all** trial clicks by actual page family and device class, including the header. Check signup requests separately. No identifier joins or inference of account conversion from site clicks. Note displacement between direct starts and examples. In short moderated sessions, record whether people can state the answer and limitation, find the sample record and leave it, and finish the free task unaided. Expand only with qualified demand and no material loss in task completion or total trial starts. Stop on privacy or trust regressions. Real-device tests, owner price checks and production effects require separate validation.
