---
title: Export your Apple Health data
description: "How to export Apple Health data from your iPhone (2026): Export All Health Data, what the XML file holds, and how OpenValens reads Apple Health."
updated: 2026-12-11
sources:
  - https://support.apple.com/guide/iphone/share-your-health-data-iph5ede58c3d/ios
---

# Export your Apple Health data

**In short:** the export lives in the Health app on your iPhone: **Summary →
your picture → Export All Health Data**. Apple says you get all your health
and fitness data in XML format. It runs on the phone, so there is no request
to wait for, but a long history makes a large file.

## Steps

1. Open the **Health** app on your iPhone.
2. Tap **Summary**, then tap your picture or initials in the top right.
3. Tap **Export All Health Data**.
4. Choose how to share or save the file, for example **Save to Files**.

([Apple: Share your data in Health on iPhone](https://support.apple.com/guide/iphone/share-your-health-data-iph5ede58c3d/ios))

There is no web version. The export only runs in the Health app on iPhone.

## What's in the file

Apple's guide says the export is XML, "a common format for sharing data
between apps". The file you share is a ZIP archive. Unzip it to find
`export.xml`, which holds your samples: steps, heart rate, sleep, workouts and
everything else the Health app stores.

XML is not a spreadsheet. A long history can make a file too large for a
spreadsheet app, so people often use a converter or a script to turn it into
CSV.

Apple's guide does not list what is left out.

## Sharing without a file

If you only want someone to see your data, the Health app can share chosen
topics with a contact under **Sharing**. You can also let other apps read
from Health under **Summary → your picture → Apps**. Both are in the same
Apple guide.

## Bring it into OpenValens

- **Through the OpenValens app.** The OpenValens app for iPhone reads Apple
  Health directly, so you don't need the export. Open **Settings → Health
  data** in the app and allow access. It reads steps, heart rate, active
  energy, walking and running distance, weight, body fat, sleep and workouts.
  The first sync reads your whole history for those types, then keeps up
  with new data. OpenValens only reads: it never writes to Apple Health.
- **The export file.** OpenValens can't import this file (`export.zip` or
  `export.xml`) yet.

## Sources

Checked on 11 December 2026.

- [Apple: Share your data in Health on iPhone](https://support.apple.com/guide/iphone/share-your-health-data-iph5ede58c3d/ios)
