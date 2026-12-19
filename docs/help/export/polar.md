---
title: Export your Polar data
description: "How to export your Polar Flow data (2026): Download your data at account.polar.com, single sessions as FIT, TCX, GPX or CSV, and what OpenValens can read."
updated: 2026-12-19
sources:
  - https://support.polar.com/en/how-to-download-all-your-data-from-polar-flow
  - https://support.polar.com/en/export-training-sessions-flow
  - https://www.polar.com/en/legal/privacy-notice
  - https://support.polar.com/en/support/connecting_polar_flow_with_apple_health
  - https://support.polar.com/en/flow-app-health-connect
---

# Export your Polar data

**In short:** the full export lives at **account.polar.com → Download your
data**, not in the Polar Flow app. Polar emails you when the file is ready,
and you have two weeks to download it. It has no fixed time: Polar says it
depends on how much data you have. For a single training session, Polar Flow
on the web exports a FIT, TCX, GPX or CSV file straight away. Polar's daily
activity and sleep summaries are not in the full export.

## Export everything

1. In a web browser, open [account.polar.com](https://account.polar.com) and
   sign in with your Polar account.
2. In the left-hand menu, click **Download your data**, or scroll down to
   that section.
3. Click **Download** to start the request.
4. Wait for the email that says your data is ready, then download it within
   two weeks.

([Polar: How to download all your data from Polar Flow](https://support.polar.com/en/how-to-download-all-your-data-from-polar-flow))

## Export one training session

On the Polar Flow website ([flow.polar.com](https://flow.polar.com)):

1. Go to **Diary**.
2. Click a training session to open it.
3. Open the **Export** drop-down at the top right.
4. Choose a TCX, CSV, FIT or GPX file, or all of them as a ZIP.

The file goes to your computer's downloads folder. Multisport sessions export
as GPX, FIT or TCX only. Unzip a ZIP before you import its files into another
service
([Polar: Export training sessions in Polar Flow](https://support.polar.com/en/export-training-sessions-flow)).

Polar describes no way to export many sessions at once, other than the full
account export.

## What's in the file

- **Full export:** Polar says it holds all the Polar Flow data you provided
  and most of the data from your Polar devices and apps. It does **not**
  include data Polar's own algorithms work out from it, so the daily activity
  and sleep information is left out. Polar's page doesn't name the file
  format; users report JSON files.
- **Session export:** one file per session, in the format you picked, or a ZIP
  with all four.

## Your right to a copy (EU and UK)

Polar Electro Oy, in Kempele, Finland, controls your data. Its privacy notice
(updated 14 January 2026) gives you the right to access your data and to
receive the data you provided in a machine-readable format, and points to
account.polar.com to export it. For anything else, write to
`privacy@polar.com`, which also reaches Polar's data protection officer
([Polar: Privacy notice](https://www.polar.com/en/legal/privacy-notice)).

## Bring it into OpenValens

- **Polar account connection.** If your OpenValens server's operator has
  turned on the Polar connection, open **Settings → Integrations → Devices**
  in the web app and select **Connect**. It brings in Nightly Recharge
  status, overnight HRV and sleep. See [Wearables](../../wearables.md).
- **Through your phone.** Polar Flow writes to
  [Apple Health](apple-health.md): steps, heart rate, active energy, sleep,
  weight and workouts, from the day you connect it
  ([Polar: Apple Health](https://support.polar.com/en/support/connecting_polar_flow_with_apple_health)).
  On Android it writes to [Health Connect](health-connect.md), including
  steps, distance, active calories, exercise sessions, heart rate, sleep and
  weight
  ([Polar: Health Connect](https://support.polar.com/en/flow-app-health-connect)).
  The OpenValens app reads those from there.
- **Over Bluetooth, straps only.** Polar's H9 and H10 heart-rate straps
  connect to the OpenValens app directly and send heart rate while the app is
  connected; they keep no history. Polar watches don't sync with OpenValens over
  Bluetooth.
- **The export file.** OpenValens can't import Polar's export or session
  files yet. Keep them as your own copy.

## Sources

Checked on 19 December 2026.

- [Polar: How to download all your data from Polar Flow](https://support.polar.com/en/how-to-download-all-your-data-from-polar-flow)
- [Polar: Export training sessions in Polar Flow](https://support.polar.com/en/export-training-sessions-flow)
- [Polar: Privacy notice](https://www.polar.com/en/legal/privacy-notice)
- [Polar: Connecting Polar Flow with Apple Health](https://support.polar.com/en/support/connecting_polar_flow_with_apple_health)
- [Polar: Polar Flow app and Health Connect](https://support.polar.com/en/flow-app-health-connect)
