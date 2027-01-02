---
title: "Supplement tracker apps: the options compared"
description: "Apps that log the supplements you take, compared as of December 2026: Apple Health, Medisafe, MyTherapy, Cronometer, Bearable, MedTimer and OpenValens."
updated: 2026-12-19
reviewed: OpenValens team
category: data
translationKey: supplement-tracker-apps
related:
  - open-source-calorie-counters
  - open-source-health-apps
  - self-hosted-health-trackers
sources:
  - title: "Apple: Track your medications in Health on iPhone"
    url: https://support.apple.com/guide/iphone/track-your-medications-iph811670c81/ios
  - title: "Google Play: Medisafe Pill & Med Reminder"
    url: https://play.google.com/store/apps/details?id=com.medisafe.android.client
  - title: "App Store: Medisafe"
    url: https://apps.apple.com/us/app/medisafe-pill-med-reminder/id573916946
  - title: "MyTherapy"
    url: https://www.mytherapyapp.com/
  - title: "Google Play: MyTherapy"
    url: https://play.google.com/store/apps/details?id=eu.smartpatient.mytherapy
  - title: "Cronometer Help: How do I log my medications and supplements in Cronometer?"
    url: https://support.cronometer.com/hc/en-us/articles/55986548740756-How-do-I-log-my-medications-and-supplements-in-Cronometer
  - title: "Cronometer: Gold"
    url: https://cronometer.com/gold/
  - title: "Bearable: Pricing"
    url: https://bearable.app/pricing
  - title: "App Store: Bearable"
    url: https://apps.apple.com/us/app/bearable-symptom-tracker/id1482581097
  - title: "App Store: SuppCo"
    url: https://apps.apple.com/us/app/suppco/id6504838951
  - title: "MedTimer (GitHub)"
    url: https://github.com/Futsch1/medTimer
  - title: "F-Droid: MedTimer"
    url: https://f-droid.org/en/packages/com.futsch1.medtimer/
faq:
  - q: "Can Apple Health track supplements?"
    a: "Yes. Apple's guide says the Health app's Medications feature tracks the medications, vitamins and supplements you take, with reminders and a log, and can export the list as a PDF."
  - q: "Is there an open-source supplement tracker?"
    a: "We found none built only for supplements. MedTimer is an open-source medication reminder for Android that works for supplements too, and OpenValens, which is open source, has a supplements section with schedules and an intake log."
  - q: "Does OpenValens remind me to take my supplements?"
    a: "It can send one daily reminder of your active supplements by email, which you turn on in your notification settings, or by Telegram where the server has a bot set up. It doesn't send a separate phone notification for each dose."
---

Most supplement tracker apps are medication reminders that also accept
vitamins and supplements. A few are food diaries where a supplement is
logged like a food, which adds its nutrients to the day. Which kind fits
depends on whether you want a reminder at the right time, or a record of
what you took next to the rest of your health data. This page compares the
options we could verify on their own pages and store listings, as of 19
December 2026. OpenValens is one of them, and we make it.

## The comparison

| App                                                                                                                                     | Platforms               | Price (as stated)                                                                                                 | Supplements                                                   | Reminders                                 | Export                          |
| --------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- | ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- | ----------------------------------------- | ------------------------------- |
| [Apple Health, Medications](https://support.apple.com/guide/iphone/track-your-medications-iph811670c81/ios)                             | iPhone                  | Built in                                                                                                          | "Medications, vitamins, and supplements"                      | Yes, with a follow-up after a missed dose | PDF of the list                 |
| [Medisafe](https://play.google.com/store/apps/details?id=com.medisafe.android.client)                                                   | iPhone, Android         | Free in the US, with an optional Premium subscription                                                             | "Medications, vitamins and supplements", including as needed  | Yes, and refill reminders                 | PDF progress report             |
| [MyTherapy](https://www.mytherapyapp.com/)                                                                                              | iPhone, Android         | "Free to use"                                                                                                     | "Medication, supplements, or vitamins"                        | Yes                                       | A health report for your doctor |
| [Cronometer](https://support.cronometer.com/hc/en-us/articles/55986548740756-How-do-I-log-my-medications-and-supplements-in-Cronometer) | Web, iPhone, Android    | Free basic tier; Gold from US$4.99 a month billed yearly                                                          | Logged in the diary "the same way you would add a food"       | Logging reminders, not per dose           | CSV                             |
| [Bearable](https://bearable.app/pricing)                                                                                                | iPhone, Android         | Mostly free; optional US$34.99 a year or US$6.99 a month                                                          | Logged alongside medication, for before-and-after comparisons | Yes                                       | Export "at any time"            |
| [SuppCo](https://apps.apple.com/us/app/suppco/id6504838951)                                                                             | iPhone                  | Free to download; in-app prices not checked                                                                       | Built for "your daily supplement & vitamin regimen"           | Daily reminders                           | Not checked                     |
| [MedTimer](https://github.com/Futsch1/medTimer) (open source, MIT)                                                                      | Android (F-Droid, Play) | Free, no ads                                                                                                      | Medications and pills; works for supplements too              | Yes, with flexible intervals              | CSV, JSON backup                |
| [OpenValens](/#pricing) (open source, AGPL-3.0)                                                                                         | Web, iPhone, Android    | Cloud {{cloud-price}} after 30 days free. [Self-hosting](/self-hosting) has no software fee. Hosting costs extra. | A supplements section with dose and schedule                  | One daily reminder by email or Telegram   | JSON, CSV, printable summary    |

The quotes are each app's own words, from the pages in the sources list.
Prices are the US prices those pages show; check the store for yours.

## Which fits what

- **You want a reminder at each dose.** A medication reminder fits:
  Apple Health's Medications on iPhone, Medisafe or MyTherapy on both
  phones, or MedTimer on Android if you want it open source and offline.
- **You want the nutrients counted.** Cronometer logs a supplement in the
  food diary, so its vitamins and minerals count toward the day's totals.
- **You want to compare before and after.** Bearable is built around
  logging what you take next to symptoms and mood.
- **You want a supplement-only app.** SuppCo is one, on iPhone.

## Where OpenValens fits

OpenValens keeps supplements as part of a whole health record, next to lab
results, sleep, workouts and meals. What its supplements section does as of
December 2026, from its code:

- Each supplement has a name, a dose and a schedule: a time of day, and
  daily or on the weekdays you choose.
- You log each intake, and can correct one later.
- A goal can count the days you took it, out of the last seven.
- One daily reminder lists your active supplements: by email if you turn it
  on, or by Telegram where the server has a bot.
- The phone app's home-screen widget has a button to log a supplement.
- Medications sit on the same page, with their own dose and schedule.
- Everything exports as JSON or CSV.

What it doesn't do: it doesn't send a phone notification for each dose,
and it doesn't count a supplement's nutrients into the meal diary. If you
need either, a medication reminder or Cronometer fits better. For food, see
[open-source calorie counters](/learn/data/open-source-calorie-counters).
