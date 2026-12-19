---
title: Export your Health Connect data
description: "How to export Health Connect data on Android (2026): Scheduled export to a ZIP, the database inside, how to get CSV, and how OpenValens reads it."
updated: 2026-12-19
sources:
  - https://support.google.com/android/answer/15323271?hl=en
  - https://support.google.com/android/answer/13770320?hl=en
  - https://android.googlesource.com/platform/packages/modules/HealthFitness/+/refs/heads/main/service/java/com/android/server/healthconnect/exportimport/ExportManager.java
---

# Export your Health Connect data

**In short:** the export lives in your phone's Settings: **Health Connect →
Manage data → Backup and restore → Scheduled export**. Health Connect saves a
ZIP file, `Health Connect.zip` by default, to a cloud storage app you choose,
every day, week or month. It needs Android 14 or later. Inside the ZIP is one
database file, not a spreadsheet: Health Connect has no CSV export. To get
CSV, open the ZIP in our free
[health export viewer](https://openvalens.com/tools/health-export-viewer).

## Steps

1. Open your phone's **Settings** app and search for **Health Connect**. On
   Android 14 and later it is also under **Security and privacy → Privacy
   controls → Health Connect**
   ([Google: Learn about Health Connect](https://support.google.com/android/answer/13770320?hl=en)).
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
Google describes a scheduled export only, not a one-off "export now". To get
a file today, choose **Daily** and wait for the first export.
([Google: Back up and restore your Health Connect data](https://support.google.com/android/answer/15323271?hl=en))

## What's in the file

- **One ZIP with one database.** Google's help page doesn't describe the
  file's layout. Android's own source code does: the export compresses a
  SQLite database named `health_connect_export.db` into the ZIP
  ([Android source: ExportManager.java](https://android.googlesource.com/platform/packages/modules/HealthFitness/+/refs/heads/main/service/java/com/android/server/healthconnect/exportimport/ExportManager.java)).
  It is a copy of the records on your phone, from every app that writes to
  Health Connect.
- **Not included:** the access and change logs, which the code clears
  before exporting, and health records. Google says export and import of
  health records "isn't supported at this time".
- **No CSV.** None of Google's Health Connect pages offer a CSV or
  spreadsheet export as of December 2026.

## Turn it into CSV

The free [health export viewer](https://openvalens.com/tools/health-export-viewer)
opens `Health Connect.zip` in your browser, without uploading it. It shows
steps, sleep, resting heart rate, weight and workouts by day, and downloads
those daily totals as a CSV file. Google doesn't document the database, so
the viewer reads it by the table names Android uses, and tells you if it
skipped a part it couldn't read.

A SQLite browser can also open `health_connect_export.db` after you unzip it,
if you want the raw tables.

## Import it again

The ZIP is meant for moving to a new phone or restoring:

1. Open **Settings**, search for **Health Connect**.
2. Tap **Manage data → Backup and restore → Import data**.
3. Choose the app where you saved the export. Tap **Next**.
4. Choose the file and tap **Import**.

## Bring it into OpenValens

- **Through the OpenValens app.** The OpenValens app for Android reads Health
  Connect directly, so you don't need the export. Open **Settings → Health
  data** in the app and allow access. It reads steps, heart rate, active
  calories, distance, weight, body fat, sleep and exercise sessions. The first
  sync reads the last 30 days, then keeps up with new data.
- **The export file.** OpenValens can't import the Health Connect ZIP yet.
  Keep it as your own copy: it holds your older history too.

## Sources

Checked on 19 December 2026.

- [Google: Back up and restore your Health Connect data](https://support.google.com/android/answer/15323271?hl=en)
- [Google: Learn about Health Connect](https://support.google.com/android/answer/13770320?hl=en)
- [Android source: ExportManager.java](https://android.googlesource.com/platform/packages/modules/HealthFitness/+/refs/heads/main/service/java/com/android/server/healthconnect/exportimport/ExportManager.java)
