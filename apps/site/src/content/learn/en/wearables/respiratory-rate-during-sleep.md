---
title: "Respiratory rate during sleep: what your wearable measures"
description: "How watches and rings estimate breathing rate overnight from your heartbeat, what published ranges show, how accurate studies found them, and what can raise it."
updated: 2026-12-19
reviewed: OpenValens team
category: wearables
translationKey: respiratory-rate-sleep
related:
  - spo2-during-sleep
  - resting-heart-rate
  - readiness-scores
  - wearable-metrics
sources:
  - title: "MedlinePlus: Vital signs"
    url: https://medlineplus.gov/ency/article/002341.htm
  - title: "Natarajan A et al. Measurement of respiratory rate using wearable devices and applications to COVID-19 detection. npj Digit Med. 2021;4:136"
    url: https://pmc.ncbi.nlm.nih.gov/articles/PMC8443549/
  - title: "Berryhill S et al. Effect of wearables on sleep in healthy individuals: a randomized crossover trial and validation study. J Clin Sleep Med. 2020;16(5):775–783"
    url: https://europepmc.org/article/MED/32043961
  - title: "Jung H et al. Validating a Consumer Smartwatch for Nocturnal Respiratory Rate Measurements in Sleep Monitoring. Sensors. 2023;23(18):7976"
    url: https://pmc.ncbi.nlm.nih.gov/articles/PMC10536355/
  - title: "Google Health Help: How do I track breathing rate in the Google Health app?"
    url: https://support.google.com/googlehealth/answer/14237113?hl=en
  - title: "Garmin: Respiration Rate"
    url: https://www.garmin.com/en-US/garmin-technology/health-science/respiration-rate/
  - title: "Oura Member Care: Respiratory Rate"
    url: https://support.ouraring.com/hc/en-us/articles/360025443174-Respiratory-Rate
  - title: "Apple Watch User Guide: Track your vitals on Apple Watch"
    url: https://support.apple.com/guide/watch/vitals-apd15aa7ed96/watchos
faq:
  - q: "What is a normal breathing rate during sleep?"
    a: "MedlinePlus gives 12 to 18 breaths a minute for a resting adult, and Garmin, Oura and Google give 12 to 20. In 10,000 Fitbit users, the average during sleep was 15.4, and 95% of people averaged between 11.2 and 20.0."
  - q: "How much does it change from night to night?"
    a: "Usually little. Oura says it typically varies by about 1 to 2 breaths a minute, and a 2021 Fitbit study found a night-to-night variation of about 4% to 7% in healthy people."
  - q: "Why is my respiratory rate higher than usual?"
    a: "Fever and illness can raise it, and Google also lists anxiety. A clear rise that lasts, especially with feeling unwell or short of breath, is a reason to talk to a clinician."
---

During sleep, most wearables estimate your breathing rate from your
heartbeat, which speeds up slightly as you breathe in and slows as you
breathe out. For resting adults, MedlinePlus gives a normal rate of 12 to 18
breaths a minute, and makers give 12 to 20. Your own overnight average
usually changes little from night to night, so a lasting rise of a few
breaths a minute stands out more than the number itself.

## How wearables measure it

| Maker             | How it estimates breathing rate                                                                                             | Range it calls typical for adults |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------- | --------------------------------- |
| Fitbit and Google | Intervals between heartbeats from the optical sensor, during the longest sleep of over 3 hours ([Google][google])           | 12–20 a minute                    |
| Garmin            | From respiratory sinus arrhythmia, the heart-rate rise and fall with each breath ([Garmin][garmin])                         | 12–20 a minute                    |
| Oura              | Minute-by-minute changes in night-time heart rate ([Oura][oura])                                                            | 12–20 a minute                    |
| Apple Watch       | One of the overnight metrics in the Vitals app, with heart rate, wrist temperature, blood oxygen and sleep ([Apple][apple]) | Shows your own typical range      |

[google]: https://support.google.com/googlehealth/answer/14237113?hl=en
[garmin]: https://www.garmin.com/en-US/garmin-technology/health-science/respiration-rate/
[oura]: https://support.ouraring.com/hc/en-us/articles/360025443174-Respiratory-Rate
[apple]: https://support.apple.com/guide/watch/vitals-apd15aa7ed96/watchos

MedlinePlus, a US National Library of Medicine site, puts the normal resting
rate for a healthy adult at **12 to 18 breaths a minute**
([MedlinePlus](https://medlineplus.gov/ency/article/002341.htm)). Makers'
"12 to 20" is a slightly wider band. Neither is a cut-off that tells you
something is wrong.

## What published data show

Google researchers described Fitbit's method and data in 2021
([Natarajan et al., 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8443549/)):

- In 10,000 users, the average breathing rate during sleep was **15.4 a
  minute** (standard deviation 2.35). 90% of people averaged between 11.8 and
  19.2, and 95% between 11.2 and 20.0.
- Women under 50 had higher rates than men.
- Within a person, the rate varied by about 4% to 7% from night to night over
  two weeks.
- Oura also says the rate usually varies by about 1 to 2 breaths a minute
  from night to night
  ([Oura](https://support.ouraring.com/hc/en-us/articles/360025443174-Respiratory-Rate)).

## How accurate it is

| Study                                                                                        | Device                           | Against                  | Result                                                                  |
| -------------------------------------------------------------------------------------------- | -------------------------------- | ------------------------ | ----------------------------------------------------------------------- |
| [Natarajan et al., 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8443549/) (Google authors) | Fitbit; 28 people, 52 nights     | Airflow in a sleep study | Average error about 0.5 breaths a minute                                |
| [Berryhill et al., 2020](https://europepmc.org/article/MED/32043961)                         | WHOOP                            | Polysomnography          | Bias 1.8%                                                               |
| [Jung et al., 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10536355/) (Samsung authors)    | Samsung Galaxy Watch; 195 people | Polysomnography          | 91.8% of nights within 2 breaths a minute; 79.5% in severe sleep apnoea |

The Samsung study tested a research version of the algorithm, not
necessarily the one in your watch. Overnight averages hold up well in these
studies; single readings and nights with disrupted sleep are less reliable.
We found no published validation of Oura's breathing rate.

## What can raise it

- **Illness and fever.** In the 2021 Fitbit study, people with symptomatic
  COVID-19 were much more likely than usual to have a night with an unusually
  high rate, most of all when they had a fever. Oura and Google also list
  illness and fever as causes of a rise.
- **Anxiety**, which Google also lists. We didn't find wearable studies with
  figures for other everyday factors.
- **Sleep apnoea and lung or heart conditions** can change breathing at
  night, but a wearable's average can't tell these apart; see
  [SpO₂ during sleep](/learn/wearables/spo2-during-sleep-wearable).

## Reading your own trend

- Compare with your own usual overnight average on the same device.
- A one-night rise of 1 or 2 breaths a minute is common.
- A rise that lasts several nights, especially with fever, cough, feeling
  unwell or breathlessness, is a reason to talk to a clinician. Seek urgent
  care if you are struggling to breathe.

## In OpenValens

The Vitals page shows breathing rate with its trend, and the Sleep page shows
it beside each night, when your device provides it, for example a [Garmin
watch](/devices/garmin) synced over Bluetooth. The app doesn't read
respiratory rate from Apple Health or Health Connect yet.
