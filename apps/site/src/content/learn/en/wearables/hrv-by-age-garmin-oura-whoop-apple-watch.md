---
title: "HRV by age, and why Garmin, Oura, WHOOP and Apple Watch numbers differ"
description: "How HRV changes with age in published studies, and why each maker's number differs: RMSSD or SDNN, overnight or spot readings, and how the night is averaged."
updated: 2026-12-19
reviewed: OpenValens team
category: wearables
translationKey: hrv-by-age
related:
  - garmin-hrv-status
  - wearables-disagree
  - readiness-scores
  - wearable-metrics
sources:
  - title: "Shaffer F, Ginsberg JP. An Overview of Heart Rate Variability Metrics and Norms. Front Public Health. 2017;5:258"
    url: https://pmc.ncbi.nlm.nih.gov/articles/PMC5624990/
  - title: "Voss A et al. Short-Term Heart Rate Variability—Influence of Gender and Age in Healthy Subjects. PLoS One. 2015;10(3):e0118308"
    url: https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0118308
  - title: "Natarajan A et al. Heart rate variability with photoplethysmography in 8 million individuals: a cross-sectional study. Lancet Digit Health. 2020;2:e650–e657"
    url: https://doi.org/10.1016/S2589-7500%2820%2930246-6
  - title: "Umetani K et al. Twenty-four hour time domain heart rate variability and heart rate: relations to age and gender over nine decades. J Am Coll Cardiol. 1998;31:593–601"
    url: https://doi.org/10.1016/S0735-1097%2897%2900554-8
  - title: "Buchheit M. Monitoring training status with HR measures: do all roads lead to Rome? Front Physiol. 2014;5:73"
    url: https://www.frontiersin.org/journals/physiology/articles/10.3389/fphys.2014.00073/full
  - title: "Pietilä J et al. Acute Effect of Alcohol Intake on Cardiovascular Autonomic Regulation During the First Hours of Sleep in a Large Real-World Sample of Finnish Employees: Observational Study. JMIR Ment Health. 2018;5(1):e23"
    url: https://pmc.ncbi.nlm.nih.gov/articles/PMC5878366/
  - title: "Miller DJ, Sargent C, Roach GD. A Validation of Six Wearable Devices for Estimating Sleep, Heart Rate and Heart Rate Variability in Healthy Adults. Sensors. 2022;22(16):6317"
    url: https://www.mdpi.com/1424-8220/22/16/6317
  - title: "Dial MB et al. Validation of nocturnal resting heart rate and heart rate variability in consumer wearables. Physiol Rep. 2025;13(16)"
    url: https://doi.org/10.14814/phy2.70527
  - title: "Garmin: HRV Status"
    url: https://www.garmin.com/en-US/garmin-technology/health-science/hrv-status/
  - title: "Oura Member Care: Heart Rate Variability"
    url: https://support.ouraring.com/hc/en-us/articles/360025441974
  - title: "WHOOP Developer Platform: Recovery"
    url: https://developer.whoop.com/docs/developing/user-data/recovery
  - title: "WHOOP Community: HRV extreme spikes (reply by WHOOP's data science lead, 13 August 2025)"
    url: https://community.whoop.com/t/hrv-extreme-spikes/6472/31
  - title: "Apple Developer: heartRateVariabilitySDNN"
    url: https://developer.apple.com/documentation/healthkit/hkquantitytypeidentifier/heartratevariabilitysdnn
  - title: "Apple Support: Monitor your heart rate with Apple Watch"
    url: https://support.apple.com/en-us/120277
  - title: "Google Health API: Vitals data types"
    url: https://developers.google.com/health/data-types/vitals
faq:
  - q: "What is a good HRV for my age?"
    a: "There is no single number. In one large study of 5-minute daytime ECG recordings, average RMSSD fell from about 40 ms at 25 to 34 to about 19 ms at 65 to 74, with wide spread at every age. A watch measures differently, overnight, so its numbers don't line up with those tables. Your own usual range on one device is the better comparison."
  - q: "Why is my Apple Watch HRV lower than my friend's Oura HRV?"
    a: "They may not measure the same thing. Apple Health stores HRV as SDNN from short readings taken while you're still; Oura averages five-minute samples across the whole night. The two numbers are on different scales and can't be compared directly."
  - q: "Why do most wearables measure HRV during sleep?"
    a: "Asleep, you are lying still, so movement, posture, food and talking don't affect the reading, and every night is measured in similar conditions. Daytime spot readings vary more with what you were doing at that moment."
  - q: "Should I worry if my HRV drops?"
    a: "One low night is common, for example after alcohol, a hard workout or poor sleep. A lasting change from your usual range is something to note; if it comes with symptoms or worries you, talk to a clinician."
