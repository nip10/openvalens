---
title: "Triglyceride/HDL ratio: how to calculate it, and why the unit changes the number"
description: "The triglyceride/HDL ratio is about 2.3 times larger in mg/dL than in mmol/L. How it's calculated, what research has used it for, and why it isn't a test."
updated: 2026-12-19
reviewed: OpenValens team
category: labs
translationKey: tg-hdl-ratio
related:
  - non-hdl-cholesterol
  - apob-ldl
  - lab-markers
  - fasting-insulin
sources:
  - title: "Sumner AE. “Half the Dyslipidemia of Insulin Resistance” Is the Dyslipidemia of Insulin-Resistant Blacks. Ethn Dis. 2009;19(4):462–465"
    url: https://pmc.ncbi.nlm.nih.gov/articles/PMC3482474
  - title: "Baneu P et al. The Triglyceride/HDL Ratio as a Surrogate Biomarker for Insulin Resistance. Biomedicines. 2024;12(7):1493"
    url: https://pmc.ncbi.nlm.nih.gov/articles/PMC11274455/
  - title: "Mach F et al. 2019 ESC/EAS Guidelines for the management of dyslipidaemias. Eur Heart J. 2020;41(1):111–188"
    url: https://academic.oup.com/eurheartj/article/41/1/111/5556353
  - title: "NIDDK: Diabetes in America, 3rd edition, Appendix 1: Conversions"
    url: https://www.niddk.nih.gov/-/media/Files/Strategic-Plans/Diabetes-in-America-3rd-Edition/DIA_Conversions.pdf
  - title: "DGS, Norma n.º 066/2011: Prescrição de Exames Laboratoriais para Avaliação de Dislipidemias no Adulto (in Portuguese)"
    url: https://ordemdosmedicos.pt/files/pdfs/otrs-prescricao-de-exames-laboratoriais-para-avaliacao-de-dislipidemias.pdf
faq:
  - q: "Why is my triglyceride/HDL ratio different in mmol/L?"
    a: "Because triglycerides and cholesterol convert between units with different factors. A ratio worked out in mg/dL is about 2.3 times the same ratio worked out in mmol/L, so 3.0 in mg/dL is about 1.3 in mmol/L."
  - q: "Is the triglyceride/HDL ratio a test for insulin resistance?"
    a: "No. It has been studied as a stand-in marker for insulin resistance, with accuracy that varies by ethnicity and sex, and no lipid guideline we checked uses it as a test. It is a calculation from two standard results."
---

The **triglyceride/HDL ratio** is your triglyceride result divided by your
HDL cholesterol result, both from the same lipid profile. It isn't a separate
test and most labs don't print it. Researchers have studied it as a simple
stand-in for insulin resistance; guidelines haven't adopted it. The first
thing to know about it is that the number depends on the unit: the same
blood gives a ratio about **2.3 times larger in mg/dL than in mmol/L**.

## How it's calculated, in each unit

**Ratio = triglycerides ÷ HDL cholesterol**, with both in the same unit.

| Triglycerides           | HDL                    | Ratio in mg/dL | Ratio in mmol/L |
| ----------------------- | ---------------------- | -------------- | --------------- |
| 150 mg/dL (1.70 mmol/L) | 50 mg/dL (1.29 mmol/L) | 3.0            | 1.3             |
| 100 mg/dL (1.13 mmol/L) | 60 mg/dL (1.55 mmol/L) | 1.7            | 0.7             |

## Why the unit changes the number

Triglycerides and cholesterol have different conversion factors, because
they are different molecules with different molar masses:

- triglycerides: mmol/L = mg/dL × 0.0113
  ([NIDDK](https://www.niddk.nih.gov/-/media/Files/Strategic-Plans/Diabetes-in-America-3rd-Edition/DIA_Conversions.pdf)),
  that is, 1 mmol/L ≈ 88.5 mg/dL;
- cholesterol, including HDL: 1 mmol/L = 38.67 mg/dL
  ([ESC/EAS, 2019](https://academic.oup.com/eurheartj/article/41/1/111/5556353)).

So a ratio in mg/dL equals the ratio in mmol/L × 88.5 ÷ 38.67, which is
**× 2.29**. A cut-off quoted from an American study (mg/dL) can't be applied
to a European result in mmol/L without dividing by about 2.3. The
[triglycerides converter](/tools/lab-units/triglycerides) and the
[cholesterol converter](/tools/lab-units/cholesterol) put both results in one
unit first.

## What the evidence says

- **Where the 3.0 comes from.** A 2003 study by McLaughlin and colleagues
  proposed an "Overweight-Lipid Syndrome" requiring triglycerides of 130
  mg/dL or more or a TG/HDL ratio of 3 or more, in mg/dL, as cited by
  [Sumner (2009)](https://pmc.ncbi.nlm.nih.gov/articles/PMC3482474).
- **It works less well in some groups.** Sumner's research found that
  neither triglycerides nor the ratio identified insulin resistance in
  overweight Black adults
  ([Sumner, 2009](https://pmc.ncbi.nlm.nih.gov/articles/PMC3482474)). A 2024
  review found the ratio more accurate in white, Asian and Hispanic people than
  in African Americans, and in men than in women, and suggested different
  cut-offs for women (2.53) and men (2.8), with lower ones for African
  Americans; the review doesn't state the unit of these ratios, so they
  can't be applied to a result as they stand
  ([Baneu and colleagues, 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC11274455/)).
- **Guidelines don't use it.** The European lipid guidelines base their
  recommendations on LDL cholesterol, non-HDL cholesterol and apoB, and
  Portugal's DGS norma states that "vários rácios" (several ratios) show no
  additional clinical benefit over the standard profile
  ([DGS, 2011](https://ordemdosmedicos.pt/files/pdfs/otrs-prescricao-de-exames-laboratoriais-para-avaliacao-de-dislipidemias.pdf)).

So the ratio is a research measure, not a test with a reference range: we
found no guideline that sets a range for it.

## What affects the result

Triglycerides rise after a meal: the ESC/EAS notes non-fasting triglycerides run about 0.3 mmol/L (27 mg/dL) higher
([Mach and colleagues, 2019](https://academic.oup.com/eurheartj/article/41/1/111/5556353)).
So the ratio from a non-fasting sample tends to be higher than from a fasting
one. For what each
component measures, see [non-HDL cholesterol](/learn/labs/non-hdl-cholesterol)
and [apoB vs LDL cholesterol](/learn/labs/apob-vs-ldl-cholesterol).

## Tracking it over time

If you calculate the ratio, do it the same way each time: same unit, same
fasting state, values from the same draw, and say which unit you used next to
the number. In the OpenValens app you log triglycerides and HDL under Labs,
marker by marker, and see each one's readings over time; triglycerides and
cholesterol can be shown in mg/dL or mmol/L. The [blood test markers
guide](/learn/labs/blood-test-markers-explained) lists the other markers.
