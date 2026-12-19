---
title: "Non-HDL cholesterol: how it's calculated and why it works without fasting"
description: "Non-HDL cholesterol is total cholesterol minus HDL. Why guidelines use it when triglycerides are high or the sample isn't fasting, and the published goals."
updated: 2026-12-19
reviewed: OpenValens team
category: labs
translationKey: non-hdl-cholesterol
related:
  - apob-ldl
  - tg-hdl-ratio
  - lipoprotein-a
  - lab-markers
sources:
  - title: "Mach F et al. 2019 ESC/EAS Guidelines for the management of dyslipidaemias. Eur Heart J. 2020;41(1):111–188"
    url: https://academic.oup.com/eurheartj/article/41/1/111/5556353
  - title: "Nordestgaard BG et al. Fasting is not routinely required for determination of a lipid profile: a joint consensus statement from the EAS and EFLM. Eur Heart J. 2016;37(25):1944–1958"
    url: https://academic.oup.com/eurheartj/article/37/25/1944/1748826
  - title: "NICE guideline NG238: Cardiovascular disease: risk assessment and reduction, including lipid modification (2023)"
    url: https://www.nice.org.uk/guidance/ng238/chapter/Recommendations
  - title: "NICE NG238: Terms used in this guideline"
    url: https://www.nice.org.uk/guidance/ng238/chapter/Terms-used-in-this-guideline
  - title: "ACC: ACC/AHA Issue Updated Guideline For Managing Lipids, Cholesterol (press release, 13 March 2026)"
    url: https://www.acc.org/About-ACC/Press-Releases/2026/03/13/18/01/ACCAHA-Issue-Updated-Guideline-For-Managing-Lipids-Cholesterol
  - title: "DGS, Norma n.º 066/2011: Prescrição de Exames Laboratoriais para Avaliação de Dislipidemias no Adulto (in Portuguese)"
    url: https://ordemdosmedicos.pt/files/pdfs/otrs-prescricao-de-exames-laboratoriais-para-avaliacao-de-dislipidemias.pdf
faq:
  - q: "How do I calculate non-HDL cholesterol?"
    a: "Subtract HDL cholesterol from total cholesterol, both in the same unit. A total cholesterol of 200 mg/dL and an HDL of 50 mg/dL give a non-HDL cholesterol of 150 mg/dL (5.2 − 1.3 = 3.9 mmol/L)."
  - q: "Do I need to fast for a non-HDL cholesterol result?"
    a: "The EAS and EFLM consensus of 2016 recommends non-fasting lipid profiles for routine use, and NICE says a fasting sample is not mandated. Portugal's DGS norma of 2011 still asks for a 12-hour fast, so follow your lab's instructions."
  - q: "Why isn't non-HDL cholesterol printed on my report?"
    a: "Some labs print it and others don't. You can calculate it from the total and HDL cholesterol on the same report."
---

