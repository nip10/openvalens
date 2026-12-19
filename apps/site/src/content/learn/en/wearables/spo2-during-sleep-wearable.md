---
title: "SpO₂ during sleep from a wearable: how it works and how far to trust it"
description: "How watches and rings read blood oxygen overnight, how accurate studies found them, what skin tone research shows, and why a wearable can't settle sleep apnoea."
updated: 2026-12-19
reviewed: OpenValens team
category: wearables
translationKey: spo2-during-sleep
related:
  - respiratory-rate-sleep
  - sleep-stage-accuracy
  - wearables-disagree
  - wearable-metrics
sources:
  - title: "MedlinePlus: Pulse Oximetry"
    url: https://medlineplus.gov/lab-tests/pulse-oximetry/
  - title: "Jubran A. Pulse oximetry. Crit Care. 2015;19:272"
    url: https://pmc.ncbi.nlm.nih.gov/articles/PMC4504215/
  - title: "FDA: Pulse Oximeters"
    url: https://www.fda.gov/medical-devices/products-and-medical-procedures/pulse-oximeters
  - title: "FDA: Pulse Oximeters for Medical Purposes – Non-Clinical and Clinical Performance Testing, Labeling, and Premarket Submission Recommendations (draft guidance, 7 January 2025)"
    url: https://www.fda.gov/regulatory-information/search-fda-guidance-documents/pulse-oximeters-medical-purposes-non-clinical-and-clinical-performance-testing-labeling-and
  - title: "FDA Consumer Update: Pulse Oximeters and Oxygen Concentrators: What to Know About At-Home Oxygen Therapy"
    url: https://www.fda.gov/consumers/consumer-updates/pulse-oximeters-and-oxygen-concentrators-what-know-about-home-oxygen-therapy
  - title: "Sjoding MW et al. Racial Bias in Pulse Oximetry Measurement. N Engl J Med. 2020;383(25):2477–2478"
    url: https://pmc.ncbi.nlm.nih.gov/articles/PMC7808260/
  - title: "Jiang Y et al. Investigating the accuracy of blood oxygen saturation measurements in common consumer smartwatches. PLOS Digit Health. 2023;2(7):e0000296"
    url: https://pmc.ncbi.nlm.nih.gov/articles/PMC10337940/
  - title: "Windisch P et al. Accuracy of the Apple Watch Oxygen Saturation Measurement in Adults: A Systematic Review. Cureus. 2023;15(2):e35355"
    url: https://pmc.ncbi.nlm.nih.gov/articles/PMC10039641/
  - title: "Schiefer LM et al. Validity of Peripheral Oxygen Saturation Measurements with the Garmin Fēnix 5X Plus Wearable Device at 4559 m. Sensors. 2021;21(19):6363"
    url: https://pmc.ncbi.nlm.nih.gov/articles/PMC8513012/
  - title: "Gries RE, Brooks LJ. Normal oxyhemoglobin saturation during sleep. How low does it go? Chest. 1996;110(6):1489–1492"
    url: https://europepmc.org/article/MED/8989066
  - title: "Khosla S et al. Consumer Sleep Technology: An American Academy of Sleep Medicine Position Statement. J Clin Sleep Med. 2018;14(5):877–880"
    url: https://pmc.ncbi.nlm.nih.gov/articles/PMC5940440/
  - title: "Kapur VK et al. Clinical Practice Guideline for Diagnostic Testing for Adult Obstructive Sleep Apnea. J Clin Sleep Med. 2017;13(3):479–504"
    url: https://pmc.ncbi.nlm.nih.gov/articles/PMC5337595/
  - title: "NHS: Sleep apnoea"
    url: https://www.nhs.uk/conditions/sleep-apnoea/
  - title: "FDA De Novo database: DEN230041, Sleep Apnea Feature (Samsung), granted 6 February 2024"
    url: https://www.accessdata.fda.gov/scripts/cdrh/cfdocs/cfpmn/denovo.cfm?id=DEN230041
  - title: "FDA 510(k) database: K240929, Sleep Apnea Notification Feature (Apple), cleared 13 September 2024"
    url: https://www.accessdata.fda.gov/scripts/cdrh/cfdocs/cfpmn/pmn.cfm?ID=K240929
  - title: "Samsung: Samsung Health Monitor app"
    url: https://www.samsung.com/us/apps/samsung-health-monitor/
  - title: "Apple Newsroom: Apple introduces groundbreaking health features (9 September 2024)"
    url: https://www.apple.com/newsroom/2024/09/apple-introduces-groundbreaking-health-features/
  - title: "Apple Support: How to use the Blood Oxygen app on Apple Watch"
    url: https://support.apple.com/en-us/120358
  - title: "Garmin: Pulse Ox"
    url: https://www.garmin.com/en-US/garmin-technology/health-science/pulse-ox/
  - title: "Google Health Help: Track blood oxygen saturation (SpO2) with your Fitbit device"
    url: https://support.google.com/googlehealth/answer/14226120?hl=en
