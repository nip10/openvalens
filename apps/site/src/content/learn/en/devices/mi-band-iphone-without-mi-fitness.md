---
title: "Use a Xiaomi Smart Band or Mi Band on iPhone without Mi Fitness"
description: "Which Xiaomi Smart Band and Mi Band models sync on iPhone without Mi Fitness, what syncs from each, and how to get the pairing key once."
updated: 2026-12-19
reviewed: OpenValens team
category: devices
translationKey: mi-band-iphone
related:
  - gadgetbridge-iphone
  - amazfit-iphone
  - fitness-tracker-no-subscription
sources:
  - title: "Gadgetbridge: Huami / Xiaomi server pairing"
    url: https://gadgetbridge.org/basics/pairing/huami-xiaomi-server/
  - title: "Gadgetbridge: Xiaomi watches and bands"
    url: https://gadgetbridge.org/gadgets/wearables/xiaomi/
  - title: "Gadgetbridge: Frequently asked questions"
    url: https://gadgetbridge.org/faq/
faq:
  - q: "Does the Xiaomi Smart Band 10 work with an iPhone without Mi Fitness?"
    a: "For its step history, yes: the OpenValens iPhone app syncs steps from the Smart Band 8, 9 and 10 over Bluetooth. You need Mi Fitness once, to pair the band and get its pairing key. Heart rate and sleep don't sync from these bands yet."
  - q: "Will I get notifications on my band without Mi Fitness?"
    a: "Not from OpenValens. It only syncs records into your own record; it doesn't send notifications, set alarms or change watch faces."
  - q: "What happens if I unpair the band in Mi Fitness?"
    a: "The key changes. Gadgetbridge's guide says the key is invalidated whenever you unpair, and that a factory reset needs a new key too. Get the new key and enter it again."
  - q: "Do I need a Xiaomi account?"
    a: "Only once, to pair the band in Mi Fitness so it has a key. After that, OpenValens doesn't use your Xiaomi account."
---

Yes, with a limit. The OpenValens iPhone app syncs the Xiaomi Smart Band 8,
9 and 10 directly over Bluetooth, without Mi Fitness running, but for now it
syncs **steps only** from them. Older bands sync more: the Mi Band 2 to 6 and
the Xiaomi Smart Band 7 sync steps, heart rate and sleep. Every one of them
needs its pairing key, which you get once from a band that was paired in the
maker's app. This page lists each model's status and the steps.

## Which bands sync, and what

These come from the same data as the [Xiaomi](/devices/xiaomi),
[Mi Band and older Amazfit](/devices/mi-band) and [Amazfit](/devices/amazfit)
hubs, as of the date above. Every model below syncs on iPhone and on Android.
"Experimental" means it may not work yet: Gadgetbridge, whose protocol work
OpenValens builds on, marks it experimental.

| Band                                                | Status       | What syncs               |
| --------------------------------------------------- | ------------ | ------------------------ |
| Mi Band 2, Mi Band 2 HRX, Mi Band 3                 | Supported    | Steps, heart rate, sleep |
| Mi Smart Band 4, 5 and 6                            | Supported    | Steps, heart rate, sleep |
| Xiaomi Smart Band 7                                 | Supported    | Steps, heart rate, sleep |
| Xiaomi Smart Band 7 Pro                             | Experimental | Steps                    |
| Xiaomi Smart Band 8, 9 and 10                       | Supported    | Steps                    |
| Smart Band 8 Active, 8 Pro, 9 Active, 9 Pro, 10 Pro | Experimental | Steps                    |
| Xiaomi Smart Band 11 and 11 Active                  | Experimental | Steps                    |
| Mi Smart Band 4C, Redmi Smart Band 2, 3 and Pro     | Experimental | Steps                    |

Why only steps from the newer bands: they use Xiaomi's newer protocol, and
for now OpenValens reads only the steps from their daily activity files.
The Smart Band 7 still runs Zepp OS, so it syncs like an Amazfit watch.

Redmi watches and Xiaomi watches use the same newer protocol: the Redmi Watch
5, 5 Lite, 6 and Move and the Xiaomi Watch S4 are Supported, for steps. The
[Xiaomi hub](/devices/xiaomi) lists the rest.

## What you give up without Mi Fitness

OpenValens syncs records. It doesn't send notifications to the band, set
alarms, change watch faces or update firmware. Use Mi Fitness for those, or
Gadgetbridge on an Android phone. Gadgetbridge has no iPhone version; see
[Gadgetbridge for iPhone](/learn/devices/gadgetbridge-iphone).

## Get the pairing key once

The band only talks to an app that knows its 16-byte key, and the key is
created when the band is paired in the maker's app (Mi Fitness for the Smart
Band 8 and later; Zepp Life or Mi Fit for older bands). OpenValens has no
Xiaomi login, so it can't fetch the key for you.

[Gadgetbridge's key guide](https://gadgetbridge.org/basics/pairing/huami-xiaomi-server/)
lists the ways to get it, such as a key extractor for Xiaomi's cloud, or the
Mi Fitness log files. Three things from that guide matter:

- Unpairing the band in the maker's app makes the key invalid.
- A factory reset changes the band's Bluetooth address, so you need a new key.
- Don't unpair the band in the maker's app to stop it connecting. Uninstall
  the app or remove its Bluetooth permission instead.

## Set it up on iPhone

1. Pair the band in Mi Fitness once, and get its key with the guide above.
2. Uninstall Mi Fitness or remove its permissions, as Gadgetbridge's guide
   advises, so it doesn't compete for the band. Don't unpair the band in it.
3. Install the OpenValens app, sign in, and open Settings, then Devices.
4. Under Direct devices, pick your band and connect.
5. Enter the key: 32 hexadecimal characters, with or without a leading `0x`.
6. Tap "Sync steps" to fetch the records stored on the band.

The records go to your own OpenValens server: [OpenValens Cloud](/#pricing)
or a server you run. They sit next to anything your iPhone already keeps in
Apple Health, which the app can read too.
