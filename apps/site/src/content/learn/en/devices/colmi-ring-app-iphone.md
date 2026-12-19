---
title: "Colmi smart ring app for iPhone, and Apple Health"
description: "Which Colmi and Yawell rings sync on iPhone without the QRing app, what syncs, and what that means for Apple Health."
updated: 2026-12-19
reviewed: OpenValens team
category: devices
translationKey: colmi-ring-iphone
related:
  - smart-ring-no-subscription
  - gadgetbridge-iphone
  - fitness-tracker-no-subscription
sources:
  - title: "Gadgetbridge: Yawell rings (Colmi and Yawell)"
    url: https://gadgetbridge.org/gadgets/rings/yawell/
  - title: "Apple Support: Share your data in Health on iPhone"
    url: https://support.apple.com/guide/iphone/share-your-health-data-iph5ede58c3d/ios
  - title: "Gadgetbridge: Frequently asked questions"
    url: https://gadgetbridge.org/faq/
faq:
  - q: "Does OpenValens put my Colmi ring's data into Apple Health?"
    a: "No. OpenValens only reads from Apple Health and never writes to it. Your ring's steps, heart rate and sleep go into your OpenValens record, next to what it reads from Apple Health."
  - q: "Do I need a Colmi or QRing account?"
    a: "No. Colmi and Yawell rings need no key and no account: the OpenValens app connects to the ring directly."
  - q: "Does the Colmi R09 or R10 work on iPhone?"
    a: "Yes. The R02, R03, R06, R07, R09, R10 and R12 are all Supported, and they sync steps, heart rate and sleep on iPhone and Android."
  - q: "Why doesn't my ring's SpO₂ or HRV show up?"
    a: "OpenValens syncs steps, heart rate and sleep from these rings for now. Gadgetbridge, on Android, reads more from them, such as SpO₂, stress and HRV."
---

The OpenValens iPhone app syncs Colmi and Yawell smart rings directly over
Bluetooth, without the QRing app and without an account. It saves the ring's
stored **steps, heart rate and sleep** into your own record. It does **not**
write them into Apple Health: OpenValens only reads from Apple Health, so the
ring's data lives in OpenValens, next to what your iPhone already records.
Here are the models, what syncs, and how to set it up.

## Which rings sync

All of these are Supported and sync on iPhone and on Android, per the
[Colmi and Yawell rings hub](/devices/colmi-rings), as of the date above:

| Ring                      | Status    | iPhone | Android |
| ------------------------- | --------- | ------ | ------- |
| Colmi R02, R03, R06, R07  | Supported | Syncs  | Syncs   |
| Colmi R09, R10, R12       | Supported | Syncs  | Syncs   |
| Yawell R05, R10, R11      | Supported | Syncs  | Syncs   |
| Yawell AI Health WatchPad | Supported | Syncs  | Syncs   |

Yawell makes these rings and the QRing app; Colmi sells most of them under
its own name. [Gadgetbridge's ring page](https://gadgetbridge.org/gadgets/rings/yawell/),
whose protocol work OpenValens builds on, warns that some Colmi R02, R03 and
R06 rings use other hardware and another companion app, and those aren't
supported. The supported ones are the rings that work with the QRing app.

Colmi also sells watches. Those use other protocols and are on other hubs:
[Moyoung](/devices/moyoung) and [GloryFit](/devices/gloryfit).

## What syncs, and what doesn't

- **Syncs:** steps, heart rate and sleep, from the history stored on the
  ring, each time the app connects.
- **Not yet:** SpO₂, stress, HRV and temperature. The rings record
  some of these, and Gadgetbridge on Android reads them, but OpenValens
  doesn't sync them from these rings for now.
- **Not at all:** ring settings and firmware updates. Use the QRing app for
  those.

## The Apple Health question

People often look for a way to get a Colmi ring's data into Apple Health.
OpenValens isn't that bridge. Its iPhone app asks Apple Health for read
access only, and never writes to it.

What it does instead: it keeps the ring's records and your Apple Health
records (from your iPhone, an Apple Watch, or other apps that write to
Health) together in your OpenValens record, which you can open on the web,
iPhone and Android, and export.

If you want the ring's data in Apple Health itself, check whether the ring
maker's app writes to Health. Apple's
[guide to sharing Health data](https://support.apple.com/guide/iphone/share-your-health-data-iph5ede58c3d/ios)
shows where: in the Health app, tap your profile picture, then under Privacy
tap Apps, pick the app, and see whether it may write data to Health.

## Set it up on iPhone

1. Install the OpenValens app and sign in to
   [OpenValens Cloud](/#pricing) or your own server.
2. In OpenValens, open Settings, then Devices. Under Direct devices, pick
   your ring and connect.
3. The ring's stored records sync when the app connects. No key is needed.

There is no Gadgetbridge for iPhone (see
[Gadgetbridge for iPhone](/learn/devices/gadgetbridge-iphone)), so on an
iPhone the ring's own app or OpenValens are the ways to read it. Comparing
rings? See [smart rings without a subscription](/learn/devices/smart-ring-without-subscription).
