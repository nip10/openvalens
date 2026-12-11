---
title: Export your Fitbit data
description: "How to export your Fitbit data (2026): Google Takeout for Google Health, the Fitbit Data Export archive, TCX files, and what OpenValens can read."
updated: 2026-12-11
sources:
  - https://support.google.com/googlehealth/answer/14236615?hl=en
  - https://support.google.com/accounts/answer/3024190?hl=en
---

# Export your Fitbit data

**In short:** Fitbit data now lives in the **Google Health** app. If you sign
in with a Google Account, export it with **Google Takeout**, with Google
Health selected. If you still use a Fitbit login, request the archive on the
Fitbit website under **Settings → Data Export**. Google says a large archive
can take up to a few days.

## Google Account sign-in

Google's help page says to follow its "download your Google data" steps and
make sure **Google Health** is selected
([Google Health Help: How do I export my Google Health data?](https://support.google.com/googlehealth/answer/14236615?hl=en)).

1. Sign in to your Google Account and open
   [Google Takeout](https://takeout.google.com).
2. The products you use are selected. Clear the ones you don't want, and keep
   **Google Health**. Select **Next step**.
3. Choose how to get the archive: a download link by email, or Google Drive,
   Dropbox, Microsoft OneDrive or Box.
4. Choose ZIP or TGZ. ZIP opens on almost any computer.

([Google: How to download your Google data](https://support.google.com/accounts/answer/3024190?hl=en))

## Original Fitbit login

For an account that has not moved to a Google Account yet:

1. Open the Fitbit settings page and sign in with your Fitbit login.
2. Under **Settings**, select **Data Export**.
3. Under **Export Your Account Archive**, select **Request Data**.
4. Confirm the request from the email sent to your Fitbit address.
5. When the archive is ready, follow the link in the second email back to
   **Data Export** and download the file.

For recent data only, choose **Export a selection of your Fitbit data** on
the same page. Pick a period, the data types and a file format, then
**Download**.

Google says a full archive with a lot of data can take up to a few days. You
can check its status under **Data Export**. Data isn't available for deleted
accounts.

## One workout with GPS

In the **Google Health** app:

1. Open the **Fitness** tab and tap the activity.
2. Tap **More**, then **Export**.
3. Share or save the file. GPS exercises export as TCX (Training Center XML).

## What's in the file

- Google's page says the export covers your Google Health data, such as
  activity, exercise, sleep and heart rate.
- Single GPS workouts are TCX files.
- Google's page does not describe the full archive's file layout.

## Your right to a copy (EU and UK)

Google Takeout is Google's own tool for getting a copy of the data in your
Google Account, including Google Health. The steps are above.

## Bring it into OpenValens

- **Google Health account connection.** If your OpenValens server's
  operator has turned on the Google Health connection, open **Settings →
  Integrations → Devices** in the web app and select **Connect**. It brings
  in daily steps, weight, resting heart rate, daily HRV and sleep. The first
  sync reads the last 30 days. Google's API for this is still in public
  preview. See [Wearables](../../wearables.md).
- **Through your phone.** If the Google Health app shares data with
  [Health Connect](health-connect.md) or [Apple Health](apple-health.md), the
  OpenValens app can read steps, heart rate, sleep, weight and workouts from
  there.
- **The export file.** OpenValens can't import the Takeout archive, the
  Fitbit archive or TCX files yet.

## Sources

Checked on 11 December 2026.

- [Google Health Help: How do I export my Google Health data?](https://support.google.com/googlehealth/answer/14236615?hl=en)
- [Google: How to download your Google data](https://support.google.com/accounts/answer/3024190?hl=en)
