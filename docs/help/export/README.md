---
title: Export your health and fitness data
description: "How to export your data from Garmin, Apple Health, Health Connect, Fitbit, Oura, WHOOP, Withings, Polar, COROS, Suunto, Xiaomi, Zepp and more."
updated: 2026-12-19
sources:
  - https://support.garmin.com/en-US/?faq=W1TvTPW8JZ6LfJSfK512Q8
  - https://support.apple.com/guide/iphone/share-your-health-data-iph5ede58c3d/ios
  - https://support.google.com/android/answer/15323271?hl=en
  - https://support.ouraring.com/hc/en-us/articles/360025441594
  - https://www.whoop.com/us/en/thelocker/access-your-whoop-data-with-new-integrations-data-export-options/
  - https://www.samsung.com/us/support/answer/ANS10001379
  - https://www.zepp.com/privacy-support
  - https://consumer.huawei.com/minisite/cloudservice/health-web/AspiegelGroup/b0/latest/privacy-statement-en-gb.htm
  - https://support.google.com/googlehealth/answer/14236615?hl=en
  - https://support.withings.com/hc/en-us/articles/201491377
  - https://support.polar.com/en/how-to-download-all-your-data-from-polar-flow
  - https://support.coros.com/hc/en-us/articles/25002333092500-Requesting-a-Bulk-Export-of-COROS-Data
  - https://www.suunto.com/Support/faq-articles/suunto-app/what-type-of-files-can-i-export-from-the-suunto-app/
  - https://www.mi.com/ph/support/article/KA-11566/
  - https://support.myfitnesspal.com/hc/en-us/articles/360032273352
  - https://support.cronometer.com/hc/en-us/articles/360018760151
---

# Export your health and fitness data

Every app on this list lets you take a copy of your data. Where the export
lives, what file you get and how long it takes differ a lot. Each guide below
gives the current steps, checked against the company's own help pages in
December 2026 (each guide gives its date), and says honestly what OpenValens
can and can't bring in.

## Pick your app

| App                                 | Where the export lives                     | What you get              | How long                      |
| ----------------------------------- | ------------------------------------------ | ------------------------- | ----------------------------- |
| [Garmin](garmin.md)                 | Garmin Account Data Management (web)       | ZIP with FIT files        | About 48 hours, up to 30 days |
| [Apple Health](apple-health.md)     | Health app on iPhone                       | ZIP with an XML file      | Runs on the phone             |
| [Health Connect](health-connect.md) | Android Settings → Health Connect          | ZIP to your cloud storage | Daily, weekly or monthly      |
| [Oura](oura.md)                     | Oura Membership Hub (web)                  | A download in the Hub     | Up to 10 days                 |
| [WHOOP](whoop.md)                   | WHOOP app → Data Export                    | CSV files by email        | Minutes, up to 24 hours       |
| [Samsung Health](samsung-health.md) | Samsung Health app → Settings              | Files in My Files         | Not stated                    |
| [Zepp (Amazfit)](zepp.md)           | Zepp app → Exercising user rights          | GPX, FIT or CSV files     | Not stated                    |
| [Huawei Health](huawei-health.md)   | HUAWEI ID → Privacy centre                 | A machine-readable copy   | After an identity check       |
| [Fitbit (Google)](fitbit.md)        | Google Takeout, with Google Health         | ZIP archive               | Minutes to a few days         |
| [Withings](withings.md)             | Health Dashboard → Download my data (web)  | CSV files                 | Not stated                    |
| [Polar](polar.md)                   | account.polar.com → Download your data     | A download by email       | Not stated; 2 weeks to save   |
| [COROS](coros.md)                   | Training Hub → Activity List (web)         | FIT or TCX by email       | Not stated                    |
| [Suunto](suunto.md)                 | Suunto app, one workout at a time          | FIT or GPX                | Straight away                 |
| [Xiaomi Mi Fitness](mi-fitness.md)  | Xiaomi account → Manage your data (web)    | Not stated                | Not stated                    |
| [MyFitnessPal](myfitnesspal.md)     | Reports → Export (Premium)                 | ZIP of three CSV files    | By email                      |
| [Cronometer](cronometer.md)         | Account → Account Data → Export Data (web) | CSV                       | Not stated                    |

## What OpenValens can bring in today

OpenValens does not import export files yet. That covers Apple's XML, the
Health Connect ZIP, Garmin FIT files and every vendor CSV. Your data still has
three ways in:

- **From your phone.** The OpenValens app for iPhone and Android reads
  [Apple Health](apple-health.md) and [Health Connect](health-connect.md):
  steps, heart rate, active calories, distance, weight, body fat, sleep and
  workouts. Many watch and ring apps write to those stores, so their data
  arrives this way. Turn it on in the app under **Settings → Health data**.
- **Straight from the device.** Many Garmin and Amazfit watches, Huawei and
  Xiaomi bands, rings, scales and heart-rate straps sync to the OpenValens
  app over Bluetooth, without the maker's cloud. See the
  [supported devices list](https://openvalens.com/devices).
- **From the vendor's cloud.** A server can connect Oura, WHOOP, Polar,
  Withings and Google Health accounts when its operator has turned that
  connection on. Look under **Settings → Integrations → Devices** in the web
  app. See [Wearables](../../wearables.md) for what each one brings in.

Keep the export file anyway. It is your own copy, and it holds more than any
sync does.

## Templates

- [Blood test tracker](../templates/blood-test-tracker.md): a spreadsheet for
  your lab results, with the reference range your lab printed.
- [Doctor visit summary](../templates/doctor-visit-summary.md): a printable
  page to fill in before an appointment.
- [Food diary](../templates/food-diary.md) and
  [food and symptom diary](../templates/food-and-symptom-diary.md): a sheet to
  print, one day per page, or a spreadsheet.
- [Blood pressure log](../templates/blood-pressure-log.md): a week of morning
  and evening readings, with how to measure at home.
- [Body measurement tracker](../templates/body-measurement-tracker.md):
  weight, waist, hips and more, with how to measure.
- [Preventive care checklist](../templates/preventive-care-checklist.md): a
  sheet for your own screening and check-up dates, to fill in from your
  country's list.
- Preventive care checklists for the [United States](../preventive-care/us.md),
  [England](../preventive-care/england.md) and
  [Portugal](../preventive-care/portugal.md).

## Taking your data out of OpenValens

OpenValens has its own exports, all on the **Clinical export** page. It gives
you a printable page or spreadsheets for an appointment, one JSON file for
another health app, and **Download everything**: one ZIP with all your records
and stored attachments. See [Data exports](../../data-export.md).
