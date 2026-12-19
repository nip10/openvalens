---
title: "Sleep stage accuracy by device: what the validation studies found"
description: "How Apple Watch, Fitbit, Garmin, Oura, WHOOP and Samsung sleep stages compare with a sleep lab's polysomnography, study by study, with the years."
updated: 2026-12-19
reviewed: OpenValens team
category: wearables
translationKey: sleep-stage-accuracy
related:
  - deep-rem-sleep-by-age
  - wearables-disagree
  - wearable-metrics
  - smart-ring-no-subscription
sources:
  - title: "MedlinePlus: Polysomnography"
    url: https://medlineplus.gov/ency/article/003932.htm
  - title: "Silber MH et al. The visual scoring of sleep in adults. J Clin Sleep Med. 2007;3(2):121–131"
    url: https://doi.org/10.5664/jcsm.26814
  - title: "Chinoy ED et al. Performance of seven consumer sleep-tracking devices compared with polysomnography. Sleep. 2021;44(5):zsaa291"
    url: https://pmc.ncbi.nlm.nih.gov/articles/PMC8120339/
  - title: "Miller DJ, Sargent C, Roach GD. A Validation of Six Wearable Devices for Estimating Sleep, Heart Rate and Heart Rate Variability in Healthy Adults. Sensors. 2022;22(16):6317"
    url: https://www.mdpi.com/1424-8220/22/16/6317
  - title: "Lee T et al. Accuracy of 11 Wearable, Nearable, and Airable Consumer Sleep Trackers: Prospective Multicenter Validation Study. JMIR mHealth uHealth. 2023;11:e50983"
    url: https://pmc.ncbi.nlm.nih.gov/articles/PMC10654909/
  - title: "Robbins R et al. Accuracy of Three Commercial Wearable Devices for Sleep Tracking in Healthy Adults. Sensors. 2024;24(20):6532"
    url: https://www.mdpi.com/1424-8220/24/20/6532
  - title: "Svensson T et al. Validity and reliability of the Oura Ring Generation 3 (Gen3) with Oura sleep staging algorithm 2.0 (OSSA 2.0) when compared to multi-night ambulatory polysomnography. Sleep Med. 2024;115:251–263"
    url: https://doi.org/10.1016/j.sleep.2024.01.020
  - title: "Schyvens AM et al. A performance validation of six commercial wrist-worn wearable sleep-tracking devices for sleep stage scoring compared to polysomnography. SLEEP Advances. 2025;6(2):zpaf021"
    url: https://academic.oup.com/sleepadvances/article/6/2/zpaf021/8090472
  - title: "Altini M, Kinnunen H. The Promise of Sleep: A Multi-Sensor Approach for Accurate Sleep Stage Detection Using the Oura Ring. Sensors. 2021;21(13):4302"
    url: https://www.mdpi.com/1424-8220/21/13/4302
  - title: "Apple: Estimating Sleep Stages from Apple Watch (updated October 2025)"
    url: https://www.apple.com/health/pdf/Estimating_Sleep_Stages_from_Apple_Watch_Oct_2025.pdf
  - title: "de Zambotti M et al. State of the science and recommendations for using wearable technology in sleep and circadian research. Sleep. 2024;47(4):zsad325"
    url: https://academic.oup.com/sleep/article/47/4/zsad325/7501518
  - title: "Khosla S et al. Consumer Sleep Technology: An American Academy of Sleep Medicine Position Statement. J Clin Sleep Med. 2018"
    url: https://pmc.ncbi.nlm.nih.gov/articles/PMC5940440/
faq:
  - q: "Which wearable is most accurate for sleep stages?"
    a: "No device matches a sleep lab, and the ranking changes between studies and models. In the studies on this page, Oura rings and recent Apple Watch and Fitbit models often scored near the top, and older Garmin models near the bottom, but each study tested particular models and software versions that have since changed."
  - q: "Are wearables good at telling sleep from wake?"
    a: "Better than at stages. Most studies find over 90% of true sleep is scored as sleep, but wake during the night is often scored as light sleep, so time awake tends to be underestimated."
  - q: "Can my watch tell me if I have a sleep disorder?"
    a: "No. The American Academy of Sleep Medicine said in 2018 that consumer sleep trackers can't be used for that. If your sleep worries you, talk to a clinician, who can arrange a proper sleep study."
---

A wearable estimates sleep stages; it doesn't measure them. The reference,
polysomnography in a sleep lab, reads brain waves. A watch or ring reads
movement and heart rhythm and guesses the stage from them. Validation studies
from 2021 to 2025 found that current devices are good at telling sleep from
wake (over 90% of true sleep scored as sleep) but agree with the lab on the
exact stage only about 50% to 80% of the time, and often misjudge deep and
REM sleep by 20 to 50 minutes a night. Read your stages as a rough estimate,
and trust the trend from one device more than any single night.

