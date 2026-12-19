---
title: "Open-source calorie counters: MyFitnessPal alternatives"
description: "Open-source calorie counters compared as of December 2026: platforms, food databases, barcode scanning, export and accounts, with sources."
updated: 2026-12-19
reviewed: OpenValens team
category: data
translationKey: open-source-calorie-counters
related:
  - open-source-health-apps
  - self-hosted-health-trackers
  - supplement-tracker-apps
sources:
  - title: "OpenNutriTracker (GitHub)"
    url: https://github.com/simonoppowa/OpenNutriTracker
  - title: "App Store: OpenNutriTracker"
    url: https://apps.apple.com/us/app/opennutritracker/id6451490901
  - title: "Waistline (GitHub)"
    url: https://github.com/davidhealey/waistline
  - title: "F-Droid: Waistline"
    url: https://f-droid.org/packages/com.waist.line/
  - title: "Energize (Codeberg)"
    url: https://codeberg.org/epinez/Energize
  - title: "F-Droid: Energize"
    url: https://f-droid.org/en/packages/com.flasskamp.energize/
  - title: "Food You (GitHub)"
    url: https://github.com/maksimowiczm/FoodYou
  - title: "FitBook (GitHub)"
    url: https://github.com/brandonp2412/FitBook
  - title: "wger Workout Manager (GitHub)"
    url: https://github.com/wger-project/wger
  - title: "SparkyFitness (GitHub)"
    url: https://github.com/CodeWithCJ/SparkyFitness
  - title: "MyFitnessPal Help: How to use the Barcode Scanner"
    url: https://support.myfitnesspal.com/hc/en-us/articles/360032624771-How-to-use-the-Barcode-Scanner
  - title: "MyFitnessPal Help: Export your nutrition, progress and exercise data"
    url: https://support.myfitnesspal.com/hc/en-us/articles/360032273352-Export-your-nutrition-progress-and-exercise-data
  - title: "OpenValens (GitHub)"
    url: https://github.com/nip10/openvalens
faq:
  - q: "Is there an open-source calorie counter for iPhone?"
    a: "Yes. OpenNutriTracker is on the App Store, free and with no account, and OpenValens and wger have iPhone apps too. Most of the others in this list are Android-only."
  - q: "Do open-source calorie counters scan barcodes?"
    a: "Most do, usually by looking the code up in Open Food Facts. MyFitnessPal's help page says barcode scanning has needed a Premium subscription since 1 October 2022."
  - q: "Can I move my MyFitnessPal diary into one of these?"
    a: "Not directly into any app we checked. MyFitnessPal's data export, for Premium and Premium+ members, gives three CSV files you can keep. Our MyFitnessPal comparison covers what they contain."
---

An open-source calorie counter lets you log food without a subscription for
basic features, and most keep your diary on your phone or on your own
server. They differ in where they run, which food databases they search,
and how you get your diary out. This page compares eight of them, checked
on their repositories and stores on 19 December 2026. OpenValens has a meal
diary and is in the list; we make it.

## The comparison

| App                                                                 | Licence                          | Platforms                            | Food data                                                          | Barcode     | Export                       | Account                 | Latest release       |
| ------------------------------------------------------------------- | -------------------------------- | ------------------------------------ | ------------------------------------------------------------------ | ----------- | ---------------------------- | ----------------------- | -------------------- |
| [OpenNutriTracker](https://github.com/simonoppowa/OpenNutriTracker) | GPL-3.0                          | iPhone (App Store), Android (Play)   | Open Food Facts, USDA FoodData Central, German BLS                 | Yes         | JSON, CSV                    | None                    | v2.7.0, 9 Nov 2026   |
| [Waistline](https://github.com/davidhealey/waistline)               | GPL-3.0                          | Android (F-Droid, Play)              | Open Food Facts; USDA as an option; your own foods                 | Yes         | JSON backup, diary CSV       | None                    | 3.11.1, 15 Aug 2026  |
| [Energize](https://codeberg.org/epinez/Energize)                    | AGPL-3.0                         | Android (F-Droid, IzzyOnDroid)       | Open Food Facts, USDA, Swiss food database                         | Yes         | Encrypted backup             | None found              | v0.15.0, 17 Oct 2026 |
| [Food You](https://github.com/maksimowiczm/FoodYou)                 | GPL-3.0                          | Android (F-Droid)                    | Open Food Facts, USDA, Swiss food database                         | Not checked | Not checked                  | None                    | 3.4.9, 27 Jun 2026   |
| [FitBook](https://github.com/brandonp2412/FitBook)                  | MIT                              | Android (F-Droid, Play)              | About 7,000 bundled foods, plus Open Food Facts                    | Yes         | Not checked                  | None stated             | 2.1.4, 14 Dec 2026   |
| [wger](https://github.com/wger-project/wger)                        | AGPL-3.0                         | Web, iPhone, Android                 | Open Food Facts                                                    | Yes         | Nutrition plan PDF, REST API | On its server           | 2.7, 3 Sep 2026      |
| [SparkyFitness](https://github.com/CodeWithCJ/SparkyFitness)        | Non-commercial, source-available | Self-hosted web, iPhone, Android APK | 13 providers, including Open Food Facts and USDA                   | Yes         | CSV (the project's claim)    | On its server           | v1.13.2, 30 Nov 2026 |
| [OpenValens](https://github.com/nip10/openvalens)                   | AGPL-3.0                         | Web, iPhone, Android                 | USDA FoodData Central, Open Food Facts, your own foods and recipes | Yes         | JSON, CSV                    | On your server or Cloud | v1.2.1, 15 Nov 2026  |

"None" means the project says no account is needed. Release dates are from
GitHub, Codeberg and F-Droid, as of 19 December 2026; the OpenValens phone
app is on 1.3.0 in the App Store.

## How they differ

- **On iPhone**, OpenNutriTracker is the one standalone, no-account app in
  this list. wger and OpenValens have iPhone apps, but both sign in to a
  server.
- **On Android**, Waistline, Energize, Food You and FitBook keep everything
  on the phone. Waistline has the plainest export: a full JSON backup and a
  CSV of the diary.
- **Food data** comes mostly from Open Food Facts, a crowd-sourced database
  of packaged foods, and USDA FoodData Central. If you want curated lab-analysed data with many micronutrients,
  a closed app such as Cronometer may fit better; see our
  [Cronometer comparison](/compare/cronometer).
- **Barcode scanning** works in most of them. In MyFitnessPal it needs
  Premium, according to
  [its help page](https://support.myfitnesspal.com/hc/en-us/articles/360032624771-How-to-use-the-Barcode-Scanner).

## Where OpenValens fits

The OpenValens meal diary is part of a whole health record, so it fits if
you want food next to your weight, workouts, sleep and lab results, rather
than a calorie app on its own. As of December 2026:

- It searches the USDA FoodData Central and Open Food Facts catalogs your
  server imports, plus your own foods and recipes.
- It scans barcodes with the phone camera, and on the web where the browser
  supports it, with a typed code as a fallback.
- It shows daily totals and micronutrients, with optional targets, and a
  mode that hides the numbers if you'd rather not see them.
- The phone app logs offline and syncs later.
- It needs an account, on OpenValens Cloud or your own server, and exports
  your diary as JSON or CSV.

If all you want is a private calorie counter on one phone, OpenNutriTracker
or Waistline is simpler. For the closed apps people move from, see the
[MyFitnessPal comparison](/compare/myfitnesspal).
