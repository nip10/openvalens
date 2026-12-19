---
title: "Use an Amazfit watch on iPhone without the Zepp app"
description: "Sync steps, heart rate and sleep from an Amazfit watch on iPhone without the Zepp app: which models work, the one-time key, and the steps."
updated: 2026-12-19
reviewed: OpenValens team
category: devices
translationKey: amazfit-iphone
related:
  - gadgetbridge-iphone
  - mi-band-iphone
  - fitness-tracker-no-subscription
sources:
  - title: "Gadgetbridge: Huami / Xiaomi server pairing"
    url: https://gadgetbridge.org/basics/pairing/huami-xiaomi-server/
  - title: "Gadgetbridge: Amazfit watches and bands"
    url: https://gadgetbridge.org/gadgets/wearables/amazfit/
  - title: "Gadgetbridge: Frequently asked questions"
    url: https://gadgetbridge.org/faq/
faq:
  - q: "Do I need the Zepp app at all?"
    a: "Once. The watch must be paired in the Zepp app so that it has a pairing key, and you get that key from your Zepp account. After that, the OpenValens app syncs the watch without the Zepp app."
  - q: "Which Amazfit watches work on iPhone?"
    a: "Every Amazfit model OpenValens lists syncs on iPhone and Android, from the Bip, GTR and GTS to the Balance, Active, Cheetah, T-Rex and the Helio Strap. Some newer models are still Experimental; the device hubs list each one."
  - q: "Will PAI or Readiness come across?"
    a: "No. Those scores are calculated by Zepp and stay in the Zepp app. OpenValens syncs the underlying steps, heart rate and sleep."
  - q: "Does it show notifications on the watch?"
    a: "No. OpenValens only syncs records. Notifications, watch faces, settings and firmware updates stay with the Zepp app."
---

Yes. The OpenValens iPhone app talks to Amazfit watches directly over
Bluetooth and saves their stored **steps, heart rate and sleep** into your
own record, without the Zepp app running. You need the watch's pairing key
once, and you get it from a watch that was paired in the Zepp app. Every
Amazfit model OpenValens lists syncs on iPhone as well as Android. This page
covers which models, what you keep and lose, and the steps.

## Which models

Two hubs list every model with its status, from the same data the app uses:

- **[Amazfit (Zepp OS)](/devices/amazfit)**: the Active, Balance, Bip 5 and
  later, Cheetah, Falcon, GTR 3 and later, GTS 3 and later, T-Rex 2 and later,
  Band 7, and the Helio Strap and Helio Ring. Most are Supported; as of the
  date above the Active Edge, Balance Ultra, Cheetah 2 Pro, Cheetah 2 Ultra,
  T-Rex 3, T-Rex Ultra 2 and Helio Ring are Experimental, because
  Gadgetbridge, whose protocol work OpenValens builds on, marks them
  experimental.
- **[Older Amazfit, Zepp and Mi Band](/devices/mi-band)**: the Bip, Bip S, Bip
  U and Bip 3 families, Cor, GTR and GTR 2, GTS and GTS 2, Neo, Pop, T-Rex
  and T-Rex Pro, Verge Lite, Amazfit X, Zepp E and Band 5. All Supported.

Every one of them syncs on iPhone and Android alike: these watches use
Bluetooth LE, which both phones give apps.

## What syncs, and what stays in Zepp

| You keep, in your own record                                    | Stays in the Zepp app              |
| --------------------------------------------------------------- | ---------------------------------- |
| Steps, minute by minute                                         | PAI and Readiness scores           |
| Heart rate                                                      | Watch faces and settings           |
| Sleep (estimated from activity minutes on older Zepp OS models) | Notifications and firmware updates |

The records go to your OpenValens server, [OpenValens Cloud](/#pricing) or a
server you run, not to Zepp.

## Get the pairing key once

Amazfit watches only share their data with an app that knows their 16-byte
key, created when the watch is paired in the Zepp app. OpenValens has no
Zepp login, so it can't fetch the key for you.
[Gadgetbridge's key guide](https://gadgetbridge.org/basics/pairing/huami-xiaomi-server/)
lists the ways to get it: the simplest runs a script on Zepp's watch-face
site from a computer, and works for watches paired in the Zepp app; there
are also
tools such as huafetcher and huami-token. From the same guide:

- Unpairing the watch in the Zepp app makes the key invalid.
- A factory reset changes the watch's Bluetooth address and needs a new key.
- To stop the Zepp app connecting, uninstall it or remove its permissions;
  don't unpair the watch in it.

## Set it up on iPhone

1. Pair the watch in the Zepp app once, and get the key with the guide above.
2. Uninstall the Zepp app or remove its permissions. Don't unpair the watch.
3. Install the OpenValens app, sign in, then open Settings, then Devices.
4. Under Direct devices, pick your watch and connect.
5. Enter the key: 32 hexadecimal characters, with or without `0x` in front.
6. Tap "Sync steps" to fetch the records stored on the watch.

On Android, Gadgetbridge is another way to use an Amazfit without the Zepp
app; it has no iPhone version (see
[Gadgetbridge for iPhone](/learn/devices/gadgetbridge-iphone)). For a band
from Xiaomi, see [Xiaomi Smart Band on iPhone](/learn/devices/mi-band-iphone-without-mi-fitness).
