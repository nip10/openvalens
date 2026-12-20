---
title: "HbA1c in % and mmol/mol (IFCC): conversion table and Portugal's rules"
description: "Why Portuguese lab reports show HbA1c in % and mmol/mol, a conversion table with estimated average glucose, and the thresholds the DGS and the ADA publish."
updated: 2026-12-19
reviewed: OpenValens team
category: labs
translationKey: hba1c-units
related:
  - fasting-insulin
  - reference-ranges
  - read-lab-report
  - vitamin-d-portugal
sources:
  - title: "DGS, Norma n.º 033/2011 de 30/09/2011, atualizada a 06/12/2012: Prescrição e Determinação da Hemoglobina Glicada A1c (in Portuguese)"
    url: https://normas.dgs.min-saude.pt/2011/09/30/prescricao-e-determinacao-da-hemoglobina-glicada-a1c/
  - title: "DGS, Norma n.º 002/2011 de 14/01/2011: Diagnóstico e Classificação da Diabetes Mellitus (in Portuguese)"
    url: https://normas.dgs.min-saude.pt/2011/01/14/diagnostico-e-classificacao-da-diabetes-mellitus/
  - title: "NGSP: IFCC Standardization of HbA1c"
    url: https://ngsp.org/ifcc.asp
  - title: "NGSP: IFCC Standardization of HbA1c (PDF)"
    url: https://ngsp.org/docs/IFCCstd.pdf
  - title: "Nathan DM et al. Translating the A1C assay into estimated average glucose values. Diabetes Care. 2008;31(8):1473–8"
    url: https://pmc.ncbi.nlm.nih.gov/articles/PMC2742903/
  - title: "American Diabetes Association: eAG/A1C Conversion Calculator"
    url: https://professional.diabetes.org/glucose_calc
  - title: "American Diabetes Association. 2. Diagnosis and Classification of Diabetes: Standards of Care in Diabetes—2027. Diabetes Care. 2027;50(Suppl 1)"
    url: https://pmc.ncbi.nlm.nih.gov/articles/PMC13875134/
faq:
  - q: "What is an HbA1c of 6.5% in mmol/mol?"
    a: "48 mmol/mol. The conversion uses the NGSP and IFCC master equation: mmol/mol = 10.93 × % − 23.50, rounded to a whole number."
  - q: "Why does my Portuguese lab report show two HbA1c values?"
    a: "Because DGS Norma 033/2011 asks labs to report the result in mmol/mol (IFCC units) and in percent (NGSP/DCCT), and recommends adding the estimated average glucose."
  - q: "Do I need to fast for an HbA1c test?"
    a: "The ADA describes HbA1c as a non-fasting test: it reflects the last 2 to 3 months, not your last meal. It is often ordered with fasting glucose in the same blood draw, though, so follow your lab's instructions."
---

**Glycated haemoglobin**, or **HbA1c**, measures the share of the haemoglobin
in red blood cells that has glucose attached. It reflects average glucose over
the past 2 to 3 months, not a single day ([ADA][ada]). In Portugal, the lab
report shows it in **two units**: percent (%) and the IFCC's **mmol/mol**.
This page explains why, gives a conversion table, and sets out the thresholds
that Portugal's Directorate-General of Health (DGS) and the American Diabetes
Association (ADA) publish. The reference range your lab printed is the one
that applies to your result.

[dgs033]: https://normas.dgs.min-saude.pt/2011/09/30/prescricao-e-determinacao-da-hemoglobina-glicada-a1c/
[dgs002]: https://normas.dgs.min-saude.pt/2011/01/14/diagnostico-e-classificacao-da-diabetes-mellitus/
[ngsp]: https://ngsp.org/ifcc.asp
[ngsp-pdf]: https://ngsp.org/docs/IFCCstd.pdf
[adag]: https://pmc.ncbi.nlm.nih.gov/articles/PMC2742903/
[ada-calc]: https://professional.diabetes.org/glucose_calc
[ada]: https://pmc.ncbi.nlm.nih.gov/articles/PMC13875134/

## Why there are two units

Percent is the historical unit, from the DCCT trial and the US standardisation
programme NGSP. The IFCC (International Federation of Clinical Chemistry)
defined a more specific reference method, which reports millimoles of HbA1c
per mole of haemoglobin (mmol/mol). Both scales measure the same thing and
convert with a fixed equation ([NGSP][ngsp]).

