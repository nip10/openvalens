---
title: "Is there an Apple Health for Android? What Android offers"
description: "Android has Health Connect, a store for health data, not an app like Apple Health. What it does, what Google Health and Samsung Health add, and other options."
updated: 2026-12-19
reviewed: OpenValens team
category: data
translationKey: apple-health-alternative-android
related:
  - apple-health-to-android
  - google-health-app-alternatives
  - samsung-health-alternatives
  - open-source-health-apps
sources:
  - title: "Android Developers: Health Connect availability"
    url: https://developer.android.com/health-and-fitness/guides/health-connect/plan/availability
  - title: "Android Developers: Health Connect data types"
    url: https://developer.android.com/health-and-fitness/guides/health-connect/plan/data-types
  - title: "Android Help: Get started with Health Connect"
    url: https://support.google.com/android/answer/12201227
  - title: "Android Help: Manage your Health Connect data"
    url: https://support.google.com/android/answer/12201872
  - title: "Android Help: Export and import your Health Connect data"
    url: https://support.google.com/android/answer/15323271
  - title: "Google Health Help: Track activity with your phone"
    url: https://support.google.com/googlehealth/answer/14236404
  - title: "Google Health Help: Changes in the Google Health app"
    url: https://support.google.com/googlehealth/answer/17068213
  - title: "Google Health Help: What is Health Connect?"
    url: https://support.google.com/googlehealth/answer/14506680
  - title: "Samsung: Samsung Health"
    url: https://www.samsung.com/us/apps/samsung-health/
  - title: "Samsung Developer: Accessing Samsung Health data through Health Connect (18 February 2025)"
    url: https://developer.samsung.com/health/blog/en/accessing-samsung-health-data-through-health-connect
  - title: "Health Sync: About"
    url: https://healthsync.app/about/
  - title: "Gadgetbridge: Health Connect integration"
    url: https://gadgetbridge.org/basics/integrations/health-connect/
  - title: "Apple: Share your health data in Health on iPhone"
    url: https://support.apple.com/guide/iphone/share-your-health-data-iph5ede58c3d/ios
  - title: "Apple: Download health records on iPhone"
    url: https://support.apple.com/guide/iphone/download-health-records-iphc30019594/ios
faq:
  - q: "Does Android have a health app like the iPhone's?"
    a: "Not one built into every phone. Android 14 and later include Health Connect, which stores health data from your apps on the phone and lets you browse and delete it, but it has no dashboard or charts. For those you use an app on top of it, such as Google Health or Samsung Health."
  - q: "Can I back up Health Connect?"
    a: "Yes, on Android 14 and later. Google's help page describes a scheduled export, daily, weekly or monthly, that saves a ZIP file to a cloud storage app, and an import from that file. Health records aren't included in the export."
  - q: "Why does a new app only see my last 30 days from Health Connect?"
    a: "By default, an app you connect can read the last 30 days plus anything new. An app has to ask for a separate history permission to read further back, and you can grant or refuse it."
---

Android has no built-in app that matches Apple Health one to one. What
every phone on Android 14 or later has is **Health Connect**: a store for
health data on the phone, which apps write to and read from, with screens to
browse and delete entries but no dashboard. The dashboard comes from an app
on top: Google Health on any Android phone, Samsung Health on Samsung's and
others, or an app of your choice. This page sets out what each piece does,
from Google's, Samsung's and Apple's own pages, checked on 19 December 2026.

## What Health Connect is

