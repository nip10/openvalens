---
title: Export your WHOOP data
description: "How to export your WHOOP data (2026): Data Export in the WHOOP app, the CSV files you get by email, and how to bring WHOOP data into OpenValens."
updated: 2026-12-11
sources:
  - https://www.whoop.com/us/en/thelocker/access-your-whoop-data-with-new-integrations-data-export-options/
  - https://www.whoop.com/us/en/full-privacy-policy/
---

# Export your WHOOP data

**In short:** the export lives in the WHOOP app: **menu → Data Export**. Pick
a date range and WHOOP emails you CSV files. WHOOP says they usually arrive
within a few minutes, and up to 24 hours for a large range or your whole
history.

## Steps

1. Open the WHOOP app and tap the menu icon in the bottom right.
2. Scroll down and select **Data Export**.
3. Choose the date range.
4. Tap **Export**.
5. Download the CSV files from the email.

([WHOOP: Data Export and New App Integrations for Members](https://www.whoop.com/us/en/thelocker/access-your-whoop-data-with-new-integrations-data-export-options/),
16 November 2026)

WHOOP says you can also export from its web dashboard, but its page lists
steps for the app only. Leaving WHOOP? WHOOP says to choose your entire
history as the date range and download the file before your membership ends.

## What's in the file

- CSV files covering physiological cycles (with HRV and Recovery scores),
  sleeps, workouts and Journal entries.
- Data is grouped by physiological cycle, from one sleep to the next, not by
  calendar day.
- Daily scores, resting heart rate, heart rate variability, respiratory rate
  and sleep stage details.
- It is a one-off file, not a live sync.

## Your right to a copy (EU and UK)

WHOOP's privacy policy (last updated 3 August 2026) says you can ask for
access to your account data by emailing `privacy@whoop.com` or through
**Data Management** in the WHOOP Privacy Center at `privacy.whoop.com`. You
fill in a verification form first
([WHOOP Privacy Policy](https://www.whoop.com/us/en/full-privacy-policy/)).

## Bring it into OpenValens

- **WHOOP account connection.** If your OpenValens server's operator has
  turned on the WHOOP connection, open **Settings → Integrations → Devices**
  in the web app and select **Connect**. It brings in overnight HRV, resting
  heart rate and sleep, and stores WHOOP's Recovery score (not shown in the
  app yet). The first sync reads the last 30 days. See
  [Wearables](../../wearables.md).
- **Through your phone.** WHOOP says it can send workouts, sleep, heart rate
  and other data to [Apple Health](apple-health.md), and exercise, sleep,
  steps and calories to [Health Connect](health-connect.md). Turn that on in
  the WHOOP app under **Integrations**. The OpenValens app then reads the
  types it supports from there.
- **The export file.** OpenValens can't import WHOOP's CSV files yet.

## Sources

Checked on 11 December 2026.

- [WHOOP: Data Export and New App Integrations for Members](https://www.whoop.com/us/en/thelocker/access-your-whoop-data-with-new-integrations-data-export-options/)
- [WHOOP Privacy Policy](https://www.whoop.com/us/en/full-privacy-policy/)
