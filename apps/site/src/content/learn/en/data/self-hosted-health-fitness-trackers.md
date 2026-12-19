---
title: "Self-hosted health and fitness trackers: the options in 2026"
description: "Self-hosted health and fitness trackers compared as of December 2026: licence, phone apps, device sync, export and latest release, with sources."
updated: 2026-12-19
reviewed: OpenValens team
category: data
translationKey: self-hosted-health-trackers
related:
  - open-source-health-apps
  - open-source-calorie-counters
  - apple-health-alternative-android
sources:
  - title: "SparkyFitness (GitHub)"
    url: https://github.com/CodeWithCJ/SparkyFitness
  - title: "Open Wearables (GitHub)"
    url: https://github.com/the-momentum/open-wearables
  - title: "wger Workout Manager (GitHub)"
    url: https://github.com/wger-project/wger
  - title: "Endurain (GitHub)"
    url: https://github.com/endurain-project/endurain
  - title: "FitTrackee (Codeberg)"
    url: https://codeberg.org/FitTrackee/FitTrackee
  - title: "Ryot (GitHub)"
    url: https://github.com/IgnisDa/ryot
  - title: "Workout Tracker (GitHub)"
    url: https://github.com/jovandeginste/workout-tracker
  - title: "workout.cool (GitHub)"
    url: https://github.com/Snouzy/workout-cool
  - title: "garmin-grafana (GitHub)"
    url: https://github.com/arpanghosh8453/garmin-grafana
  - title: "OpenValens (GitHub)"
    url: https://github.com/nip10/openvalens
faq:
  - q: "Is SparkyFitness open source?"
    a: "Not under an open-source licence. Its licence allows non-commercial use only, and its README calls it source-available, not open source. You can still run it on your own server for yourself."
  - q: "Which self-hosted tracker syncs a Garmin watch?"
    a: "Several, in different ways. Endurain, SparkyFitness and garmin-grafana fetch from your Garmin Connect account. OpenValens syncs many Garmin watches over Bluetooth from its phone app, without the Garmin account. FitTrackee and Workout Tracker take the workout files you upload."
  - q: "Can I self-host Apple Health?"
    a: "Not Apple Health itself, which stays on your iPhone. A self-hosted tracker with an iPhone app can read Apple Health and send the records to your server: OpenValens, SparkyFitness and wger do this, for different data types."
---

A self-hosted health or fitness tracker keeps your records on a server you
run, instead of in a company's cloud. The projects below differ more than the
label suggests: some are workout logs, one is a data layer for developers,
and a few keep a whole health record. This page compares ten of them by
licence, phone apps, device sync, export and latest release, checked on
GitHub and Codeberg on 19 December 2026. OpenValens is one of them, and we
make it, so its row comes from its own code and the others from their
repositories.

## The comparison

