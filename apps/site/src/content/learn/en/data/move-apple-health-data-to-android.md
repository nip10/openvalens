---
title: "How to move your Apple Health data to Android"
description: "Apple's Transfer to Android tool leaves Health data behind, and Health Connect can't import it. Your real options, step by step, and what each one keeps."
updated: 2026-12-19
reviewed: OpenValens team
category: data
translationKey: apple-health-to-android
related:
  - apple-watch-to-garmin
  - google-fit-retirement
  - google-health-app-alternatives
sources:
  - title: "Apple Support: Transfer an eSIM and data from your iPhone or iPad to an Android device"
    url: https://support.apple.com/en-us/126058
  - title: "Android Authority: Apple just made it easier to leave the iPhone and move to Android (12 February 2026)"
    url: https://www.androidauthority.com/apple-ios-26-3-switch-to-android-3640140/
  - title: "Apple: Share your data in Health on iPhone"
    url: https://support.apple.com/guide/iphone/share-your-health-data-iph5ede58c3d/ios
  - title: "Apple Support: Apple Watch and iPhone compatibility"
    url: https://support.apple.com/en-us/118490
  - title: "Android Help: Get started with Health Connect"
    url: https://support.google.com/android/answer/12201227?hl=en
  - title: "Android Help: Back up and restore your Health Connect data"
    url: https://support.google.com/android/answer/15323271?hl=en
faq:
  - q: "Does Apple's Transfer to Android move my Health data?"
    a: "No. The tool, added in iOS 26.3, moves photos, contacts, calendars, messages and more, but Android Authority reported in February 2026 that it doesn't support health data. Apple's own page doesn't list Health among what moves."
  - q: "Can Health Connect import an Apple Health export?"
    a: "No. Health Connect's import restores its own backup ZIP. There is no option to read Apple Health's export.xml."
  - q: "Will my Apple Health history show up in other Android apps if I use OpenValens?"
    a: "No. OpenValens keeps your Apple Health history in your OpenValens record, which the Android app shows. OpenValens only reads Health Connect; it doesn't write your history into it."
---

There is no official way to move Apple Health data to an Android phone. As of
December 2026, Apple's **Transfer to Android** tool leaves Health data behind,
and Health Connect, Android's health store, has no way to import Apple
Health's export. What you can do: **export the data from the Health app** so
you keep a complete copy, and, if you want to keep using your history on
Android, **put it in a record that lives on a server**, not on the phone, so
the Android phone can open it. This page explains each option and what it
keeps, then the steps with OpenValens.

## What doesn't work

- **Apple's Transfer to Android.** Added in iOS 26.3, it is under **Settings
  → General → Transfer or Reset iPhone → Transfer to Android** and needs a
  compatible Android 17 phone. It moves photos, contacts, calendars, call
  history, messages "and more"
  ([Apple Support](https://support.apple.com/en-us/126058)), but it "doesn't
  support health data"
  ([Android Authority](https://www.androidauthority.com/apple-ios-26-3-switch-to-android-3640140/),
  12 February 2026).
- **Importing into Health Connect.** Health Connect's **Import data** restores
  a Health Connect backup ZIP
  ([Android Help](https://support.google.com/android/answer/15323271?hl=en)).
  It has no option for Apple's `export.xml`.
- **Bringing the Apple Watch.** Apple's
  [compatibility table](https://support.apple.com/en-us/118490) lists only
  iPhone models for each Apple Watch. If you are also changing watches, see
  [switching from Apple Watch to Garmin](/learn/data/switch-apple-watch-to-garmin).

## Option 1: keep the export file

On the iPhone, before you reset it
([Apple](https://support.apple.com/guide/iphone/share-your-health-data-iph5ede58c3d/ios)):

1. Open **Health**, tap **Summary**, then your picture or initials.
2. Tap **Export All Health Data** and save the ZIP, for example to Files.

The ZIP holds `export.xml` with everything the Health app stores. It is a
complete copy, but XML is not something you browse. Our
[health export viewer](/tools/health-export-viewer) opens it in your browser,
without uploading it, shows steps, sleep, heart rate, weight and workouts by
day, and saves a daily CSV.

## Option 2: keep your history in a record both phones can open

A personal health record that lives on a server doesn't care which phone you
hold. OpenValens works this way: the record is on OpenValens Cloud, hosted in
the EU, or on your own server, and the iPhone and Android apps both sign in to
it. As of December 2026:

1. **On the iPhone,** install OpenValens, sign in, open **Settings → Health
   data** and allow access. The first sync reads your **whole history** for
   steps, heart rate, active energy, walking and running distance, weight,
   body fat, sleep and workouts. A long history can take a while: keep the app
   open and check that the same screen shows a recent sync before you reset
   the iPhone.
2. **On the Android phone,** install OpenValens and sign in to the same
   account. Your Apple Health history is already there, next to anything else
   you keep in the record, such as lab results or your food diary.
3. **From now on,** allow the Android app to read Health Connect under
   **Settings → Health data**. It reads the same kinds of data from whatever
   writes to Health Connect on the new phone: the last 30 days on its first
   sync, then everything new. A supported Garmin, Amazfit, Huawei or Xiaomi
   watch can also sync straight to the app over Bluetooth
   ([device list](/devices)).

What it doesn't carry:

- **Other data types.** Only the types above come from Apple Health. HRV,
  blood oxygen, medications, health records and the rest stay in your
  `export.xml`.
- **Other Android apps.** OpenValens only reads Health Connect, so your Apple
  Health years show in OpenValens, not in Health Connect or the apps that
  read it.

## Which to choose

| You want                                          | Do this                           |
| ------------------------------------------------- | --------------------------------- |
| A complete copy, whatever happens                 | Option 1, always                  |
| To look at past days or make a spreadsheet        | Option 1 and the export viewer    |
| Your history and new data in one place on Android | Option 2, plus Option 1 as backup |

Coming from Google Fit instead? See
[what to do with your Google Fit data](/learn/data/google-fit-retired-what-to-do).
