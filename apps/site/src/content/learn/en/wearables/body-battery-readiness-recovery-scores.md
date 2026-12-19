---
title: "Body Battery, readiness and recovery scores explained"
description: "What Garmin Body Battery and Training Readiness, Oura Readiness, WHOOP Recovery and Google readiness are built from, and why they stay in the maker's app."
updated: 2026-12-19
reviewed: OpenValens team
category: wearables
translationKey: readiness-scores
related:
  - garmin-hrv-status
  - hrv-by-age
  - resting-heart-rate
  - garmin-connect-plus
  - wearable-metrics
sources:
  - title: "Garmin: Body Battery Energy Monitoring"
    url: https://www.garmin.com/en-US/garmin-technology/health-science/body-battery/
  - title: "Garmin Forerunner 965 Owner's Manual: Body Battery"
    url: https://www8.garmin.com/manuals/webhelp/GUID-0221611A-992D-495E-8DED-1DD448F7A066/EN-US/GUID-87E1392B-2C55-40B7-A1FF-3AB9252DA0A0.html
  - title: "Garmin: Training Readiness"
    url: https://www.garmin.com/en-US/garmin-technology/running-science/physiological-measurements/training-readiness/
  - title: "Garmin Forerunner 965 Owner's Manual: Training Readiness"
    url: https://www8.garmin.com/manuals/webhelp/GUID-0221611A-992D-495E-8DED-1DD448F7A066/EN-US/GUID-C21BE0C8-A08E-4DA1-B6C6-2E0E2DDDB372.html
  - title: "Garmin: Sleep Tracking"
    url: https://www.garmin.com/en-US/garmin-technology/health-science/sleep-tracking/
  - title: "Oura Member Care: Readiness Score"
    url: https://support.ouraring.com/hc/en-us/articles/360025589793-Readiness-Score
  - title: "WHOOP: How Does WHOOP Recovery Work? (30 March 2022)"
    url: https://www.whoop.com/us/en/thelocker/how-does-whoop-recovery-work-101/
  - title: "Google Health Help: Understanding your readiness score in the Google Health app"
    url: https://support.google.com/fitbit/answer/14236710
  - title: "WHOOP Support: Apple Health Integration"
    url: https://support.whoop.com/s/article/Apple-Health-Integration
  - title: "Oura Member Care: Apple Health Integration"
    url: https://support.ouraring.com/hc/en-us/articles/360025438734-Apple-Health
  - title: "Android Central: Here's everything Garmin will and won't share with Google Health Connect (30 June 2025)"
    url: https://www.androidcentral.com/wearables/garmin/heres-everything-garmin-will-and-wont-share-with-google-health-connect
  - title: "Doherty C et al. Associations of Google Pixel Watch 3 Daily Readiness with Autonomic Physiology and Self-Reported Wellness: An Exploratory 14-Day Repeated-Measures Study. Sensors. 2026;26:7105"
    url: https://pmc.ncbi.nlm.nih.gov/articles/PMC13807645/
faq:
  - q: "What is Garmin Body Battery based on?"
    a: "Garmin says it combines heart rate, heart rate variability, stress, sleep quality and activity into a reserve-energy level from 5 to 100. Stress and activity drain it; rest and sleep charge it."
  - q: "Is Body Battery the same as Training Readiness?"
    a: "No. Body Battery is an energy gauge that moves through the day. Training Readiness is a once-a-day score from 1 to 100 built mainly from last night's sleep and how much recovery recent workouts still need, plus HRV status, training load, stress and sleep history."
  - q: "Can I see my Oura readiness or WHOOP recovery in Apple Health or another app?"
    a: "Not from the makers' own exports, as of December 2026: Oura's and WHOOP's Apple Health integrations don't send these scores. The scores are the makers' calculations and stay in their apps."
  - q: "Are these scores validated?"
    a: "We found no peer-reviewed study validating any of these composite scores as a whole. Studies have validated some inputs, such as overnight heart rate and HRV, on some devices."
---

Garmin's Body Battery and Training Readiness, Oura's Readiness Score, WHOOP's
Recovery and Google's readiness score are each maker's own formula, built
from a few overnight and daily measures: mostly heart rate variability (HRV),
resting heart rate, sleep, and recent activity or stress. The makers publish
the inputs but not the formulas, and we found no peer-reviewed study that
validates any of the scores as a whole. Because they are proprietary
calculations, they stay in the maker's app; the underlying measures are what
can move to other apps.

## What each score is built from

Checked against each maker's own pages on the date above.

| Score                     | Scale and bands                                                                | Built from, per the maker                                                                                                                                           |
| ------------------------- | ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Garmin Body Battery       | 5 to 100 "reserve energy": 76–100 high, 51–75 medium, 26–50 low, 5–25 very low | Heart rate variability, stress level, sleep quality and activity ([manual][bb-manual]); "heart rate, heart rate variability (HRV) and movement data" ([Garmin][bb]) |
| Garmin Training Readiness | 1 to 100: Prime 95–100, High 75–94, Moderate 50–74, Low 25–49, Poor 1–24       | Sleep score, recovery time, HRV status, acute load, sleep history (3 nights) and stress history (3 days) ([manual][tr-manual]; [Garmin][tr])                        |
| Garmin sleep score        | 0 to 100                                                                       | Sleep duration against age-based recommendations, sleep stages, stress, restlessness and time awake ([Garmin][sleep])                                               |
| Oura Readiness            | 0 to 100: 85–100 optimal, 70–84 good, 60–69 fair, 0–59 pay attention           | Recovery (HRV balance, resting heart rate, time in a recovery state), sleep, and body balance (temperature, respiratory rate, night-time breathing) ([Oura][oura])  |
| WHOOP Recovery            | 1 to 99%: green 67–99, yellow 34–66, red 1–33                                  | HRV, resting heart rate, sleep performance and respiratory rate, plus blood oxygen and skin temperature ([WHOOP, 2022][whoop])                                      |
| Google (Fitbit) readiness | High 65 or above, moderate 30–64, low 29 or below                              | HRV, recent sleep and resting heart rate; Google has removed the activity part ([Google][google])                                                                   |