| Project                                                             | Licence                          | What it keeps                                                                            | Phone apps                                            | Device and app sync                                                                                             | Export                                   | Latest release       |
| ------------------------------------------------------------------- | -------------------------------- | ---------------------------------------------------------------------------------------- | ----------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | ---------------------------------------- | -------------------- |
| [OpenValens](https://github.com/nip10/openvalens)                   | AGPL-3.0                         | Labs, clinical records, sleep, workouts, meals, body, vitals, cycle, supplements         | iPhone and Android (App Store, Google Play), plus web | Apple Health, Health Connect, and over 300 wearables over Bluetooth                                             | JSON, CSV, printable summary             | v1.2.1, 15 Nov 2026  |
| [SparkyFitness](https://github.com/CodeWithCJ/SparkyFitness)        | Non-commercial, source-available | Food, exercise, water, sleep, fasting, mood, body, cycle, medications                    | iPhone (App Store); Android APK, Play in closed beta  | Apple Health, Health Connect, Garmin, Fitbit, Polar, Oura, Withings and more through their accounts             | CSV (the project's own claim)            | v1.13.2, 30 Nov 2026 |
| [Open Wearables](https://github.com/the-momentum/open-wearables)    | MIT                              | A data layer for developers: activity, sleep, workouts, heart rate, weight               | None in stores; mobile SDKs                           | Garmin, Oura, WHOOP, Polar, Suunto, Strava, Withings and more; Apple Health and Health Connect through its SDKs | REST API, MCP server                     | 0.11.0, 2 Nov 2026   |
| [wger](https://github.com/wger-project/wger)                        | AGPL-3.0                         | Workout routines and logs, nutrition plans and diary, weight, measurements               | iPhone, Android (Play and F-Droid)                    | Body measurements from Apple Health or Health Connect                                                           | Weight CSV, PDFs, REST API               | 2.7, 3 Sep 2026      |
| [Endurain](https://github.com/endurain-project/endurain)            | AGPL-3.0                         | GPS activities, gear, weight, steps, sleep, water, goals                                 | Android (APKs on GitHub)                              | Strava, Garmin Connect, Gadgetbridge; GPX, TCX and FIT upload                                                   | ZIP you can import into another instance | v0.22.3, 17 Dec 2026 |
| [FitTrackee](https://codeberg.org/FitTrackee/FitTrackee)            | AGPL-3.0                         | Outdoor workouts and equipment                                                           | None of its own                                       | No sync of its own; GPX, FIT, KML and TCX upload                                                                | ZIP of JSON and your files               | v1.4.0, 6 Dec 2026   |
| [Ryot](https://github.com/IgnisDa/ryot)                             | GPL-3.0                          | Media, plus workouts and body measurements                                               | Web app you can install (PWA)                         | Imports from Hevy, Strong and openScale                                                                         | JSON                                     | v10.6.0, 24 Nov 2026 |
| [Workout Tracker](https://github.com/jovandeginste/workout-tracker) | MIT                              | GPS and manual workouts, weight, steps, equipment                                        | None found                                            | GPX, TCX and FIT upload; API uploads from apps such as FitoTrack                                                | API                                      | v3.0.1, 15 Dec 2026  |
| [workout.cool](https://github.com/Snouzy/workout-cool)              | MIT                              | Workout plans, an exercise library and progress                                          | None mentioned                                        | None found                                                                                                      | Not checked                              | v1.3.3, 10 Dec 2026  |
| [garmin-grafana](https://github.com/arpanghosh8453/garmin-grafana)  | BSD-3-Clause                     | Garmin heart rate, steps, sleep, stress, Body Battery, activities, as Grafana dashboards | None                                                  | Garmin Connect, by scheduled fetch                                                                              | CSV                                      | v0.6.0, 1 Dec 2026   |

Release dates are from GitHub and Codeberg, as of 19 December 2026. The
OpenValens phone app is on version 1.3.0 in the
[App Store](https://apps.apple.com/app/openvalens/id6829515766) (11 December
2026). Fasten OnPrem, a self-hosted personal health record that often comes up
in these lists, has been archived since July 2026; see our
[Fasten Health comparison](/compare/fasten-health).

## Which one fits what

- **A workout and GPS log.** Endurain, FitTrackee and Workout Tracker are
  built around activities and their routes. Endurain goes furthest, with
  Strava and Garmin Connect sync and health records such as weight and sleep.
  If maps and gear are the point, one of these fits better than a health
  record.
- **Gym training.** wger has routines, logs and a public instance at wger.de,
  with apps on both phones. workout.cool focuses on plans and an exercise
  library.
- **Food and a bit of everything.** SparkyFitness covers the most ground of
  the trackers, with many food databases and vendor-account integrations. Its
  licence allows non-commercial use only, so check that it fits your use.
- **Dashboards of one vendor's data.** garmin-grafana pulls your Garmin
  account into InfluxDB and Grafana. It is a good fit if you already run
  Grafana and want charts, not a diary.
- **Building your own app.** Open Wearables is a data layer with an API and
  an MCP server, not an app for one person's records.
- **Media and workouts in one place.** Ryot keeps a media log and your
  workouts in one app.

## Where OpenValens fits

OpenValens is a personal health record: lab results marker by marker,
clinical records, sleep, workouts, a meal diary, body measurements, vitals,
cycle, supplements and custom trackers, in one record. What it does as of
December 2026, from its code:

- **Install.** One supported install: Docker Compose with a setup script,
  using published images for `amd64` and `arm64`, encrypted backups and
  HTTPS. See [self-hosting](/self-hosting).
- **Phone apps from the stores.** The same iPhone and Android apps sign in
  to your server or to OpenValens Cloud. They read Apple Health and Health
  Connect, and sync many [Garmin](/devices/garmin), Amazfit, Huawei, Xiaomi
  and other devices straight over Bluetooth, without the maker's cloud. The
  [device list](/devices) shows each model's status.
- **Optional vendor accounts.** Oura, WHOOP, Polar, Withings and Google
  Health can connect through a developer app you register with each vendor.
  The phone path needs none of them.
- **Export.** Everything as JSON or CSV, or a printable summary.
- **What it is not.** It has no GPS maps or route analysis, and no social
  feed. If those matter most, Endurain or FitTrackee fit better.

Self-hosting is free. If you'd rather not run a server, OpenValens Cloud runs
the same code in the EU for €7.99 a month or €69 a year after a 30-day trial.
For the phone side, see [open-source health apps](/learn/data/open-source-health-apps-android-iphone).
