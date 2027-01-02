# Store listings

**Applies to:** the App Store and Google Play listings of `apps/native` · Last updated: 2026-12-11

The listing text, App Privacy answers (Apple) and Data safety answers (Google)
for the store app (#307). The text is in the repository so it is reviewed like
code; `apps/native/store/listing.test.ts` keeps it inside the store limits and
the wording rules. `[CONFIRM]` marks a fact the owner checks before submitting.

## Store pages

| Store       | Public page                                                                                | State (2026-12-11)                                                                                           |
| ----------- | ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------ |
| Google Play | https://play.google.com/store/apps/details?id=com.openvalens.app                           | 1.3.0 (version code 10) promoted to production at full rollout on 2026-11-29                                 |
| App Store   | https://apps.apple.com/app/openvalens/id6829515766 (App Store Connect app id `6829515766`) | 1.3.0 (build 12) approved after an expedited review and on sale since 2026-12-11. China mainland is excluded |

The landing site links both stores with their official badges, served from
`apps/site/public/badges/` (#361).

## Where the text lives

| Store       | File                                                               | How it gets to the store                                                                    |
| ----------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------- |
| App Store   | `apps/native/store.config.json` (`en-US`, `pt-PT`)                 | `cd apps/native && eas metadata:push` ([EAS Metadata](https://docs.expo.dev/eas/metadata/)) |
| Google Play | `apps/native/store/play/<locale>/*.txt` (fastlane `supply` layout) | Paste into Play Console › Store presence › Main store listing, or `fastlane supply`         |

Both use the same description. The only difference is the health platform:
Apple Health on iOS, Health Connect on Android.

**What's New** is rewritten for each release from the Highlights of
`docs/releases/vX.Y.Z.md` (and its pt-PT translation): `releaseNotes` in
`store.config.json` (App Store, up to 4,000 characters) and
`store/play/<locale>/changelogs/default.txt` (Play, up to 500). Include the
app version in the first line of all four notes, followed by the changes.
Run `bun test ./store/listing.test.ts` from `apps/native` after the version bump.
The test catches an old heading, an empty body and text over the store limit.

The tag workflow starts store builds. With submission configured, it sends
builds to TestFlight and Play internal testing. Updating the public listings
requires the separate metadata step above. Review the selected version,
locales and screenshots before publishing.

**Wording rules** (checked by the test, in both languages):

- No term from the landing site's banned list (`apps/site/scripts/wording-rules.ts`)
  or its Portuguese counterparts, outside the intended-purpose statement.
- Every full description ends with the intended-purpose statement, the same
  text as the landing site.
- No price, trial or purchase wording in either store. The app has no purchase
  flow and Cloud is paid for on the web (App Store guideline 3.1.3(f)).
- Every full description gives the source code URL. This is the notice that
  `LICENSE-APP-STORE` requires.

## Owner decisions before submitting

1. **Support and privacy URLs.** `store.config.json` points to
   `https://openvalens.com/support` and `https://openvalens.com/privacy`. The
   legal pages ship with #309 after #300 is approved. Both URLs must be live
   before review.
2. **Account deletion URL (Google).** Play requires a public web link that
   explains how to delete the account and its data. Use
   `https://openvalens.com/support#delete-account`: it covers deleting in the
   app, on the web and by email, and what is deleted and what is kept.
3. **Owner review** of the pt-PT text. It is written in the app's formal
   register (`o seu`, `introduza`).

## Screenshots

Six screens per locale (Cockpit, Labs, Meal diary, Training, Sleep, Body) on the
synthetic demo account (#301), light mode, captured by the Maestro suite (#302):

| Store       | Files                                                                                     | Size                          |
| ----------- | ----------------------------------------------------------------------------------------- | ----------------------------- |
| App Store   | `apps/native/store/app-store/screenshots/<en-US\|pt-PT>/iphone-6.9/NN-screen.png`         | 1320×2868 (iPhone 17 Pro Max) |
| Google Play | `apps/native/store/play/<en-US\|pt-PT>/images/phoneScreenshots/N.png` (fastlane `supply`) | 1080×2400 (Pixel 7 emulator)  |

Regenerate them with `bun run e2e:ios -- --store` (on an iPhone Pro Max
simulator) and `bun run e2e:android -- --store`; see
[Mobile end-to-end tests](mobile/e2e.md#store-screenshots-307). They are plain
app screenshots: no captions or device frames yet. `[CONFIRM]` whether to add
captions in the Bloom look before submitting.

The app is iPhone only (`ios.supportsTablet` is `false` in `app.json`, the
owner's decision), so App Store Connect asks for no iPad screenshots.

**Play feature graphic**: `apps/native/store/play/<en-US|pt-PT>/images/featureGraphic.png`,
1024×500 PNG without alpha: the Bloom mark on Bloom's paper, the app name in
Fraunces and the locale's short description in Figtree. Regenerate it with
`cd apps/native && bun scripts/render-feature-graphic.ts` (needs ImageMagick 7,
`brew install imagemagick`) after changing the mark, the colours or the short
description.

| Store       | Required                                                                                                                                 |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| App Store   | iPhone 6.9" (1320×2868 or 1290×2796), 3–10 per locale (no iPad: `supportsTablet` is off)                                                 |
| Google Play | Phone screenshots, 2–8, 16:9 or 9:16, 320–3840 px per side; feature graphic 1024×500 PNG/JPEG; app icon 512×512 (from `render-icons.ts`) |

## Privacy answers

These describe the app connected to **OpenValens Cloud**. When someone connects
the app to their own server, that server's operator collects the data, not us.
Both forms only ask about what we collect. The source is the data map in
`docs/legal/data-map.md` (#300). If either changes, update the other.

### Data the app sends to Cloud

| Data                                                                                                                                                                                                                                                                  | Required? | Purpose           | Linked to the person |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ----------------- | -------------------- |
| Email address                                                                                                                                                                                                                                                         | Yes       | Account, sign-in  | Yes                  |
| Name                                                                                                                                                                                                                                                                  | No        | Account           | Yes                  |
| User ID (account id; Google/Apple subject id when signing in with them)                                                                                                                                                                                               | Yes       | Account           | Yes                  |
| Health records: labs, body, vitals, sleep, activity, workouts, nutrition, water, cycle, goals, custom trackers, pain, clinical notes, preventive care with family history                                                                                             | No        | App functionality | Yes                  |
| Apple Health / Health Connect: steps, heart rate, resting heart rate, heart rate variability, blood oxygen, respiratory rate, sleep, weight, body fat, active energy, distance, workouts; mindfulness sessions and (iOS) State of Mind for a tracker the person links | No        | App functionality | Yes                  |
| Progress photos (added on the web, shown in the app)                                                                                                                                                                                                                  | No        | App functionality | Yes                  |
| Notes and AI assistant conversations                                                                                                                                                                                                                                  | No        | App functionality | Yes                  |
| Push token                                                                                                                                                                                                                                                            | No        | Notifications     | Yes                  |
| Crash reports (Sentry, scrubbed of health data, only if `EXPO_PUBLIC_SENTRY_DSN` is set in the store build)                                                                                                                                                           | Yes       | App functionality | No                   |
| Product interaction: usage analytics, on unless turned off (Settings › Share usage analytics), sent by the server to PostHog EU with a stable pseudonymous id                                                                                                         | Yes       | Analytics         | No                   |

Not collected: location, contacts, browsing or search history, advertising
identifiers, audio, purchases. Camera frames used for barcode scanning are not
kept.

Usage analytics is on in Cloud unless the person turns it off, and carries a
stable id our server can trace back to the account, so it is declared on both
forms: Apple **Usage Data › Product Interaction** (Analytics, **linked**, no
tracking) and Google **App activity › App interactions** (optional, Analytics).

### Apple: App Store Connect › App Privacy

- **Do you or your third-party partners collect data from this app?** Yes.
- **Tracking:** No. Nothing is used for tracking or advertising.

| Apple category   | Data type           | Purpose           | Linked to user | Tracking |
| ---------------- | ------------------- | ----------------- | -------------- | -------- |
| Contact Info     | Email Address       | App Functionality | Yes            | No       |
| Contact Info     | Name                | App Functionality | Yes            | No       |
| Health & Fitness | Health              | App Functionality | Yes            | No       |
| Health & Fitness | Fitness             | App Functionality | Yes            | No       |
| User Content     | Photos or Videos    | App Functionality | Yes            | No       |
| User Content     | Other User Content  | App Functionality | Yes            | No       |
| Identifiers      | User ID             | App Functionality | Yes            | No       |
| Diagnostics      | Crash Data          | App Functionality | No             | No       |
| Usage Data       | Product Interaction | Analytics         | Yes            | No       |

`[CONFIRM]` **Sensitive Info:** nutrition declarations include "pregnant or
breastfeeding", and preventive care keeps family history. Apple lists
pregnancy information and genetic information under Sensitive Info, so
declare **Sensitive Info (App Functionality, linked)** as well. Declaring too
much is safe; declaring too little is a rejection risk.

Apple does not list push tokens as a data type, so they are not declared.

### Google: Play Console › App content › Data safety

- **Does your app collect or share any of the required user data types?** Yes.
- **Is all of the user data collected by your app encrypted in transit?** Yes (HTTPS only).
- **Do you provide a way for users to request that their data is deleted?**
  Yes, in the app (Settings › Delete account), on the web (Settings › Delete
  account and all data) and by email; explained at
  `https://openvalens.com/support#delete-account`.
- **Shared:** none. Hosting, email, error reporting, push delivery, the
  optional AI provider and the optional analytics provider (PostHog) are
  service providers acting for us, which Google does
  not count as sharing. Nothing is sold.
- **Connected AI apps (#518):** a person can connect an AI app of their own
  choice (OAuth or a personal key, set up on the web), which then reads their
  records, Health Connect data included. Answer **Health and fitness: Health
  info and Fitness info: Collected, for App functionality; Shared: No**. Play
  does not count a transfer as sharing when it is made by a "user-initiated
  action" or "based on prominent disclosure and user consent", and every
  connection is both: the person starts it, and the consent screen names the
  app, says it is a third party that can be an AI service under its own
  terms, lists the scopes and the Health Connect data they reach, and needs an
  unticked checkbox before Connect or Create key works. The mobile Settings ›
  Connected AI apps screen repeats that disclosure above the list. Declaring
  **Shared: Yes** (Health info and Fitness info, App functionality) is the
  conservative alternative if Play's reviewer objects.

| Google category          | Data type                        | Collected | Optional | Purpose            | Processed ephemerally |
| ------------------------ | -------------------------------- | --------- | -------- | ------------------ | --------------------- |
| Personal info            | Email address                    | Yes       | No       | Account management | No                    |
| Personal info            | Name                             | Yes       | Yes      | Account management | No                    |
| Personal info            | User IDs                         | Yes       | No       | Account management | No                    |
| Health and fitness       | Health info                      | Yes       | Yes      | App functionality  | No                    |
| Health and fitness       | Fitness info                     | Yes       | Yes      | App functionality  | No                    |
| Photos and videos        | Photos                           | Yes       | Yes      | App functionality  | No                    |
| App activity             | Other user-generated content     | Yes       | Yes      | App functionality  | No                    |
| App info and performance | Crash logs                       | Yes       | No       | App functionality  | No                    |
| App activity             | App interactions                 | Yes       | Yes      | Analytics          | No                    |
| Device or other IDs      | Device or other IDs (push token) | Yes       | Yes      | App functionality  | No                    |

### Google: Health Connect permissions declaration

Play Console › App content › Health apps asks why each permission is needed.
The app only reads, never writes.

| Permission                       | Justification                                                                                                                                                                                                                 |
| -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `READ_STEPS`                     | Shows daily steps in the person's activity history. If the person connects an AI app themselves and ticks the consent that names it, that app can read it too (#518).                                                         |
| `READ_HEART_RATE`                | Shows heart rate readings in the person's vitals history. If the person connects an AI app themselves and ticks the consent that names it, that app can read it too (#518).                                                   |
| `READ_SLEEP`                     | Shows sleep sessions and stages in the person's sleep history. If the person connects an AI app themselves and ticks the consent that names it, that app can read it too (#518).                                              |
| `READ_WEIGHT`                    | Adds weight measurements to the person's body record. If the person connects an AI app themselves and ticks the consent that names it, that app can read it too (#518).                                                       |
| `READ_BODY_FAT`                  | Adds body fat measurements to the person's body record. If the person connects an AI app themselves and ticks the consent that names it, that app can read it too (#518).                                                     |
| `READ_ACTIVE_CALORIES_BURNED`    | Shows active energy in the person's activity history. If the person connects an AI app themselves and ticks the consent that names it, that app can read it too (#518).                                                       |
| `READ_DISTANCE`                  | Shows walking and running distance in the person's activity history. If the person connects an AI app themselves and ticks the consent that names it, that app can read it too (#518).                                        |
| `READ_EXERCISE`                  | Imports workouts recorded by other apps into the person's workout log. If the person connects an AI app themselves and ticks the consent that names it, that app can read it too (#518).                                      |
| `READ_MINDFULNESS`               | Imports mindfulness sessions into a meditation tracker, only after the person links one (experimental API). If the person connects an AI app themselves and ticks the consent that names it, that app can read it too (#518). |
| `READ_HEART_RATE_VARIABILITY`    | Shows heart rate variability (RMSSD) in the person's vitals history (#655). If the person connects an AI app themselves and ticks the consent that names it, that app can read it too (#518).                                 |
| `READ_OXYGEN_SATURATION`         | Shows blood oxygen (SpO₂) readings in the person's vitals history (#655). If the person connects an AI app themselves and ticks the consent that names it, that app can read it too (#518).                                   |
| `READ_RESTING_HEART_RATE`        | Shows resting heart rate in the person's vitals history (#655). If the person connects an AI app themselves and ticks the consent that names it, that app can read it too (#518).                                             |
| `READ_RESPIRATORY_RATE`          | Shows breathing rate in the person's vitals history (#655). If the person connects an AI app themselves and ticks the consent that names it, that app can read it too (#518).                                                 |
| `READ_HEALTH_DATA_IN_BACKGROUND` | Keeps the record up to date when the app is closed. The person turns sync on and can turn it off in Settings.                                                                                                                 |
| `READ_HEALTH_DATA_HISTORY`       | Imports data from before the app was installed, so the person's history is complete from the start.                                                                                                                           |

Pick **Health and fitness** as the app category. The intended-purpose
statement in the description answers Play's question about medical
functionality: the app is not a medical device.

#### `READ_MINDFULNESS` (1.2.0, #452)

Phone feeds for custom trackers (PR #498) add
`android.permission.health.READ_MINDFULNESS`. Add it to the declaration in the
same Play Console form before the 1.2.0 Android build goes to review; Play
rejects a build that asks for an undeclared Health Connect permission. The
answers for the form:

| Field                                | Answer                                                                                                                                                                                                                                                                                                                                                                                                     |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Permission                           | Mindfulness (read), `android.permission.health.READ_MINDFULNESS`                                                                                                                                                                                                                                                                                                                                           |
| Why the app needs it                 | OpenValens lets people create their own trackers, such as a Meditation tracker that records minutes. A person can link such a tracker to Health Connect. The app then reads the person's mindfulness sessions (start, end and length) recorded by other apps and adds each one as an entry in that tracker, so the time appears in the person's own record next to their other entries.                    |
| When the app asks                    | Only when the person opens a tracker's settings and taps "Link to this tracker" under "From your phone". The app does not ask at sign-in or during setup.                                                                                                                                                                                                                                                  |
| Read or write                        | Read only. The app never writes to Health Connect.                                                                                                                                                                                                                                                                                                                                                         |
| How the person stops it              | "Unlink" in the same place stops imports at once; entries already imported stay until the person deletes them. The permission can also be revoked in Health Connect.                                                                                                                                                                                                                                       |
| Use of the data                      | Shown only to the person (and to members of their workspace if they share the tracker). Not used for advertising, not sold, not used to build profiles. Sent only to the server the person chose (OpenValens Cloud or their own). Not shared with third parties, except an AI app the person connects themselves after a consent screen that names the app and the Health Connect data it can read (#518). |
| Core functionality                   | Custom trackers are a core feature of the app's record-keeping; the mindfulness feed fills one of them.                                                                                                                                                                                                                                                                                                    |
| Video (Play asks for one per change) | Record on a device with Health Connect: Trackers → create "Meditation" → open it → Settings → "From your phone" → "Link to this tracker" → Health Connect asks for Mindfulness → Allow → "Import now" → the session appears with "from Health Connect". Then "Unlink".                                                                                                                                     |

`[CONFIRM]` the use-case category Play offers for mindfulness in the form
(wellness or mindfulness tracking). The intended-purpose statement still
answers the medical-functionality question.

Before submitting, the privacy policy must name the new data type, because
Play checks it against the declaration. Privacy version `2026-11-14`
(`apps/site/src/pages/privacy.astro`, `docs/legal/privacy.md`,
`docs/legal/data-map.md`) names mindfulness sessions (Mindful Minutes in Apple
Health, mindfulness sessions in Health Connect) and, on iOS 18 or later, State
of Mind daily moods, read only for a tracker the person links. Publish it
before the 1.2.0 Android build goes to review. The Data safety and App
Privacy answers do not change:
both already declare health and fitness data, collected, linked to the person,
for app functionality.

#### Vitals: HRV, blood oxygen, resting heart rate, breathing rate (#655)

The release after 1.3.0 adds four Health Connect read permissions to
`app.json`: `READ_HEART_RATE_VARIABILITY`, `READ_OXYGEN_SATURATION`,
`READ_RESTING_HEART_RATE` and `READ_RESPIRATORY_RATE`. Declare all four in
the same Play Console form before that Android build goes to review; Play
rejects a build that asks for an undeclared Health Connect permission. The
answers, the same for each:

| Field                                | Answer                                                                                                                                                                                                                                                                                                                                                                                             |
| ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Permissions                          | Heart rate variability, Oxygen saturation, Resting heart rate, Respiratory rate (all read)                                                                                                                                                                                                                                                                                                         |
| Why the app needs it                 | OpenValens keeps the person's own health record. These readings, written to Health Connect by the person's watch or ring, appear on the Vitals screen next to heart rate, with a 30-day trend for each.                                                                                                                                                                                            |
| When the app asks                    | New installs: on the same Health Connect sheet as the other types, when the person taps Continue under Health data (onboarding or Settings). People who connected before: only these four, when they tap the Health Connect row in Settings ("Tap to add the rest"); declining them leaves the other types syncing.                                                                                |
| Read or write                        | Read only. The app never writes to Health Connect.                                                                                                                                                                                                                                                                                                                                                 |
| How the person stops it              | Revoke the permission in Health Connect, or turn the Heart module off in Settings › Modules (stops reading its types). Readings already imported stay until the person deletes them.                                                                                                                                                                                                               |
| Use of the data                      | Shown only to the person (and to members of their workspace their role allows). Not used for advertising, not sold, not used to build profiles. Sent only to the server the person chose (OpenValens Cloud or their own). Not shared with third parties, except an AI app the person connects themselves after a consent screen that names the app and the Health Connect data it can read (#518). |
| Core functionality                   | Vitals are part of the person's health record, a core feature.                                                                                                                                                                                                                                                                                                                                     |
| Video (Play asks for one per change) | Record on a device with Health Connect and a watch's readings: Settings › Health data › Health Connect row ("Tap to add the rest") → Health Connect lists the four new types → Allow → Sync now → Vitals shows HRV, Blood oxygen, Resting heart rate and Respiration tiles.                                                                                                                        |

Before submitting, the privacy policy must name the new data types: the
"Phone health data" paragraph of `apps/site/src/pages/privacy.astro` and
`docs/legal/privacy.md`, under a new version (`docs/legal/data-map.md`
already lists them). The Data safety answers do not change: health and fitness data are
already declared, collected, linked to the person, for app functionality.

### Apple: HealthKit vitals (#655)

The same release reads four more HealthKit quantity types: Heart Rate
Variability (`HKQuantityTypeIdentifierHeartRateVariabilitySDNN`), Blood Oxygen
(`HKQuantityTypeIdentifierOxygenSaturation`), Resting Heart Rate
(`HKQuantityTypeIdentifierRestingHeartRate`) and Respiratory Rate
(`HKQuantityTypeIdentifierRespiratoryRate`). People who connected before see
only these four on the HealthKit sheet, when they tap the Apple Health row in
Settings. `NSHealthShareUsageDescription` ("…to keep your health record up to
date…") already covers them, and the App Privacy answers (Health and Fitness,
collected, linked, not tracking) do not change. Apple's HRV is SDNN; the app
stores and labels it "HRV (SDNN)" and never converts it to RMSSD.

### Apple: HealthKit types for tracker feeds (1.2.0, #452)

PR #498 reads two more HealthKit types, each asked for only when the person
links a tracker: Mindful Minutes (`HKCategoryTypeIdentifierMindfulSession`)
and State of Mind (`HKStateOfMindTypeIdentifier`, iOS 18 and later). `NSHealthShareUsageDescription` in `app.json` names both types, since App
Review checks that the purpose string covers each type the app asks for:
"OpenValens reads your health data from Apple Health to keep your health
record up to date, and to fill the trackers you link, such as mindful minutes
and your daily mood. It's shared with another app only if you connect one
yourself." The last sentence (#518) covers connected AI apps (Review
Guidelines 5.1.1(ii): the purpose string describes every use). No App Privacy
answer changes.

Add to App Review Information › Notes for the 1.2.0 submission:

> New in 1.2.0: custom trackers can be linked to Apple Health. Open Trackers,
> create a Meditation or Mood tracker, open it, then Settings › From your
> phone › Link to this tracker. Only then does the app ask for Mindful
> Minutes (Meditation) or State of Mind (Mood, iOS 18 and later). It only
> reads; it never writes to Apple Health. Each session or daily mood becomes
> an entry in that tracker, shown to the person in their own record. Unlink
> stops it. The data is not used for advertising and is not sold. The new
> home-screen widget (Quick log) only opens the app; it shows no health data
> on iPhone. Bluetooth is used only to connect to a device the person chooses
> to pair.
>
> Connected AI apps: a person can connect an AI app they choose (for example
> Claude or ChatGPT) to their own records, including data synced from Apple
> Health, so the app can answer questions about their own health and
> fitness. The connection is made only by the person, on the web
> (Settings › Connected AI apps, or the app's own sign-in, which opens our
> consent screen). Before anything is shared, the consent screen names the
> app and its host, marks it unverified, lists what it may read in plain
> words and says which Apple Health data that includes, says the app is a
> third party that can be an AI service, that OpenValens has no agreement
> with it and that its own terms and privacy policy apply, that the data is
> only for the person's own health and fitness and never used for
> advertising or sold, and that disconnecting stops new reads but does not
> delete what the app already has. Connect stays disabled until the person
> ticks an unticked box, "I want to send this health data to <app>". The
> iPhone app shows the same disclosure in Settings › Connected AI apps, next
> to the list of connections, where each one can be revoked. Cycle data and
> progress photos are never shared. To test: sign in to the web app with the
> demo account, open Settings › Connected AI apps › Create key, and see the
> disclosure and the disabled Create key button; then open Settings ›
> Connected AI apps in the iPhone app.