[DGS Norma 033/2011][dgs033] (updated on 6 December 2012) says in point 9 that
results must be reported **in mmol/mol (IFCC) and in percent (NGSP/DCCT)**,
and recommends that the report also shows the **estimated average glucose**
(in Portuguese, GME). That is why a Portuguese report often has three numbers
for the one test.

## The conversion

The NGSP and IFCC master equation ([NGSP][ngsp-pdf]):

- **% = 0.09148 × mmol/mol + 2.152**
- **mmol/mol = 10.93 × % − 23.50**

Estimated average glucose (eAG) comes from the ADAG study
([Nathan and colleagues, 2008][adag]), the same formula the DGS norma
reproduces in its annex:

- **eAG (mg/dL) = 28.7 × HbA1c (%) − 46.7**

| HbA1c (%) | HbA1c (mmol/mol) | eAG (mg/dL) | eAG (mmol/L) |
| --------- | ---------------- | ----------- | ------------ |
| 5.0       | 31               | 97          | 5.4          |
| 5.5       | 37               | 111         | 6.2          |
| 5.7       | 39               | 117         | 6.5          |
| 6.0       | 42               | 126         | 7.0          |
| 6.5       | 48               | 140         | 7.8          |
| 7.0       | 53               | 154         | 8.6          |
| 7.5       | 58               | 169         | 9.4          |
| 8.0       | 64               | 183         | 10.2         |
| 9.0       | 75               | 212         | 11.8         |
| 10.0      | 86               | 240         | 13.4         |
| 11.0      | 97               | 269         | 14.9         |
| 12.0      | 108              | 298         | 16.5         |

Values are rounded; eAG in mmol/L is the unrounded eAG in mg/dL divided by 18.
The [ADA calculator][ada-calc] can differ by 0.1 mmol/L because of rounding.
For other values, use the [HbA1c converter](/tools/lab-units/hba1c) or the
[glucose converter](/tools/lab-units/glucose).

## The published thresholds

These are criteria from clinical guidelines, written for health
professionals. A single test isn't enough for any of them: a doctor decides
with your history and, usually, a second test.

| Source                        | HbA1c                                                                                | Date      |
| ----------------------------- | ------------------------------------------------------------------------------------ | --------- |
| [DGS, Norma 002/2011][dgs002] | 6.5% (48 mmol/mol) or above is one of the criteria for diabetes                      | 2011      |
| [DGS, Norma 033/2011][dgs033] | Accepts HbA1c as a criterion, but prefers glucose testing                            | 2011/2012 |
| [ADA, 2027][ada]              | Diabetes: 6.5% (48 mmol/mol) or above; prediabetes: 5.7% to 6.4% (39 to 47 mmol/mol) | Dec 2026  |

The two sources differ:

- **The DGS has no HbA1c band for "prediabetes".** Norma 002/2011 calls
  fasting glucose of 110 to 125 mg/dL, or glucose of 140 to 199 mg/dL two hours
  into an oral glucose tolerance test, "intermediate hyperglycaemia", and says
  there wasn't enough evidence for a recommendation on HbA1c values below 6.5%.
  The ADA uses 5.7% to 6.4%, and 100 mg/dL for fasting glucose.
- **The DGS asks for confirmation.** In a person without symptoms, a single
  value is repeated in a second test one to two weeks later
  ([Norma 002/2011][dgs002]).

Some conditions change HbA1c without a change in glucose, such as anaemia,
some haemoglobin variants, blood loss or a transfusion ([ADA][ada]). That is
one more reason the result is your doctor's to read.

## How often it is ordered

For people with diabetes, Norma 033/2011 sets HbA1c **at least every 6
months** and **no more often than every 3 months** ([DGS][dgs033]). Otherwise,
how often is your doctor's decision.

## Tracking your HbA1c

If you change labs, check the unit before you compare: 6.5 and 48 are the same
result. When you log your results, keep one unit for each marker. See [how to
read a Portuguese lab report](/learn/labs/how-to-read-blood-test-results) and
[how to keep and compare results from different
labs](/learn/data/compare-results-from-different-labs).
