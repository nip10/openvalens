---
title: "Gadgetbridge for iPhone: is there one?"
description: "No: Gadgetbridge is Android-only. What iPhone users can use instead, which watch families sync on iPhone, and which only sync on Android."
updated: 2026-12-19
reviewed: OpenValens team
category: devices
translationKey: gadgetbridge-iphone
related:
  - mi-band-iphone
  - amazfit-iphone
  - colmi-ring-iphone
  - huawei-android
sources:
  - title: "Gadgetbridge: Frequently asked questions"
    url: https://gadgetbridge.org/faq/
  - title: "Gadgetbridge source code and README (Codeberg)"
    url: https://codeberg.org/Freeyourgadget/Gadgetbridge
  - title: "Gadgetbridge: Health Connect integration"
    url: https://gadgetbridge.org/basics/integrations/health-connect/
  - title: "Gadgetbridge: Supported gadgets"
    url: https://gadgetbridge.org/gadgets/
faq:
  - q: "Is Gadgetbridge on the App Store?"
    a: "No. As of December 2026, Gadgetbridge is an Android app only. Its FAQ says it is built with a lot of Android-specific code, and that an iOS version would need a complete rewrite. It is distributed through F-Droid, IzzyOnDroid and Codeberg."
  - q: "Is OpenValens a port of Gadgetbridge?"
    a: "No. OpenValens is a separate app that keeps a personal health record. Its direct Bluetooth support ports Gadgetbridge's protocol work (AGPL), and credits it, to sync records from watches, bands and rings on iPhone and Android."
  - q: "Can OpenValens show notifications on my watch or install watch faces?"
    a: "No. OpenValens only syncs records, such as steps, heart rate and sleep, into your own record. Gadgetbridge is a full companion app with notifications, music control, alarms and firmware installs, on Android."
  - q: "Why does my Huawei watch only get a connection check on iPhone?"
    a: "Most newer Huawei and Honor watches send their history over Bluetooth Classic, which iPhone apps can't use for them. On Android, OpenValens syncs them."
---

