---
title: "Switching from Fitbit to Garmin without losing your history"
description: "Garmin Connect imports Fitbit steps and weight, not sleep or heart rate. What carries over, how to export it, and how to keep one history across both watches."
updated: 2026-12-19
reviewed: OpenValens team
category: data
translationKey: fitbit-to-garmin
related:
  - google-health-app-alternatives
  - apple-watch-to-garmin
  - garmin-to-chatgpt
sources:
  - title: "Garmin Support: Import Data From Fitbit to Garmin Connect"
    url: https://support.garmin.com/en-US/?faq=HfJ4xPchdD3cmZ2qtDpOR8
  - title: "Garmin Support: How to Manually Upload Activities to Garmin Connect"
    url: https://support.garmin.com/en-US/?faq=Ht3ZP52Kju075uKvqTqu99
  - title: "Garmin Support: Sharing Your Garmin Connect Data With Apple Health"
    url: https://support.garmin.com/en-US/?faq=lK5FPB9iPF5PXFkIpFlFPA
  - title: "Garmin Support: Sharing Your Garmin Connect Data With Health Connect"
    url: https://support.garmin.com/en-US/?faq=JToBEy0jfe6pIygark2Ui5
  - title: "Google Health Help: How do I export my Google Health data?"
    url: https://support.google.com/googlehealth/answer/14236615?hl=en
  - title: "Google Health Help: How to move your Fitbit Account to a Google Account"
    url: https://support.google.com/googlehealth/answer/14237024?hl=en
  - title: "Google Health Help: What is Health Connect?"
    url: https://support.google.com/googlehealth/answer/14506680?hl=en
  - title: "Google Health Help: How do I use Apple Health with the Google Health app?"
    url: https://support.google.com/googlehealth/answer/17037331?hl=en
faq:
  - q: "Can I import my Fitbit sleep and step history into Garmin Connect?"
    a: "Steps, yes; sleep, no. Garmin's Fitbit import takes daily totals of steps, distance, calories, active minutes and floors, and weight, BMI and body fat, from CSV files. It doesn't list sleep or heart rate, and it can't process minute-by-minute data."
  - q: "Can I wear the Fitbit and the Garmin at the same time?"
    a: "Yes, but both count steps. In OpenValens, a day with steps from your phone's health store counts those steps for the whole day and keeps the watch's own steps aside, so the same steps are not added twice."
  - q: "Does OpenValens need Garmin Connect?"
    a: "No. Many Garmin watches sync straight to the OpenValens app over Bluetooth, with no Garmin account. You can also keep Garmin Connect and let it share data through Apple Health or Health Connect."
---

Garmin Connect can import part of your Fitbit history, not all of it. As of
December 2026, Garmin's Fitbit import takes **daily totals** of steps,
distance, calories, active minutes and floors, plus **weight, BMI and body
fat**, from CSV files, and GPS workouts as TCX files. It doesn't take **sleep
or heart rate**, and it expects Fitbit's own CSV layout, so files from the
Google Takeout archive your Fitbit data now comes in may need reshaping first.
To keep everything: **export from Google first**, **import what Garmin
accepts** if you want it there, and **keep one combined history somewhere
else** for the rest. This page walks through each step and says plainly what
each one leaves behind.

## What Garmin Connect can import from Fitbit