## What polysomnography measures

Polysomnography (PSG) is an overnight sleep study. Electrodes on the scalp,
chin and around the eyes record brain waves, eye movements and muscle tone,
and other sensors record heart rate and breathing
([MedlinePlus](https://medlineplus.gov/ency/article/003932.htm)). A trained
scorer then labels every **30-second epoch** of the night with one stage,
using rules set by the American Academy of Sleep Medicine (AASM): wake, N1,
N2, N3 and REM ([Silber et al., 2007](https://doi.org/10.5664/jcsm.26814)).

Wearables use their own, simpler names. A 2024 review of the field notes
that "light sleep" on a device usually means N1 plus N2
([de Zambotti et al., 2024](https://academic.oup.com/sleep/article/47/4/zsad325/7501518)).
Apple calls the same thing **Core**, and "Deep" means N3
([Apple, 2025](https://www.apple.com/health/pdf/Estimating_Sleep_Stages_from_Apple_Watch_Oct_2025.pdf)).

A wearable has no brain-wave sensor. It infers the stage from motion, heart
rate, heart rate variability and, on some devices, skin temperature. Apple's
staging, for example, is built on the watch's accelerometer, which picks up
small breathing movements as well as larger ones
([Apple, 2025](https://www.apple.com/health/pdf/Estimating_Sleep_Stages_from_Apple_Watch_Oct_2025.pdf)).

## How to read the numbers below

- **Agreement** is the share of 30-second epochs where the device and the lab
  gave the same stage.
- **Kappa (κ)** is agreement corrected for chance: 0 is no better than
  guessing, 1 is perfect.
- **Bias** is the device's average minutes minus the lab's. A positive bias
  means the device gave you more of that stage than the lab did.

Each study tested particular models and software versions. Makers update
their sleep algorithms, so a result from 2021 may not describe the device on
your wrist today.

## What the studies found, by device

| Device family     | Study (year, model)                                                                                           | Result against PSG                                                                |
| ----------------- | ------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| Apple Watch       | [Robbins et al., 2024](https://www.mdpi.com/1424-8220/24/20/6532) (Series 8)                                  | 4-stage κ 0.60, agreement 75%; deep sleep underestimated by 43 min                |
| Apple Watch       | [Schyvens et al., 2025](https://academic.oup.com/sleepadvances/article/6/2/zpaf021/8090472) (Series 8)        | κ 0.53, the highest of six wrist devices; deep sleep underestimated by 25 min     |
| Apple Watch       | [Lee et al., 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10654909/) (Series 8)                             | Macro F1 0.49; deep sleep was its weakest stage (F1 0.31)                         |
| Apple Watch       | [Miller et al., 2022](https://www.mdpi.com/1424-8220/22/16/6317) (Series 6, before 4-stage staging)           | Multi-stage agreement 53%, κ 0.20                                                 |
| Fitbit and Google | [Robbins et al., 2024](https://www.mdpi.com/1424-8220/24/20/6532) (Fitbit Sense 2)                            | 4-stage κ 0.55, agreement 71%; light sleep +18 min, deep sleep −15 min            |
| Fitbit and Google | [Lee et al., 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10654909/) (Fitbit Sense 2; Pixel Watch)          | Macro F1 0.58 and 0.57, the best of the wearables tested                          |
| Fitbit and Google | [Schyvens et al., 2025](https://academic.oup.com/sleepadvances/article/6/2/zpaf021/8090472) (Sense; Charge 5) | κ 0.42 and 0.41                                                                   |
| Fitbit and Google | [Chinoy et al., 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8120339/) (Alta HR)                            | Deep sleep −6 min, REM −11 min on average                                         |
| Garmin            | [Miller et al., 2022](https://www.mdpi.com/1424-8220/22/16/6317) (Forerunner 245)                             | Multi-stage agreement 50%, κ 0.25; deep sleep −52 min, REM +20 min                |
| Garmin            | [Schyvens et al., 2025](https://academic.oup.com/sleepadvances/article/6/2/zpaf021/8090472) (Vivosmart 4)     | κ 0.21, the lowest of six wrist devices; deep sleep +44 min                       |
| Garmin            | [Chinoy et al., 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8120339/) (Fenix 5S; Vivosmart 3)              | Only 18% and 19% of true wake scored as wake                                      |
| Oura              | [Robbins et al., 2024](https://www.mdpi.com/1424-8220/24/20/6532) (Gen3)                                      | 4-stage κ 0.65, agreement 76%; no significant difference from PSG for any stage   |
| Oura              | [Svensson et al., 2024](https://doi.org/10.1016/j.sleep.2024.01.020) (Gen3, 96 adults in Japan)               | Per-stage accuracy 75.5% (light) to 90.6% (REM); REM underestimated by 4 to 6 min |
| Oura              | [Miller et al., 2022](https://www.mdpi.com/1424-8220/22/16/6317) (Gen2)                                       | Multi-stage agreement 61%, κ 0.43                                                 |
| Oura              | [Lee et al., 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10654909/) (Ring 3)                               | Macro F1 0.52                                                                     |
| WHOOP             | [Miller et al., 2022](https://www.mdpi.com/1424-8220/22/16/6317) (WHOOP 3.0)                                  | Multi-stage agreement 60%, κ 0.44; deep sleep −20 min, REM +23 min                |
| WHOOP             | [Schyvens et al., 2025](https://academic.oup.com/sleepadvances/article/6/2/zpaf021/8090472) (WHOOP 4.0)       | κ 0.37; deep sleep +32 min                                                        |
| Samsung           | [Lee et al., 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10654909/) (Galaxy Watch 5)                       | Macro F1 0.58; the only peer-reviewed PSG comparison of a Samsung watch we found  |

Two more sources come from the makers themselves and weren't independent:

- **Apple** reports a four-stage κ of 0.63 in its own validation set of 166
  people, and 0.55 in 236 patients having a clinical sleep study. Its most
  common error was true deep sleep scored as Core
  ([Apple, October 2025](https://www.apple.com/health/pdf/Estimating_Sleep_Stages_from_Apple_Watch_Oct_2025.pdf)).
- **Oura's** researchers reported 79% four-stage agreement for their
  multi-sensor model, against 57% for movement alone
  ([Altini and Kinnunen, 2021](https://www.mdpi.com/1424-8220/21/13/4302)).

## What the studies agree on

- **Sleep versus wake is the easy part.** Sensitivity for sleep was at least
  0.93 for all seven devices in one study, but specificity for wake was only
  0.18 to 0.54 ([Chinoy et al., 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8120339/)).
  In another, 40% to 54% of true wake was scored as light sleep
  ([Schyvens et al., 2025](https://academic.oup.com/sleepadvances/article/6/2/zpaf021/8090472)).
  So most devices count some of your time awake as sleep.
- **Deep and REM are the hard part.** Chinoy and colleagues found that "most
  devices failed to correctly identify 30%–50% of both deep sleep and REM
  sleep, on average". The 2024 review puts stage classifiers at "correctly
  identifying sleep stages about 50%–70% of the time"
  ([de Zambotti et al., 2024](https://academic.oup.com/sleep/article/47/4/zsad325/7501518)).
- **Light sleep is the default.** When a device is unsure, it tends to choose
  light sleep, so wake, deep and REM leak into it.
- **Movement alone is not enough.** The 2024 review states that an
  accelerometer alone "is not sufficient to provide 4-level staging"; devices
  that add heart signals do better.

## What this means for your own stages

- **Don't compare one night's deep sleep with a chart.** A 20- to 50-minute
  error on one night is common, which is larger than the gap between many
  people's "good" and "bad" nights.
- **Compare your own weeks.** A device's errors are partly consistent, so a
  change in your 7- or 30-day average from the same device says more than
  any single number.
- **Don't mix devices in one trend.** Two devices disagree on stages by design;
  see [why two wearables disagree](/learn/wearables/why-two-wearables-disagree).
- **Know what the device is for.** The AASM's 2018 position statement says
  consumer sleep trackers can't be used to find or manage sleep disorders
  ([Khosla et al., 2018](https://pmc.ncbi.nlm.nih.gov/articles/PMC5940440/)).
  If you're sleepy in the day, snore loudly or your sleep worries you, talk to
  a clinician.

For how much deep and REM sleep sleep-lab studies record at different ages,
see [deep sleep and REM by age](/learn/wearables/deep-sleep-and-rem-by-age).

## In OpenValens

The OpenValens app shows the stages your device recorded, as it recorded
them: on the Sleep page, last night's awake, light, deep and REM minutes, next
to time asleep, time in bed, efficiency and a 30-day trend. It doesn't
re-score your stages or add a sleep score of its own. Stages arrive from
Apple Health or Health Connect, or straight from a [supported
watch](/devices) over Bluetooth. A maker's own sleep score, such as
Garmin's, stays in the maker's app.
