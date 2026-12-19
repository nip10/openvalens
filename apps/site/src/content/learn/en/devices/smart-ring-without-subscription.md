---
title: "Smart rings without a subscription"
description: "Which smart rings need a membership and which don't, as of December 2026, and which rings OpenValens syncs with no maker app or account."
updated: 2026-12-19
reviewed: OpenValens team
category: devices
translationKey: smart-ring-no-subscription
related:
  - colmi-ring-iphone
  - fitness-tracker-no-subscription
  - gadgetbridge-iphone
sources:
  - title: "Oura Help: Oura Membership"
    url: https://support.ouraring.com/hc/en-us/articles/4409086524819-Oura-Membership
  - title: "Oura Member Care: Apple Health Integration"
    url: https://support.ouraring.com/hc/en-us/articles/360025438734
  - title: "Ultrahuman: Why Ultrahuman Ring AIR?"
    url: https://www.ultrahuman.com/ca/why-ultrahuman/
  - title: "RingConn: Smart ring home page"
    url: https://ringconn.com/
  - title: "Gadgetbridge: Yawell rings (Colmi and Yawell)"
    url: https://gadgetbridge.org/gadgets/rings/yawell/
faq:
  - q: "Does the Oura Ring work without a subscription?"
    a: "Partly. As of December 2026, Oura's help centre says that without an active membership you see only the three daily scores (Readiness, Activity and Sleep), battery and basic settings, and can't use the Oura API. You can still download your data from the Membership Hub."
  - q: "Which smart rings have no subscription?"
    a: "As of December 2026, Ultrahuman says its ring has no mandatory subscription (a few partner add-ons cost extra), and RingConn's site says no subscription is required. Colmi and Yawell rings, which OpenValens syncs, have no maker account at all when you use OpenValens."
  - q: "Can OpenValens sync my Oura, Ultrahuman or RingConn ring?"
    a: "Not directly over Bluetooth. If the ring's app writes to Apple Health or Health Connect, the OpenValens app can read those records from there."
  - q: "Is OpenValens itself a subscription?"
    a: "OpenValens Cloud is a paid plan after a free trial. The software is free to run on your own server, with no subscription."
---

Several smart rings have no subscription, and one well-known ring does. As
of December 2026, **Oura** charges a membership for most of its features,
while **Ultrahuman** and **RingConn** say their rings need none. A third
option is a cheaper **Colmi or Yawell** ring synced straight into your own
record by OpenValens, with no maker app and no maker account. Each choice
gives up something different. This page sets out the facts, with the
makers' own pages as sources.

## Rings and what they charge

Checked on the date above; prices and terms change, so the makers' pages
have the last word.

| Ring                              | Subscription                                                                                  | What you get without paying                                                                |
| --------------------------------- | --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Oura (Gen3 and later)             | Oura Membership: US$5.99 a month or US$69.99 a year; €5.99 a month or €69.99 a year in the EU | Three daily scores, battery and basic settings; no API; data download still works          |
| Ultrahuman Ring                   | None required                                                                                 | "Every core insight the ring tracks comes included"; "a few" partner PowerPlugs cost extra |
| RingConn                          | None required                                                                                 | The site states "No subscription required"                                                 |
| Colmi and Yawell, with OpenValens | No maker app or account needed                                                                | Steps, heart rate and sleep in your own record                                             |

Sources: [Oura Help](https://support.ouraring.com/hc/en-us/articles/4409086524819-Oura-Membership),
[Ultrahuman](https://www.ultrahuman.com/ca/why-ultrahuman/),
[RingConn](https://ringconn.com/).

## Rings OpenValens syncs

OpenValens doesn't make rings. Its iPhone and Android apps sync these rings
directly over Bluetooth, as listed on the [device list](/devices):

- **Colmi R02, R03, R06, R07, R09, R10 and R12, and Yawell R05, R10 and
  R11**: Supported on iPhone and Android. They sync stored steps, heart rate
  and sleep each time the app connects. No key, no QRing app, no account.
  See [Colmi rings](/devices/colmi-rings) and
  [the Colmi ring on iPhone](/learn/devices/colmi-ring-app-iphone).
- **Amazfit Helio Ring**: Experimental, because Gadgetbridge, whose protocol
  work OpenValens builds on, marks it experimental. It syncs steps, heart rate
  and sleep on iPhone and Android, and needs its pairing key once from the
  Zepp app. See [Amazfit](/devices/amazfit).

OpenValens doesn't sync Oura, Ultrahuman or RingConn rings over Bluetooth.
If their apps write to Apple Health or Health Connect, the OpenValens app
can read those records there.

## What each route gives up

- **Oura without a membership** keeps the ring working but shows only the
  three daily scores. On Gen3 and later, Oura's
  [Apple Health integration](https://support.ouraring.com/hc/en-us/articles/360025438734)
  also needs an active membership.
- **Ultrahuman and RingConn** are subscription-free by their makers' own
  statements, but your data lives in their apps and accounts.
- **A Colmi ring with OpenValens** is simpler hardware with no scores of
  Oura's kind. OpenValens syncs steps, heart rate and sleep from it for now;
  the ring also records SpO₂, stress and HRV, which
  [Gadgetbridge](https://gadgetbridge.org/gadgets/rings/yawell/) reads on
  Android but OpenValens doesn't sync yet.

## About OpenValens's own cost

"No subscription" has to be true for the whole chain. With a Colmi ring
synced by OpenValens, you don't use the maker's app or account at all. OpenValens
Cloud, where we run the server for you, is a [paid plan](/#pricing) after a
free trial. The OpenValens software is free and open source, so you can run
it on your own server with no subscription at all, paying only for your
hosting.

For straps and bands, see
[fitness trackers without a subscription](/learn/devices/fitness-tracker-without-subscription).
