---
title: "Open-source health apps for Android and iPhone"
description: "Open-source health apps compared as of December 2026: which run on iPhone, which only on Android, their licences, accounts, export and latest release."
updated: 2026-12-19
reviewed: OpenValens team
category: data
translationKey: open-source-health-apps
related:
  - self-hosted-health-trackers
  - open-source-calorie-counters
  - gadgetbridge-iphone
  - supplement-tracker-apps
sources:
  - title: "Gadgetbridge (Codeberg)"
    url: https://codeberg.org/Freeyourgadget/Gadgetbridge
  - title: "F-Droid: Gadgetbridge"
    url: https://f-droid.org/en/packages/nodomain.freeyourgadget.gadgetbridge/
  - title: "drip, the open-source cycle tracking app"
    url: https://dripapp.org/
  - title: "drip (GitLab)"
    url: https://gitlab.com/bloodyhealth/drip
  - title: "Mensinator (GitHub)"
    url: https://github.com/EmmaTellblom/Mensinator
  - title: "OpenNutriTracker (GitHub)"
    url: https://github.com/simonoppowa/OpenNutriTracker
  - title: "App Store: OpenNutriTracker"
    url: https://apps.apple.com/us/app/opennutritracker/id6451490901
  - title: "openScale (GitHub)"
    url: https://github.com/oliexdev/openScale
  - title: "OpenTracks (Codeberg)"
    url: https://codeberg.org/OpenTracksApp/OpenTracks
  - title: "FitoTrack (Codeberg)"
    url: https://codeberg.org/jannis/FitoTrack
  - title: "MedTimer (GitHub)"
    url: https://github.com/Futsch1/medTimer
  - title: "InfiniLink (GitHub)"
    url: https://github.com/InfiniTimeOrg/InfiniLink
  - title: "Medito (GitHub)"
    url: https://github.com/meditohq/medito-app
  - title: "LoopDocs"
    url: https://loopkit.github.io/loopdocs/
  - title: "OpenValens (GitHub)"
    url: https://github.com/nip10/openvalens
faq:
  - q: "Is there an open-source Apple Health?"
    a: "Not as a replacement for the Health app itself, which is part of iOS. Open-source apps on iPhone cover parts of it: drip for cycles, OpenNutriTracker for food, Medito for meditation, and OpenValens for a whole record that reads Apple Health and keeps a copy on a server you choose."
  - q: "Why are most open-source health apps Android-only?"
    a: "Android lets people install apps from F-Droid or as APK files. An App Store app needs an Apple developer account and Apple's review. Several projects in this list ship only on F-Droid or GitHub for that reason."
  - q: "Do these apps need an account?"
    a: "Most don't. Gadgetbridge, Mensinator, OpenNutriTracker, openScale and MedTimer say they work without one and keep data on the phone. OpenValens needs an account on the server you use, because its point is a record shared across your phone and the web."
---

"Open-source health app" covers small, single-purpose apps more than
all-in-one ones. On Android there are many, mostly on F-Droid. On iPhone
there are a handful, because the App Store needs an Apple developer account
and review. This page lists the ones we could verify, with where each runs,
whether it needs an account, how you get your data out, and its latest
release as of 19 December 2026. OpenValens is in the list, and we make it.

## The comparison