- **Built in from Android 14.** It is part of the system, under Settings,
  then Security and privacy, then Privacy Controls. On Android 9 to 13 it is
  an app from Google Play
  ([Android Developers](https://developer.android.com/health-and-fitness/guides/health-connect/plan/availability)).
- **On the phone, not in the cloud.** Google's help page calls it "a
  database that's stored on your device"
  ([Android Help](https://support.google.com/android/answer/12201227)).
- **Many data types.** Activity, body measurements, cycle tracking,
  nutrition, sleep, vitals and mindfulness, and medical records in FHIR
  format
  ([data types](https://developer.android.com/health-and-fitness/guides/health-connect/plan/data-types)).
- **A browser, not a dashboard.** You can browse each data type, see every
  entry on a calendar and delete entries, and see which apps read your data
  ([Android Help](https://support.google.com/android/answer/12201872)).
  Google's page mentions no charts or trends.
- **Steps from the phone.** On Android 14 and later it counts steps with the
  phone itself once an app may read steps.
- **Export and import.** On Android 14 and later, a scheduled export saves a
  ZIP file to a cloud storage app, and you can import it on another phone.
  Health records aren't exported
  ([Android Help](https://support.google.com/android/answer/15323271)).
- **A 30-day window for new apps.** An app you connect reads the last 30
  days plus anything new, unless it asks for and gets the history
  permission.

## Apple Health and Android, side by side

| What you want                  | iPhone                                                                                                                       | Android                                                                                                             |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| One store apps share           | Apple Health                                                                                                                 | Health Connect                                                                                                      |
| Charts and trends of that data | The Health app                                                                                                               | An app on top: Google Health, Samsung Health or another                                                             |
| Records from your clinic       | Health Records, in some countries ([Apple](https://support.apple.com/guide/iphone/download-health-records-iphc30019594/ios)) | Medical records in Health Connect, written by apps that support them; Google Health syncs medical records in the US |
| Medications and supplements    | Medications in the Health app                                                                                                | No built-in feature; Samsung Health has one in the US, India and Korea, or use a separate app                       |
| Export everything              | Export All Health Data, as XML ([Apple](https://support.apple.com/guide/iphone/share-your-health-data-iph5ede58c3d/ios))     | Health Connect's scheduled export, on Android 14 and later                                                          |

## The apps that sit on top

| App                       | Who makes it             | Phones                           | Health Connect                                        | Price                                                                                                             |
| ------------------------- | ------------------------ | -------------------------------- | ----------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Google Health (ex-Fitbit) | Google                   | Android 9 and later; also iPhone | Reads and writes                                      | Free; Premium US$9.99 a month                                                                                     |
| Samsung Health            | Samsung                  | Android 10 and later, any maker  | Reads and writes 18 data types                        | Free; some content paid                                                                                           |
| Health Sync               | appyhapps.nl B.V.        | Android                          | Copies data between Health Connect and other services | One-week trial, then a one-time licence or a subscription                                                         |
| Gadgetbridge              | Open-source project      | Android                          | Writes watch and band data                            | Free                                                                                                              |
| OpenValens                | Open-source project (us) | Android, iPhone and web          | Reads                                                 | Cloud {{cloud-price}} after 30 days free. [Self-hosting](/self-hosting) has no software fee. Hosting costs extra. |

Google Health works with just a phone: it counts steps, distance and
calories from the phone
([Google Health Help](https://support.google.com/googlehealth/answer/14236404)).
Without a Fitbit or Pixel Watch, though, it shows the Today and Health tabs
only, and Premium coaching needs one of those watches
([Google Health Help](https://support.google.com/googlehealth/answer/17068213)).
Samsung Health is free on Google Play for other makers' phones too
([Samsung](https://www.samsung.com/us/apps/samsung-health/)). Samsung's
developer blog lists what it shares with Health Connect, and notes that its
activity tracker data isn't synced
([Samsung Developer](https://developer.samsung.com/health/blog/en/accessing-samsung-health-data-through-health-connect)).
Health Sync is a paid bridge app with no account of its own
([Health Sync](https://healthsync.app/about/)), and Gadgetbridge can write
the data of the watches it supports to Health Connect
([Gadgetbridge](https://gadgetbridge.org/basics/integrations/health-connect/)).

## Where OpenValens fits

If what you miss from Apple Health is one record with everything in it,
OpenValens is one way to get that on Android, as of December 2026:

- The Android app reads steps, heart rate, sleep, weight, body fat,
  distance, active calories and workouts from Health Connect, and asks for
  the history permission so it can read past the first 30 days.
- It keeps what Health Connect doesn't show well: lab results marker by
  marker, clinical records, a meal diary, cycle, supplements and custom
  trackers,
  with charts on the phone and on the web.
- It syncs many Garmin, Amazfit, Huawei and Xiaomi devices over Bluetooth
  without the maker's app; see the [device list](/devices).
- It exports everything as JSON or CSV, and the same record opens on an
  iPhone if you switch back.

If you're moving from an iPhone, start with
[moving your Apple Health data to Android](/learn/data/move-apple-health-data-to-android):
Apple's transfer tool leaves Health data behind.
