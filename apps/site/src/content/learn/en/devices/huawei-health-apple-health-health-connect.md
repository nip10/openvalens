---
title: "Get Huawei Health data into Apple Health or Health Connect"
description: "The honest options for moving Huawei Health data to Apple Health or Health Connect: Huawei's own sharing setting, a bridge app, or skipping Huawei Health."
updated: 2026-12-19
reviewed: OpenValens team
category: devices
translationKey: huawei-health-data
related:
  - huawei-android
  - gadgetbridge-iphone
  - colmi-ring-iphone
sources:
  - title: "Huawei: Statement About Huawei Health and Privacy (Huawei Services (Hong Kong), last updated 9 September 2026)"
    url: https://privacy-dre.dbankcdn.com/agreement/scope/huawei/health/privacy-statement/hkgroup_b0_20260910_0/default/privacy-statement-en-us.htm
  - title: "Apple Support: Share your data in Health on iPhone"
    url: https://support.apple.com/guide/iphone/share-your-health-data-iph5ede58c3d/ios
  - title: "Android Help: Get started with Health Connect"
    url: https://support.google.com/android/answer/12201227?hl=en
  - title: "Androidworld: Zo werkt Google Health met Garmin, Huawei en andere smartwatches (26 August 2026)"
    url: https://androidworld.nl/achtergrond/zo-werkt-google-health-met-garmin-huawei-en-andere-smartwatches/
faq:
  - q: "Can Huawei Health sync to Apple Health?"
    a: "Huawei says so. Its Huawei Health privacy statement, last updated 9 September 2026, says you can share your fitness and sleep data to Apple Health, only after you authorise it, and that you change this under Me, Privacy management, Data sharing and authorization."
  - q: "Can Huawei Health sync to Health Connect?"
    a: "The same statement says Huawei Health can share fitness and sleep data to Health Connect on Android, with your consent. Whether the option appears depends on your app version and region: in August 2026 a Dutch review still described the Health Connect route as going through the third-party Health Sync app."
  - q: "Does OpenValens write my Huawei watch's data to Apple Health or Health Connect?"
    a: "No. OpenValens only reads from Apple Health and Health Connect. If you sync the watch to OpenValens directly, its records go into your OpenValens record, not into the phone's health store."
---

There are three honest routes. **First**, Huawei Health itself can share
fitness and sleep data with Apple Health and with Health Connect, according
to Huawei's own privacy statement, once you allow it in the app. **Second**,
if your Huawei Health has no Health Connect option, people use third-party
bridge apps. **Third**, if the goal is to keep your watch's records somewhere
other than Huawei's cloud, you can skip Huawei Health and sync the watch
straight to OpenValens. That third route does **not** fill Apple Health or
Health Connect, though: OpenValens only reads from them.

## Route 1: Huawei Health's own sharing setting

Huawei's [Huawei Health privacy statement](https://privacy-dre.dbankcdn.com/agreement/scope/huawei/health/privacy-statement/hkgroup_b0_20260910_0/default/privacy-statement-en-us.htm)
(from Huawei Services (Hong Kong), last updated 9 September 2026) says:

- "You can use Huawei Health to share your fitness and sleep data from your
  device to Apple Health Kit", only with your prior authorisation.
- "Huawei Health can share your fitness and sleep data from your device to
  Health Connect on your Android device", only with your consent.
- You adjust it under **Me → Privacy management → Data sharing and
  authorization**.

Huawei publishes more than one version of this statement, by region, and we
couldn't check the screens of every app version, so read the menu path as
Huawei's description rather than a promise for yours.

Then check the phone's side:

- **iPhone:** in the Health app, tap your profile picture, then under Privacy
  tap Apps, and pick Huawei Health to see what it may write
  ([Apple Support](https://support.apple.com/guide/iphone/share-your-health-data-iph5ede58c3d/ios)).
- **Android:** on Android 14 and later, Health Connect is in Settings →
  Security and privacy → Privacy controls → Health Connect; on Android 13 and
  earlier it is an app from Google Play. Under App permissions you choose
  what each app may share
  ([Android Help](https://support.google.com/android/answer/12201227?hl=en)).

## Route 2: a bridge app, if Health Connect isn't offered

If your Huawei Health doesn't offer Health Connect, a third-party app can
copy the data across. In August 2026,
[Androidworld](https://androidworld.nl/achtergrond/zo-werkt-google-health-met-garmin-huawei-en-andere-smartwatches/)
described the Huawei route to Health Connect as going through the Health
Sync app. We haven't tested it and don't recommend a particular one; read its
privacy terms, because your health data passes through it.

## Route 3: skip Huawei Health, sync the watch to OpenValens

The OpenValens app talks to Huawei and Honor watches and bands directly over
Bluetooth and saves steps, heart rate and sleep into your own record, on
[OpenValens Cloud](/#pricing) or your own server:

- **On Android**, every Huawei and Honor model OpenValens lists syncs,
  including the newer Bluetooth Classic watches. See
  [Huawei watches on Android](/learn/devices/huawei-watch-android-without-huawei-health).
- **On iPhone**, only the bands and older Bluetooth LE watches can sync, and
  some of those can't finish their first sync there. The newer watches get a
  connection check only. The [Huawei hub](/devices/huawei) lists each model.

This route puts the records in OpenValens, not in Apple Health or Health
Connect. If you want both, use route 1 for the phone's health store, and let
OpenValens read Apple Health or Health Connect as well.

## Which route for which goal

| Your goal                                                | Route                                                                              |
| -------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Huawei data in Apple Health, keeping Huawei Health       | 1                                                                                  |
| Huawei data in Health Connect, keeping Huawei Health     | 1, or 2 if the option is missing                                                   |
| A record outside Huawei's cloud, no Huawei app           | 3                                                                                  |
| Everything in one place: Huawei, other apps, lab results | 3 for the watch, and OpenValens reads the rest from Apple Health or Health Connect |

For a full copy of what Huawei holds, see
[export your Huawei Health data](/export/huawei-health).
