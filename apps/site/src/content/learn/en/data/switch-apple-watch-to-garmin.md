---
title: "Switching from Apple Watch to Garmin: keeping your history"
description: "Garmin Connect doesn't read Apple Health, so your Apple Watch years stay out of it. Two ways to keep one history after the switch, and what each one leaves out."
updated: 2026-12-19
reviewed: OpenValens team
category: data
translationKey: apple-watch-to-garmin
related:
  - fitbit-to-garmin
  - apple-health-to-android
  - garmin-to-chatgpt
sources:
  - title: "Garmin Support: Sharing Your Garmin Connect Data With Apple Health"
    url: https://support.garmin.com/en-US/?faq=lK5FPB9iPF5PXFkIpFlFPA
  - title: "Garmin Support: How to Manually Upload Activities to Garmin Connect"
    url: https://support.garmin.com/en-US/?faq=Ht3ZP52Kju075uKvqTqu99
  - title: "Apple: Share your data in Health on iPhone"
    url: https://support.apple.com/guide/iphone/share-your-health-data-iph5ede58c3d/ios
faq:
  - q: "Can Garmin Connect import my Apple Watch history?"
    a: "No. Garmin says Garmin Connect pushes data to Apple Health but doesn't pull data from an Apple Watch or Apple Health. Its manual upload takes FIT, GPX and TCX activity files."
  - q: "Will my Garmin close my Apple Watch rings?"
    a: "No. Garmin says the Activity rings only update with data from an Apple Watch; data sent from a Garmin device won't move them."
  - q: "Do I need Garmin Connect to keep my Garmin data with my Apple Watch history?"
    a: "No. Many Garmin watches sync to the OpenValens app over Bluetooth with no Garmin account, and the same app reads your Apple Watch history from Apple Health."
---

Garmin Connect can't import your Apple Watch history: Garmin says it sends
data to Apple Health but doesn't read from an Apple Watch or Apple Health. So
after the switch, your history lives in two places unless you choose one place
for both. On an iPhone there are two practical choices: **let Apple Health be
that place**, with Garmin Connect writing into it, or **keep a record of your
own** that reads your Apple Health years and syncs the Garmin directly. Either
way, **export your Apple Health data first** as a backup. Checked on 19
December 2026.

## First: export your Apple Health data

In the **Health** app, tap **Summary**, your picture, then **Export All
Health Data**, and save the ZIP somewhere safe
([Apple](https://support.apple.com/guide/iphone/share-your-health-data-iph5ede58c3d/ios)).
It holds everything your Apple Watch recorded. Our
[health export viewer](/tools/health-export-viewer) can open it in your
browser if you want to look back at a day.

## Choice 1: Apple Health as the one place

Garmin Connect can write to Apple Health after each watch sync
([Garmin Support](https://support.garmin.com/en-US/?faq=lK5FPB9iPF5PXFkIpFlFPA)):

1. In Garmin Connect, open **More → Settings → Connect Apps → Apple Health**
   and select **Connect with Apple Health**.
2. Pick what it may write: active energy, body fat, BMI, flights climbed,
   heart rate, resting energy, sleep, steps, walking and running distance,
   water, weight and workouts.

What Garmin says to expect:

- Apple Health imports up to **two weeks** of past Garmin data when you turn
  sharing on.
- Workouts arrive **without their GPS track**, and timed activities send only
  their high and low heart rate.
- Garmin Connect must be **open in the foreground** to send data.
- The **Activity rings don't move** with Garmin data.
- If two sources record the same thing, Apple Health shows only the
  highest-priority one, so move Garmin Connect up the list for steps and
  heart rate.

## Choice 2: your own record, with the Garmin synced directly

OpenValens is an open-source personal health record, on OpenValens Cloud in
the EU or on your own server. As of December 2026:

1. In the OpenValens iPhone app, allow **Settings → Health data**. The first
   sync reads your whole Apple Health history for steps, heart rate, active
   energy, walking and running distance, weight, body fat, sleep and
   workouts: your Apple Watch years.
2. Connect the Garmin under **Settings → Devices → Find nearby device**. 157
   Garmin models sync over Bluetooth on iPhone, with no Garmin account; check
   yours on the [Garmin page](/devices/garmin). The watch sends steps, heart
   rate, sleep, HRV, blood oxygen, breathing rate, resting heart rate and
   workouts.
3. If you also keep Garmin Connect writing to Apple Health, steps still count
   once: on days when Apple Health sends steps, they count for the whole day
   and the watch's own steps are kept aside.

Lab results, food and body measurements sit in the same record, and it all
exports as JSON or CSV. Direct Bluetooth sync is experimental and runs while
the app is open; Body Battery and Training Readiness stay in Garmin Connect.
If the watch refuses the connection, close Garmin Connect and sync again.

## Which to choose

| You want                                               | Choose                                                                                            |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------- |
| Nothing new to install, and you're staying on iPhone   | Choice 1                                                                                          |
| Garmin's maps, GPS tracks and scores                   | Keep Garmin Connect, with either choice                                                           |
| No Garmin account, or your history next to lab results | Choice 2                                                                                          |
| A later move to Android                                | Choice 2: the same record opens on Android ([how](/learn/data/move-apple-health-data-to-android)) |

Coming from a Fitbit instead? See
[switching from Fitbit to Garmin](/learn/data/switch-fitbit-to-garmin).
