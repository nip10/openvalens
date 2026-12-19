---
title: "Why your two wearables disagree on steps, sleep, heart rate and calories"
description: "Why a watch and a ring, or two watches, give different steps, sleep, heart rate and calories: where they sit, how they count, and what studies found."
updated: 2026-12-19
reviewed: OpenValens team
category: wearables
translationKey: wearables-disagree
related:
  - sleep-stage-accuracy
  - hrv-by-age
  - wearable-metrics
  - gadgetbridge-iphone
sources:
  - title: "Fuller D et al. Reliability and Validity of Commercially Available Wearable Devices for Measuring Steps, Energy Expenditure, and Heart Rate: Systematic Review. JMIR mHealth uHealth. 2020;8(9):e18694"
    url: https://doi.org/10.2196/18694
  - title: "Shcherbina A et al. Accuracy in Wrist-Worn, Sensor-Based Measurements of Heart Rate and Energy Expenditure in a Diverse Cohort. J Pers Med. 2017;7(2):3"
    url: https://www.mdpi.com/2075-4426/7/2/3
  - title: "Bent B et al. Investigating sources of inaccuracy in wearable optical heart rate sensors. npj Digit Med. 2020;3:18"
    url: https://europepmc.org/article/PMC/PMC7010823
  - title: "Toth LP et al. Video-Recorded Validation of Wearable Step Counters under Free-living Conditions. Med Sci Sports Exerc. 2018;50(6):1315–1322"
    url: https://doi.org/10.1249/mss.0000000000001569
  - title: "Tudor-Locke C, Barreira TV, Schuna JM. Comparison of step outputs for waist and wrist accelerometer attachment sites. Med Sci Sports Exerc. 2015;47(4):839–842"
    url: https://doi.org/10.1249/MSS.0000000000000476
  - title: "Chinoy ED et al. Performance of seven consumer sleep-tracking devices compared with polysomnography. Sleep. 2021;44(5):zsaa291"
    url: https://pmc.ncbi.nlm.nih.gov/articles/PMC8120339/
  - title: "Apple Developer: HKStatistics"
    url: https://developer.apple.com/documentation/healthkit/hkstatistics
  - title: "Apple iPhone User Guide: View your data in Health on iPhone"
    url: https://support.apple.com/guide/iphone/view-your-health-data-iphe3d379c32/ios
faq:
  - q: "Which of my two wearables is right?"
    a: "Usually neither exactly. Each is closer for some measures than others: heart rate at rest is often close on both, while calories and sleep stages can differ a lot. Pick one device for each measure you follow and stay with it."
  - q: "Why does my ring show more steps than my watch, or the other way round?"
    a: "They sit in different places and use different step-counting rules. In one 2015 study the same sensor counted about 6,700 steps a day on the waist and 9,300 on the wrist."
  - q: "Why are my calories so different between devices?"
    a: "Calories are estimated from heart rate, movement and your profile, not measured. A 2020 review of 158 studies found no brand that estimated energy expenditure accurately."
  - q: "Can I average the two devices?"
    a: "It doesn't make the number more correct, and it mixes two trends. Comparing each device with its own history is more useful."
---

Two wearables disagree because they measure from different places with
different sensors, and each maker turns those signals into steps, sleep,
heart rate and calories with its own rules. Studies show the size of the gap
depends on the measure: heart rate is often within a few percent, steps can
differ by a quarter or more depending on where each device is worn, and
calories and sleep stages can be far apart. The practical answer is to follow each measure on one device, and compare that
device with itself over time.

## How far apart they tend to be

