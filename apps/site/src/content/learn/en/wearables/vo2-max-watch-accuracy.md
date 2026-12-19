---
title: "VO2 max on your watch: how Garmin and Apple estimate it, and how accurate it is"
description: "How Garmin (Firstbeat) and Apple Watch estimate VO2 max from heart rate and pace, what validation studies found, and what can throw the estimate off."
updated: 2026-12-19
reviewed: OpenValens team
category: wearables
translationKey: vo2-max-estimates
related:
  - resting-heart-rate
  - wearables-disagree
  - wearable-metrics
  - garmin-connect-plus
sources:
  - title: "Firstbeat: Automated Fitness Level (VO2max) Estimation with Heart Rate and Speed Data (white paper, updated 30 June 2017)"
    url: https://www.firstbeat.com/wp-content/uploads/2017/06/white_paper_VO2max_30.6.2017.pdf
  - title: "Garmin Enduro 2 Owner's Manual: Getting Your VO2 Max. Estimate for Running"
    url: https://www8.garmin.com/manuals/webhelp/GUID-2CD92989-7336-4BF3-96CC-50DDBD63B109/EN-US/GUID-015C6746-435D-48E0-8ED8-CA2C81684E38.html
  - title: "Garmin vívoactive 4 Owner's Manual: About VO2 Max. Estimates"
    url: https://www8.garmin.com/manuals/webhelp/vivoactive4_4S/EN-GB/GUID-5C6CB6AA-3603-4708-89FB-C819F065A5B0.html
  - title: "Apple: Using Apple Watch to Estimate Cardio Fitness with VO2 max (white paper, May 2021)"
    url: https://www.apple.com/healthcare/docs/site/Using_Apple_Watch_to_Estimate_Cardio_Fitness_with_VO2_max.pdf
  - title: "Apple Support: Track your cardio fitness levels"
    url: https://support.apple.com/en-us/108790
  - title: "Molina-Garcia P et al. Validity of Estimating the Maximal Oxygen Consumption by Consumer Wearables: A Systematic Review with Meta-analysis and Expert Statement of the INTERLIVE Network. Sports Med. 2022;52(7):1577–1597"
    url: https://europepmc.org/article/PMC/PMC9213394
  - title: "Lambe R et al. Investigating the accuracy of Apple Watch VO2 max measurements: A validation study. PLoS One. 2025;20(5):e0323741"
    url: https://europepmc.org/article/PMC/PMC12080799
  - title: "Engel FA, Masur L, Sperlich B, Düking P. Validity of VO2max estimates from the Forerunner 245 smartwatch in highly vs. moderately trained endurance athletes. Eur J Appl Physiol. 2026;126(1):591–603"
    url: https://europepmc.org/article/PMC/PMC12881131
  - title: "Kaminsky LA, Arena R, Myers J. Reference Standards for Cardiorespiratory Fitness Measured With Cardiopulmonary Exercise Testing: Data From the FRIEND Registry. Mayo Clin Proc. 2015;90(11):1515–1523"
    url: https://pmc.ncbi.nlm.nih.gov/articles/PMC4919021/
faq:
  - q: "How accurate is Garmin's VO2 max?"
    a: "Firstbeat, which supplies Garmin's VO2 max data, reports about 5% average error for running in its own 2017 white paper. An independent 2026 study of the Forerunner 245 in 35 endurance athletes found about 7 to 8% average error, with the watch reading low, by about 6 mL/kg/min in the most trained athletes."
  - q: "Is Apple Watch VO2 max accurate?"
    a: "Apple reports small average error against a lab-based estimate. Independent studies in 2025 and 2026 found Apple Watch underestimated measured VO2 max by about 6 mL/kg/min on average, with an average error of about 13%."
  - q: "Why did my VO2 max drop?"
    a: "Real fitness changes slowly. A sudden drop often comes from the conditions of recent workouts: heat, hills, a loose strap, tiredness, illness or runs that were too easy for an estimate. Look at the trend over weeks."
  - q: "What is a good VO2 max for my age?"
    a: "In the US FRIEND registry's 2015 treadmill tests, the median was 48.0 mL/kg/min for men and 37.6 for women in their twenties, falling to 28.2 and 20.0 in their sixties. Those were measured in a lab, not estimated by a watch."
---

