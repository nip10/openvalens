---
title: "Garmin HRV Status explained: baseline, balanced and unbalanced"
description: "What Garmin's HRV Status measures overnight, how the three-week baseline works, what Balanced, Unbalanced, Low and Poor mean, and what doesn't leave Garmin."
updated: 2026-12-19
reviewed: OpenValens team
category: wearables
translationKey: garmin-hrv-status
related:
  - hrv-by-age
  - readiness-scores
  - garmin-connect-plus
  - wearable-metrics
sources:
  - title: "Garmin: HRV Status"
    url: https://www.garmin.com/en-US/garmin-technology/health-science/hrv-status/
  - title: "Garmin vívoactive 5 Owner's Manual: Heart Rate Variability Status"
    url: https://www8.garmin.com/manuals/webhelp/GUID-5D183A14-BB43-4A9B-B441-5F824214CE40/EN-US/GUID-9282196F-D969-404D-B678-F48A13D8D0CB.html
  - title: "Shaffer F, Ginsberg JP. An Overview of Heart Rate Variability Metrics and Norms. Front Public Health. 2017;5:258"
    url: https://pmc.ncbi.nlm.nih.gov/articles/PMC5624990/
  - title: "Buchheit M. Monitoring training status with HR measures: do all roads lead to Rome? Front Physiol. 2014;5:73"
    url: https://www.frontiersin.org/journals/physiology/articles/10.3389/fphys.2014.00073/full
  - title: "Dial MB et al. Validation of nocturnal resting heart rate and heart rate variability in consumer wearables. Physiol Rep. 2025;13(16)"
    url: https://doi.org/10.14814/phy2.70527
  - title: "Android Central: Here's everything Garmin will and won't share with Google Health Connect (30 June 2025)"
    url: https://www.androidcentral.com/wearables/garmin/heres-everything-garmin-will-and-wont-share-with-google-health-connect
faq:
  - q: "What is a good HRV Status on Garmin?"
    a: "Garmin calls it Balanced when your 7-day average overnight HRV sits inside your own baseline range. The baseline is personal, so a Balanced 35 ms for one person and a Balanced 70 ms for another are both Balanced."
  - q: "Why does my Garmin say Unbalanced when my HRV is high?"
    a: "Unbalanced means your 7-day average is outside your baseline range, above or below it. Garmin's page notes that unusually high HRV can go with functional overreaching from training, not only with good recovery."
  - q: "Why has my HRV Status disappeared or shown No status?"
    a: "The watch needs about three weeks of overnight wear to set a baseline, and enough recent nights to make a 7-day average. Missed nights, or a reset after changing device, can leave it without a status."
  - q: "Does Garmin HRV Status sync to Apple Health, Health Connect or OpenValens?"
    a: "The status and baseline stay in Garmin's app. Android Central reported in 2025 that Garmin doesn't share HRV status with Health Connect. OpenValens, synced directly with a Garmin watch, keeps the nightly HRV average, not the status label."
---

Garmin's HRV Status compares your average overnight heart rate variability
over the last 7 days with a baseline range built from your own past weeks.
If the 7-day average is inside your range, the status is **Balanced**; outside
it, above or below, **Unbalanced**; well below it, **Low**; and if your
baseline itself is below what Garmin considers usual for your age, **Poor**.
The number in milliseconds only means something against your own baseline,
not someone else's.

## What the watch measures

