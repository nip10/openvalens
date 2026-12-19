---
title: Export your Suunto data
description: "How to export your Suunto app data (2026): workouts as FIT or GPX, the account export users report, a GDPR request to Suunto Oy, and OpenValens."
updated: 2026-12-19
sources:
  - https://www.suunto.com/Support/faq-articles/suunto-app/what-type-of-files-can-i-export-from-the-suunto-app/
  - https://www.suunto.com/Support/faq-articles/suunto-app/how-do-i-download-a-.fit-file-from-suunto-app-for-ios
  - https://www.suunto.com/Support/faq-articles/suunto-app/how-do-i-download-a-.fit-file-from-suunto-app-for-android
  - https://www.suunto.com/Privacy-Policy/
  - https://forum.suunto.com/post/183737
---

# Export your Suunto data

**In short:** Suunto's help pages describe exporting **one workout at a
time** from the Suunto app, as a FIT or GPX file: open the workout, tap the
three dots, pick the format. They describe no export of your whole history.
Users report an account export in the app's settings that emails a ZIP, but
Suunto hasn't documented it. For a full copy you can always write to Suunto
Oy under the GDPR.

## Export one workout

On iPhone:

1. Open your **Calendar** (the second icon on the bar at the bottom).
2. Tap the workout.
3. Open the menu at the top right (three dots).
4. Choose to export it as a FIT file.

On Android, the same menu offers to download the FIT file; it lands in your
phone's files.

([Suunto: Download a FIT file on iOS](https://www.suunto.com/Support/faq-articles/suunto-app/how-do-i-download-a-.fit-file-from-suunto-app-for-ios),
[on Android](https://www.suunto.com/Support/faq-articles/suunto-app/how-do-i-download-a-.fit-file-from-suunto-app-for-android))

Suunto calls FIT "the preferred format for workout export". GPX holds less
of what the app shows, and a workout without GPS exports as FIT only. Routes
export as GPX
([Suunto: What type of files can I export?](https://www.suunto.com/Support/faq-articles/suunto-app/what-type-of-files-can-i-export-from-the-suunto-app/)).

## Export everything

Suunto's help pages don't describe this. On Suunto's community forum, users
describe **Account → Settings → Account settings → Export data** in the
Suunto app, followed by an email with a link to a ZIP. One user, on app
version 6.6.3 in January 2026, wrote that the ZIP held JSON data plus the
workouts as FIT and GPX files, that the link worked for 7 days, and that you
then wait 30 days before the next export. Other users didn't see the option in their app
version
([Suunto forum: Download all activity data](https://forum.suunto.com/post/183737)).
No one from Suunto confirmed it, so take these details as reports, not
promises. If the option isn't there, use the GDPR route below.

## What's in the file

- **One workout:** a FIT file, or a GPX file with less detail.
- **Account export (user reports):** JSON data and your workouts as FIT and
  GPX files.
- Suunto's pages don't say whether sleep and all-day heart rate can be
  exported.

## Your right to a copy (EU and UK)

Suunto's privacy policy (effective 15 April 2026) gives you the right to get
a copy of your data, and to receive it "in a structured, commonly used, and
machine-readable format". Send the request in writing or by email to Suunto
Oy, Tammiston kauppatie 7 A, 01510 Vantaa, Finland, `privacy@suunto.com`.
Suunto may ask you to prove your identity. The policy names five joint
controllers: Suunto Oy in Finland and four companies of its owner, Dongguan
Liesheng Electronic, in China and Hong Kong
([Suunto: Privacy policy](https://www.suunto.com/Privacy-Policy/)).

Suunto's page on deleting your account doesn't mention exporting first.
Deleting can't be undone, so take your copy before you delete.

## Bring it into OpenValens

- **Through your phone.** Suunto's App Store listing says the app connects
  with [Apple Health](apple-health.md), set up in the app's settings. Suunto
  doesn't list which data it shares, and its pages don't mention
  [Health Connect](health-connect.md). Whatever the Suunto app writes to
  either store, the OpenValens app can read: steps, heart rate, sleep and
  workouts.
- **Not over Bluetooth.** OpenValens doesn't sync Suunto watches directly.
- **The export file.** OpenValens can't import FIT or GPX files yet. Keep
  them as your own copy.

## Sources

Checked on 19 December 2026.

- [Suunto: What type of files can I export from the Suunto app?](https://www.suunto.com/Support/faq-articles/suunto-app/what-type-of-files-can-i-export-from-the-suunto-app/)
- [Suunto: How do I download a .FIT file from Suunto app for iOS?](https://www.suunto.com/Support/faq-articles/suunto-app/how-do-i-download-a-.fit-file-from-suunto-app-for-ios)
- [Suunto: How do I download a .FIT file from Suunto app for Android?](https://www.suunto.com/Support/faq-articles/suunto-app/how-do-i-download-a-.fit-file-from-suunto-app-for-android)
- [Suunto: Privacy policy](https://www.suunto.com/Privacy-Policy/)
- [Suunto forum: Download all activity data](https://forum.suunto.com/post/183737)
