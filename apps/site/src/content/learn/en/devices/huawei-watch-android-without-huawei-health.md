---
title: "Use a Huawei watch on Android without installing Huawei Health"
description: "Huawei Health isn't on Google Play. How the OpenValens Android app syncs Huawei and Honor watches over Bluetooth instead, and which models work."
updated: 2026-12-19
reviewed: OpenValens team
category: devices
translationKey: huawei-android
related:
  - huawei-health-data
  - gadgetbridge-iphone
  - fitness-tracker-no-subscription
sources:
  - title: "Huawei Support: How to download and update the Huawei Health app"
    url: https://consumer.huawei.com/en/support/content/en-us15981770
  - title: "GSMArena: You can no longer download Huawei Health from the Play Store (2 April 2023)"
    url: https://www.gsmarena.com/you_can_no_longer_download_huawei_health_from_the_play_store-news-58056.php
  - title: "Gadgetbridge: Huawei and Honor watches and bands"
    url: https://gadgetbridge.org/gadgets/wearables/huawei-honor/
faq:
  - q: "Is Huawei Health on Google Play?"
    a: "No. Huawei Health was removed from the Play Store in 2023, as GSMArena reported on 2 April 2023. As of December 2026, Huawei's own download page points Android users to Huawei's website, a QR code and AppGallery, and doesn't mention Google Play."
  - q: "Which Huawei watches sync on Android with OpenValens?"
    a: "Every Huawei and Honor model OpenValens lists syncs on Android, including the Watch GT 2 to GT 7, Watch Fit 2 to Fit 5, Watch 3 to Watch 6, Watch D2 and D3, Watch Ultimate and the Huawei and Honor bands. Some are Experimental; the Huawei hub lists each one."
  - q: "Does it work on iPhone too?"
    a: "Only for the bands and older watches, which use Bluetooth LE, and some of those can't finish their first sync on iPhone. The newer watches send their records over Bluetooth Classic, which iPhone apps can't use for them, so on iPhone the app only checks the connection."
  - q: "Will my watch still get notifications and watch faces?"
    a: "Not from OpenValens, which only syncs records. On Android, Gadgetbridge is a free, open-source companion app that does notifications and much more, and it also works without Huawei Health."
---

You can. The OpenValens Android app pairs with Huawei and Honor watches
directly over Bluetooth and saves their stored **steps, heart rate and
sleep** into your own record, with no Huawei Health and no Huawei ID. This
matters on Android because Huawei Health isn't on Google Play: as of December
2026, Huawei's [download page](https://consumer.huawei.com/en/support/content/en-us15981770)
sends Android users to Huawei's website, a QR code or AppGallery, and the app
left the Play Store in 2023
([GSMArena, 2 April 2023](https://www.gsmarena.com/you_can_no_longer_download_huawei_health_from_the_play_store-news-58056.php)).

## Which watches sync on Android

Every Huawei and Honor model on the [Huawei hub](/devices/huawei) syncs on
Android. Most newer watches send their history over **Bluetooth Classic**,
and OpenValens has its own Bluetooth Classic connection on Android for them;
the bands and older watches use Bluetooth LE. As of the date above:

| Watch                                                                                                                                                                                                                                                                         | Status on Android |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- |
| [Watch GT 2](/devices/huawei/watch-gt-2), [GT 3](/devices/huawei/watch-gt-3), GT 3 Pro, GT 3 SE, [GT 4](/devices/huawei/watch-gt-4), [GT 5](/devices/huawei/watch-gt-5), GT 5 Pro, [GT 6](/devices/huawei/watch-gt-6), GT 6 Pro, [GT 7](/devices/huawei/watch-gt-7), GT 7 Pro | Supported         |
| Watch GT Cyber, GT Runner, GT Runner 2                                                                                                                                                                                                                                        | Supported         |
| [Watch Fit 2](/devices/huawei/watch-fit-2), [Fit 3](/devices/huawei/watch-fit-3), [Fit 4](/devices/huawei/watch-fit-4), Fit 4 Pro, [Fit 5](/devices/huawei/watch-fit-5)                                                                                                       | Supported         |
| Watch 3, Watch 3 Pro, Watch D2, Watch D3, Watch Ultimate, Watch Ultimate 2, Talk Band B6                                                                                                                                                                                      | Supported         |
| Honor MagicWatch 2, Watch 4, Watch 4 Pro, Watch 5, Watch 5 Pro, Watch 6, Watch GS 3, Watch GS Pro                                                                                                                                                                             | Supported         |
| Watch GT 2 Pro, Watch Fit 5 Pro, Watch 4, Watch 4 Pro, Watch 5, Watch 6, Watch 6 Pro                                                                                                                                                                                          | Experimental      |
| Huawei Band 2, 3 Pro, 3e, 4, 4 Pro, 4e and 6 to 10, Honor Band 3 to 6, Honor Magic Watch, Watch GT, Watch Fit (Bluetooth LE)                                                                                                                                                  | Supported         |

The Experimental models may not work yet: Gadgetbridge, whose protocol work
OpenValens builds on, marks them experimental. Some Bluetooth LE models are
Experimental for the same reason: the Huawei Band 2 Pro, 11 and 11 Pro, the
Honor Band 7, 9 and 10, and the Watch GT 2e. Each model's row on [the hub](/devices/huawei) is the up-to-date
answer.

## What syncs, and what you give up

- **Syncs:** steps, heart rate and sleep, from the history stored on the
  watch, each time the app connects.
- **Stays with Huawei Health:** watch faces, settings, firmware updates and
  Huawei's own features. OpenValens doesn't send notifications to the watch.

If you want a full companion app on Android without Huawei Health,
[Gadgetbridge](https://gadgetbridge.org/gadgets/wearables/huawei-honor/) does
notifications, settings and much more, and notes that the first pairing
works without the maker's app. OpenValens's Huawei support builds on its
work.

## Set it up on Android

1. Install the OpenValens app from Google Play and sign in to
   [OpenValens Cloud](/#pricing) or your own server.
2. If the watch is paired with Huawei Health (or Honor Health) on any phone,
   unpair it there first. Otherwise the watch refuses the new pairing.
3. In OpenValens, open Settings, then Devices. Under Direct devices, pick
   your watch and connect.
4. A Bluetooth Classic watch shows Android's pairing prompt: accept it.
5. Newer watches ask you to confirm the pairing on the watch the first time.
   You have 30 seconds.
6. The watch's stored records sync once it's connected.

If the app says the watch reported a state it can't handle yet, the watch
may need its first setup in Huawei Health; that is the one case where you
need the maker's app. Keep the watch close to the phone during the first sync.

## On iPhone

The Bluetooth Classic watches above only get a connection check on iPhone,
because iPhone apps can't use Bluetooth Classic for them. Huawei bands and
the older Bluetooth LE watches can sync on iPhone, but some can't finish their
first sync there, because they pair with a method that needs the watch's
Bluetooth address, which iPhone hides. If your records are already in
Huawei Health, see
[Huawei Health data in Apple Health or Health Connect](/learn/devices/huawei-health-apple-health-health-connect).
