---
title: Export your Garmin data
description: "How to export your Garmin data (2026): the full Garmin account export, single activities as FIT, GPX or TCX, and CSV reports from Garmin Connect."
updated: 2026-12-11
sources:
  - https://support.garmin.com/en-US/?faq=W1TvTPW8JZ6LfJSfK512Q8
  - https://support.garmin.com/en-US/?faq=q22kMdCbU23NUT2Wmspz16
  - https://www.garmin.com/account/datamanagement/
---

# Export your Garmin data

**In short:** the full export lives on Garmin's Account Data Management page:
**Export Your Data → Request Data Export**. Garmin emails you a link to a ZIP
file. It usually takes about 48 hours and can take up to 30 days. For one
activity or a quick summary, the Garmin Connect website downloads a FIT, GPX,
TCX or CSV file straight away.

## Export everything

This is Garmin's full copy of your account.

1. In a web browser, open
   [Garmin Account Data Management](https://www.garmin.com/account/datamanagement/)
   and sign in.
2. Select **Export Your Data**.
3. Select **Request Data Export**.
4. Wait for the email with the download link.

Garmin says links are usually sent within 48 hours, but it can take up to 30
days depending on how much data you have.
([Garmin: How Do I Export Data Out of Garmin Connect?](https://support.garmin.com/en-US/?faq=W1TvTPW8JZ6LfJSfK512Q8))

To find your activities in the ZIP:

1. Open the ZIP.
2. Open the `DI_CONNECT` folder.
3. Open `DI-Connect-Fitness-Uploaded-Files` or `DI-Connect-Uploaded-Files`.
4. Your activities are FIT files.

## Export one activity

On the Garmin Connect website:

1. Sign in to Garmin Connect.
2. Select **Activities**, then **All Activities**.
3. Open the activity.
4. Select the settings gear in the top right.
5. Choose a format. The download starts.

The formats are the original file (usually `.fit`), TCX, GPX, Google Earth
and splits as CSV.

## Export a summary or one day

Also on the Garmin Connect website:

- **All activities as a list:** **Activities → All Activities → Export CSV**.
  Scroll to the bottom of the list first to include every activity. The file
  is a summary, one row per activity.
- **Reports:** **Reports**, pick a category and a period, then **Export**.
  Reports are CSV only.
- **Wellness data for one day:** your profile icon → **Account Settings** →
  **Account information**. Pick a date at the bottom and select **Export**.
  You get that day's original FIT files (steps, sleep, stress, HRV and more)
  in a ZIP.
- **Weight or blood pressure:** **Health Stats → Weight** or **Blood
  Pressure**, pick a date range, then **Export** (CSV).

Garmin's help page describes these steps on the website. It does not describe
an export in the Garmin Connect phone app.

## What's in the file

- **Full export:** Garmin says it covers your profile, fitness activities,
  order history and information from Garmin apps. Activities are FIT files.
- **Activity export:** the original FIT file, or a converted GPX, TCX or CSV.
- **Reports and lists:** CSV summaries, not second-by-second data.

## Your right to a copy (EU and UK)

Garmin's own page for personal data points to the same Account Data
Management site. There you can view, export or delete the data Garmin holds
about you
([Garmin: Accessing your Personal Data](https://support.garmin.com/en-US/?faq=q22kMdCbU23NUT2Wmspz16)).

## Bring it into OpenValens

- **Over Bluetooth.** Many Garmin watches sync straight to the OpenValens app,
  without Garmin's cloud. What syncs depends on the model. Check yours on the
  [supported devices list](https://openvalens.com/devices). It reads what the
  watch sends, not your history in Garmin's cloud.
- **Through your phone.** If Garmin Connect shares data with
  [Apple Health](apple-health.md) or [Health Connect](health-connect.md) on
  your phone, the OpenValens app can read steps, heart rate, sleep, weight and
  workouts from there.
- **The export file.** OpenValens can't import this file yet. That includes
  FIT, GPX, TCX and CSV files and the account ZIP. Keep the ZIP as your own
  backup.

## Sources

Checked on 11 December 2026.

- [Garmin: How Do I Export Data Out of Garmin Connect?](https://support.garmin.com/en-US/?faq=W1TvTPW8JZ6LfJSfK512Q8)
- [Garmin: Accessing your Personal Data from Garmin](https://support.garmin.com/en-US/?faq=q22kMdCbU23NUT2Wmspz16)
