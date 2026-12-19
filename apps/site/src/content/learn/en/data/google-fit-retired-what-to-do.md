---
title: "Google Fit is being retired: what to do with your data"
description: "Google is folding Google Fit into the Google Health app. The dates Google has given, how to save your Fit history with Takeout, and where your data can go next."
updated: 2026-12-19
reviewed: OpenValens team
category: data
translationKey: google-fit-retirement
related:
  - google-health-app-alternatives
  - apple-health-to-android
  - fitbit-to-garmin
sources:
  - title: "Google: A new era for your wellness: Introducing the Google Health app (7 May 2026)"
    url: https://blog.google/products-and-platforms/products/google-health/google-health-app/
  - title: "Android Developers: Fit migration guide"
    url: https://developer.android.com/health-and-fitness/health-connect/migration/fit
  - title: "Android Developers: Google Fit migration FAQ"
    url: https://developer.android.com/health-and-fitness/guides/health-connect/migrate/migration-faq
  - title: "Google Fit Help: Health Connect on Google Fit"
    url: https://support.google.com/fit/answer/12830119?hl=en
  - title: "Google Account Help: How to download your Google data"
    url: https://support.google.com/accounts/answer/3024190?hl=en
  - title: "Android Help: Get started with Health Connect"
    url: https://support.google.com/android/answer/12201227?hl=en
  - title: "Android Help: Back up and restore your Health Connect data"
    url: https://support.google.com/android/answer/15323271?hl=en
  - title: "Oura Member Care: Health Connect by Android Integration"
    url: https://support.ouraring.com/hc/en-us/articles/10786105824531-Health-Connect-by-Android-Integration
  - title: "9to5Google: Google Fit will shut down in favor of Health, migration tool coming later this year (7 May 2026)"
    url: https://9to5google.com/2026/05/07/google-fit-shut-down-health-replacement-migration-tool-coming/
faq:
  - q: "When does Google Fit shut down?"
    a: "As of 19 December 2026, Google has not published a shutdown date for the Google Fit app. Its developer guide says Google will consolidate its consumer apps around the Google Health app over the course of 2027, starting with a way for Fit users to move to Google Health, and will give advance notice before the Fit APIs are deprecated."
  - q: "Can OpenValens import my Google Fit Takeout file?"
    a: "Not yet. On Android, turn on Fit's sync with Health Connect: the OpenValens app reads steps, heart rate, sleep, weight and workouts from Health Connect, the last 30 days on its first sync and everything new after that."
  - q: "Do I need Google Fit to use Health Connect?"
    a: "No. On Android 14 and later Health Connect is in the phone's settings; on Android 13 and earlier it is an app from Google Play. Google says the data is stored on your device, and apps share it there with or without Google Fit."
---

Google Fit is being folded into the **Google Health app**, the app that
replaced the Fitbit app in May 2026. As of 19 December 2026, Google has not
published the date the Fit app stops working, but it has said it will invite
Fit users to move their data into Google Health, and that it will retire the
Fit developer APIs after giving notice. To keep your data whatever happens:
**download it with Google Takeout now**, and **turn on Fit's sync with Health
Connect** on Android, so your recent data also sits on your phone where other
apps can read it. This page gives the dates Google has published, the steps,
and where your data can go next.

## What Google has said, with dates

- **7 May 2026.** Announcing the Google Health app, Google wrote that it would
  "invite Google Fit users to migrate their data into Google Health app later
  this year"
  ([Google](https://blog.google/products-and-platforms/products/google-health/google-health-app/)).
  The same week, [9to5Google](https://9to5google.com/2026/05/07/google-fit-shut-down-health-replacement-migration-tool-coming/)
  reported that Fit will shut down in favour of Google Health, without an exact
  date.
- **Over the course of 2027.** Google's
  [Fit migration guide](https://developer.android.com/health-and-fitness/health-connect/migration/fit)
  for developers says Google will consolidate its consumer apps around the
  Google Health app during 2027. It will start with a way for Fit users to
  move to Google Health, and give developers advance notice before the Fit
  APIs, including the REST API, are deprecated.
- **Since 1 May 2024**, developers can no longer sign up for the Fit APIs.
  After the migration period, Google says, the Fit APIs "will no longer be
  available for use"
  ([Android Developers FAQ](https://developer.android.com/health-and-fitness/guides/health-connect/migrate/migration-faq)).

Apps are already leaving: Oura's help page, updated on 19 August 2026, says
its Google Fit integration "is no longer available" and points members to
Health Connect instead
([Oura Member Care](https://support.ouraring.com/hc/en-us/articles/10786105824531-Health-Connect-by-Android-Integration)).
If an app you rely on still sends data to Fit, check whether it writes to
Health Connect too.

## 1. Download your Fit data with Google Takeout

1. Open [Google Takeout](https://takeout.google.com) and sign in with the
   account you use in Google Fit.
2. Select **Deselect all**, then tick **Fit** only.
3. Choose how to receive the archive (an email link, or Google Drive,
   Dropbox, OneDrive or Box) and the file type. ZIP opens on almost any
   computer.
4. Create the export and download it when it is ready
   ([Google Account Help](https://support.google.com/accounts/answer/3024190?hl=en)).

Google's help pages don't describe the layout of the Fit archive, so open the
ZIP once to check that the years you care about are in it. Keep it somewhere
that isn't your Google Account: it is your copy if the migration leaves
something behind.

## 2. Send your recent data to Health Connect (Android)

Health Connect stores health data on your phone and lets the apps you choose
read and write it
([Android Help](https://support.google.com/android/answer/12201227?hl=en)). To
have Fit write to it
([Google Fit Help](https://support.google.com/fit/answer/12830119?hl=en)):

1. On Android 13 or earlier, install Health Connect from Google Play. On
   Android 14 and later it is already in the phone's settings.
2. Open Google Fit, tap your profile, then **Settings**.
3. Under the Health Connect settings, turn on **Sync Fit with Health
   Connect**.

Health Connect can also save a scheduled backup of everything it holds, to a
cloud storage app you choose: **Settings → Health Connect → Manage data →
Backup and restore → Scheduled export**, on Android 14 or later
([Android Help](https://support.google.com/android/answer/15323271?hl=en)).
That ZIP is built for restoring Health Connect on a phone. To look at it, our
[health export viewer](/tools/health-export-viewer) opens it in your browser
without uploading it, and can save a daily CSV.

## Where your data can go next

| Option                                   | What it needs                                         | Good to know                                                                                                              |
| ---------------------------------------- | ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Accept the move to the Google Health app | Wait for Google's invitation in the Fit app           | Google hasn't said which data types will move. Keep your Takeout copy anyway.                                             |
| Any app that reads Health Connect        | Fit's sync with Health Connect turned on              | Each app asks for the types it reads. Your data stays on the phone unless an app sends it elsewhere.                      |
| A record you control, such as OpenValens | The OpenValens app on Android, reading Health Connect | Holds your Fit data next to lab results, food and body measurements, on OpenValens Cloud in the EU or on your own server. |

What OpenValens reads, as of December 2026: steps, heart rate, active
calories, distance, weight, body fat, sleep and exercise sessions from Health
Connect. On its first sync it reads the last 30 days, then everything new. It
can't import the Takeout archive or the Health Connect ZIP yet, so those stay
your long-term copies. A Garmin, Amazfit, Huawei or Xiaomi watch can also
sync to the app directly over Bluetooth: see the [device list](/devices).

Moving from an iPhone instead? See
[moving your Apple Health data to Android](/learn/data/move-apple-health-data-to-android).