A watch doesn't measure VO2 max; it estimates it from how fast your heart
beats at a given pace or effort. Garmin (using Firstbeat's method) and Apple
both do this during outdoor walks or runs. The makers report average errors
of about 5% or less; independent studies from 2022 to 2026 found larger
errors, of about 7% to 13%, and that a single person's estimate can be off by
10 mL/kg/min or more. Read it as a trend for the same watch, not a lab
result.

## What VO2 max is

VO2 max is the most oxygen your body can use per minute during hard
exercise, given per kilogram of body weight (mL/kg/min). In a lab it is
measured with a mask that analyses your breath while you exercise to
exhaustion, a cardiopulmonary exercise test.

## How the watches estimate it

| Maker              | What it uses                                                                                                                     | When it updates                                                                                                         |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Garmin (Firstbeat) | Heart rate and speed (or cycling power), your profile, and an estimate of your maximum heart rate ([Firstbeat, 2017][firstbeat]) | An outdoor run of at least 10 minutes reaching at least 70% of maximum heart rate ([Garmin manual][garmin-run])         |
| Apple Watch        | Your heart rate response to activity, with pace and GPS ([Apple, 2021][apple-paper])                                             | Outdoor Walk, Outdoor Run or Hiking on fairly flat ground; indoor workouts don't count ([Apple Support][apple-support]) |

[firstbeat]: https://www.firstbeat.com/wp-content/uploads/2017/06/white_paper_VO2max_30.6.2017.pdf
[garmin-run]: https://www8.garmin.com/manuals/webhelp/GUID-2CD92989-7336-4BF3-96CC-50DDBD63B109/EN-US/GUID-015C6746-435D-48E0-8ED8-CA2C81684E38.html
[apple-paper]: https://www.apple.com/healthcare/docs/site/Using_Apple_Watch_to_Estimate_Cardio_Fitness_with_VO2_max.pdf
[apple-support]: https://support.apple.com/en-us/108790

Garmin's manuals state that "VO2 max. data is provided by FirstBeat" and that
the ratings are used with permission from The Cooper Institute
([Garmin manual](https://www8.garmin.com/manuals/webhelp/vivoactive4_4S/EN-GB/GUID-5C6CB6AA-3603-4708-89FB-C819F065A5B0.html)).
Firstbeat's method uses only the most reliable stretches of a workout's
heart rate and speed data. Because it uses an age-based estimate of your maximum heart rate unless you set your own, a real maximum
far from the formula skews the result
([Firstbeat, 2017](https://www.firstbeat.com/wp-content/uploads/2017/06/white_paper_VO2max_30.6.2017.pdf)).

Apple needs ground with less than a 5% slope, good GPS and heart-rate
signal, and enough effort: roughly 30% of the way from your resting to your
maximum heart rate. Apple Watch reports values from 14 to 65 mL/kg/min
([Apple Support](https://support.apple.com/en-us/108790)).

## What the validation studies found

| Source                                                                                                                                | Device and people                               | Result                                                                                                                                                    |
| ------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Firstbeat, 2017](https://www.firstbeat.com/wp-content/uploads/2017/06/white_paper_VO2max_30.6.2017.pdf) (maker's own)                | Method used by Garmin; 2,690 runs by 79 runners | Mean absolute percentage error about 5% for running                                                                                                       |
| [Apple, 2021](https://www.apple.com/healthcare/docs/site/Using_Apple_Watch_to_Estimate_Cardio_Fitness_with_VO2_max.pdf) (maker's own) | Apple Watch; 221 people                         | Average error 1.4 ± 4.7 mL/kg/min against a lab test that projected maximum from a submaximal effort                                                      |
| [Engel et al., 2026](https://europepmc.org/article/PMC/PMC12881131)                                                                   | Garmin Forerunner 245; 35 endurance athletes    | Average error 7.2% to 7.9%; underestimated by about 4 to 5 mL/kg/min overall and by 6.3 in the most trained; 2.8% to 4.1% error in the moderately trained |
| [Lambe et al., 2025](https://europepmc.org/article/PMC/PMC12080799)                                                                   | Apple Watch; 30 adults                          | Underestimated by 6.1 mL/kg/min on average; average error 13.3%                                                                                           |
| [Molina-Garcia et al., 2022](https://europepmc.org/article/PMC/PMC9213394) (review of 14 studies)                                     | Several brands                                  | Estimates from exercise data: bias near zero, but 95% limits of agreement of about ±10 mL/kg/min                                                          |

The review's authors concluded that, while the average was close, "the
estimation error at the individual level is large". Estimates made from
resting data alone, without a workout, overestimated on average.

## What throws the estimate off

- **Heat and hills.** Both raise heart rate at a given pace, which reads as
  lower fitness. Apple only uses fairly flat walks and runs.
- **Maximum heart rate.** If your real maximum differs from the age formula,
  set it on a Garmin; the estimate depends on it.
- **Medicines that slow the heart.** Apple notes that heart-rate-limiting
  medicines such as beta blockers can cause an overestimate, and in its own
  data, error fell sharply once people entered the medication in the Health
  app ([Apple, 2021](https://www.apple.com/healthcare/docs/site/Using_Apple_Watch_to_Estimate_Cardio_Fitness_with_VO2_max.pdf)).
- **Signal quality.** A loose band, cold skin or poor GPS gives noisier data.
- **Fatigue and illness.** Heart rate runs higher for the same pace.
- **Training level.** Studies found larger underestimates in very fit people.

## VO2 max and age

Measured VO2 max falls with age. In the US FRIEND registry, which
gathered lab treadmill tests, the medians in 2015 were
([Kaminsky et al., 2015](https://pmc.ncbi.nlm.nih.gov/articles/PMC4919021/)):

| Age   | Men (mL/kg/min) | Women (mL/kg/min) |
| ----- | --------------- | ----------------- |
| 20–29 | 48.0            | 37.6              |
| 30–39 | 42.4            | 30.2              |
| 40–49 | 37.8            | 26.7              |
| 50–59 | 32.6            | 23.4              |
| 60–69 | 28.2            | 20.0              |
| 70–79 | 24.4            | 18.3              |

These are measured values from people tested in US exercise labs. A watch's
estimate carries its own error, so the table is context, not a target.

## Reading your own number

- Follow the trend over weeks, from one watch.
- Compare workouts in similar conditions: similar route, weather and effort.
- If you take medicines that affect heart rate, tell your watch's app, and
  don't rely on the number.
- If you notice your fitness falling for no clear reason, or you get
  breathless more easily, talk to a clinician.

## In OpenValens

OpenValens doesn't record VO2 max yet. The estimate stays in the watch
maker's app. OpenValens keeps the workouts, heart rate and resting heart rate
a supported device syncs; see the [device list](/devices).
