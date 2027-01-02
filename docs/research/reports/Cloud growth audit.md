# OpenValens Cloud growth audit

2 January 2027 · Local Cloud-first build · [Onboarding review](Cloud%20acquisition%20and%20onboarding.md) · [Android walkthrough](../../mobile/android-onboarding.md) · [Research notes](../notes/cloud-onboarding/primary-sources.md)

**Start with the journey from a compatibility answer to a real record.** A visitor reading about a particular watch should know if it works with their phone, see the hosted option there, and pick up the same task after registration. Today the visitor can lose that context at sign-up, in the phone handoff and again on Connect. The person who skips everything also needs a useful home screen when they come back.

The findings describe the build at the start of the audit. The tracker below records subsequent changes and remaining checks. No production lift or cause of low acquisition has been established. Production analytics are kept out of this public document.

## Implementation tracker

[GitHub epic #701](https://github.com/nip10/openvalens/issues/701) groups all 57 findings into 20 deliverables. The evidence below describes the audit build. Each finding links to its current issue. Keep local verification separate from rollout.

- **[Weight history #702](https://github.com/nip10/openvalens/issues/702) implemented locally.** [The display query](../../../packages/body/src/queries.ts) combines saved manual readings with canonical daily weights. Per local date, a canonical weight takes precedence, otherwise the most recent valid manual reading is shown. [Database tests](../../../packages/api/src/sleep-weight-privacy.integration.test.ts) cover five newer drinks, day 31, local dates, two members of one workspace and an override. The [trend tests](../../../packages/api/src/routers/weight-trend.integration.test.ts) verify access controls and keep the original trend independent. The Android emulator retained a synthetic 70 kg after update. Web Body and Today showed a new 68.5 kg entry. Deploy the API alongside or before clients that call `body.displayWeights`.
- **[Language continuity #708](https://github.com/nip10/openvalens/issues/708) implemented locally.** English and Portuguese Cloud trial links carry a supported interface language alongside their existing placement tag. A saved app choice takes priority, and users can switch on the form. A Portuguese device page in an English browser led to Portuguese registration, confirmation, the age question, task selection and Hoje via a synthetic verification email. The reverse language combination, invalid input and a saved user choice were checked. Linked terms and privacy documents remain the existing originals. Real inbox delivery and opening the verification link in a different browser remain separate checks.

### Merged into the local QA branch

- **Registration and recovery (#706, #707, #716).** A member can resume registration with the original code, use email when a provider fails and open each consent document without ticking its checkbox. The [store review and inbox checks](../notes/cloud-onboarding/access-and-store-checks.md) cover the US and Portuguese listings for both stores. Published screenshots and wording still reflect the earlier journey.
- **Discovery (#713–715, #717).** Cloud registration follows the compatibility answer on device pages and appears alongside relevant Learn guidance. The [site checks](../../../apps/site/cloud-journeys.md) cover hardware caveats, optional examples, pricing and English and Portuguese navigation. The public price is a snapshot. Confirm it against the active owner offer before release.
- **Getting connected (#709–712).** A device referral offers a return to Connect in the same browser for one hour. It carries no model or search text. A different browser or an expired hint gets the ordinary task choices. The phone link includes store and web fallbacks. Bluetooth, phone import and connected accounts have separate controls. A pending upload cannot produce a successful import receipt.
- **Recovery and first value (#703–705, #718).** Required setup preserves the requested destination. A queued write stays pending until the server confirms the save. The receipt opens the specific entry and supports corrections. Empty Today offers a dismissible next step until a record arrives. On the local web build, a fresh device referral reached Connect after verification. Reopening Labs during setup and logging a weight returned to Labs. A correction from Today survived a reload.
- **Measurement (#719, #720).** The [weekly report](../../analytics.md#weekly-cloud-acquisition-review) separates reach, site clicks, registration requests and service health. The instance measures setup, first value, deliberate return and first verified payment separately. No person-level join connects the two reports. Missing coverage stays unknown.
- **Follow-up research (#721).** The [study guide](Cloud%20onboarding%20study.md) includes opt-in local prototypes for a second visit, trial guidance, family setup and exit feedback. They use synthetic accounts and are disabled on hosted Cloud. There are no participant results yet.

### Before calling this live

Enable and verify [Stripe payment events](../../billing.md), apply migration `20270102130500_first_paid_invoice`, then roll out the API before clients that use the new record queries and sync responses. Check current prices, provision the public Play signing fingerprint, and verify [app links](../../mobile/android-onboarding.md#cloud-handoff-release-checks) on signed builds. Complete controlled inbox and provider checks, physical device tests and the store and participant studies. Compare equivalent release windows before drawing conclusions about acquisition.

## The first five decisions

1. **Verify the live journey and email delivery first** (01, 02, 17, 51–53). Mark which versions users can reach. Test real inboxes and check production errors before treating low volume as a copy problem.
2. **Change two high-intent templates first** (03, 07, 08). Show what works, where it works and a short Cloud action immediately after that answer. Retain the answer and honest compatibility limits. Keep the end-of-page action for readers who want the details.
3. **Carry language and task through registration** (16, 24–26). Start with a Portuguese Android device page and an English watch guide on desktop. Restore the chosen task after verification, including when a browser hands off to the phone.
4. **Separate Bluetooth, phone import and connected accounts** (30–36). The selected operation should have the strongest button. Make skipping available without granting access.
5. **Protect the first save and the next visit** (38, 41, 42, 45–47). Check persistence through interruption. Let people find and correct the specific record. Keep a useful next action on an empty account after relaunch.

**Release checks run alongside this sequence.** Fix the reproduced weight display issue (41). Test the consent target, cold-start profile failure and split save (21, 27, 38). Resolve confirmed data loss, unintended agreement or incorrect routing before exposing that path. Avoid holding up unrelated improvements for an unverified hypothesis.

## What to preserve, remove and defer

| Decision       | Recommendation                                                                                                                                                                                                                                                    |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Preserve       | Keep one-tap Cloud creation, visible sign-in, a secondary server path, explicit health consent, minimal age questions, optional tasks, narrow permission requests, manual entry and a receipt. Keep the read-only synthetic demo, transparent pricing and export. |
| Remove         | Retire obsolete server-selection instructions and ambiguous review-code wording. Remove the need to scan a phone’s own screen. Move routine version notes out of the first empty home.                                                                            |
| Redesign       | Match signup to the visitor’s question, separate connection routes, show actionable recovery, and make the receipt open the exact record.                                                                                                                         |
| Add            | Add verified compatibility evidence, a same-phone handoff, safe interrupted-save recovery, and a persistent but dismissible empty state.                                                                                                                          |
| Defer          | Hold off on a longer tutorial, compulsory goals, a second checklist, blanket reminders, wider permission prompts, discounts and mass page production until the specific bottleneck is clearer.                                                                    |
| Keep available | Users who deliberately choose self-hosting still need installation and server-switching help. Keep the hosted route first in general marketing. Avoid inserting sales prompts into legal pages, support answers and the private export viewer.                    |

## Full-site layout check

The local build contains **562 HTML pages**. All have a visible header trial link at both tested widths. The header scrolls with the page. A separate link to Cloud registration is present in the main content on **536 pages**, including all 212 device pages and 178 Learn pages. Only the two self-hosting landing pages have a primary link to self-hosting. The issue now is timing and relevance. A reader can see the global trial button before reading enough to understand why it matters.

| Page family | Pages with a body trial link / pages | Mobile median y | Mobile starts in view | Desktop median y | Desktop starts in view |
| ----------- | -----------------------------------: | --------------: | --------------------: | ---------------: | ---------------------: |
| All pages   |                            536 / 562 |      2,292.5 px |                    43 |       1,344.5 px |                     56 |
| Devices     |                            212 / 212 |        1,716 px |                     0 |         1,115 px |                      1 |
| Learn       |                            178 / 178 |      5,028.5 px |                     0 |         4,241 px |                      0 |
| Tools       |                              46 / 47 |      5,935.5 px |                     0 |         3,980 px |                      0 |
| Compare     |                              11 / 11 |        1,316 px |                     0 |           789 px |                     11 |
| Features    |                              28 / 28 |        673.5 px |                    28 |           554 px |                     28 |
| AI apps     |                              14 / 14 |          584 px |                    13 |           365 px |                     14 |
| Export      |                              25 / 25 |        3,991 px |                     0 |         2,769 px |                      0 |
| Templates   |                              15 / 15 |        5,559 px |                     0 |         4,139 px |                      0 |

**Method.** Serve the built HTML locally and load each page at 390 × 844 and 1440 × 900 in Chromium. After document load, layout and font readiness, measure the top of the first rendered `main a[href^="https://app.openvalens.com/signup"]` in CSS pixels from the top of the document. Count starts above the viewport bottom, even if the full button is clipped. Medians use only pages with a link. The header is measured separately. These are layout observations across pages, without traffic weighting or measured scroll depth. Fonts, browser controls and hydration can shift positions slightly. No document exceeded its tested viewport width. The tools exception is the health export viewer.

**Reproduce the most useful cases.** On the audited build, open `/devices/huawei`, `/devices/garmin/edge-explore`, `/pt/devices/garmin/edge-explore` and `/learn/devices/mi-fitness-alternatives`. At 390 px, the first body trial link starts around 1,649, 1,732, 1,788 and 4,806 px respectively. Try the Portuguese action in a fresh English-language browser. Distinguish the generated build from the [public Huawei page](https://openvalens.com/devices/huawei), the [public Mi Fitness article](https://openvalens.com/learn/devices/mi-fitness-alternatives) and the [US App Store listing](https://apps.apple.com/us/app/openvalens/id6829515766) sampled on the audit date.

## Copy and decision tests

| Location           | Candidate copy                                                                                            | Why test it                                                                                                                  |
| ------------------ | --------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Supported device   | **See your workouts on your phone and the web.** Connect this model on Android. Start a free Cloud trial. | Tie the outcome to the actual supported platform and record type. Display the hardware caveat alongside it where applicable. |
| Check-only phone   | **This model can connect on iPhone, but it can’t sync workouts.** See supported alternatives.             | Give a useful answer before asking for a trial. Use only where the model has that limitation.                                |
| Returning from web | **Already created your Cloud account?** Sign in with the same account to continue setup.                  | Prevent an accidental second registration. Use after an explicit web handoff.                                                |
| Empty Today        | **What would you like to see here?** Add a record · Connect a device                                      | Keep the next action available after an interrupted visit. Allow dismissal.                                                  |

**Optional native launch test, lower priority.** The current screen answers what this is with “Your health record on phone and web”, explains labs, sleep, workouts and EU hosting, and leads with “Create a Cloud account”. The alternative reads “OpenValens Cloud” and “See your labs, sleep and workouts on your phone and the web. Hosted in the EU.” Keep the same three actions, the product wordmark and the verified server address on screen. With the address retained as a standalone line this is 29 visible words including the wordmark, down from 31, with one filled button, two other actions and one tap to registration in either version. Test comprehension and trust before changing it. Keep prices and checkout messaging on the web.

## How to use the 57 findings

There are **24 observations, 16 risks to reproduce, 4 evidence gaps and 13 ideas**. Observed covers local UI, source behavior and public material. It does not imply a measured conversion loss. Risk describes a plausible failure that needs reproduction. Unknown identifies missing evidence. Idea describes a proposed experiment.

**Now** is the initial diagnostic and repair queue. **Next** improves the working path. **Test** needs evidence before a broad rollout. **Later** depends on a working core journey. Owners are suggestions. Effort is relative, from a small copy or test change (S) through a change spanning several states or surfaces (M). The numbers follow the customer journey.

[Discovery](#discovery) (6) · [Website](#website) (9) · [Registration](#registration) (8) · [Continuity](#continuity) (6) · [Connection](#connection) (8) · [First record](#first-record) (7) · [Today and return](#today-and-return) (6) · [Measurement](#measurement) (7)

## Discovery

### 01 · Separate a reach problem from a conversion problem

**Now** · Unknown · Growth · S · [#719](https://github.com/nip10/openvalens/issues/719)

The available analytics cover site actions and some authenticated activity. Missing search and store denominators make a low account count hard to explain.

**Proposed change** — Collect weekly search impressions, organic clicks, listing views, first installs and Cloud accounts by platform where available. Mark each release.

**Check** — A missing source is labelled unavailable. Compare like weeks, languages and platforms before buying traffic.

[Analytics definitions](../../analytics.md) · [Discovery research](../content-demand-2026-12.md)

### 02 · Check what a new visitor actually sees in production

**Now** · Observed · Release · S · [#716](https://github.com/nip10/openvalens/issues/716)

The public US App Store description still introduces running a server in the opening copy. The local listings and device template have changed. The Play listing could not be verified.

**Proposed change** — Record live vs intended copy, screenshots, release dates and destinations for each storefront and the top EN and PT paths. Coordinate the site, API and app versions.

**Check** — Verify the live listing and clean install independently. A new customer can describe Cloud without mentioning server setup.

[US App Store](https://apps.apple.com/us/app/openvalens/id6829515766) · [store.config.json](../../../apps/native/store.config.json) · [Listing tests](../../../apps/native/store/listing.test.ts) · [Public Huawei guide](https://openvalens.com/devices/huawei)

### 03 · Separate implemented support from physical verification

**Next** · Risk · Devices · M · [#714](https://github.com/nip10/openvalens/issues/714)

The local catalogue counts 318 supported models. Among 105 English pages under devices, 90 include a warning about untested hardware. A page may cover many models.

**Proposed change** — Add per-platform evidence such as tested on hardware, implemented but unverified, limited, or connection check. Include tested firmware and date when known.

**Check** — A person can tell before registering whether their exact watch and phone have a verified sync path. Never advertise unverified combinations as tested.

[Device catalogue](../../../apps/site/src/components/pages/DevicesPage.astro) · [Device data](../../../apps/site/src/lib/device-pages.ts) · [Device template](../../../apps/site/src/components/pages/DeviceModelPage.astro)

### 04 · Test store screenshots for one reason to install

**Test** · Idea · Growth · M · [#716](https://github.com/nip10/openvalens/issues/716)

A broad listing asks people to infer whether their specific task works. Store impressions and installs remain unknown.

**Proposed change** — Try a first frame showing a supported watch record on Today. Compare with the current frame. Later try a saved lab in another round. Use verified devices and synthetic values.

**Check** — Compare listing views to first installs and watch aggregate activation by release. Change one asset per test. Use Apple custom pages for distinct visit contexts.

[Store screenshots](../../../apps/native/.maestro/store/store-screenshots.yaml) · [Google Play listing experiments](https://play.google.com/console/about/store-listing-experiments/) · [Apple custom product pages](https://developer.apple.com/app-store/custom-product-pages/)

### 05 · Turn search demand into a few complete journeys

**Test** · Idea · Content · M · [#717](https://github.com/nip10/openvalens/issues/717)

A large library of search pages exists. Publishing more pages alone could increase visits without helping anyone finish a task.

**Proposed change** — Start with Huawei compatibility, Mi Fitness alternatives and Garmin Edge on Android. For each, answer the question, show the limitation and link to a working example or next action.

**Check** — Check search clicks, answer usefulness and total trial clicks in each family. Expand only where qualified visits materialise.

[Discovery research](../content-demand-2026-12.md) · [Public Huawei guide](https://openvalens.com/devices/huawei) · [Public Mi Fitness guide](https://openvalens.com/learn/devices/mi-fitness-alternatives)

### 06 · Build a repeatable source of credible device proof

**Later** · Idea · Growth · M · [#714](https://github.com/nip10/openvalens/issues/714)

The existing hardware report route collects problems. There is also value in confirmed successes.

**Proposed change** — Invite opt-in, structured verification reports for the most requested combinations. Publish reviewed compatibility notes and a reproducible test protocol.

**Check** — Measure verified combinations and successful first syncs in the test pool. No health records, account identifiers or public serial numbers.

[Device catalogue](../../../apps/site/src/components/pages/DevicesPage.astro) · [Device data](../../../apps/site/src/lib/device-pages.ts)

## Website

### 07 · Give Learn readers a next step beside the answer

**Now** · Observed · Content · S · [#713](https://github.com/nip10/openvalens/issues/713)

All 178 local Learn pages have an in-page trial link. None starts inside the first mobile viewport. On the Mi Fitness guide it starts at about 4,806 px.

**Proposed change** — Place a compact, relevant action just after the first useful answer. For a watch guide, offer a compatibility check and a Cloud trial once the route is clear. Keep the answer freely accessible.

**Check** — Readers can explain the next action after the answer. Count all trial clicks on Learn, including the header. Check follow-through to sign-up requests.

[Learn template](../../../apps/site/src/components/pages/LearnArticlePage.astro) · [Cloud trial component](../../../apps/site/src/components/CloudTrial.astro) · [Public Mi Fitness guide](https://openvalens.com/learn/devices/mi-fitness-alternatives)

### 08 · Put the trial next to a qualified device verdict

**Now** · Observed · Site · M · [#713](https://github.com/nip10/openvalens/issues/713)

The first in-page sign-up link starts below 844 px on all 212 device pages. The generic trial block does not reflect which platform can actually sync.

**Proposed change** — Show model, phone, supported records and testing status together. Put one Cloud action beside a supported verdict and a real alternative beside a check-only result.

**Check** — On Edge Explore, Android shows workouts and a hardware caveat. iPhone explains the limitation before a trial decision. Test both languages and both widths.

[Device template](../../../apps/site/src/components/pages/DeviceModelPage.astro) · [Device data](../../../apps/site/src/lib/device-pages.ts) · [Cloud trial component](../../../apps/site/src/components/CloudTrial.astro)

### 09 · Reduce the height of mobile navigation

**Next** · Observed · Design · S · [#713](https://github.com/nip10/openvalens/issues/713)

At 390 px wide the static header occupies 164 or 192 px, roughly a fifth of the screen. The trial link scrolls away with the navigation.

**Proposed change** — Keep brand and Start free trial visible. Put secondary navigation in a labelled menu, keep sign-in and language easy to find, and avoid covering content with a persistent bar.

**Check** — At 320 and 390 px and large text, readers can see the verdict sooner and still find sign-in, language and self-hosting by keyboard or touch.

[SiteHeader.astro](../../../apps/site/src/components/SiteHeader.astro) · [Build tests](../../../apps/site/scripts/build.test.ts)

### 10 · Keep the hosted offer consistent beside the first decision

**Next** · Observed · Content · S · [#715](https://github.com/nip10/openvalens/issues/715)

The local homepage leads with a broad list. The full recurring price and family offer sit in the pricing section. Web registration states the trial and no-card promise without the renewal price in the tested view.

**Proposed change** — Test a compact line with duration, no card and a link to current web pricing. Use the same price source as billing. Explain what happens when the trial ends.

**Check** — A new visitor can state the trial length, next cost and whether a charge is automatic. Check EU and PT copy when pricing changes.

[Homepage copy](../../../apps/site/src/i18n/en/home.ts) · [Web form](../../../apps/web/src/components/sign-up-form.tsx) · [Web plan view](../../../apps/web/src/components/billing-plan-view.tsx) · [Public homepage](https://openvalens.com/)

### 11 · Remove residual server-first framing from acquisition copy

**Next** · Observed · Content · S · [#715](https://github.com/nip10/openvalens/issues/715)

Only the dedicated self-hosting hubs lead with that primary link locally. The public Mi Fitness comparison still introduces the self-hosted price first. A literal mention alone is poor evidence of a promotion problem.

**Proposed change** — Review comparison rows, article introductions, preview text and translations in reading order. Lead with the hosted offer and keep installation detail in the self-hosting path.

**Check** — Check cost tables for an honest hosted price and an accurate optional self-hosted row. Leave legal, support and installation pages useful.

[Public Mi Fitness guide](https://openvalens.com/learn/devices/mi-fitness-alternatives) · [comparisons.ts](../../../apps/site/src/lib/comparisons.ts) · [Learn template](../../../apps/site/src/components/pages/LearnArticlePage.astro) · [Build tests](../../../apps/site/scripts/build.test.ts)

### 12 · Update instructions that still describe the server picker

**Next** · Observed · Support · S · [#715](https://github.com/nip10/openvalens/issues/715)

The generated support page tells app users to choose Cloud when prompted for a server. It gives little help distinguishing registration from email sign-in.

**Proposed change** — Start with Create a Cloud account or Sign in. Separate new codes, return links, expiry, changing address and existing server accounts. Keep a section for older builds.

**Check** — Someone can follow EN and PT support from a fresh install and from a saved-server launch without guessing which email to use.

[help.ts](../../../apps/site/src/lib/help.ts) · [Android walkthrough](../../mobile/android-onboarding.md) · [Native sign-in](../../../apps/native/components/sign-in.tsx) · [Native registration](../../../apps/native/components/sign-up.tsx)

### 13 · Show the outcome a reader came for

**Test** · Idea · Growth · S · [#717](https://github.com/nip10/openvalens/issues/717)

The site has a synthetic demo and a read-only banner with an account action. A general demo can leave a visitor searching for the relevant result.

**Proposed change** — Try one contextual demo destination after a device verdict or lab guide. Keep synthetic data clearly marked. Preserve a clear exit to a clean Cloud account.

**Check** — Test whether visitors locate the promised record and successfully leave demo to register. Watch for displacement of direct trial starts.

[Access banner](../../../apps/web/src/components/access-banner.tsx) · [Homepage copy](../../../apps/site/src/i18n/en/home.ts) · [Research notes](../notes/cloud-onboarding/primary-sources.md)

### 14 · Make calculators and exports useful acquisition paths

**Test** · Idea · Site · S · [#717](https://github.com/nip10/openvalens/issues/717)

The 46 Tools pages with a trial link have a median mobile position near 5,936 px. Export pages also place it deep. People may only want the answer.

**Proposed change** — After a result or export explanation, offer to see how to keep a record in Cloud. Use a fabricated example. Keep the export viewer private and all calculations usable without an account.

**Check** — Test keyboard and mobile completion. Never forward a result, uploaded file, marker or query to sign-up or analytics. Check that the tool still works without registering.

[Tools pages](../../../apps/site/src/pages/tools) · [Analytics definitions](../../analytics.md) · [Cloud trial component](../../../apps/site/src/components/CloudTrial.astro)

### 15 · Test the first promise before redesigning the launch screen

**Test** · Idea · Design · S · [#716](https://github.com/nip10/openvalens/issues/716)

The current app already offers Cloud creation in one tap. The remaining question is whether a first-time visitor understands why to choose it.

**Proposed change** — Run a five-second comprehension test of the current text against the shorter Cloud version below. Ask what it does, where records go and what to tap.

**Check** — Keep the current screen unless comprehension improves without hurting sign-in or server discovery. Test a returning customer too.

[Native launch](../../../apps/native/components/server-choice.tsx) · [Android walkthrough](../../mobile/android-onboarding.md) · [GOV.UK moderated tests](https://www.gov.uk/service-manual/user-research/using-moderated-usability-testing)

## Registration

### 16 · Carry the selected language through sign-up

**Now** · Observed · Web · M · [#708](https://github.com/nip10/openvalens/issues/708)

In a fresh English-browser session, clicking the Portuguese Garmin page’s trial button opened English registration. The web form uses its own locale for the email and account.

**Proposed change** — Carry an explicit site language choice through a validated locale setting. Offer a visible language switch and respect a deliberate app preference.

**Check** — Test PT page in an English browser and the reverse. Verify form, policies, email, confirmation and first task agree. Returning accounts retain their preference.

[site.ts](../../../apps/site/src/lib/site.ts) · [Web registration route](../../../apps/web/src/routes/signup.tsx) · [Web form](../../../apps/web/src/components/sign-up-form.tsx)

### 17 · Verify email delivery and recovery outside the local inbox

**Now** · Unknown · Auth · M · [#706](https://github.com/nip10/openvalens/issues/706)

The synthetic mail path proves the code can be used. It cannot reveal provider delays, spam filtering, link scanning or operating-system handoff failures.

**Proposed change** — Use controlled inboxes on real phones and desktop. Exercise delivery, expiry, resend, old messages, address correction, link on a second device and an interrupted return.

**Check** — Record aggregate requested, accepted, bounced and verified counts and delay distribution. Separate provider acceptance from inbox arrival. Keep email, links and codes out of telemetry.

[Native registration](../../../apps/native/components/sign-up.tsx) · [Web registration route](../../../apps/web/src/routes/signup.tsx) · [Android walkthrough](../../mobile/android-onboarding.md) · [Analytics definitions](../../analytics.md)

### 18 · Recover the registration screen after app termination

**Next** · Risk · Mobile · M · [#706](https://github.com/nip10/openvalens/issues/706)

The native destination and resend callback live in component state. An ordinary switch to mail and a killed process have different recovery paths.

**Proposed change** — Reproduce a force-stop after requesting a code. Provide a clear way to resume verification or restart safely. Keep codes and acceptance decisions out of insecure storage.

**Check** — Kill and reopen, change the address, resend and use an expired code. A valid attempt never creates a second account or silently accepts terms.

[Native registration](../../../apps/native/components/sign-up.tsx) · [Native launch](../../../apps/native/components/server-choice.tsx)

### 19 · Distinguish the three code paths

**Next** · Observed · Auth · S · [#707](https://github.com/nip10/openvalens/issues/707)

The sign-in screen exposes a pre-issued code field intended for app review. The emailed sign-in code and the registration code have separate flows and lifetimes.

**Proposed change** — Name the special option Use a pre-issued access code. Keep it available consistently. Put the emailed code field beside its destination and explain which message to open.

**Check** — An ordinary customer can use an emailed code without entering review mode. Check sign-in link, one-hour sign-up code, ten-minute sign-in code and review access separately.

[Native sign-in](../../../apps/native/components/sign-in.tsx) · [magic-link-form.tsx](../../../apps/web/src/components/magic-link-form.tsx) · [Native registration](../../../apps/native/components/sign-up.tsx)

### 20 · Reduce effort around required decisions

**Next** · Observed · Design · S · [#707](https://github.com/nip10/openvalens/issues/707)

Native presents three unticked acknowledgements. Web combines terms and privacy while separating health processing. In the 390 px local view, Google starts around y=798, close to the fold.

**Proposed change** — Explain the task in plain language. Group the fields, make disabled-button reasons obvious and keep documents readable. Evaluate earlier provider choices only with equivalent consent handling.

**Check** — Keyboard and touch users can explain each acknowledgement and correct a missed one. Verify version recording, provider parity and unticked consent on every path.

[Web form](../../../apps/web/src/components/sign-up-form.tsx) · [Native registration](../../../apps/native/components/sign-up.tsx) · [web.dev sign-up guide](https://web.dev/articles/sign-up-form-best-practices) · [Research notes](../notes/cloud-onboarding/primary-sources.md)

### 21 · Test the checkbox and its policy link as separate targets

**Now** · Risk · QA · S · [#707](https://github.com/nip10/openvalens/issues/707)

An iOS automation tap on the terms row opened the policy. Tapping the checkbox itself worked. This is a targeting concern, with assistive-technology behavior still unknown.

**Proposed change** — Check separate hit areas, roles, labels and focus order with VoiceOver, TalkBack and keyboard. Keep reading a document independent of agreeing to it.

**Check** — A checkbox tap toggles once. A link opens the policy without toggling. Returning preserves the other fields. Paste a complete code and check autofill on real devices.

[Native registration](../../../apps/native/components/sign-up.tsx) · [W3C accessible authentication](https://www.w3.org/WAI/WCAG22/Understanding/accessible-authentication-minimum.html)

### 22 · Test provider cancellation and existing accounts

**Next** · Unknown · Auth · M · [#706](https://github.com/nip10/openvalens/issues/706)

The configured Google and Apple paths depend on real provider settings. A local email success leaves cancelled redirects, hidden email and account collisions untested.

**Proposed change** — Use authorised test accounts for each enabled provider. Include cancellation, retry, an existing account, provider unavailability and return from background.

**Check** — No duplicate account, silent linkage, lost consent or redirect loop. Show a clear retry and email fallback without revealing account existence.

[Web registration route](../../../apps/web/src/routes/signup.tsx) · [Web form](../../../apps/web/src/components/sign-up-form.tsx) · [Native registration](../../../apps/native/components/sign-up.tsx)

### 23 · Avoid a blank page when sign-up options are incomplete

**Next** · Risk · Web · S · [#707](https://github.com/nip10/openvalens/issues/707)

The web loader checks sign-up, terms and privacy. The renderer returns null if the health-consent document is missing. A partial response can leave the visitor with no explanation.

**Proposed change** — Handle unavailable documents consistently and give a retry or support route. Keep registration disabled while a required document is unavailable.

**Check** — Inject a missing document and a failed options request. No blank page, consent bypass or Cloud registration on a self-hosted instance.

[Web registration route](../../../apps/web/src/routes/signup.tsx) · [Native registration](../../../apps/native/components/sign-up.tsx)

## Continuity

### 24 · Keep the user’s task through account creation

**Now** · Observed · Product · M · [#709](https://github.com/nip10/openvalens/issues/709)

A device CTA links to /signup?src=site-devices. The web route uses error and via for routing. The chooser starts generically and the model must be found again.

**Proposed change** — Offer an optional Continue with your device action after required checks. Keep context short-lived and first-party. Allow switching tasks. Restore a specific model only after the person explicitly chooses to keep it.

**Check** — Start on a compatible device page, verify and reach the correct connection branch without repeating a search. Direct sign-ups see the neutral chooser. No device or health details in analytics or URLs.

[site.ts](../../../apps/site/src/lib/site.ts) · [Web registration route](../../../apps/web/src/routes/signup.tsx) · [Web onboarding](../../../apps/web/src/components/onboarding/welcome-flow.tsx) · [Shared onboarding rules](../../../packages/api/src/presenters/onboarding.ts)

### 25 · Make the phone handoff usable on the same phone

**Now** · Observed · Web · M · [#710](https://github.com/nip10/openvalens/issues/710)

The web card displays a QR code and instructs the reader to install and scan. Store links exist, but a phone user cannot point their camera at their own screen.

**Proposed change** — On phones, lead with Open the app and an install fallback. On desktop keep a scannable code with plain instructions. Offer an independent route to continue on web.

**Check** — Test installed, uninstalled and blocked-link cases in Safari and Chrome. No scan is required on the same phone. The correct Cloud server is clear.

[Phone app card](../../../apps/web/src/components/phone-app-card.tsx) · [Shared onboarding rules](../../../packages/api/src/presenters/onboarding.ts) · [server.tsx](../../../apps/native/app/server.tsx)

### 26 · Reconnect the desktop task after phone sign-in

**Next** · Observed · Mobile · M · [#710](https://github.com/nip10/openvalens/issues/710)

The QR contains a custom server URL. It has no install fallback inside the code, authentication or task state. Someone with an account on desktop can see the new-account default again.

**Proposed change** — Use a verified web destination with store fallback. Say Sign in with the same account. Resume the selected task from authenticated state or ask the person to confirm it.

**Check** — Start on desktop and complete on a clean phone and an already signed-in phone. One account, no secrets in the QR and explicit confirmation before switching servers.

[Phone app card](../../../apps/web/src/components/phone-app-card.tsx) · [Shared onboarding rules](../../../packages/api/src/presenters/onboarding.ts) · [server.tsx](../../../apps/native/app/server.tsx)

### 27 · Handle an unavailable profile at first launch

**Now** · Risk · Mobile · M · [#704](https://github.com/nip10/openvalens/issues/704)

The native Today gate waits for loading, while needsFirstRun(null) is false. A failed initial profile request without cached data can fall through this component. The step screen has an explicit error state.

**Proposed change** — Distinguish unknown, failed and complete profile states. Reuse an actionable retry when there is no reliable profile. Preserve valid returning users’ offline experience.

**Check** — Inject a cold-start failure, retry and a cached offline relaunch. Check every route into Today for an unresolved first run. Production incidence is unknown.

[Native first-run gate](../../../apps/native/components/finish-setup-card.tsx) · [Shared onboarding rules](../../../packages/api/src/presenters/onboarding.ts) · [Step navigation](../../../apps/native/app/onboarding/%5Bstep%5D.tsx)

### 28 · Check links and alternate tabs while setup is unfinished

**Next** · Risk · QA · M · [#704](https://github.com/nip10/openvalens/issues/704)

The previous Android Back regressions passed in local QA. Today has the new guard, while other entry points use different navigation paths.

**Proposed change** — Exercise cold deep links, notification destinations, an invite, switching workspaces, stale tabs and a resumed account from another device.

**Check** — Where prerequisites apply, complete them once and return to the intended destination. Validate adult, under-18 and undisclosed answers. Never transfer another workspace’s pending result.

[Native first-run gate](../../../apps/native/components/finish-setup-card.tsx) · [Step navigation](../../../apps/native/app/onboarding/%5Bstep%5D.tsx) · [Android walkthrough](../../mobile/android-onboarding.md)

### 29 · Give returning visitors a clear second chance

**Test** · Idea · Design · S · [#709](https://github.com/nip10/openvalens/issues/709)

The selected server persists while the initial request to open registration is consumed. Back from Cloud registration returns to sign-in. An interrupted new visitor may appear to be a returning customer.

**Proposed change** — Compare a clearly visible Create account link on the saved Cloud sign-in screen with a small resumable registration prompt after interruption.

**Check** — Cold-launch after cancelling registration and after signing out. New and existing users can choose the right path in one decision. Other servers retain their configured behavior.

[Native launch](../../../apps/native/components/server-choice.tsx) · [Native sign-in](../../../apps/native/components/sign-in.tsx) · [Android walkthrough](../../mobile/android-onboarding.md)

## Connection

### 30 · Separate watch pairing from phone import

**Now** · Observed · Mobile · M · [#711](https://github.com/nip10/openvalens/issues/711)

The first choice groups a watch and a phone. Android then leads with Health Connect categories. Direct search and Bluetooth actions sit further down. A watch visitor can enter an unrelated permission flow.

**Proposed change** — On Connect, show three routes first. Find a watch or ring, import phone data, or link a supported account. Expand only the chosen route. Prefer an explicitly selected source.

**Check** — A Bluetooth-only visitor can find a device without opening phone health permissions. A sleep visitor can request only sleep. Declining remains safe.

[Task chooser](../../../apps/native/components/onboarding/first-log.tsx) · [Native Connect](../../../apps/native/components/onboarding/steps.tsx) · [Android walkthrough](../../mobile/android-onboarding.md)

### 31 · Make the selected task the primary action

**Now** · Observed · Design · S · [#711](https://github.com/nip10/openvalens/issues/711)

On Android Connect, Go to Today is the filled action even before a connection. Review permissions is outlined. iOS uses Continue. Log manually returns to the full chooser.

**Proposed change** — Use one primary action for the active branch. Say what the next tap does. Keep Explore Today visible as a secondary exit. Label a route back Choose another task.

**Check** — Observe whether people who intended to sync reach an import or a clear recovery. Those who intended to skip still reach Today without granting access.

[Native Connect](../../../apps/native/components/onboarding/steps.tsx) · [Step navigation](../../../apps/native/app/onboarding/%5Bstep%5D.tsx) · [Android walkthrough](../../mobile/android-onboarding.md)

### 32 · Separate current access, prior success and this attempt

**Next** · Risk · Mobile · S · [#712](https://github.com/nip10/openvalens/issues/712)

ConnectSearch receives healthConnected from the existence of the current receipt. Changing a category resets the mutation, while the prior receipt can remain in state.

**Proposed change** — Represent availability, access, last imported records and current selection separately. Retain the last success with its time and label the latest attempt independently.

**Check** — Try successful sleep import then change category and deny. Test existing access with an empty source. No old result is presented as new success.

[Native Connect](../../../apps/native/components/onboarding/steps.tsx) · [run-sync.ts](../../../apps/native/lib/health-sync/run-sync.ts)

### 33 · Explain the exact scope of future syncs

**Next** · Risk · Mobile · M · [#712](https://github.com/nip10/openvalens/issues/712)

One permission group covers multiple heart-related readings. The initial sync narrows its selection. Later syncs can follow enabled modules and existing system grants.

**Proposed change** — Preview the actual types for each group. Explain one-time selection versus ongoing sync. Persist narrower preferences if promised and provide a clear management route.

**Check** — Test pre-existing grants, a narrower choice, background refresh and revocation. Verify reads against the disclosed scope. Preserve the current no-preselection behavior.

[Native Connect](../../../apps/native/components/onboarding/steps.tsx) · [run-sync.ts](../../../apps/native/lib/health-sync/run-sync.ts) · [modules.ts](../../../apps/native/lib/health-sync/modules.ts) · [Android Health Connect tests](https://developer.android.com/health-and-fitness/health-connect/test/test-cases)

### 34 · Give empty and denied imports an actionable recovery

**Next** · Observed · Mobile · M · [#712](https://github.com/nip10/openvalens/issues/712)

Local Android QA reached denial and no-record states. Advice is textual. Someone with an empty source still needs to know where sharing must be enabled.

**Proposed change** — Offer a relevant settings shortcut where supported, a short source check, retry and manual fallback. Respect iOS ambiguity about read permissions.

**Check** — Test denied, restricted, unavailable, empty, stale and revoked cases. Recover to one real record or an intentional exit. Never claim iOS denied a read based on an empty result.

[Native Connect](../../../apps/native/components/onboarding/steps.tsx) · [Android walkthrough](../../mobile/android-onboarding.md) · [Android Health Connect tests](https://developer.android.com/health-and-fitness/health-connect/test/test-cases)

### 35 · Make partial, queued and failed imports intelligible

**Next** · Risk · Sync · M · [#712](https://github.com/nip10/openvalens/issues/712)

One attempt can append success, queue and failure messages. It uses a time and batch limit. One accepted record does not establish that the full history arrived.

**Proposed change** — Show a single summary with imported, waiting and failed portions plus a safe retry. Keep an accessible progress state and last successful time.

**Check** — Use mixed batches, timeout, offline reconnect and replay. No false all-done state, repeated records or silent pending work.

[Native Connect](../../../apps/native/components/onboarding/steps.tsx) · [run-sync.ts](../../../apps/native/lib/health-sync/run-sync.ts) · [Android Health Connect tests](https://developer.android.com/health-and-fitness/health-connect/test/test-cases)

### 36 · Show what arrived from a phone

**Next** · Observed · Product · S · [#712](https://github.com/nip10/openvalens/issues/712)

Sync confirmation formats a value for weight or steps. Many other types get a category and timestamp. The generic timeline can require another search.

**Proposed change** — Show a factual summary from the actual accepted record, with source, local time and a link to the matching item. Distinguish reading time from sync time.

**Check** — A sleep-only user can find the specific imported night. A partial batch never previews a rejected or unrelated item.

[Native Connect](../../../apps/native/components/onboarding/steps.tsx) · [Native first-run gate](../../../apps/native/components/finish-setup-card.tsx) · [First-result handoff](../../../packages/api/src/presenters/first-result.ts)

### 37 · Investigate source discovery for an empty Health Connect store

**Later** · Idea · Android · M · [#712](https://github.com/nip10/openvalens/issues/712)

A permission grant can succeed while the source app has supplied nothing. Users may need help finding an app that writes that type.

**Proposed change** — Evaluate Android’s experimental Matchmaking API only on supported devices with the relevant read access. Retain the existing manual search and plain instructions.

**Check** — Check native library support and feature availability. Ship only if people recover more often without broader permissions or an extra mandatory step.

[Android Matchmaking API](https://developer.android.com/health-and-fitness/health-connect/ui/matchmaking) · [Android Health Connect tests](https://developer.android.com/health-and-fitness/health-connect/test/test-cases) · [Native Connect](../../../apps/native/components/onboarding/steps.tsx)

## First record

### 38 · Protect a successful save if setup completion fails

**Now** · Risk · Mobile · M · [#703](https://github.com/nip10/openvalens/issues/703)

The record write and profile completion are separate. A pending screen handles an ordinary retry, but a killed app can lose that screen. A queued entry may still need a networked profile write.

**Proposed change** — Test the interval between writes. Resume from server or protected outbox state. Retry only the unfinished step and tell the user whether the record is local or synced.

**Check** — Block just profile completion after a save. Kill and reopen, retry and reconnect. Exactly one record exists, with the right owner, and Today remains reachable.

[Task chooser](../../../apps/native/components/onboarding/first-log.tsx) · [Step navigation](../../../apps/native/app/onboarding/%5Bstep%5D.tsx) · [First-result handoff](../../../packages/api/src/presenters/first-result.ts) · [Web tasks](../../../apps/web/src/components/onboarding/setup-steps.tsx)

### 39 · Avoid a half-completed Water setup

**Next** · Risk · API · M · [#703](https://github.com/nip10/openvalens/issues/703)

Opening Water and leaving is now safe. After valid submission the preference update precedes the entry write. A hard failure of the latter may leave logging enabled without a record.

**Proposed change** — Use one transaction where feasible or make the partial outcome clear and safely retryable. Preserve an intentional earlier preference and distinguish queued entries.

**Check** — Inject preference failure, permanent write failure, queued success and duplicate retry on both clients. No unexplained setting change or duplicate drink.

[Task chooser](../../../apps/native/components/onboarding/first-log.tsx) · [Web tasks](../../../apps/web/src/components/onboarding/setup-steps.tsx)

### 40 · Tell lab users whether a retry is necessary

**Next** · Risk · Mobile · M · [#703](https://github.com/nip10/openvalens/issues/703)

Adding a marker and ingesting a reading are separate. The native error handler offers a sample to the offline queue while the visible error says it could not save. There is already a deduplication hash.

**Proposed change** — Use the actual queue result to distinguish saved locally, retryable and rejected. On retry reuse a marker already created and the original write identity.

**Check** — Fail immediately after marker creation, retry offline and reconnect. One marker, one reading, correct date and range, and no contradictory message.

[Lab entry](../../../apps/native/app/log-lab-result.tsx) · [First-result handoff](../../../packages/api/src/presenters/first-result.ts)

### 41 · Give manual weight a durable history

**Now** · Observed · Records · M · [#702](https://github.com/nip10/openvalens/issues/702)

In a synthetic test of buildRecentLogEntries and displayWeights, a manual 70 kg reading still appeared after four distinct water entries. After five the empty-series fallback returned no weight. With a 72 kg device value from the day before, the display returned the older reading. This confirms a display issue. The test did not delete any data.

**Proposed change** — Read manual measurements from the record source and merge with daily data under a clear precedence rule. Keep source and timezone. Build trends only from suitable measurements.

**Check** — Test four then five newer distinct entries, day 31, an older device weight, conflicting same-day records and a timezone boundary. The latest valid weight stays findable.

[body.ts](../../../packages/api/src/presenters/body.ts) · [Recent entries](../../../packages/api/src/quick-log.ts) · [quick-log.ts](../../../packages/api/src/routers/quick-log.ts) · [Today](../../../apps/native/app/%28drawer%29/%28tabs%29/index.tsx)

### 42 · Make View record open the actual entry

**Next** · Observed · Records · M · [#718](https://github.com/nip10/openvalens/issues/718)

The receipt stores a section route. Weight opens Body and a lab opens the lab section. A list is sufficient for a fresh account with one item, harder for repeated readings.

**Proposed change** — Resolve a specific item in the authorised workspace or highlight it in the list. Provide a clear correction path. Keep values out of URLs and event logs.

**Check** — Create two same-day synthetic entries. Open and correct the intended one, then verify Today and history after relaunch. Other records are unchanged.

[First-result handoff](../../../packages/api/src/presenters/first-result.ts) · [Native first-run gate](../../../apps/native/components/finish-setup-card.tsx) · [Web first result](../../../apps/web/src/components/onboarding/finish-setup-card.tsx)

### 43 · Test lab entry with unfamiliar units and local formats

**Next** · Risk · QA · S · [#718](https://github.com/nip10/openvalens/issues/718)

The first form supports custom markers, an optional range and one fixed unit per marker. A successful glucose walkthrough covers a small subset of possible reports.

**Proposed change** — Test unit selection before typing, decimal comma and point, a custom marker, a one-sided range and a second report using a different unit. State the saved unit clearly.

**Check** — A participant can copy a synthetic report exactly and spot a unit mismatch before saving. No silent conversions, inferred limits or clinical conclusions.

[Lab entry](../../../apps/native/app/log-lab-result.tsx) · [Android walkthrough](../../mobile/android-onboarding.md)

### 44 · Offer a reviewed scan only where it reduces effort

**Test** · Idea · Product · M · [#718](https://github.com/nip10/openvalens/issues/718)

The first-run lab form starts with typing. People arriving with a report containing many values may want a faster path.

**Proposed change** — Prototype the existing scan-and-review experience as an optional action inside the lab branch. Explain processing before upload, allow cancellation and retain manual entry.

**Check** — Compare time and transcription errors with synthetic reports. A scan creates no records until review. Verify permission denial and unsupported devices.

[Lab entry](../../../apps/native/app/log-lab-result.tsx) · [US App Store](https://apps.apple.com/us/app/openvalens/id6829515766) · [Research notes](../notes/cloud-onboarding/primary-sources.md)

## Today and return

### 45 · Keep an empty Today useful on the second visit

**Now** · Observed · Product · S · [#705](https://github.com/nip10/openvalens/issues/705)

Explore shows an Add your first record prompt once. The result is cleared on blur. The iOS relaunch showed four empty tiles and release notes above any comparable next step.

**Proposed change** — Derive a small empty state from an authoritative absence of records. Offer Add a record and Connect a device until the first success or explicit dismissal. Avoid a new score.

**Check** — Explore, relaunch twice and revisit. The prompt stays useful until a save, import or dismissal. Never call a loading or offline account empty.

[Native first-run gate](../../../apps/native/components/finish-setup-card.tsx) · [First-result handoff](../../../packages/api/src/presenters/first-result.ts) · [Web first result](../../../apps/web/src/components/onboarding/finish-setup-card.tsx)

### 46 · Move release notes below useful information

**Next** · Observed · Design · S · [#705](https://github.com/nip10/openvalens/issues/705)

The Android cold start after a first weight showed three empty tiles and What’s new in 1.5. A new customer lacks the previous-version context.

**Proposed change** — Hide routine release notes on brand-new accounts, put the latest actual result first and collapse unrelated empty tiles. Preserve essential service notices.

**Check** — A first-time user can find the most recent record and the next action on a small screen. Existing members can still open release notes.

[Today](../../../apps/native/app/%28drawer%29/%28tabs%29/index.tsx) · [Android walkthrough](../../mobile/android-onboarding.md)

### 47 · Make phone-to-web success visible on the desktop

**Next** · Risk · Web · M · [#705](https://github.com/nip10/openvalens/issues/705)

The web Connect completion stages an explore result. Someone who has just synced on another device could be prompted to add a first record again.

**Proposed change** — Refresh authorised server summaries when the web page regains focus and after a connection returns. A real record takes precedence over the generic invitation.

**Check** — Sync on phone, return to the original browser and verify the corresponding source and record without a manual page reload. Check workspace switching.

[Web onboarding](../../../apps/web/src/components/onboarding/welcome-flow.tsx) · [Web first result](../../../apps/web/src/components/onboarding/finish-setup-card.tsx) · [First-result handoff](../../../packages/api/src/presenters/first-result.ts)

### 48 · Help a first success lead to a useful second visit

**Test** · Idea · Product · S · [#721](https://github.com/nip10/openvalens/issues/721)

The transient receipt proves a save. A wearable user may want to inspect a new import and a manual user may want to repeat yesterday’s action.

**Proposed change** — Test one relevant follow-up such as Check last sync or Log again. Ask about a reminder only after explicit interest. Keep lock-screen text neutral.

**Check** — Evaluate a second deliberate action on days 2–7. Watch dismissals and reminder opt-outs. A background refresh cannot count as a deliberate return.

[Native first-run gate](../../../apps/native/components/finish-setup-card.tsx) · [Recent entries](../../../packages/api/src/quick-log.ts) · [Onboarding totals](../../../packages/api/src/onboarding-measurement.ts)

### 49 · Explain trial value while the account is active

**Test** · Idea · Product · S · [#721](https://github.com/nip10/openvalens/issues/721)

The product already has billing details and trial-ending email logic. A person who never opens Settings may still be uncertain about the deadline and what remains available.

**Proposed change** — On the web, test a quiet owner-only plan summary after first value. Explain end date, current price, read and export access and how to manage the plan. Avoid more generic emails.

**Check** — Check a trial owner, invited member, expired account and self-hosted instance. Measure eligible paid starts after the trial and monitor support questions.

[Billing service](../../../packages/billing/src/service.ts) · [Web plan view](../../../apps/web/src/components/billing-plan-view.tsx) · [Access banner](../../../apps/web/src/components/access-banner.tsx)

### 50 · Test the family benefit after personal value

**Later** · Idea · Growth · M · [#721](https://github.com/nip10/openvalens/issues/721)

The site mentions family inclusion. An early invite request would add work before a new account has a record.

**Proposed change** — Test an optional explanation of membership and visibility after a useful second visit. Preview exactly what another person gains access to before any invitation.

**Check** — Participants must understand visibility and revocation. No automatic invitation, marketing contact upload or disclosure of health information.

[Homepage copy](../../../apps/site/src/i18n/en/home.ts) · [Web plan view](../../../apps/web/src/components/billing-plan-view.tsx) · [Instance privacy](../../self-hosting/privacy.md)

## Measurement

### 51 · Use the actual page for click analysis

**Now** · Observed · Data · S · [#719](https://github.com/nip10/openvalens/issues/719)

A shared header placement conceals which page produced a click in a section-only report. Landing-page views and page-of-click views answer different questions.

**Proposed change** — Report all click targets by actual page family and device class alongside session entry mix. Use existing aggregate dimensions. Keep website and account identifiers separate.

**Check** — All family counts reconcile to total page views and clicks. Show site sign-up requests separately. No inferred user-level conversion or health-specific segmentation.

[Site click classification](../../../apps/site/src/lib/siteAnalytics.ts) · [Analytics definitions](../../analytics.md)

### 52 · Measure errors before attributing friction to design

**Now** · Unknown · Engineering · S · [#719](https://github.com/nip10/openvalens/issues/719)

The simulator and local development inbox cannot quantify production startup errors, verification failures or crashes. No OpenValens Sentry project data was available in this audit.

**Proposed change** — Review release-level crash-free sessions and coarse error counts for launch, registration, verification and first save. Triage service regressions before running copy tests.

**Check** — Use approved aggregate sources and redact payloads. Validate failure categories with synthetic fixtures. Unavailable data stays unknown, never zero.

[Android walkthrough](../../mobile/android-onboarding.md) · [Analytics definitions](../../analytics.md)

### 53 · Separate account creation, setup, value and payment

**Now** · Observed · Data · S · [#720](https://github.com/nip10/openvalens/issues/720)

A tracked sign-up is backdated at first authenticated activity for a recent account. Setup completion can be an intentional skip. A subscription event may include a trial.

**Proposed change** — Use Cloud-created accounts, mature 24-hour activation, deliberate return and first successful paid invoices as distinct totals. Label each denominator, opt-outs and release window.

**Check** — An Explore-only test completes setup without activation. A trial without payment contributes no paid conversion. Exclude test accounts consistently.

[Analytics definitions](../../analytics.md) · [Onboarding totals](../../../packages/api/src/onboarding-measurement.ts) · [Billing service](../../../packages/billing/src/service.ts)

### 54 · Reconcile timing and mutable cohort counts

**Next** · Risk · Data · S · [#720](https://github.com/nip10/openvalens/issues/720)

The first-entry measure includes exactly 24 hours. Activation uses a strict upper bound. Deleted or superseded rows and later opt-outs can change a historical total.

**Proposed change** — Align the cutoff rule or document the intentional difference. Show the observation date, current-row semantics and cohort maturity on exports.

**Check** — Test records at 24 hours minus one second, exactly 24 hours and plus one second, then delete, supersede and opt out. Respect removal on every refresh.

[Onboarding totals](../../../packages/api/src/onboarding-measurement.ts) · [onboarding-measurement.integration.test.ts](../../../packages/api/src/onboarding-measurement.integration.test.ts) · [Instance privacy](../../self-hosting/privacy.md)

### 55 · Verify that a deliberate entry represents the member’s action

**Next** · Risk · Data · M · [#720](https://github.com/nip10/openvalens/issues/720)

The aggregate combines a range of record writers. Some flows support connected AI apps and device sources. Quick-log recents apply their own exclusions. Attribution needs fixture coverage.

**Proposed change** — Create synthetic examples for direct user actions, delegated writes, shared accounts, automatic imports, queued replay and background jobs. Document which count and why.

**Check** — Only attributable records count for activation. An automatic job alone cannot supply deliberate return. Audit both missed imports and overcounted manual actions.

[Onboarding totals](../../../packages/api/src/onboarding-measurement.ts) · [Recent entries](../../../packages/api/src/quick-log.ts) · [onboarding-measurement.integration.test.ts](../../../packages/api/src/onboarding-measurement.integration.test.ts)

### 56 · Recognise repeat value for people who only sync

**Next** · Observed · Data · M · [#720](https://github.com/nip10/openvalens/issues/720)

The existing return measure rewards another entry among already activated accounts. A user who only opens an imported result may receive value without making another entry.

**Proposed change** — Keep the deliberate-entry measure. Evaluate a separate, privacy-reviewed aggregate for user-initiated viewing of a fresh record. Start with moderated observation before adding collection.

**Check** — Compare a real review with passive sync and an app opened in the background. Avoid record names, routes, values or person-level analytics. Apply small-group suppression.

[Onboarding totals](../../../packages/api/src/onboarding-measurement.ts) · [Analytics definitions](../../analytics.md) · [Instance privacy](../../self-hosting/privacy.md)

### 57 · Find out why a trial stalls without guessing

**Test** · Idea · Research · S · [#721](https://github.com/nip10/openvalens/issues/721)

Click and completion counters cannot reveal whether a visitor finished research, lacked hardware, feared a charge or failed verification.

**Proposed change** — Run short moderated sessions with synthetic records. Later test one optional, dismissible question with fixed reasons after an intentional exit. Avoid free-text health collection.

**Check** — Code the first obstacle in each session. Prioritise repeated failure points. Report response bias and avoid extrapolating percentages to all visitors.

[GOV.UK moderated tests](https://www.gov.uk/service-manual/user-research/using-moderated-usability-testing) · [Research notes](../notes/cloud-onboarding/primary-sources.md)

## How to validate the next release

1. **Watch five first attempts** using [moderated task testing](https://www.gov.uk/service-manual/user-research/using-moderated-usability-testing). Give one person an Android device question in Portuguese, one a desktop watch question, one a phone-only sleep import with an empty source, one a synthetic lab report, and one a reason to explore and return. Ask participants to explain the offer in their own words. Record where they hesitate, what they expected and whether they can find the result again. Use no personal records.
2. **Run the reliability matrix.** Test new and returning customers, invited users, Cloud and alternative servers, cold and warm starts, email and configured providers, missed consent, assistive technology, lost network, process death, queue replay and a real supported device. Keep the successful Android Back tests. Recheck partial access and revocation against [Android’s Health Connect cases](https://developer.android.com/health-and-fitness/health-connect/test/test-cases).
3. **Read separate weekly counts.** Check search and listing reach, total site trial actions, sign-up page requests, verification failures, actual new Cloud accounts and mature first entries or imports. Distinguish client version, release timing, weekday mix and major acquisition surfaces. A change in the button clicked can simply redistribute existing demand.
4. **Measure durable value.** The primary activation measure is eligible new Cloud accounts with at least one attributable record or import in the first 24 hours, counted once. Report deliberate days 2–7 return among activated accounts with seven complete days. Include first paid invoices only after full trial exposure. Keep trial, read-only use, passive sync and payment separate.
5. **Make one material change per comparison.** Start by testing the answer-adjacent action. Then test task continuity, then persistent empty Today. Check total trial actions, completed tasks and corrections respectively. Watch support volume, opt-outs, pairing failures and duplicate records. At low volume, continue observation and interviews until there is enough exposure for a defensible controlled test. Stop for a trust or data-integrity regression.

The [analytics definitions](../../analytics.md) and [instance privacy notes](../../self-hosting/privacy.md#onboarding-totals) set the measurement boundary. Keep site identifiers separate from accounts. Never send a health value, device choice, email address, code or document to marketing analytics. The tracker above identifies which changes are verified locally.