| Measure           | What studies found                                                                                                                                                                                                                                |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Steps             | In the lab, 45% of device comparisons were within 3% of counted steps, with a tendency to undercount; in daily life, 42% were within 10% ([Fuller et al., 2020](https://doi.org/10.2196/18694))                                                   |
| Heart rate        | In the lab, 57% of comparisons were within 3% of a chest ECG ([Fuller et al., 2020](https://doi.org/10.2196/18694)); median error from 2% to 7% across seven wrist devices ([Shcherbina et al., 2017](https://www.mdpi.com/2075-4426/7/2/3))      |
| Calories          | Only 9% of lab comparisons were within 3%; "for energy expenditure, no brand was accurate" ([Fuller et al., 2020](https://doi.org/10.2196/18694)); median error from 27% to 93% ([Shcherbina et al., 2017](https://www.mdpi.com/2075-4426/7/2/3)) |
| Sleep versus wake | All seven devices tested scored at least 93% of true sleep as sleep, but only 18% to 54% of true wake as wake ([Chinoy et al., 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8120339/))                                                          |
| Sleep stages      | Large errors in deep and REM sleep; see [sleep stage accuracy by device](/learn/wearables/sleep-stage-accuracy-by-device)                                                                                                                         |

Fuller and colleagues reviewed 158 studies of nine brands. The results come
from particular models tested in particular years, so read them as sizes of
error, not as rankings of today's devices.

## Why they disagree

### Where the device sits

A wrist moves when you type, cook or gesture without taking a step; a hip
doesn't. In one 2015 study the same accelerometer counted **6,743 steps a
day on the waist and 9,301 on the wrist**
([Tudor-Locke et al., 2015](https://doi.org/10.1249/MSS.0000000000000476)).
In a 2018 study filmed in daily life, ankle-worn counters recorded 95% to
103% of actual steps, while hip-worn devices and a Fitbit Charge recorded 69%
to 84%, and a research accelerometer with a sensitive filter counted 128% to
220% ([Toth et al., 2018](https://doi.org/10.1249/mss.0000000000001569)).
A ring on a finger sees yet another pattern of movement.

### How each maker counts

Each maker sets its own rules: how big a movement counts as a step, how long
you must be still before it calls it sleep, and which stretches of heart rate
it trusts. Makers don't publish these rules, and they change them with
software updates, so the same device can count differently after an update.

### Optical heart rate and movement

Wrist and finger sensors read your pulse with light, and movement disturbs the
signal. In a 2020 study, absolute error during activity was on average 30%
higher than at rest; typing raised the error almost as much as walking. The
same study found no significant difference in accuracy across skin tones
([Bent et al., 2020](https://europepmc.org/article/PMC/PMC7010823)). How
tightly you wear the device matters too.

### Calories are estimates

No wearable measures calories. It estimates them from heart rate, movement
and the age, height, weight and sex you entered, with the maker's own
formula. That is why calories differ most. A change in your profile weight
changes the calories too.

### Time windows

Devices total by different windows. One may start your sleep when you lie
still, another only within a sleep schedule you set. One may count the day
from midnight in your phone's time zone, another in the time zone it was set
to.

### Two sources in one app

Apple Health and Health Connect hold data from many apps and devices.
Apple's developer documentation says that, by default, its statistics queries
"merge the data from all of your data sources"
([Apple](https://developer.apple.com/documentation/healthkit/hkstatistics)),
and you can see which apps write each type in the Health app under Data
Sources & Access
([Apple iPhone User Guide](https://support.apple.com/guide/iphone/view-your-health-data-iphe3d379c32/ios)). If two devices both write steps, the totals other apps show
depend on how each one merges them.

## What to do

1. **Choose one device per measure.** For example, the watch for workouts and
   heart rate, the ring for sleep. Wear it the same way every day.
2. **Compare the device with itself.** Look at 7-day or 30-day averages, not
   single days.
3. **Don't switch mid-trend.** When you change device, expect a step in the
   numbers that comes from the device, not from you.
4. **Be careful with calories.** Use them as a rough guide only.
5. If a measure worries you, such as a resting heart rate that stays well
   above your usual, talk to a clinician; don't settle it by buying a second
   device.

## In OpenValens

OpenValens keeps each record with the device or app it came from. When the
same day's steps arrive both from Apple Health or Health Connect and from a
watch synced directly over Bluetooth, OpenValens uses the phone's figure for
that day rather than adding the two. The app reads from Apple Health and
Health Connect but doesn't write back to them, so it doesn't add another
source to their totals. For which devices sync directly, see the
[device list](/devices) and [Gadgetbridge for iPhone](/learn/devices/gadgetbridge-iphone).