From Garmin's help pages, checked on 19 December 2026
([Fitbit import](https://support.garmin.com/en-US/?faq=HfJ4xPchdD3cmZ2qtDpOR8),
[manual upload](https://support.garmin.com/en-US/?faq=Ht3ZP52Kju075uKvqTqu99)):

| Fitbit data                                             | Into Garmin Connect                                                       |
| ------------------------------------------------------- | ------------------------------------------------------------------------- |
| Daily steps, distance, calories, active minutes, floors | Yes, from a CSV of daily totals. Active minutes become Intensity Minutes. |
| Weight, BMI, body fat                                   | Yes, from a CSV                                                           |
| GPS workouts                                            | Yes, as TCX files (Garmin Connect also takes FIT and GPX)                 |
| Sleep                                                   | Not listed                                                                |
| Heart rate, including resting heart rate                | Not listed                                                                |
| Minute-by-minute data                                   | No: Garmin says it "cannot be processed"                                  |

Garmin's tips for the CSV import:

- The first line of each file must be **Activities** (for activity data) or
  **Body** (for weight and body fat), on its own, with no commas or quotes.
- Each line must be one day's total, with one date format throughout.
- Dates that already have Garmin data take precedence, and duplicates can
  make the import fail. Import fewer than 10 files at a time; processing can
  take up to 24 hours.

Garmin's steps start from Fitbit's own CSV export. That export was on the
Fitbit website, for accounts that signed in with a Fitbit login, and those
logins stopped working on 19 May 2026
([Google Health Help](https://support.google.com/googlehealth/answer/14237024?hl=en)).
For most people the Google Takeout archive is now the only full export, and
Garmin doesn't describe importing it, so check that a file holds one row per
day and add the header line before you try.

## 1. Export from Google first

1. In [Google Takeout](https://takeout.google.com), keep **Google Health**
   selected and create a ZIP export. A large archive can take up to a few days
   ([Google Health Help](https://support.google.com/googlehealth/answer/14236615?hl=en)).
2. For each GPS workout you want in Garmin Connect, open it in the Google
   Health app's **Fitness** tab, tap **More**, then **Export**, and save the
   TCX file.

The [Fitbit export guide](/export/fitbit) has the full steps. Keep the
Takeout ZIP even after you switch: it is the only complete copy of your
Fitbit years.

## 2. Import into Garmin Connect (optional)

On the Garmin Connect website: select the cloud icon with the up arrow,
**Import Data**, **Browse**, pick the files, then **Import Data**. For CSV
files, choose the units you used on Fitbit; importing again with other units
overwrites the earlier import
([Garmin Support](https://support.garmin.com/en-US/?faq=HfJ4xPchdD3cmZ2qtDpOR8)).
Imported data may show one day off if the file's time zone differs from your
Garmin Connect account's.

## 3. Keep one history across both watches

A personal health record can hold the end of your Fitbit years and the start
of your Garmin ones in the same place. With OpenValens, as of December 2026:

1. **Before you stop wearing the Fitbit,** let the Google Health app write to
   your phone's health store: Health Connect on Android
   ([Google Health Help](https://support.google.com/googlehealth/answer/14506680?hl=en))
   or Apple Health on iPhone
   ([Google Health Help](https://support.google.com/googlehealth/answer/17037331?hl=en)).
   Then install the OpenValens app and allow it to read that store under
   **Settings → Health data**. It reads steps, heart rate, sleep, weight and
   workouts: the last 30 days from Health Connect on its first sync, or the
   whole history of those types in Apple Health.
2. **When the Garmin arrives,** connect it in the OpenValens app under
   **Settings → Devices → Find nearby device**. 157 Garmin models sync over
   Bluetooth on iPhone and 181 on Android, without a Garmin account; the
   [Garmin page](/devices/garmin) lists each one. The watch sends steps, heart
   rate, sleep, HRV, blood oxygen, breathing rate, resting heart rate and
   workouts.
3. **Or keep Garmin Connect too.** Garmin Connect can share steps, heart rate,
   sleep, weight and workouts with Apple Health and with Health Connect, and
   OpenValens reads them from there. Garmin says both transfers are one-way
   ([Apple Health](https://support.garmin.com/en-US/?faq=lK5FPB9iPF5PXFkIpFlFPA),
   [Health Connect](https://support.garmin.com/en-US/?faq=JToBEy0jfe6pIygark2Ui5)).

The record then has your lab results, food and body measurements next to the
data from both watches, and you can export all of it as JSON or CSV.

## Honest limits

- **Your older Fitbit history stays in the Takeout file.** OpenValens can't
  import the Takeout archive or TCX files yet, and Health Connect only gives
  it the last 30 days on the first sync.
- **No Fitbit over Bluetooth.** OpenValens syncs no Fitbit or Pixel Watch
  model directly.
- **Direct Bluetooth sync is experimental.** It runs while the app is open.
  If the watch refuses the connection, close other apps connected to it, such
  as Garmin Connect, and sync again.
- **Garmin's own scores stay in Garmin Connect.** Body Battery and Training
  Readiness don't come into OpenValens.
- **Steps count once.** On days when your phone's health store also sends
  steps, OpenValens counts those for the whole day and keeps the watch's steps
  aside.
