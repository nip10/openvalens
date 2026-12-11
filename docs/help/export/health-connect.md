---
title: Export your Health Connect data
description: "How to export Health Connect data on Android (2026): Scheduled export to a ZIP file, how to import it again, and how OpenValens reads Health Connect."
updated: 2026-12-11
sources:
  - https://support.google.com/android/answer/15323271?hl=en
---

# Export your Health Connect data

**In short:** the export lives in your phone's Settings: **Health Connect →
Manage data → Backup and restore → Scheduled export**. Health Connect saves a
ZIP file, `Health Connect.zip` by default, to a cloud storage app you choose,
every day, week or month. It needs Android 14 or later. Google describes a
scheduled export, not a one-off download.

## Steps

1. Open your phone's **Settings** app and search for **Health Connect**.
2. Tap **Manage data**, then **Backup and restore**, then **Scheduled
   export**.
3. Turn **Scheduled export** on.
4. Choose how often: daily, weekly or monthly. Tap **Next**.
5. Pick a cloud storage app on your phone. If you have none, install one from
   Google Play.
6. Choose a folder. You can rename the file.
7. Tap **Save**.

After an export, Health Connect shows the file name, the app it went to and
the date. Turning scheduled export off does not delete files already saved.
([Google: Back up and restore your Health Connect data](https://support.google.com/android/answer/15323271?hl=en))

## Import it again

The ZIP is meant for moving to a new phone or restoring:

1. Open **Settings**, search for **Health Connect**.
2. Tap **Manage data → Backup and restore → Import data**.
3. Choose the app where you saved the export. Tap **Next**.
4. Choose the file and tap **Import**.

## What's in the file

- One ZIP file. Google's page does not list the data types inside or
  describe the file's layout.
- It is built for Health Connect to import again, not for reading in a
  spreadsheet.
- **Not included:** health records. Google says export and import of health
  records "isn't supported at this time".

## Bring it into OpenValens

- **Through the OpenValens app.** The OpenValens app for Android reads Health
  Connect directly, so you don't need the export. Open **Settings → Health
  data** in the app and allow access. It reads steps, heart rate, active
  calories, distance, weight, body fat, sleep and exercise sessions. The first
  sync reads the last 30 days, then keeps up with new data.
- **The export file.** OpenValens can't import the Health Connect ZIP yet.

## Sources

Checked on 11 December 2026.

- [Google: Back up and restore your Health Connect data](https://support.google.com/android/answer/15323271?hl=en)