faq:
  - q: "What is a normal SpO₂ during sleep?"
    a: "In a 1996 study of 350 people with normal sleep studies, the median overnight saturation was 96.5% and the average lowest reading was 90.4%. Google's Fitbit help says sleep values are typically above 90%. Brief dips are common; a wearable's single low reading is often an artefact."
  - q: "Is my watch's blood oxygen accurate?"
    a: "It varies by device. In a 2023 study against a finger oximeter, an Apple Watch 7 had an average error of 2.2 points and a Garmin Venu 2s of 5.8 points. Makers state that these features aren't for medical use."
  - q: "Can my watch tell me if I have sleep apnoea?"
    a: "No. Sleep apnoea is confirmed with a sleep study. Samsung and Apple have authorised notification features that can flag possible signs, but both say they don't replace a clinician's assessment. If you snore loudly, stop breathing in your sleep or feel very sleepy in the day, talk to a clinician."
  - q: "Does skin tone affect pulse oximeter readings?"
    a: "Research on hospital finger oximeters says it can. A 2020 study found readings missed low oxygen in Black patients about three times as often as in White patients, and the US Food and Drug Administration proposed stricter skin-tone testing in 2025."
---

A watch or ring estimates blood oxygen (SpO₂) overnight by shining light into
the skin and reading what comes back. It is less accurate than a clinical
finger oximeter, makers state that the feature isn't for medical use, and
studies found average errors from about 2 to 6 percentage points depending on
the device. Healthy people's overnight SpO₂ usually sits around 95% to 97%
with brief dips. A wearable can't tell you whether you have sleep apnoea:
that takes a sleep study, so if your sleep or breathing worries you, talk to
a clinician.

## How pulse oximetry works

