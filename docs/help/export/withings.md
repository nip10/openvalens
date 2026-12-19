---
title: Export your Withings data
description: "How to export your Withings (Health Mate) data in 2026: Download my data on the web, the in-app archive, ECG PDFs, and what OpenValens can read."
updated: 2026-12-19
sources:
  - https://support.withings.com/hc/en-us/articles/201491377
  - https://support.withings.com/hc/en-us/articles/360001391287-Privacy-How-can-I-export-my-data
  - https://support.withings.com/hc/en-us/articles/17091647688465
  - https://support.withings.com/hc/en-us/articles/27322856325905-Partner-Apps-Sharing-data-with-Health-Connect
  - https://media.withings.com/web/legal/legal-pdf/privacy-policy/wo-fr-withings-privacy-policy-20260424.pdf
---

# Export your Withings data

**In short:** the full export lives on the web, in the Withings Health
Dashboard: your avatar → **Settings** → pick the user → **Download my data**.
You get your history as CSV files, which open in any spreadsheet app: weight
and body composition, blood pressure, activity, sleep, temperature and more.
The Withings app (called Health Mate until 2023) can also send you the same
archive by email. Withings doesn't say how long an export takes.

## Export everything on the web

1. In a web browser, open the Withings Health Dashboard at
   `healthmate.withings.com` and sign in.
2. Click your avatar in the top right and choose **Settings**.
3. Select the user whose data you want. One Withings account can hold
   several people.
4. Click **Download my data**. A new page opens where you download the CSV
   archive.

([Withings: Online Dashboard, Exporting my data](https://support.withings.com/hc/en-us/articles/201491377))

Withings also has a direct link that exports all your data at once
([Withings: How can I export my data?](https://support.withings.com/hc/en-us/articles/360001391287-Privacy-How-can-I-export-my-data)).

## Export from the Withings app

In the app, Withings support describes **Profile → Settings (gear icon) →
Export All Health Data**, then picking the profile and starting the archive.
You get an email with a link to a ZIP of CSV files. Withings' own article on
this route needs a sign-in to read, so the labels here come from a Withings
support reply of December 2025 and may differ slightly in your app version.

## One ECG as a PDF

For a ScanWatch ECG to show a doctor, Withings describes: **Home** → the ECG
recording → **Share a Complete Health Report** → **Share this measurement as
a PDF** → **Standard** or **Compact** → **Export**, then the share icon
([Withings: Sharing ECG recordings with your doctor](https://support.withings.com/hc/en-us/articles/17091647688465)).

## What's in the file

From Withings' export pages, as of December 2026:

| Data             | Columns                                                             |
| ---------------- | ------------------------------------------------------------------- |
| Activity         | Date, steps, distance, elevation, active calories                   |
| Blood pressure   | Heart rate, systolic and diastolic values, comments                 |
| Weight           | Weight, fat, bone and muscle mass, hydration, comments              |
| Sleep            | Duration, light, deep and REM sleep, time awake, wake-up time       |
| Body temperature | Date, value, comments                                               |
| SpO₂             | Readings and comments, from Pulse Ox and ScanWatch only             |
| Also             | Calories, height, and room data from Withings' Home and air sensors |

What you get depends on the Withings products you use. Distance and weight
follow your account's units, and temperatures are always in Celsius.
Withings' pages don't say whether ECG recordings are in the archive; the PDF
route above gets you one at a time.

## Your right to a copy (EU and UK)

Withings SAS, in France, controls your data. Its privacy policy (24 April 2026) says the portability right is exercised through the export in the Help
Centre's "Import and export data" section, and that you can write to the DPO
at `privacy@withings.com` or Withings – DPO, 2 rue Maurice Hartmann, 92130
Issy-les-Moulineaux, France. You may be asked for proof of identity. The
French data protection authority, the CNIL, handles complaints
([Withings privacy policy, PDF, in French](https://media.withings.com/web/legal/legal-pdf/privacy-policy/wo-fr-withings-privacy-policy-20260424.pdf)).

## Bring it into OpenValens

- **Withings account connection.** If your OpenValens server's operator has
  turned on the Withings connection, open **Settings → Integrations →
  Devices** in the web app and select **Connect**. It brings in weight, body
  fat and sleep summaries. See [Wearables](../../wearables.md).
- **Through your phone.** The Withings app can share data with
  [Apple Health](apple-health.md) and [Health Connect](health-connect.md):
  **Profile → Settings → Export health data to Apple Health** (or **to Health
  Connect**). The OpenValens app then reads steps, heart rate, sleep, weight,
  body fat and workouts from there. Withings says that on iPhone the sync
  isn't automatic, so open the Withings app now and then. Withings also says
  that accounts created after 13 October 2026 are asked to subscribe to
  Withings+ to send data to other apps
  ([Withings: Sharing data with Health Connect](https://support.withings.com/hc/en-us/articles/27322856325905-Partner-Apps-Sharing-data-with-Health-Connect)).
- **Not over Bluetooth.** OpenValens doesn't sync Withings scales, watches or
  cuffs directly. See the [supported devices list](https://openvalens.com/devices)
  for scales and cuffs that do.
- **The export file.** OpenValens can't import Withings' CSV files yet. Keep
  them as your own copy.

## Sources

Checked on 19 December 2026.

- [Withings: Online Dashboard, Exporting my data](https://support.withings.com/hc/en-us/articles/201491377)
- [Withings: How can I export my data?](https://support.withings.com/hc/en-us/articles/360001391287-Privacy-How-can-I-export-my-data)
- [Withings: Sharing ECG recordings with your doctor](https://support.withings.com/hc/en-us/articles/17091647688465)
- [Withings: Sharing data with Health Connect](https://support.withings.com/hc/en-us/articles/27322856325905-Partner-Apps-Sharing-data-with-Health-Connect)
- [Withings privacy policy (24 April 2026, PDF, in French)](https://media.withings.com/web/legal/legal-pdf/privacy-policy/wo-fr-withings-privacy-policy-20260424.pdf)