[bb]: https://www.garmin.com/en-US/garmin-technology/health-science/body-battery/
[bb-manual]: https://www8.garmin.com/manuals/webhelp/GUID-0221611A-992D-495E-8DED-1DD448F7A066/EN-US/GUID-87E1392B-2C55-40B7-A1FF-3AB9252DA0A0.html
[tr]: https://www.garmin.com/en-US/garmin-technology/running-science/physiological-measurements/training-readiness/
[tr-manual]: https://www8.garmin.com/manuals/webhelp/GUID-0221611A-992D-495E-8DED-1DD448F7A066/EN-US/GUID-C21BE0C8-A08E-4DA1-B6C6-2E0E2DDDB372.html
[sleep]: https://www.garmin.com/en-US/garmin-technology/health-science/sleep-tracking/
[oura]: https://support.ouraring.com/hc/en-us/articles/360025589793-Readiness-Score
[whoop]: https://www.whoop.com/us/en/thelocker/how-does-whoop-recovery-work-101/
[google]: https://support.google.com/fitbit/answer/14236710

Makers change their formulas. Oura's page, for example, says Previous Day
Activity, Activity Balance and Sleep Balance "are no longer used as Readiness
contributors". A score from last year may not be built the same way as
today's.

## Body Battery versus Training Readiness

Both are Garmin's, and they answer different questions:

- **Body Battery** is a gauge that moves through the day. Garmin says stress
  and activity drain it, rest and sleep charge it, and illness, alcohol and
  residual stress can stop it charging fully overnight
  ([Garmin](https://www.garmin.com/en-US/garmin-technology/health-science/body-battery/)).
- **Training Readiness** is set each morning. Garmin says its main drivers
  are last night's sleep and the recovery recent workouts still need, then
  training load, HRV status, recent stress and earlier sleep
  ([Garmin](https://www.garmin.com/en-US/garmin-technology/running-science/physiological-measurements/training-readiness/)).

A low Body Battery after a long, busy day with a high Training Readiness the
next morning, after good sleep, isn't a contradiction.

## How much to trust them

- **We found no validation of the scores as a whole.** A 2026 study of the
  Pixel Watch 3's readiness score said its findings "do not validate the
  composite" ([Doherty et al., 2026](https://pmc.ncbi.nlm.nih.gov/articles/PMC13807645/)).
- **Some inputs are validated on some devices.** Overnight HRV and resting
  heart rate agreed closely with ECG on several recent devices in a 2025
  study; see [HRV by age, and why makers differ](/learn/wearables/hrv-by-age-garmin-oura-whoop-apple-watch).
  Sleep stages are much less accurate; see
  [sleep stage accuracy by device](/learn/wearables/sleep-stage-accuracy-by-device).
- **Scores from different makers don't compare.** A 70 from one maker and a
  70 from another are built differently.

Use a score as a summary of your own recent nights. If you feel unwell, a
high score doesn't mean you are fine; and if a low score keeps coming with
symptoms, talk to a clinician.

## Why the scores don't transfer between apps

Each score is calculated in the maker's app from its own data and formula.
The makers' exports to the phone's health stores leave them out, as of the
date above:

- **Oura** sends heart rate, respiratory rate, sleep including stages, steps,
  workouts and more to Apple Health, but not the Readiness score and not HRV
  ([Oura](https://support.ouraring.com/hc/en-us/articles/360025438734-Apple-Health)).
- **WHOOP** sends workouts, heart rate, sleep, resting heart rate, respiratory
  rate, blood oxygen and steps to Apple Health, but not Recovery, and says it
  doesn't export HRV ([WHOOP](https://support.whoop.com/s/article/Apple-Health-Integration)).
- **Garmin** shares steps, heart rate, sleep, weight and workouts with Health
  Connect, but not Body Battery, training load or HRV status, as
  [Android Central reported](https://www.androidcentral.com/wearables/garmin/heres-everything-garmin-will-and-wont-share-with-google-health-connect)
  on 30 June 2025.

So another app can show your sleep and heart rate from these devices, but not
their scores, and can't recreate them without the formula.

## In OpenValens

OpenValens doesn't show Garmin, Oura or WHOOP scores. It keeps the
underlying records a device syncs. A [Garmin watch](/devices/garmin) synced
over Bluetooth brings steps, heart rate, sleep with stages, overnight HRV,
resting heart rate, SpO₂, breathing rate and workouts, with no Garmin
account; from Apple Health and Health Connect the app reads steps, heart
rate, sleep, workouts, weight and more.

The Scores page has an **experimental readiness index** of OpenValens's own.
It compares your recent sleep, resting heart rate, HRV and activity load, and
optionally how you rated your mood, with your own median over the previous
28 days, and shows how each part was calculated. It hasn't been validated and
isn't comparable with any maker's score. For Garmin's HRV baseline, see
[Garmin HRV Status explained](/learn/wearables/garmin-hrv-status).