| App                                                                 | What it does                                               | Licence    | iPhone                                       | Android              | Account                      | Export                         | Latest release               |
| ------------------------------------------------------------------- | ---------------------------------------------------------- | ---------- | -------------------------------------------- | -------------------- | ---------------------------- | ------------------------------ | ---------------------------- |
| [Gadgetbridge](https://codeberg.org/Freeyourgadget/Gadgetbridge)    | Uses Bluetooth watches and bands without the maker's app   | AGPL-3.0   | No                                           | F-Droid              | None                         | ZIP backup, database, GPX, FIT | 2026.11.1, 7 Nov             |
| [drip](https://dripapp.org/)                                        | Menstrual cycle tracking, data stays on the device         | GPL-3.0    | App Store                                    | F-Droid, Google Play | Not stated                   | Import and export in settings  | 1.2610.24 (App Store), 6 Nov |
| [Mensinator](https://github.com/EmmaTellblom/Mensinator)            | Period tracking with custom symptoms                       | MIT        | No                                           | F-Droid, Google Play | None                         | Export and import for backups  | v2.1, 28 Jul                 |
| [OpenNutriTracker](https://github.com/simonoppowa/OpenNutriTracker) | Calorie and food diary                                     | GPL-3.0    | App Store                                    | Google Play          | None                         | JSON, CSV                      | v2.7.0, 9 Nov                |
| [openScale](https://github.com/oliexdev/openScale)                  | Weight and body measurements, with Bluetooth scales        | GPL-3.0    | No                                           | F-Droid, Google Play | None                         | CSV                            | v3.1.5, 12 Dec               |
| [OpenTracks](https://codeberg.org/OpenTracksApp/OpenTracks)         | GPS sport tracking                                         | Apache-2.0 | No                                           | F-Droid, Google Play | Not stated                   | GPX, KML, KMZ                  | v4.29.1, 13 Dec              |
| [FitoTrack](https://codeberg.org/jannis/FitoTrack)                  | Workout logging, ad-free                                   | GPL-3.0    | No                                           | F-Droid, Google Play | Not stated                   | Workout export, GPX import     | v16.3, 22 Aug                |
| [MedTimer](https://github.com/Futsch1/medTimer)                     | Medication reminders and a dose log, offline               | MIT        | No                                           | F-Droid, Google Play | None                         | CSV, JSON backup               | v1.26.11, 19 Dec             |
| [Medito](https://github.com/meditohq/medito-app)                    | Free meditation, no sign-up                                | AGPL-3.0   | App Store                                    | Google Play          | None                         | Not checked                    | 2612.5.0 (App Store), 6 Dec  |
| [InfiniLink](https://github.com/InfiniTimeOrg/InfiniLink)           | iPhone companion for the PineTime watch                    | GPL-3.0    | App Store (1.0.2, 2022), newer on TestFlight | No                   | Not stated                   | GPX for workouts; Apple Health | No dated release             |
| [OpenValens](https://github.com/nip10/openvalens)                   | A whole health record: labs, sleep, workouts, food, vitals | AGPL-3.0   | App Store                                    | Google Play          | Yes, on your server or Cloud | JSON, CSV, printable summary   | 1.3.0 (App Store), 11 Dec    |

All dates are 2026, from each project's repository, F-Droid or the App
Store, checked on 19 December 2026. "Not stated" means the project's pages
we read don't say.

## On iPhone

Four open-source apps in this list are on the App Store: drip, OpenNutriTracker,
Medito and OpenValens. InfiniLink is too, but its App Store build dates from
2022 and newer builds go through TestFlight. Gadgetbridge has no iPhone
version; our guide to [Gadgetbridge for iPhone](/learn/devices/gadgetbridge-iphone)
covers what to use instead.

## On Android

Android has more, because F-Droid distributes open-source apps without the
Play Store. Gadgetbridge talks to many watches and bands
over Bluetooth, with no account, and can write to Health Connect. For a
single job, a small app often fits better than a big one: Mensinator or drip
for cycles, openScale for a scale, OpenTracks or FitoTrack for GPS workouts,
MedTimer for medication reminders.

## Diabetes projects

Some open-source projects work with glucose sensors and insulin pumps:
Nightscout, xDrip+, AAPS and Loop. They are built and run by their
communities, several must be built from source by the person using them, and
Loop's own documentation says it is not approved for therapy. They are
outside the scope of this page; read each project's documentation and talk
to your care team.

## Where OpenValens fits

The apps above each do one thing and mostly keep it on one phone. OpenValens
does the opposite: one record across iPhone, Android and the web, on a server
you choose (OpenValens Cloud in the EU, or your own). What that means, as of
December 2026:

- It reads Apple Health and Health Connect, and syncs over 300 Bluetooth
  wearables, many of them through protocol work ported from Gadgetbridge. See
  the [device list](/devices).
- It keeps lab results, clinical records, sleep, workouts, a meal diary,
  body measurements, vitals, cycle and supplements in one place.
- It needs an account, on Cloud or on your own server, and exports
  everything as JSON or CSV.
- It isn't small: if you only want a period or calorie app that never leaves
  your phone, drip, Mensinator or OpenNutriTracker fit that better.

To run it yourself, see [self-hosted health trackers](/learn/data/self-hosted-health-fitness-trackers)
and [self-hosting](/self-hosting).
