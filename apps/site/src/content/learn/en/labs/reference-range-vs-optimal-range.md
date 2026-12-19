---
title: "Optimal range vs reference range: why labs' ranges differ"
description: "How labs build a reference range from healthy people, why two labs print different limits, and what an optimal range is and isn't."
updated: 2026-12-19
reviewed: OpenValens team
category: labs
translationKey: reference-ranges
related:
  - ai-health-data-europe
sources:
  - title: "MedlinePlus: How to Understand Your Lab Results"
    url: https://medlineplus.gov/lab-tests/how-to-understand-your-lab-results/
  - title: "Jones G, Barker A. Reference intervals. Clin Biochem Rev. 2008;29(Suppl 1):S93–S97"
    url: https://pmc.ncbi.nlm.nih.gov/articles/PMC2556592/
  - title: "Ozarda Y. Reference intervals: current status, recent developments and future considerations. Biochem Med. 2016;26(1):5–16"
    url: https://www.biochemia-medica.com/en/journal/26/1/10.11613/BM.2016.001
  - title: "CLSI EP28-A3c: Defining, Establishing, and Verifying Reference Intervals in the Clinical Laboratory"
    url: https://clsi.org/shop/standards/ep28/
  - title: "Testing.com: Reference Ranges and What They Mean"
    url: https://www.testing.com/articles/laboratory-test-reference-ranges/
  - title: "Phillips P. Pitfalls in interpreting laboratory results. Aust Prescr. 2009;32:43–6"
    url: https://australianprescriber.tg.org.au/articles/pitfalls-in-interpreting-laboratory-results.html
  - title: "NIH Office of Dietary Supplements: Vitamin D fact sheet for health professionals"
    url: https://ods.od.nih.gov/factsheets/VitaminD-HealthProfessional/
  - title: "NGSP: IFCC standardization of HbA1c"
    url: https://ngsp.org/ifcc.asp
faq:
  - q: "Why was my result flagged at one lab and not at another?"
    a: "Each lab sets or checks its range for its own method, analyser and population, so the limits differ. A value close to a limit can sit inside one lab's range and outside another's."
  - q: "Does a result outside the reference range mean I'm ill?"
    a: "Not by itself. By design, about 1 in 20 healthy people falls outside the range for any single test. A clinician reads the result together with your history and your other results."
  - q: "Is an optimal range better than a reference range?"
    a: "They answer different questions. A reference range describes where most healthy people in a reference group fall. An optimal range is someone's target, so ask who set it and on what evidence before you rely on it."
---

Every lab report prints a range next to each result, often labelled
"reference range", "reference interval" or "normal values". It looks like a
fixed fact about the body. It isn't: it is a summary of measurements from a
group of healthy people, made with one lab's method. That is why the same
number can be flagged by one lab and not by another.

## How a reference range is made

