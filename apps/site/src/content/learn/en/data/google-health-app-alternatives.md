---
title: "Google Health app (ex-Fitbit) alternatives: what changed and your options"
description: "The Fitbit app became the Google Health app on 19 May 2026. What changed, how to export your Fitbit history first, and the alternatives, with honest limits."
updated: 2026-12-19
reviewed: OpenValens team
category: data
translationKey: google-health-app-alternatives
related:
  - fitbit-to-garmin
  - google-fit-retirement
  - apple-health-to-android
sources:
  - title: "Google: A new era for your wellness: Introducing the Google Health app (7 May 2026)"
    url: https://blog.google/products-and-platforms/products/google-health/google-health-app/
  - title: "Google Health Help: Changes in the Google Health app"
    url: https://support.google.com/googlehealth/answer/17068213?hl=en
  - title: "Google Health Help: How to move your Fitbit Account to a Google Account"
    url: https://support.google.com/googlehealth/answer/14237024?hl=en
  - title: "Google Health Help: How do I export my Google Health data?"
    url: https://support.google.com/googlehealth/answer/14236615?hl=en
  - title: "Google Health Help: How do I use Apple Health with the Google Health app?"
    url: https://support.google.com/googlehealth/answer/17037331?hl=en
  - title: "Google Health Help: What is Health Connect?"
    url: https://support.google.com/googlehealth/answer/14506680?hl=en
  - title: "Android Authority: Fitbit Premium is becoming Google Health Premium and it'll cost more (7 May 2026)"
    url: https://www.androidauthority.com/google-health-premium-price-inclusions-features-3664507/
  - title: "9to5Google: Google Health Premium joins AI Pro as weekly email redesigned (26 May 2026)"
    url: https://9to5google.com/2026/05/26/google-health-premium/
  - title: "Garmin Support: Import Data From Fitbit to Garmin Connect"
    url: https://support.garmin.com/en-US/?faq=HfJ4xPchdD3cmZ2qtDpOR8
faq:
  - q: "Can I still use the Google Health app with a Fitbit account?"
    a: "No. Google's help page says that after 19 May 2026 you can no longer access Fitbit with a Fitbit account. You need to move it to a Google Account to use the app. Google began processing deletions of data from accounts that weren't moved on 15 July 2026."
  - q: "Does OpenValens sync Fitbit or Pixel Watch devices?"
    a: "No. As of December 2026, OpenValens syncs no Fitbit or Pixel Watch device over Bluetooth, and it can't import the Google Takeout archive yet. While you still wear a Fitbit, its data can reach OpenValens through Health Connect on Android or Apple Health on iPhone."
  - q: "Is Google Health Premium more expensive than Fitbit Premium?"
    a: "In the US, yes, for the annual plan. Google Health Premium is $9.99 a month or $99.99 a year; Fitbit Premium's annual plan was $79.99. It is also included in Google AI Pro and Ultra plans."
---

On 19 May 2026 the Fitbit app became the **Google Health app**. It needs a
Google Account, Fitbit Premium became Google Health Premium, and several Fitbit
features were removed. If you are looking for an alternative, do one thing
first: **export your Fitbit history with Google Takeout**, because no other
app can read it from Google's servers for you. Then pick one of three paths:
stay and keep your own copy, move to another watch maker's app, or keep your
history in a record you control and sync a different watch into it. This page
sets out what changed, with dates, and what each path can and can't carry
over. Checked on 19 December 2026.

## What changed in 2026

