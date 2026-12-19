---
title: "eGFR: what the kidney filtration estimate means, CKD-EPI 2021, and why one value isn't enough"
description: "What eGFR estimates from creatinine, the race-free CKD-EPI 2021 equation, what changes creatinine, and why KDIGO pairs eGFR with urine albumin over 3 months."
updated: 2026-12-19
reviewed: OpenValens team
category: labs
translationKey: egfr
related:
  - lab-markers
  - hba1c
  - reference-ranges
sources:
  - title: "KDIGO 2024 Clinical Practice Guideline for the Evaluation and Management of Chronic Kidney Disease. Kidney Int. 2024;105(4S):S117–S314"
    url: https://kdigo.org/wp-content/uploads/2024/03/KDIGO-2024-CKD-Guideline.pdf
  - title: "Inker LA et al. New Creatinine- and Cystatin C-Based Equations to Estimate GFR without Race. N Engl J Med. 2021;385:1737–1749"
    url: https://www.nejm.org/doi/full/10.1056/NEJMoa2102953
  - title: "Delgado C et al. A Unifying Approach for GFR Estimation: Recommendations of the NKF-ASN Task Force on Reassessing the Inclusion of Race in Diagnosing Kidney Disease. J Am Soc Nephrol. 2021;32:2994–3015"
    url: https://pmc.ncbi.nlm.nih.gov/articles/PMC8638402/
  - title: "NIDDK: Estimating Glomerular Filtration Rate (GFR) equations for adults"
    url: https://www.niddk.nih.gov/research-funding/research-programs/kidney-clinical-research-epidemiology/laboratory/glomerular-filtration-rate-equations/adults
  - title: "National Kidney Foundation: Estimated Glomerular Filtration Rate (eGFR)"
    url: https://www.kidney.org/kidney-topics/estimated-glomerular-filtration-rate-egfr
  - title: "NICE guideline NG203: Chronic kidney disease: assessment and management (2021)"
    url: https://www.nice.org.uk/guidance/ng203/chapter/Recommendations
  - title: "Pottel H et al. Development and Validation of a Modified Full Age Spectrum Creatinine-Based Equation to Estimate GFR (EKFC). Ann Intern Med. 2021;174(2):183–191"
    url: https://www.acpjournals.org/doi/10.7326/M20-4366
  - title: "MedlinePlus: Creatinine Test"
    url: https://medlineplus.gov/lab-tests/creatinine-test/
  - title: "DGS, Norma n.º 008/2011: Diagnóstico Sistemático da Nefropatia Diabética (in Portuguese)"
    url: https://normas.dgs.min-saude.pt/2011/01/31/diagnostico-sistematico-da-nefropatia-diabetica/
faq:
  - q: "What units is eGFR in?"
    a: "mL/min/1.73 m²: millilitres of blood filtered per minute, scaled to a standard body surface area of 1.73 square metres. Some reports print mL/min/1.73m2 or ml/min."
  - q: "Why did my eGFR change after the lab switched to CKD-EPI 2021?"
    a: "The 2021 equation removed the race term and was refitted, so the same creatinine can give a slightly different eGFR than the older equation. Compare results calculated with the same equation where you can; the report usually names it."
  - q: "Does one low eGFR mean kidney disease?"
    a: "Not by itself. KDIGO defines chronic kidney disease by changes in kidney structure or function that last at least 3 months, and stages it with both eGFR and urine albumin. Creatinine also moves with meat, exercise, muscle mass and some medicines. A clinician reads repeated results together."
---