A lab measures a marker in a group of people chosen as healthy, the
**reference population**. The range it prints is usually the **central 95%**
of those results: everything between the 2.5th and the 97.5th percentile
([Jones and Barker, 2008](https://pmc.ncbi.nlm.nih.gov/articles/PMC2556592/);
[Ozarda, 2016](https://www.biochemia-medica.com/en/journal/26/1/10.11613/BM.2016.001)).

The laboratory standard for this work is CLSI EP28-A3c. Under it, a lab that
builds a range from scratch needs results from **at least 120 reference
people**, so that the limits can be estimated with 90% confidence. Most labs
don't build their own: they adopt a range from the test maker or the
literature and check it with **20 samples** from healthy local people. If no
more than 2 of the 20 fall outside the range, the lab can use it; if more do,
it tests another 20 ([Ozarda, 2016](https://www.biochemia-medica.com/en/journal/26/1/10.11613/BM.2016.001)).

Ranges are often split by sex and by age, children and older adults in
particular, because those groups' results differ
([Jones and Barker, 2008](https://pmc.ncbi.nlm.nih.gov/articles/PMC2556592/)).

## Why 1 healthy person in 20 is "out of range"

Because the range keeps the middle 95% of healthy people, **5% of healthy
people fall outside it** for any one test
([Testing.com](https://www.testing.com/articles/laboratory-test-reference-ranges/)).
[MedlinePlus](https://medlineplus.gov/lab-tests/how-to-understand-your-lab-results/)
puts it plainly: it's common for healthy people to sometimes have results
outside the reference range.

The more tests on a panel, the likelier one of them is flagged. If 20
independent tests are run on a healthy person, the chance that all 20 land
inside their ranges is about 36%, so about 64% of healthy people would see at
least one flag ([Phillips, 2009](https://australianprescriber.tg.org.au/articles/pitfalls-in-interpreting-laboratory-results.html)).
Real tests are not fully independent, so this is an approximation, but it
shows why a single flag on a long panel is expected.

## Why two labs print different ranges

- **Method and analyser.** Labs measure the same marker with different
  instruments, reagents and calibrations, and the results differ, often by a
  small, steady amount ([Testing.com](https://www.testing.com/articles/laboratory-test-reference-ranges/);
  [Jones and Barker, 2008](https://pmc.ncbi.nlm.nih.gov/articles/PMC2556592/)).
- **Population.** A range drawn from one country's adults, or one age group,
  may not fit another's. Age, sex, ethnicity and lifestyle all shift results
  ([Ozarda, 2016](https://www.biochemia-medica.com/en/journal/26/1/10.11613/BM.2016.001)).
- **The sample.** Serum or plasma, the time of day it was taken, and how it
  was handled all change some results
  ([Jones and Barker, 2008](https://pmc.ncbi.nlm.nih.gov/articles/PMC2556592/)).
- **Statistics.** Labs that start from the same data can still choose
  slightly different limits.

So a result close to a limit can be inside one lab's range and outside
another's. [MedlinePlus](https://medlineplus.gov/lab-tests/how-to-understand-your-lab-results/)
notes that results from different labs can't simply be compared.

## Units: the same result, two numbers

Labs in different countries report some markers in different units, and the
range comes in the same unit as the result. Two common cases:

| Marker    | One unit    | The other unit | Conversion                                    |
| --------- | ----------- | -------------- | --------------------------------------------- |
| Vitamin D | 30 ng/mL    | 75 nmol/L      | ng/mL × 2.5 = nmol/L ([NIH ODS][ods])         |
| HbA1c     | 48 mmol/mol | 6.5%           | % = 0.09148 × mmol/mol + 2.152 ([NGSP][ngsp]) |

Before comparing a result with a range from somewhere else (another lab, an
article, an app), check that both use the same unit.

[ods]: https://ods.od.nih.gov/factsheets/VitaminD-HealthProfessional/
[ngsp]: https://ngsp.org/ifcc.asp

## Decision limits and "optimal" ranges

For a few markers, the limit on the report isn't the edge of a healthy
population's spread. It is a **decision limit**: a value a clinical guideline
sets from studies of what happened to people above and below it. Jones and
Barker give glucose and HDL cholesterol as examples
([2008](https://pmc.ncbi.nlm.nih.gov/articles/PMC2556592/)).

Some apps, clinics and supplement sellers print an **optimal range**, usually
narrower than the lab's. It doesn't come from the process above, and there is
no standard for it. Before you rely on one, ask who set it, from which
studies, and for which people. OpenValens doesn't publish ranges of its own:
the range that applies to your result is the one your lab printed.

## Tracking your own results over time

Because methods differ between labs, a series of results from **one lab**
shows change more clearly than results from several. When you change labs,
keep each result together with the range and unit printed beside it, so a
shift that comes from the new method isn't mistaken for a change in you.

You can keep a simple log with the [blood test tracker
template](/templates/blood-test-tracker). In the OpenValens app, you log each
result under Labs and see each marker's readings over time; keep the report
itself for the range your lab printed.