Blood rich in oxygen absorbs red and infrared light differently from blood
poor in oxygen. A pulse oximeter shines both, usually at 660 nm (red) and 940
nm (infrared), and compares the light absorbed with each heartbeat
([Jubran, 2015](https://pmc.ncbi.nlm.nih.gov/articles/PMC4504215/)).

- A **finger clip** shines light through the finger to a sensor on the other
  side.
- A **watch or ring** shines light into the skin and reads what is reflected
  back from beside the light. That signal is weaker and more easily
  disturbed by movement and fit.

MedlinePlus notes that even finger oximeters can differ from the true blood
level by 2% to 4% either way, and lists cold skin, poor circulation, nail
polish and darker skin pigmentation among things that affect readings
([MedlinePlus](https://medlineplus.gov/lab-tests/pulse-oximetry/)).

## What makers say about their own features

- **Apple**: "Measurements taken with the Blood Oxygen app are not intended
  for medical use." Background readings are taken while you are still,
  including during sleep ([Apple Support](https://support.apple.com/en-us/120358)).
- **Garmin**: "Your device is not intended for medical purposes." With sleep
  Pulse Ox on, the watch also reports breathing variations
  ([Garmin](https://www.garmin.com/en-US/garmin-technology/health-science/pulse-ox/)).
- **Fitbit and Google**: measured during sleep with red and infrared sensors,
  "intended for general wellness purposes only"; sleep values "are typically
  above 90%" ([Google Health Help](https://support.google.com/googlehealth/answer/14226120?hl=en)).

In the US, the Food and Drug Administration says oximeters sold for general
wellness or sport are not reviewed by the agency before sale and are not
evaluated for clinical decisions ([US Food and Drug Administration](https://www.fda.gov/consumers/consumer-updates/pulse-oximeters-and-oxygen-concentrators-what-know-about-home-oxygen-therapy)).

## How accurate wearables were in studies

| Study                                                                                                                    | Devices                                                               | Result                                                                                                                                                            |
| ------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Jiang et al., 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10337940/), 49 adults, against a finger oximeter           | Apple Watch 7; Garmin Venu 2s; Garmin Fenix 6 Pro; Withings ScanWatch | Average error 2.2 points for Apple, 5.8 for the Venu 2s (reading high); 58%, 17%, 42% and 35% of readings within 2 points; 11% to 31% of attempts gave no reading |
| [Windisch et al., 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10039641/), review of 5 studies, 973 people             | Apple Watch Series 6                                                  | No strong systematic bias; 95% limits of agreement from about ±2.7 to ±5.9 points, outliers up to 15                                                              |
| [Schiefer et al., 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8513012/), 13 people at 4,559 m, against arterial blood | Garmin Fēnix 5X Plus                                                  | Read 7 points high on average; the authors couldn't recommend it at high altitude                                                                                 |

Few studies include many people with low oxygen levels, which is where
accuracy matters most. In Jiang's study, only 3 participants averaged below
90%.

## Skin tone

A 2020 study of hospital patients compared finger oximeters with arterial
blood tests. Low oxygen that the oximeter missed (blood below 88% while the
oximeter read 92% to 96%) happened in **11.7% of Black patients against 3.6%
of White patients** in one hospital cohort, and 17.0% against 6.2% across 178
hospitals ([Sjoding et al., 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7808260/)).

The US Food and Drug Administration has since said there are "ongoing
concerns" that pulse oximeters may be less accurate in people with darker
skin ([US Food and Drug Administration](https://www.fda.gov/medical-devices/products-and-medical-procedures/pulse-oximeters)).
Its draft guidance of 7 January 2025 proposes testing medical oximeters in
150 or more people spread across skin tones. It doesn't cover wellness or
sport oximeters, which is the category most wearables fall in
([draft guidance, 2025](https://www.fda.gov/regulatory-information/search-fda-guidance-documents/pulse-oximeters-medical-purposes-non-clinical-and-clinical-performance-testing-labeling-and)).

## What overnight SpO₂ looks like in healthy people

The study most often cited measured 350 people, from infants to 85-year-olds,
whose sleep studies were normal
([Gries and Brooks, 1996](https://europepmc.org/article/MED/8989066)):

| Measure                               | All ages    | Over 60      |
| ------------------------------------- | ----------- | ------------ |
| Median saturation through the night   | 96.5% ± 1.5 | 95.1% ± 2.0  |
| Level exceeded for 90% of the night   | 94.7% ± 1.6 | 92.8% ± 2.3  |
| Lowest reading of the night (average) | 90.4% ± 3.1 | not reported |

So a brief dip into the low 90s happens in healthy sleep. Saturation also
falls at altitude. A wearable's single very low reading is often caused by
movement or the band shifting.

## Why a wearable can't settle sleep apnoea

Obstructive sleep apnoea is confirmed with a sleep study:
polysomnography, or a home sleep apnoea test with a suitable device. The
American Academy of Sleep Medicine's 2017 guideline recommends against
relying on questionnaires or other clinical tools without one
([Kapur et al., 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5337595/)).
Its 2018 position statement says consumer sleep technology can't be used for
that purpose and shouldn't replace validated instruments
([Khosla et al., 2018](https://pmc.ncbi.nlm.nih.gov/articles/PMC5940440/)).
The [NHS](https://www.nhs.uk/conditions/sleep-apnoea/) describes the same
route: a sleep clinic gives you devices to wear overnight that record your
breathing and heartbeat.

Two makers now offer features authorised in the US (records of
[6 February 2024](https://www.accessdata.fda.gov/scripts/cdrh/cfdocs/cfpmn/denovo.cfm?id=DEN230041)
and [13 September 2024](https://www.accessdata.fda.gov/scripts/cdrh/cfdocs/cfpmn/pmn.cfm?ID=K240929))
that can flag possible signs of moderate to severe sleep apnoea in adults who
haven't been assessed: [Samsung's](https://www.samsung.com/us/apps/samsung-health-monitor/)
(February 2024), which uses relative drops in blood oxygen, and
[Apple's](https://www.apple.com/newsroom/2024/09/apple-introduces-groundbreaking-health-features/)
(September 2024), which uses small wrist movements from breathing. Both
makers say these features don't replace a clinician's assessment. Absence of a notification
doesn't rule sleep apnoea out.

**Talk to a clinician** if you snore loudly, someone has seen you stop
breathing or gasp in your sleep, you wake with headaches, or you're very
sleepy during the day, whatever your watch shows.

## In OpenValens

The Vitals page shows blood oxygen with its trend when your device provides
it, for example a [Garmin watch](/devices/garmin) synced over Bluetooth, next
to [breathing rate](/learn/wearables/respiratory-rate-during-sleep). The app
doesn't read blood oxygen from Apple Health or Health Connect yet, and it
shows the values as the device recorded them, without flags of its own.