There is no Gadgetbridge for iPhone. As of December 2026, Gadgetbridge is an
Android app only: its [FAQ](https://gadgetbridge.org/faq/) answers the iOS
question with "No, Gadgetbridge is built with a lot of Android specific code
and dependencies", and says an iOS version would need a complete rewrite. If
you have an iPhone and want your watch's records without the maker's app,
OpenValens is one option: its iPhone app syncs many watches, bands and rings
directly over Bluetooth, using protocol work ported from Gadgetbridge.

## What Gadgetbridge is

Gadgetbridge is a free, open-source Android app, built by volunteers, that
replaces the makers' own apps for watches, bands, rings and other Bluetooth
gadgets. It needs no account and keeps everything on the phone. Its
[README on Codeberg](https://codeberg.org/Freeyourgadget/Gadgetbridge)
describes it as "an Android application", licensed under the AGPLv3, and
lists F-Droid, IzzyOnDroid and Codeberg as the places to get it. Its
[device list](https://gadgetbridge.org/gadgets/) runs to hundreds of models.

If you have an Android phone, Gadgetbridge is an excellent choice, and we
recommend it.

## How OpenValens relates to it

OpenValens is not Gadgetbridge for iPhone. It is a personal health record:
your sleep, workouts, steps, lab results, food and other records in one place
you control, on OpenValens Cloud or your own server. Its iPhone and Android
apps can talk to supported devices directly over Bluetooth, and most of that
protocol code is ported from Gadgetbridge, under the same AGPL licence. Each
[device hub](/devices) links the matching Gadgetbridge pages.

The two do different jobs:

|                               | Gadgetbridge                                                                     | OpenValens                                                         |
| ----------------------------- | -------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| Phones                        | Android                                                                          | iPhone and Android                                                 |
| What it does with your device | Full companion: notifications, music, alarms, settings, firmware and watch faces | Syncs records (steps, heart rate, sleep and more) into your record |
| Where the data goes           | Stays on the phone                                                               | Your OpenValens server (Cloud or self-hosted)                      |
| Device list                   | Hundreds of gadgets                                                              | Fewer: see [the device list](/devices)                             |

## Which families sync on iPhone

Everything below comes from the same data as the [device list](/devices),
which shows every model and its status. "Supported" means records sync;
"Experimental" means a model may not work yet, and its row says why.

These families sync their records on iPhone as well as Android, over
Bluetooth LE:

- **Garmin watches**: steps, heart rate, sleep, HRV, resting heart rate, SpO₂,
  breathing rate and workouts. See [Garmin](/devices/garmin).
- **Amazfit (Zepp OS)**: steps, heart rate and sleep, with the device's
  pairing key once. See [Amazfit](/devices/amazfit) and
  [Amazfit on iPhone](/learn/devices/amazfit-iphone-without-zepp).
- **Older Amazfit, Zepp and Mi Band (2 to 6)**: steps, heart rate and sleep,
  with the pairing key. See [Mi Band and older Amazfit](/devices/mi-band).
- **Xiaomi Smart Band 8 and later, Redmi and Xiaomi watches**: steps only for
  now, with the pairing key. See [Xiaomi](/devices/xiaomi) and
  [Mi Band on iPhone](/learn/devices/mi-band-iphone-without-mi-fitness).
- **Colmi and Yawell smart rings**: steps, heart rate and sleep, no key. See
  [Colmi rings](/devices/colmi-rings) and
  [the Colmi ring on iPhone](/learn/devices/colmi-ring-app-iphone).
- **Huawei and Honor bands, and older Bluetooth LE watches**: steps, heart rate
  and sleep, with a limit on iPhone (below). See [Huawei](/devices/huawei).
- **Fossil and Skagen hybrids, some Casio G-Shock models, Bangle.js, GloryFit, Moyoung and
  FitPro watches**, plus heart-rate straps, blood-pressure cuffs, thermometers
  and Bluetooth scales. Each hub on [the device list](/devices) says what
  syncs.

## What doesn't sync on iPhone

- **Bluetooth Classic devices.** Most newer Huawei and Honor watches and
  Garmin Edge bike computers send their records over Bluetooth Classic, which
  iPhone apps can't use for them. On the Huawei side that is the Watch GT 2
  and GT 2 Pro (not the GT 2e), GT 3 and later, GT Cyber, GT Runner and
  Runner 2, Watch Fit 2 and later, Watch 3 and later,
  Watch D2 and D3, Watch Ultimate and Ultimate 2, Talk Band B6, and Honor's
  MagicWatch 2, Watch GS 3, GS Pro and Watch 4 and later. On iPhone the app only checks the connection; on Android they sync.
  See [Huawei watches on Android](/learn/devices/huawei-watch-android-without-huawei-health).
- **Some Huawei and Honor Bluetooth LE bands and watches.** A device that
  pairs with an older method needs its Bluetooth address, which iPhone keeps
  hidden, so its first sync can't finish on iPhone. The device picks the
  method, so which models are affected isn't known in advance. Newer ones
  pair another way and sync.
- **Pebble.** Pebble Classic 2, Pebble 2 Duo and Pebble Time 2 (all
  Experimental) sync on iPhone only if the watch is already paired with the
  phone, for example by the Pebble app. Older Pebbles can't connect.

## If you also have an Android phone

On Android you can use both. Gadgetbridge can write your device's data to
Health Connect on the phone, and "no data is sent to external servers"
through it, as its
[Health Connect page](https://gadgetbridge.org/basics/integrations/health-connect/)
puts it. The OpenValens Android app reads Health Connect, so those records can
reach your OpenValens server without OpenValens talking to the watch at all.

## How to start on iPhone

1. Check your model on [the device list](/devices).
2. Install the OpenValens app from the App Store and sign in to
   [OpenValens Cloud](/#pricing) or your own server.
3. Open Settings, then Devices. Under Direct devices, pick your device and
   connect.
4. If the hub says your device needs a pairing key, enter it once, then tap
   "Sync steps".