| Date         | Change                                                                                                                                                                                                                                                                                                                                               |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 7 May 2026   | Google [announced](https://blog.google/products-and-platforms/products/google-health/google-health-app/) the Google Health app, with four tabs (Today, Fitness, Sleep and Health) and a Gemini-based coach.                                                                                                                                          |
| 19 May 2026  | The Fitbit app became the Google Health app, and Fitbit Premium was renamed Google Health Premium ([Google Health Help](https://support.google.com/googlehealth/answer/17068213?hl=en)). From that day, a Fitbit account can no longer sign in ([Google Health Help](https://support.google.com/googlehealth/answer/14237024?hl=en)).                |
| 26 May 2026  | Google Health Premium joined Google AI Pro and Ultra. On its own it is $9.99 a month or $99.99 a year in the US ([9to5Google](https://9to5google.com/2026/05/26/google-health-premium/)), up from $79.99 a year for Fitbit Premium ([Android Authority](https://www.androidauthority.com/google-health-premium-price-inclusions-features-3664507/)). |
| 15 July 2026 | Google began processing deletions of data from Fitbit accounts that weren't moved to a Google Account. Data from removed features was deleted too.                                                                                                                                                                                                   |

Google's [list of changes](https://support.google.com/googlehealth/answer/17068213?hl=en)
names what went away, among them Sleep Profile and the monthly sleep animals,
Estimated Oxygen Variation, minute-by-minute skin temperature, badges (with
their history), Groups and the Community Feed. The coach and Premium coaching
features need a Fitbit or Pixel Watch and an adult account, in a listed set of
countries.

## Step 1: export your history first

Whatever you choose, take your own copy while your account works:

1. Open [Google Takeout](https://takeout.google.com), signed in with the
   Google Account your Fitbit data moved to.
2. Keep **Google Health** selected, choose ZIP, and create the export.
3. Download the archive when the email arrives. Google says a large archive
   can take up to a few days
   ([Google Health Help](https://support.google.com/googlehealth/answer/14236615?hl=en)).

Single GPS workouts can also be exported as TCX files from the **Fitness** tab:
open the activity, tap **More**, then **Export**. The full steps, including the
older Fitbit-login export, are in our [Fitbit export guide](/export/fitbit).

## Your options

| Option                                             | What carries over                                                                                                                                                                                                                                                 | What doesn't                                                                                                                               |
| -------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Stay in Google Health                              | Everything you moved to your Google Account.                                                                                                                                                                                                                      | Features Google removed, and anything left on a Fitbit account that wasn't moved.                                                          |
| Move to another maker's app (for example Garmin)   | Some of it. Garmin Connect imports Fitbit CSV files of daily steps, distance, calories, active minutes and floors, plus weight, BMI and body fat, and GPS workouts as TCX files ([Garmin Support](https://support.garmin.com/en-US/?faq=HfJ4xPchdD3cmZ2qtDpOR8)). | Sleep and heart-rate history, and minute-by-minute data. Garmin's import expects Fitbit's CSV layout, not the Takeout archive as it comes. |
| Keep your own record, and sync a new watch into it | Your Takeout file, kept as your own copy, plus whatever the new watch and your phone's health store send from now on.                                                                                                                                             | Your Fitbit history inside the new record: see the limits below.                                                                           |

## Where OpenValens fits, honestly

OpenValens is an open-source personal health record. It keeps lab results,
sleep, workouts, food, body measurements and vitals in one record, on
OpenValens Cloud in the EU (€7.99 a month or €69 a year after a 30-day trial)
or on your own server. What it can and can't do for a Fitbit user, as of
December 2026:

- **No Fitbit sync over Bluetooth.** OpenValens syncs no Fitbit or Pixel Watch
  model. It syncs many [Garmin](/devices/garmin), Amazfit, Huawei, Xiaomi and
  Colmi devices straight to its phone app, without the maker's cloud; the
  [device list](/devices) shows each model on iPhone and Android.
- **No Takeout import yet.** OpenValens can't read the Google Takeout archive.
  Keep the ZIP; it is your copy of the full history.
- **Recent data through your phone.** While you still wear the Fitbit, the
  Google Health app can write to Health Connect on Android
  ([Google Health Help](https://support.google.com/googlehealth/answer/14506680?hl=en))
  and to Apple Health on iPhone
  ([Google Health Help](https://support.google.com/googlehealth/answer/17037331?hl=en)).
  The OpenValens app reads steps, heart rate, sleep, weight and workouts from
  there: the last 30 days from Health Connect on its first sync, and the whole
  history of those types from Apple Health.
- **Your record stays portable.** OpenValens exports everything as JSON or
  CSV, or as a printable summary for an appointment.

If you want to ask an AI app about the history you keep there, see
[using ChatGPT or Claude with your health data in Europe](/learn/ai/chatgpt-claude-health-data-europe).