---

Heart rate variability (HRV) generally falls with age: in published studies,
average values in people in their sixties are about half those of people in
their twenties. But the HRV number on a Garmin, Oura ring, WHOOP strap or
Apple Watch can't be placed on those study tables, or compared with each
other, because each maker measures something slightly different: a different
formula (RMSSD or SDNN), at a different time (all night or a few spot
readings), averaged a different way. Compare your number with your own usual
range on the same device.

## What HRV is

HRV is the variation in time between heartbeats, in milliseconds. Two
formulas are common
([Shaffer and Ginsberg, 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5624990/)):

- **RMSSD**, the root mean square of successive differences between beats.
  It mainly reflects the vagal ("rest and digest") side of the nervous
  system, and it is the usual measure for short recordings.
- **SDNN**, the standard deviation of the intervals between normal beats.
  Both branches of the nervous system feed into it, its value depends on how
  long the recording is, and its medical reference values come from 24-hour
  recordings.

The same review cites the field's standards in saying that SDNN values from
recordings of different lengths shouldn't be compared, and that 24-hour,
short-term and ultra-short-term norms "are not interchangeable". A wearable
also uses a light sensor (PPG), not an ECG, so strictly it reads **pulse**
rate variability, as Garmin itself notes on its
[HRV Status page](https://www.garmin.com/en-US/garmin-technology/health-science/hrv-status/).

## How each maker measures it

Checked against each maker's own documentation on the date above.

| Maker             | Formula                                                                                               | When it measures                                                                                                          | The number you see                                                                       |
| ----------------- | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Garmin            | Its page describes RMSSD as "a standard statistical measure of HRV"; it doesn't state its own formula | Continuously during sleep, in 5-minute windows ([Garmin][garmin])                                                         | The night's average; HRV Status compares your 7-day average with a personal baseline     |
| Oura              | Not named on its help page                                                                            | "Only during sleep", in five-minute samples ([Oura][oura])                                                                | The mean of all the night's five-minute samples; the highest sample is shown too         |
| WHOOP             | RMSSD (`hrv_rmssd_milli` in its API, [WHOOP][whoop-api])                                              | Overlapping 5-minute windows across sleep, wake removed ([WHOOP, 2025][whoop-forum])                                      | A weighted average, with more weight on likely slow-wave sleep and on later in the night |
| Apple Watch       | SDNN ([Apple Developer][apple-dev])                                                                   | Short readings "while you're still", so the number of readings varies with your activity ([Apple Support][apple-support]) | Individual readings in Apple Health; Series 12 and Ultra 4 also show a Recovery HRV      |
| Fitbit and Google | RMSSD ([Google][google])                                                                              | 5-minute windows during the main sleep, which must last at least 3 hours                                                  | The median of the night's windows, not the mean                                          |

[garmin]: https://www.garmin.com/en-US/garmin-technology/health-science/hrv-status/
[oura]: https://support.ouraring.com/hc/en-us/articles/360025441974
[whoop-api]: https://developer.whoop.com/docs/developing/user-data/recovery
[whoop-forum]: https://community.whoop.com/t/hrv-extreme-spikes/6472/31
[apple-dev]: https://developer.apple.com/documentation/healthkit/hkquantitytypeidentifier/heartratevariabilitysdnn
[apple-support]: https://support.apple.com/en-us/120277
[google]: https://developers.google.com/health/data-types/vitals

WHOOP's method comes from a 2025 reply by its data science lead in WHOOP's
own forum, who said an older description (HRV from the last slow-wave sleep
period only) was out of date. We couldn't load WHOOP's help pages to confirm
it there.

## Why the numbers differ

1. **Formula.** SDNN and RMSSD are different statistics. An Apple Watch
   value and an Oura value are not two readings of one thing.
2. **Timing.** Night-long averages are taken lying still. Spot readings during
   the day depend on posture, movement, food, caffeine and stress at that
   moment.
3. **Averaging.** A mean, a median and a weighted average of the same night
   give different results, and a night's highest 5-minute window is higher
   still.
4. **Sensor and cleaning.** Each maker filters out noisy beats its own way.
   In one 2022 lab study the device's measurement window mattered most: the
   Garmin tested took a 3-minute reading before lights-out, while awake, and
   agreed poorly with the ECG (ICC 0.24), while WHOOP, which sent beat-to-beat
   data from the whole night, agreed almost perfectly (ICC 0.99)
   ([Miller et al., 2022](https://www.mdpi.com/1424-8220/22/16/6317)).
5. **Model and year.** A 2025 study of 536 nights found overnight HRV
   agreement with ECG (concordance) of 0.99 for Oura Gen 4, 0.97 for Oura Gen
   3, 0.94 for WHOOP 4.0, 0.87 for the Garmin Fenix 6 and 0.82 for the Polar
   Grit X Pro ([Dial et al., 2025](https://doi.org/10.14814/phy2.70527)).
   The study was small, 13 adults, and its devices have since been updated.

## HRV and age in published studies

These figures come from research recordings, mostly short ECGs taken lying
down, so they are not targets and don't map onto a watch's overnight value.

| Age   | Women, RMSSD (mean ± SD) | Men, RMSSD (mean ± SD) |
| ----- | ------------------------ | ---------------------- |
| 25–34 | 42.9 ± 22.8 ms           | 39.7 ± 19.9 ms         |
| 35–44 | 35.4 ± 18.5 ms           | 32.0 ± 16.5 ms         |
| 45–54 | 26.3 ± 13.6 ms           | 23.0 ± 10.9 ms         |
| 55–64 | 21.4 ± 11.9 ms           | 19.9 ± 11.1 ms         |
| 65–74 | 19.1 ± 11.8 ms           | 19.1 ± 10.7 ms         |

Source: 1,906 healthy adults in the German KORA S4 cohort, 5-minute supine
ECG ([Voss et al., 2015](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0118308)).
The differences between women and men were not significant at any age, and
the large standard deviations show how widely healthy people differ.

Other studies point the same way:

- In 260 people aged 10 to 99 wearing 24-hour recorders, RMSSD fell to 47% of
  its value in the second decade of life by the sixth decade, then levelled
  off ([Umetani et al., 1998](https://doi.org/10.1016/S0735-1097%2897%2900554-8)).
- In 8.2 million Fitbit users, HRV measures fell with age, and RMSSD, unlike
  some other measures, showed no clear difference between the sexes
  ([Natarajan et al., 2020](https://doi.org/10.1016/S2589-7500%2820%2930246-6)).
- A 2010 review pooled short-term studies at an average RMSSD of 42 ms
  (SD 15), with study averages from 19 to 75 ms, as summarised by
  [Shaffer and Ginsberg (2017)](https://pmc.ncbi.nlm.nih.gov/articles/PMC5624990/).

## Reading your own HRV

- **Use one device and its own average.** HRV moves a lot from day to day: a
  2014 review puts the daily variation of log-transformed RMSSD at 10% to 20%,
  and found that averages of at least 3 to 4 days relate better to how
  athletes were doing than single readings
  ([Buchheit, 2014](https://www.frontiersin.org/journals/physiology/articles/10.3389/fphys.2014.00073/full)).
- **Look for lasting changes, not one night.** Alcohol, hard training, poor
  sleep and illness can all lower a night's HRV. In 4,098 people, RMSSD in the
  first hours of sleep was 2.0 ms lower after a low dose of alcohol, 5.7 ms
  after a moderate one and 12.9 ms after a high one
  ([Pietilä et al., 2018](https://pmc.ncbi.nlm.nih.gov/articles/PMC5878366/));
  see [resting heart rate trends](/learn/wearables/resting-heart-rate-trends)
  for more.
- **Don't swap devices mid-trend.** A new watch can shift your number without
  any change in you.
- If a change comes with symptoms, or worries you, talk to a clinician.

Garmin's own baseline system is explained in
[Garmin HRV Status explained](/learn/wearables/garmin-hrv-status).

## In OpenValens

The Vitals page shows overnight HRV and its trend when your records include
it. Today that is the nightly HRV a Garmin watch stores, synced over
Bluetooth from a [Garmin](/devices/garmin), and, on a server whose operator
has set up a direct Oura, WHOOP, Polar or Google connection, the overnight
HRV from that account. The app doesn't read HRV from Apple Health or Health
Connect yet. It keeps each value as its device recorded it and doesn't convert
SDNN into RMSSD, which isn't possible.
