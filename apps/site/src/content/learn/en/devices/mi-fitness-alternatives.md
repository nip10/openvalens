---
title: "Mi Fitness alternatives for Xiaomi bands and watches"
description: "Compare Gadgetbridge, Notify, Zepp Life and OpenValens for Xiaomi bands on Android and iPhone."
updated: 2026-12-19
reviewed: OpenValens team
category: devices
translationKey: mi-fitness-alternatives
related:
  - mi-band-iphone
  - gadgetbridge-iphone
  - fitbit-alternatives-no-google
  - fitness-tracker-no-subscription
sources:
  - title: "Google Play: Mi Fitness (Xiaomi Wear)"
    url: https://play.google.com/store/apps/details?id=com.xiaomi.wearable
  - title: "App Store: Mi Fitness (Xiaomi Wear Lite)"
    url: https://apps.apple.com/us/app/mi-fitness-xiaomi-wear-lite/id1493500777
  - title: "Gadgetbridge: Xiaomi watches and bands"
    url: https://gadgetbridge.org/gadgets/wearables/xiaomi/
  - title: "Gadgetbridge: Huami / Xiaomi server pairing"
    url: https://gadgetbridge.org/basics/pairing/huami-xiaomi-server/
  - title: "Gadgetbridge releases (Codeberg)"
    url: https://codeberg.org/Freeyourgadget/Gadgetbridge/releases
  - title: "Google Play: Notify for Xiaomi/Mi Band 8-11"
    url: https://play.google.com/store/apps/details?id=com.mc.xiaomi1
  - title: "Google Play: Zepp Life"
    url: https://play.google.com/store/apps/details?id=com.xiaomi.hm.health
  - title: "Xiaomi: Privacy Policy (31 July 2026)"
    url: https://privacy.mi.com/all/en_US/
faq:
  - q: "Is there an open-source alternative to Mi Fitness?"
    a: "On Android, Gadgetbridge. It is open source, needs no account for daily use and supports the Mi Band 1 to 7, the Xiaomi Smart Band 8, 9 and 10 and several Redmi watches, with a key from the maker's app for most of them. On iPhone and Android, OpenValens, also open source, syncs the records from many of the same bands."
  - q: "What can I use instead of Mi Fitness on iPhone?"
    a: "For a Mi Band 7 or older, Zepp Life is still on the App Store. For a Smart Band 8 or later we found no full replacement on the App Store. The OpenValens iPhone app syncs steps from the Smart Band 8, 9 and 10, but doesn't send notifications or set alarms."
  - q: "Do I still need Mi Fitness once?"
    a: "For the Smart Band 8 and later, yes, in practice. Gadgetbridge's guide says these bands need a key that's created when the band is paired in Mi Fitness, and that there is no way to generate it locally yet."
---

On Android, Gadgetbridge can replace Mi Fitness for many Xiaomi bands. On
iPhone and Android, OpenValens can sync **steps only** from compatible Smart
Band 8, 9 and 10 models. You need the pairing key from Mi Fitness once.
Keep Mi Fitness for alarms and firmware updates.

## The comparison

