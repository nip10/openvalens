---
title: "Wearable metrics explained: HRV, sleep stages, SpO₂, VO2 max and scores"
description: "A guide to what watches and rings measure, how each maker does it and how accurate studies found it, with a short answer and a full article for each metric."
updated: 2026-12-19
reviewed: OpenValens team
category: wearables
translationKey: wearable-metrics
related:
  - hrv-by-age
  - sleep-stage-accuracy
  - wearables-disagree
  - readiness-scores
sources:
  - title: "de Zambotti M et al. State of the science and recommendations for using wearable technology in sleep and circadian research. Sleep. 2024;47(4):zsad325"
    url: https://academic.oup.com/sleep/article/47/4/zsad325/7501518
  - title: "Fuller D et al. Reliability and Validity of Commercially Available Wearable Devices for Measuring Steps, Energy Expenditure, and Heart Rate: Systematic Review. JMIR mHealth uHealth. 2020;8(9):e18694"
    url: https://doi.org/10.2196/18694
  - title: "Khosla S et al. Consumer Sleep Technology: An American Academy of Sleep Medicine Position Statement. J Clin Sleep Med. 2018;14(5):877–880"
    url: https://pmc.ncbi.nlm.nih.gov/articles/PMC5940440/
  - title: "Shaffer F, Ginsberg JP. An Overview of Heart Rate Variability Metrics and Norms. Front Public Health. 2017;5:258"
    url: https://pmc.ncbi.nlm.nih.gov/articles/PMC5624990/
faq:
  - q: "Which wearable metrics are most accurate?"
    a: "In the studies we cite, heart rate at rest, overnight resting heart rate and, on recent devices, overnight HRV agree closely with reference measurements. Steps are reasonable. Sleep stages, calories and VO2 max estimates carry much larger errors."
  - q: "Why don't my wearable's numbers match published charts?"
    a: "Published charts usually come from lab measurements made a different way, such as a 5-minute ECG or a sleep-lab night. A watch measures differently, so its numbers sit on a different scale. Compare your number with your own history on the same device."
  - q: "Can a wearable tell me something is wrong with my health?"
    a: "It can show that a number has changed from your usual, but not why. If a change lasts, or comes with symptoms, talk to a clinician."
---

Watches and rings measure a few things directly, such as movement and your
pulse, and estimate the rest, such as sleep stages, calories, VO2 max and
scores like Body Battery. Each maker does this its own way, so the same
metric differs between brands. Studies find heart rate and overnight
measures close to the reference, and sleep stages and calories far from it.
The articles below explain each metric across brands, with the studies and
the makers' own documentation as sources.

## Three things that apply to every metric

1. **Compare a device with itself.** Different makers' numbers aren't on the
   same scale; see [why two wearables disagree](/learn/wearables/why-two-wearables-disagree).
2. **Watch trends, not single days.** Most metrics move from night to night
   for ordinary reasons.
3. **A wearable isn't a medical test.** The American Academy of Sleep
   Medicine, for example, says consumer sleep trackers can't be used to find
   or manage sleep disorders
   ([Khosla et al., 2018](https://pmc.ncbi.nlm.nih.gov/articles/PMC5940440/)).
   If a change worries you, talk to a clinician.

## Heart

- [HRV by age, and why Garmin, Oura, WHOOP and Apple Watch numbers differ](/learn/wearables/hrv-by-age-garmin-oura-whoop-apple-watch):
  RMSSD or SDNN, all night or spot readings, and what large studies found
  about age.
- [Garmin HRV Status explained](/learn/wearables/garmin-hrv-status): the
  three-week baseline and what Balanced, Unbalanced, Low and Poor mean.
- [Resting heart rate trends](/learn/wearables/resting-heart-rate-trends):
  how much it varies, and what illness, alcohol, heat, training and the
  menstrual cycle do to it.
- [VO2 max on your watch](/learn/wearables/vo2-max-watch-accuracy): how
  Garmin and Apple estimate it, and how far off independent studies found
  them.

## Sleep

- [Sleep stage accuracy by device](/learn/wearables/sleep-stage-accuracy-by-device):
  Apple Watch, Fitbit, Garmin, Oura, WHOOP and Samsung against a sleep lab,
  study by study.
- [Deep sleep and REM by age](/learn/wearables/deep-sleep-and-rem-by-age):
  what sleep-lab studies record at different ages, and what sleep bodies
  recommend for total sleep.
- [Huawei TruSleep explained](/learn/wearables/huawei-trusleep): what it
  tracks and what studies of Huawei devices found.

## Breathing and blood oxygen

- [SpO₂ during sleep from a wearable](/learn/wearables/spo2-during-sleep-wearable):
  how wrist oximetry works, its accuracy, skin tone research, and why a
  wearable can't settle sleep apnoea.
- [Respiratory rate during sleep](/learn/wearables/respiratory-rate-during-sleep):
  how devices estimate it from your heartbeat, and published ranges.

## Scores

- [Body Battery, readiness and recovery scores](/learn/wearables/body-battery-readiness-recovery-scores):
  what Garmin, Oura, WHOOP and Google build them from, and why they stay in
  the maker's app.
- [Amazfit PAI explained](/learn/wearables/amazfit-pai): the weekly
  activity score and the HUNT study behind its target of 100.

## Across devices

- [Why your two wearables disagree](/learn/wearables/why-two-wearables-disagree):
  steps, sleep, heart rate and calories, and what to do about it.

## How accurate each kind of metric is

| Metric       | What studies found                                                                                                                                                                     |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Heart rate   | 57% of lab comparisons within 3% of ECG; worse during movement ([Fuller et al., 2020](https://doi.org/10.2196/18694))                                                                  |
| Steps        | 45% of lab comparisons within 3%; depends on where the device is worn ([Fuller et al., 2020](https://doi.org/10.2196/18694))                                                           |
| Calories     | "No brand was accurate" ([Fuller et al., 2020](https://doi.org/10.2196/18694))                                                                                                         |
| Sleep stages | Correct about 50% to 70% of the time ([de Zambotti et al., 2024](https://academic.oup.com/sleep/article/47/4/zsad325/7501518))                                                         |
| HRV          | Formulas differ between makers, and norms from different recording lengths "are not interchangeable" ([Shaffer and Ginsberg, 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5624990/)) |

The articles above give the figures by device.

## Device guides

To get a device's data out of the maker's app, see the
[device guides](/learn/devices), for example
[Gadgetbridge for iPhone](/learn/devices/gadgetbridge-iphone) and
[Garmin Connect+ alternatives](/learn/devices/garmin-connect-plus-alternative).
OpenValens reads Apple Health and Health Connect, and syncs many watches,
bands and rings directly over Bluetooth; the [device list](/devices) shows
what each one brings across.