**eGFR**, the estimated glomerular filtration rate, is a calculation of how
much blood your kidneys filter each minute. It isn't measured directly: the
lab measures **creatinine** in your blood and puts it into an equation with
your age and sex. The US National Institute of Diabetes and Digestive and
Kidney Diseases describes the current US equation, CKD-EPI 2021, as
estimating GFR "using age, sex, and serum creatinine"
([NIDDK](https://www.niddk.nih.gov/research-funding/research-programs/kidney-clinical-research-epidemiology/laboratory/glomerular-filtration-rate-equations/adults)).
Because it is an estimate built on creatinine, anything that changes
creatinine without changing the kidneys changes eGFR too.

## Units

eGFR is reported in **mL/min/1.73 m²**: millilitres per minute, scaled to a
standard body surface area
([NIDDK](https://www.niddk.nih.gov/research-funding/research-programs/kidney-clinical-research-epidemiology/laboratory/glomerular-filtration-rate-equations/adults)).
Creatinine itself comes in **mg/dL** (US, Portugal) or **µmol/L** (UK and
much of Europe): µmol/L = mg/dL × 88.4. The [creatinine
converter](/tools/lab-units/creatinine) does the arithmetic.

## The equations: CKD-EPI 2021 and others

| Equation                                 | Published | Notes                                                                                                                                                                                                                                                                                  |
| ---------------------------------------- | --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| CKD-EPI 2021 (creatinine)                | 2021      | Refitted without a race variable ([Inker and colleagues, 2021](https://www.nejm.org/doi/full/10.1056/NEJMoa2102953)); the NKF-ASN Task Force recommended "immediate implementation" in all US labs ([Delgado and colleagues, 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8638402/)) |
| CKD-EPI 2021 (creatinine and cystatin C) | 2021      | The equations with both markers were more accurate than the creatinine-only ones (Inker and colleagues); the Task Force also called for wider use of cystatin C                                                                                                                        |
| EKFC                                     | 2021      | Developed in Europe; the authors report better accuracy than common equations, but no Black patients were included ([Pottel and colleagues, 2021](https://www.acpjournals.org/doi/10.7326/M20-4366))                                                                                   |
| CKD-EPI (as used by NICE)                | 2021      | NICE recommends the CKD-EPI creatinine equation and removed its earlier adjustment for ethnicity ([NICE NG203](https://www.nice.org.uk/guidance/ng203/chapter/Recommendations))                                                                                                        |

The international guideline group KDIGO, in 2024, asks for "a validated GFR
estimating equation", the same equation within a region, and no use of race
in the calculation
([KDIGO, 2024](https://kdigo.org/wp-content/uploads/2024/03/KDIGO-2024-CKD-Guideline.pdf)).
We found no DGS norma naming the equation Portuguese labs should use; the
report usually states which one it used.

## Why one value isn't the whole story

KDIGO defines chronic kidney disease by changes in kidney structure or
function "present for a minimum of 3 months, with implications for health"
([KDIGO, 2024](https://kdigo.org/wp-content/uploads/2024/03/KDIGO-2024-CKD-Guideline.pdf)).
Two consequences:

- **Repeat over time.** One eGFR is a snapshot; the definition is about what
  persists for 3 months.
- **Urine albumin as well as eGFR.** KDIGO stages kidney health on two
  axes: eGFR and the urine **albumin-to-creatinine ratio (ACR)**.

| GFR category | eGFR (mL/min/1.73 m²) |
| ------------ | --------------------- |
| G1           | 90 or more            |
| G2           | 60 to 89              |
| G3a          | 45 to 59              |
| G3b          | 30 to 44              |
| G4           | 15 to 29              |
| G5           | below 15              |

| Albuminuria category | ACR in mg/g | ACR in mg/mmol |
| -------------------- | ----------- | -------------- |
| A1                   | below 30    | below 3        |
| A2                   | 30 to 300   | 3 to 30        |
| A3                   | above 300   | above 30       |

Categories from [KDIGO, 2024](https://kdigo.org/wp-content/uploads/2024/03/KDIGO-2024-CKD-Guideline.pdf).
They describe how a guideline classifies results; they are not a reference
range for your report. In Portugal, the DGS norma for people with diabetes
asks for yearly albuminuria and creatinine, with creatinine used to estimate
GFR
([DGS, 2011](https://normas.dgs.min-saude.pt/2011/01/31/diagnostico-sistematico-da-nefropatia-diabetica/)).

## What affects creatinine and eGFR

- **Meat.** NICE advises not eating any meat in the 12 hours before the test
  ([NICE NG203](https://www.nice.org.uk/guidance/ng203/chapter/Recommendations));
  KDIGO reports that cooked meat raised creatinine enough to lower eGFR by
  about 20 mL/min/1.73 m²
  ([KDIGO, 2024](https://kdigo.org/wp-content/uploads/2024/03/KDIGO-2024-CKD-Guideline.pdf)).
- **Muscle mass.** "Reduced muscle mass will lead to overestimation and
  increased muscle mass to underestimation of the GFR" (NICE). NICE also
  names protein supplements and amputation; KDIGO lists extreme exercise,
  bodybuilding and creatine supplements.
- **Exercise and dehydration.** MedlinePlus lists intense exercise and
  dehydration among causes of high creatinine
  ([MedlinePlus](https://medlineplus.gov/lab-tests/creatinine-test/)).
- **Some medicines.** KDIGO notes that trimethoprim (with sulfamethoxazole)
  blocks the kidney's secretion of creatinine, raising it reversibly without
  a change in filtration.
- **Pregnancy, acute kidney injury, oedema.** NICE lists these among the
  situations where eGFR is less reliable.
- **Higher values are less precise.** NICE asks for eGFR values of 60 or more
  to be read with caution, and the NIDDK notes that most equations become less
  accurate as GFR increases.

The National Kidney Foundation adds that being over 70 can affect eGFR
([NKF](https://www.kidney.org/kidney-topics/estimated-glomerular-filtration-rate-egfr)).

## Why ranges differ between labs

Labs may calculate eGFR with different equations, so the same creatinine can
give different values from one lab to another. The value and limits on your report, and the equation it
names, are what apply to your result; our guide to [reference
ranges](/learn/labs/reference-range-vs-optimal-range) explains the general
case.

## Tracking eGFR over time

Because KDIGO's definition rests on 3 months, eGFR is a marker to read as a
series. Keep the creatinine next to each eGFR, note the equation the report
names, and keep the conditions the same: no meat for 12 hours before, as
NICE advises, and a note of any hard workout the day before. Keep any urine ACR results
alongside. In the OpenValens app you log each result under Labs, marker by
marker, and see each marker's readings over time. The [blood test markers
guide](/learn/labs/blood-test-markers-explained) lists the other markers.