| App                                                                                            | Phones          | Open source    | Xiaomi models                                                                | Beyond syncing records                                                             | Price                                                                                                             | Latest version            |
| ---------------------------------------------------------------------------------------------- | --------------- | -------------- | ---------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- | ------------------------- |
| [Mi Fitness](https://play.google.com/store/apps/details?id=com.xiaomi.wearable)                | Android, iPhone | No             | Xiaomi and Redmi watches and bands                                           | The maker's full app; writes to Health Connect                                     | Free                                                                                                              | 3.60.0i, 5 Nov (Play)     |
| [Zepp Life](https://play.google.com/store/apps/details?id=com.xiaomi.hm.health)                | Android, iPhone | No             | Mi Band 7 and older, Mi scales                                               | The maker's app for those bands                                                    | Free                                                                                                              | 6.17.1, 8 Dec (Play)      |
| [Gadgetbridge](https://gadgetbridge.org/gadgets/wearables/xiaomi/)                             | Android         | Yes (AGPL-3.0) | Mi Band 1 to 7, Smart Band 8, 9, 10 and more, Redmi watches                  | Meant to replace the maker's app; features vary by model; writes to Health Connect | Free                                                                                                              | 2026.11.1, 7 Nov          |
| [Notify for Xiaomi/Mi Band 8-11](https://play.google.com/store/apps/details?id=com.mc.xiaomi1) | Android         | No             | Smart Band 8 to 11, Mi Band 7 Pro, Redmi Watch 2 to 6, Xiaomi Watch S1 to S3 | Its own app features; Health Connect, Strava, GPX and TCX export                   | Free with in-app purchases (US$0.49 to US$5.49 an item)                                                           | 24.3.0, 15 Dec            |
| [OpenValens](/devices/xiaomi)                                                                  | Android, iPhone | Yes (AGPL-3.0) | Mi Band 2 to 7, Smart Band 8, 9, 10, Redmi Watch 5, 6 and others             | None: it syncs records only                                                        | Cloud {{cloud-price}} after 30 days free. [Self-hosting](/self-hosting) has no software fee. Hosting costs extra. | 1.3.0, 11 Dec (App Store) |

Dates are 2026, from Google Play, Codeberg and the App Store. Notify's
developer, OneZeroBit, also has a separate "Notify for Mi Band 1-7 (Old)"
app, and says it isn't affiliated with Xiaomi.

## The key you need once

Xiaomi's bands only talk to an app that knows their pairing key.
[Gadgetbridge's guide](https://gadgetbridge.org/basics/pairing/huami-xiaomi-server/)
sets out which app creates it:

| Band                                             | Key                                      |
| ------------------------------------------------ | ---------------------------------------- |
| Mi Band 1, 1A, 1S, 2 and 3                       | None: Gadgetbridge pairs them on its own |
| Mi Band 4, 5, 6 and 7                            | From Mi Fit, Zepp or Zepp Life           |
| Smart Band 8 and later, Redmi and Xiaomi watches | From Mi Fitness                          |

The guide says there is no way to generate these keys locally yet, and that
unpairing the band in the maker's app, or resetting it, makes the key
invalid. Our guide to
[a Mi Band on iPhone without Mi Fitness](/learn/devices/mi-band-iphone-without-mi-fitness)
gives the steps.

## On Android

Gadgetbridge is the open-source option. Its Xiaomi page rates the Mi Band 1
to 7 and the Smart Band 8 "highly supported", and the Smart Band 9 and 10
"mostly supported"; newer and Pro variants are marked experimental or
unknown ([Gadgetbridge](https://gadgetbridge.org/gadgets/wearables/xiaomi/)).
It is built to be used instead of the maker's app, and the Xiaomi page
lists the features each model has in it. Notify is a closed-source app with in-app purchases that
covers the newest bands, keeps data on the phone and writes to Health
Connect, per its Play listing. If you need features only Xiaomi's app has,
Mi Fitness itself writes to Health Connect, so other apps can read its data.

## On iPhone

Zepp Life still covers the Mi Band 7 and older. For newer bands we found no
App Store app that replaces Mi Fitness; Gadgetbridge has no iPhone version
(see [Gadgetbridge for iPhone](/learn/devices/gadgetbridge-iphone)).

## Where OpenValens fits

OpenValens syncs records, not settings. From its device code, as of
December 2026:

- The Mi Band 2 to 6 and the Xiaomi Smart Band 7 sync **steps, heart rate
  and sleep**, on iPhone and Android.
- The Xiaomi Smart Band 8, 9 and 10 sync **steps only**, for now. The
  Redmi Watch 5, 5 Lite, 6 and Move and the Xiaomi Watch S4 sync steps too.
  Other models are Experimental; the [Xiaomi](/devices/xiaomi) and
  [Mi Band](/devices/mi-band) hubs list each one.
- Every one needs its pairing key once, as above.
- It doesn't send notifications, set alarms, change watch faces or update
  firmware. For those, keep Mi Fitness or use Gadgetbridge on Android.
- The records go to your OpenValens record, on OpenValens Cloud in the EU or
  your own server, next to anything your phone keeps in Apple Health or
  Health Connect.

If you'd rather change band, see
[fitness trackers without a subscription](/learn/devices/fitness-tracker-without-subscription).