**Non-HDL cholesterol** is your total cholesterol minus your HDL cholesterol.
It is the cholesterol carried by all the particles that contain apoB (LDL,
VLDL and their remnants, IDL and Lp(a)), and not just by LDL. The 2019
ESC/EAS guidelines describe it as "a measure of the TC carried by all
atherogenic ApoB-containing lipoproteins, including TG-rich particles in VLDL
and their remnants"
([Mach and colleagues, 2019](https://academic.oup.com/eurheartj/article/41/1/111/5556353)).
It needs no extra test: every standard lipid profile has the two numbers it
comes from.

## How it's calculated

**Non-HDL cholesterol = total cholesterol − HDL cholesterol**, with both in
the same unit.

| Total cholesterol      | HDL                   | Non-HDL                |
| ---------------------- | --------------------- | ---------------------- |
| 200 mg/dL (5.2 mmol/L) | 50 mg/dL (1.3 mmol/L) | 150 mg/dL (3.9 mmol/L) |
| 180 mg/dL (4.7 mmol/L) | 60 mg/dL (1.6 mmol/L) | 120 mg/dL (3.1 mmol/L) |

Cholesterol converts between units with the same factor for all its
fractions: mmol/L × 38.67 = mg/dL, the factor the ESC uses. The [cholesterol
converter](/tools/lab-units/cholesterol) does the arithmetic. In the
OpenValens app, cholesterol and triglycerides can be shown in mg/dL or
mmol/L.

## Why it's useful when triglycerides are high

LDL cholesterol leaves out the cholesterol in triglyceride-rich particles.
Non-HDL cholesterol includes it, which is why the ESC/EAS recommends
non-HDL-C for risk assessment "particularly in people with high TG levels,
DM, obesity, or very low LDL-C levels"
([Mach and colleagues, 2019](https://academic.oup.com/eurheartj/article/41/1/111/5556353)).
The [apoB vs LDL cholesterol guide](/learn/labs/apob-vs-ldl-cholesterol)
covers the same situations from the particle-count side.

## Why it works without fasting

European and UK guidelines have moved to non-fasting samples for the lipid
profile, which non-HDL cholesterol is calculated from:

- **EAS and EFLM, 2016:** recommend "the routine use of non-fasting lipid
  profiles"; fasting may be considered when non-fasting triglycerides are
  above 5 mmol/L (440 mg/dL)
  ([Nordestgaard and colleagues, 2016](https://academic.oup.com/eurheartj/article/37/25/1944/1748826)).
- **ESC/EAS, 2019:** for general risk screening, non-fasting samples "seem to
  have at least the same prognostic value as fasting samples"; non-fasting
  triglycerides run about 0.3 mmol/L (27 mg/dL) higher.
- **NICE, 2023:** a full lipid profile measures total cholesterol, HDL and
  triglycerides and calculates non-HDL and LDL, and "a fasting sample is not
  mandated"
  ([NICE NG238](https://www.nice.org.uk/guidance/ng238/chapter/Terms-used-in-this-guideline)).
- **Portugal, DGS 2011:** the lipid profile is done "em jejum de 12 horas"
  (after a 12-hour fast)
  ([DGS, 2011](https://ordemdosmedicos.pt/files/pdfs/otrs-prescricao-de-exames-laboratoriais-para-avaliacao-de-dislipidemias.pdf)).

## Published goals and positions

Quoted as published, with the year. They are goals set for clinicians and
patients by risk category, not advice for your own result.

| Source                                                                                                                                        | Position                                                                                                                                                                                                                    |
| --------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [ESC/EAS, 2019](https://academic.oup.com/eurheartj/article/41/1/111/5556353)                                                                  | Secondary goals below 2.2, 2.6 and 3.4 mmol/L (85, 100 and 130 mg/dL) for very high, high and moderate risk: each 0.8 mmol/L (30 mg/dL) above the matching LDL-C goal                                                       |
| [NICE, 2023](https://www.nice.org.uk/guidance/ng238/chapter/Recommendations)                                                                  | People without cardiovascular disease: aim for a greater than 40% reduction in non-HDL cholesterol. People with cardiovascular disease: LDL cholesterol of 2.0 mmol/L or less, or non-HDL cholesterol of 2.6 mmol/L or less |
| [EAS and EFLM, 2016](https://academic.oup.com/eurheartj/article/37/25/1944/1748826)                                                           | Flag non-fasting non-HDL cholesterol of 3.9 mmol/L (150 mg/dL) or more on reports                                                                                                                                           |
| [ACC/AHA, 2026](https://www.acc.org/About-ACC/Press-Releases/2026/03/13/18/01/ACCAHA-Issue-Updated-Guideline-For-Managing-Lipids-Cholesterol) | "LDL-C cholesterol and non-HDL-C goals are back"                                                                                                                                                                            |
| [DGS, 2011](https://ordemdosmedicos.pt/files/pdfs/otrs-prescricao-de-exames-laboratoriais-para-avaliacao-de-dislipidemias.pdf)                | Non-HDL cholesterol shows no additional clinical benefit over the standard profile                                                                                                                                          |

## Why your lab's range applies

Lipid reports often show guideline limits rather than a population range, and
which limits appear depends on the lab. When a report doesn't print non-HDL
cholesterol, the two values it comes from still carry their own limits. Your
lab's printed values, read by your clinician, are what apply to your result;
see [reference ranges](/learn/labs/reference-range-vs-optimal-range).

## Tracking non-HDL cholesterol over time

Calculate it the same way each time, from total and HDL cholesterol of the
same draw and in the same unit, and note whether the sample was fasting. In
the OpenValens app you log each result under Labs, marker by marker, and see
each marker's readings over time. The [blood test markers
guide](/learn/labs/blood-test-markers-explained) lists the other markers.
