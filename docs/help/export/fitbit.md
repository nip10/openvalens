---
title: Export your Fitbit data
description: "How to export your Fitbit data after the move to Google Health (2026): Google Takeout, the 2026 deadlines, TCX workouts, and what OpenValens can read."
updated: 2026-12-19
sources:
  - https://support.google.com/googlehealth/answer/14236615?hl=en
  - https://support.google.com/googlehealth/answer/14237024?hl=en
  - https://support.google.com/googlehealth/answer/17068213?hl=en
  - https://support.google.com/accounts/answer/3024190?hl=en
---

# Export your Fitbit data

**In short:** Fitbit data now lives in the **Google Health** app, and you
export it with **Google Takeout**, with **Google Health** selected. Takeout
emails you a link to a ZIP file. Google says most people get it the same day,
and a large archive can take a few days. Since 19 May 2026 a Fitbit login no
longer opens the app, and on 15 July 2026 Google began deleting data from
Fitbit accounts that were never moved to a Google Account. If you still have
a Fitbit account that hasn't moved, act now.

## What changed in 2026

As of December 2026, from Google's help pages:

| Date         | What happened                                                                                                                                                                                                                                                        |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 19 May 2026  | The Fitbit app became the Google Health app ([Google Health Help: Changes in the Google Health app](https://support.google.com/googlehealth/answer/17068213?hl=en)). After this date a Fitbit account can no longer sign in: it has to be moved to a Google Account. |
| 15 July 2026 | Google began processing deletions of data from Fitbit accounts that weren't moved. Data from features the Google Health app removed, such as badges and Sleep Profile, was deleted.                                                                                  |

Google's page on moving accounts says the deletion process "will take some
time" and that some people may still be able to move their account during it
([Google Health Help: How to move your Fitbit Account to a Google Account](https://support.google.com/googlehealth/answer/14237024?hl=en)).
To try, sign in to the Google Health app with your Fitbit login and look for
the option to move your account. Google doesn't say how long this stays
possible, and moving can't be undone.

## Export everything with Google Takeout

Google's export page says to follow its "download your Google data" steps and
make sure **Google Health** is selected
([Google Health Help: How do I export my Google Health data?](https://support.google.com/googlehealth/answer/14236615?hl=en)).

1. Sign in with the Google Account your Fitbit data moved to and open
   [Google Takeout](https://takeout.google.com).
2. The products you use are selected. Clear the ones you don't want, keep
   **Google Health**, and select **Next step**.
3. Choose how to get the archive: a download link by email, or Google Drive,
   Dropbox, Microsoft OneDrive or Box.
4. Choose ZIP or TGZ. ZIP opens on almost any computer.
5. Select **Create export** and wait for the email.

Google says creating the archive "could take from a few minutes to a few
days", and most people get the link the same day. The archive expires after
about 7 days, and each one can be downloaded 5 times
([Google: How to download your Google data](https://support.google.com/accounts/answer/3024190?hl=en)).
A family account gets a separate folder for each child account.

## The old Fitbit website export

Google's export page still describes an export on the Fitbit website, for
accounts that never moved and still sign in with a Fitbit login:
**Settings → Data Export → Export Your Account Archive → Request Data**,
confirmed from an email, with the archive taking "up to a few days". The same
page offers **Export a selection of your Fitbit data** for a chosen period.

Since 19 May 2026 a Fitbit login no longer gives access to Fitbit, and Google
doesn't say whether this export still works for accounts in the deletion
process. If it opens for you, request the archive straight away.

## One workout with GPS

In the **Google Health** app:

1. Open the **Fitness** tab and tap the activity.
2. Tap **More**, then **Export**.
3. Share or save the file. GPS exercises export as TCX (Training Center XML).

## What's in the file

- Google's page says the export covers your Google Health data, such as
  activity, exercise, sleep and heart rate.
- Google doesn't describe the archive's folders or file formats.
- Data from removed features (badges, Sleep Profile, minute-by-minute skin
  temperature and others) was deleted on 15 July 2026, so it isn't in a new
  export.
- Single GPS workouts are TCX files.

## Your right to a copy (EU and UK)

Google Takeout is Google's own tool for getting a copy of the data in your
Google Account, including Google Health. The steps are above.

## Bring it into OpenValens

- **Google Health account connection.** If your OpenValens server's operator
  has turned on the Google Health connection, open **Settings → Integrations
  → Devices** in the web app and select **Connect**. It brings in daily steps,
  weight, resting heart rate, daily HRV and sleep. The first sync reads the
  last 30 days. Google's API for this is still in public preview. See
  [Wearables](../../wearables.md).
- **Through your phone.** If the Google Health app shares data with
  [Health Connect](health-connect.md) or [Apple Health](apple-health.md), the
  OpenValens app can read steps, heart rate, sleep, weight and workouts from
  there. On Android its first sync reads the last 30 days.
- **No Fitbit over Bluetooth.** OpenValens doesn't sync any Fitbit or Pixel
  Watch model directly.
- **The export file.** OpenValens can't import the Takeout archive, the
  Fitbit archive or TCX files yet. Keep the Takeout ZIP: it may be the only
  complete copy of your Fitbit years.

## Sources

Checked on 19 December 2026.

- [Google Health Help: How do I export my Google Health data?](https://support.google.com/googlehealth/answer/14236615?hl=en)
- [Google Health Help: How to move your Fitbit Account to a Google Account](https://support.google.com/googlehealth/answer/14237024?hl=en)
- [Google Health Help: Changes in the Google Health app](https://support.google.com/googlehealth/answer/17068213?hl=en)
- [Google: How to download your Google data](https://support.google.com/accounts/answer/3024190?hl=en)
