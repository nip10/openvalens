---
title: "Amazfit PAI explained: what the score means and the HUNT study behind it"
description: "What Amazfit's PAI (Personal Activity Intelligence) score is, why the target is 100, what the Norwegian HUNT study found, and what the research can't tell you."
updated: 2026-12-19
reviewed: OpenValens team
category: wearables
translationKey: amazfit-pai
related:
  - readiness-scores
  - resting-heart-rate
  - amazfit-iphone
  - wearable-metrics
sources:
  - title: "Amazfit: Amazfit Technology Page – Health Technology"
    url: https://us.amazfit.com/pages/amazfit-technology-page-health-technology
  - title: "Nes BM, Gutvik CR, Lavie CJ, Nauman J, Wisløff U. Personalized Activity Intelligence (PAI) for Prevention of Cardiovascular Disease and Promotion of Physical Activity. Am J Med. 2017;130(3):328–336"
    url: https://doi.org/10.1016/j.amjmed.2016.09.031
  - title: "Kieffer SK, Zisko N, Coombes JS, Nauman J, Wisløff U. Personal Activity Intelligence and Mortality in Patients with Cardiovascular Disease: The HUNT Study. Mayo Clin Proc. 2018;93:1191–1201"
    url: https://doi.org/10.1016/j.mayocp.2018.03.029
  - title: "Nauman J et al. Personal activity intelligence and mortality – Data from the Aerobics Center Longitudinal Study. Prog Cardiovasc Dis. 2021;64:121–126"
    url: https://doi.org/10.1016/j.pcad.2020.05.005
  - title: "Nauman J et al. Association Between Personal Activity Intelligence and Mortality: Population-Based China Kadoorie Biobank Study. Mayo Clin Proc. 2022;97:668–681"
    url: https://doi.org/10.1016/j.mayocp.2021.10.022
faq:
  - q: "What does PAI 100 mean?"
    a: "It is the weekly level that, in the Norwegian HUNT study, went with lower rates of death from heart and blood-vessel disease over about 26 years. Amazfit uses it as the target to keep your PAI above."
  - q: "How do I earn PAI?"
    a: "PAI translates your heart rate during activity, relative to your own profile, into a weekly score. Activity that raises your heart rate more earns more; activity that barely raises it earns little."
  - q: "Does a PAI of 100 guarantee a healthy heart?"
    a: "No. The studies are observational: people who reached 100 had lower death rates, but that doesn't prove PAI caused it or apply to any one person. Talk to a clinician about your own heart health."
---

PAI, short for Personal Activity Intelligence, is a weekly activity score
that Amazfit watches calculate from your heart rate during activity, so
harder effort for you earns more. Amazfit suggests keeping it above **100**.
That number comes from the Norwegian HUNT study, published in 2017: over
about 26 years, men and women whose PAI was 100 or more had 17% and 23% lower
rates of death from cardiovascular disease than those with no PAI. That is an
association in a population, not a promise for one person.

## What Amazfit says PAI is

On its technology page, Amazfit describes PAI as "a personal physiological
activity indicator based on heart rate data, combined with daily activity
intensity and a multi-dimensional evaluation of your physical condition", and
says that "according to findings from the HUNT Fitness Study, keeping your
PAI above 100 may help reduce the risk of cardiovascular disease and increase
life expectancy"
([Amazfit](https://us.amazfit.com/pages/amazfit-technology-page-health-technology),
checked on the date above).

Because PAI is based on your heart rate during activity and your own
profile, the same walk can earn two people different PAI, and steps that
barely raise your heart rate earn little.

## The HUNT study

HUNT is a long-running population health study in Norway. The PAI paper ([Nes et al., 2017](https://doi.org/10.1016/j.amjmed.2016.09.031)):

- **Built the score** in 4,631 people from the HUNT Fitness Study, and
  **tested it** in 39,298 adults aged 20 to 74 from the wider HUNT
  population.
- Followed them for an average of **26.2 years**, during which 10,062 died,
  3,867 of them from cardiovascular disease.
- Found that men and women with a PAI of 100 or more had a **17% and 23%
  lower risk of death from cardiovascular disease** than those with no PAI,
  after adjusting for other factors.

## Later studies

| Study                                                                | People                                                                 | Finding for a weekly PAI of 100 or more                                                         |
| -------------------------------------------------------------------- | ---------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| [Kieffer et al., 2018](https://doi.org/10.1016/j.mayocp.2018.03.029) | 3,133 HUNT participants with cardiovascular disease, 12.5 years        | 36% lower cardiovascular death rate, 24% lower death rate from any cause                        |
| [Nauman et al., 2021](https://doi.org/10.1016/j.pcad.2020.05.005)    | 56,175 adults in the US Aerobics Center Longitudinal Study, 14.5 years | 21% lower death rate from any cause, 30% lower from cardiovascular disease                      |
| [Nauman et al., 2022](https://doi.org/10.1016/j.mayocp.2021.10.022)  | 443,792 adults in the China Kadoorie Biobank, 8.2 years                | Cardiovascular death rate 13% lower in men and 16% lower in women (hazard ratios 0.87 and 0.84) |

## What the research can't tell you

- **These are associations.** People who are more active differ in many
  ways; the studies adjust for some, not all.
- **The studies estimated each person's weekly PAI at the start** of
  follow-up, not from a watch worn for years. A watch's PAI depends on its
  own heart-rate accuracy, which falls during movement; see
  [why two wearables disagree](/learn/wearables/why-two-wearables-disagree).
- **The same research group** developed the score and ran the follow-up
  studies: two of the authors, Javaid Nauman and Ulrik Wisløff, are on all
  four papers above.
- **It is one view of activity.** It says nothing about strength training
  that doesn't raise your heart rate much, or about sleep or diet.

If you have a heart condition, or symptoms during exercise such as chest
pain, unusual breathlessness or dizziness, talk to a clinician before
chasing a number.

## In OpenValens

OpenValens syncs many [Amazfit watches](/devices/amazfit) directly over
Bluetooth, on iPhone and Android, after you enter the watch's pairing key
once: steps, heart rate and sleep. The PAI score itself doesn't come across,
because Amazfit calculates it. You can see the heart rate and activity it is
built from in OpenValens. For using an Amazfit without its app on iPhone, see
[Amazfit on iPhone without the Zepp app](/learn/devices/amazfit-iphone-without-zepp).