According to [Garmin](https://www.garmin.com/en-US/garmin-technology/health-science/hrv-status/),
compatible devices "calculate HRV continuously while you are sleeping". In
the morning you see the night's average, a chart of the night built from
5-minute windows, and the highest 5-minute value. The wrist sensor reads the
pulse with light, so, as Garmin puts it, the watch is technically measuring
pulse rate variability, which reflects heart rate variability in this use.

Garmin's page explains HRV with RMSSD, the root mean square of successive
differences between beats, "a standard statistical measure of HRV". It
doesn't say in so many words which formula the watch uses. RMSSD mainly
reflects the vagal, "rest and digest" side of the nervous system
([Shaffer and Ginsberg, 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5624990/)).

## The baseline

You need to wear the watch overnight for **about three weeks** before HRV
Status becomes fully active. Garmin says the analysis can then use "a few
months of data" to refine the baseline. The baseline is a range, for
example 33 to 45 ms, not a single value
([Garmin](https://www.garmin.com/en-US/garmin-technology/health-science/hrv-status/);
[vívoactive 5 manual](https://www8.garmin.com/manuals/webhelp/GUID-5D183A14-BB43-4A9B-B441-5F824214CE40/EN-US/GUID-9282196F-D969-404D-B678-F48A13D8D0CB.html)).

Garmin compares a **7-day average** with that range, not last night alone.
That matches sports-science advice: single readings are noisy, and averages
over several days relate better to how a person is adapting
([Buchheit, 2014](https://www.frontiersin.org/journals/physiology/articles/10.3389/fphys.2014.00073/full)).

## The statuses

| Status     | Garmin's definition                                                                     |
| ---------- | --------------------------------------------------------------------------------------- |
| Balanced   | Your 7-day average HRV is within your baseline range                                    |
| Unbalanced | Your 7-day average is above or below your baseline range                                |
| Low        | Your 7-day average is well below your baseline range                                    |
| Poor       | Your baseline itself is below age-based standards Garmin uses; the range is then hidden |
| No status  | Not enough data for a 7-day average                                                     |

Source: [Garmin](https://www.garmin.com/en-US/garmin-technology/health-science/hrv-status/)
and the [vívoactive 5 manual](https://www8.garmin.com/manuals/webhelp/GUID-5D183A14-BB43-4A9B-B441-5F824214CE40/EN-US/GUID-9282196F-D969-404D-B678-F48A13D8D0CB.html),
checked on the date above.

Two points people often miss:

- **Unbalanced can mean higher.** Garmin links an unusually high HRV to
  "functional overreach", a sign of heavy training load, so higher isn't
  always read as better.
- **Poor is about your baseline, not one night.** Garmin doesn't publish the
  age-based standards it compares with. HRV does fall with age in general;
  see [HRV by age](/learn/wearables/hrv-by-age-garmin-oura-whoop-apple-watch).

## How accurate is it?

Garmin hasn't published a validation of HRV Status itself that we could find.
For the underlying overnight HRV, a 2025 study of 536 nights found a
concordance with ECG of 0.87 for the Garmin Fenix 6, against 0.94 to 0.99
for WHOOP 4.0 and Oura rings in the same study
([Dial et al., 2025](https://doi.org/10.14814/phy2.70527)). It was a small
study of 13 adults and one Garmin model.

## What to do with it

- Read it as a summary of your own trend. A week of Unbalanced or Low after
  illness, travel, alcohol or a hard training block is common.
- Keep the conditions similar: the same watch, worn snugly, every night.
- If a lasting change comes with symptoms, or worries you, talk to a
  clinician. HRV Status isn't a medical measurement.

## What leaves Garmin, and what doesn't

The status, the baseline range and the 7-day chart are Garmin's calculations
and stay in Garmin's app. As
[Android Central reported](https://www.androidcentral.com/wearables/garmin/heres-everything-garmin-will-and-wont-share-with-google-health-connect)
on 30 June 2025, Garmin doesn't share HRV status with Health Connect.

OpenValens syncs many [Garmin watches](/devices/garmin) directly over
Bluetooth, without a Garmin account. From each night it keeps the HRV
average the watch stores, and shows it as overnight HRV on the Vitals page,
with your resting heart rate, SpO₂ and breathing rate. It doesn't recreate
the HRV Status label. For Garmin's other scores, see
[Body Battery, readiness and recovery scores](/learn/wearables/body-battery-readiness-recovery-scores).
