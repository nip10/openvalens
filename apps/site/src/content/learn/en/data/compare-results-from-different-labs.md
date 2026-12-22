---
title: "Keeping and comparing lab results from different labs (Portugal)"
description: "Where to find your lab results in Portugal (SNS 24 app, personal area, private labs) and how to keep them so a comparison doesn't mix up units and ranges."
updated: 2026-12-21
reviewed: OpenValens team
category: data
translationKey: compare-lab-results
related:
  - read-lab-report
  - reference-ranges
  - fasting-blood-tests
sources:
  - title: "SNS 24: Exames e resultados (in Portuguese)"
    url: https://www.sns24.gov.pt/pt/servico/exames-e-resultados/
  - title: "SNS 24: Iniciar sessão no Portal SNS 24 (in Portuguese)"
    url: https://www.sns24.gov.pt/pt/servico/iniciar-sessao-no-portal-sns-24/
  - title: "gov.pt: Consultar a área pessoal do portal SNS 24 (updated 19/10/2026, in Portuguese)"
    url: https://www.gov.pt/servicos/consultar-o-meu-registo-de-saude-eletronico
  - title: "SPMS: 100 milhões de resultados de exames disponibilizados no portal e na app SNS 24 (27/02/2024, in Portuguese)"
    url: https://www.spms.min-saude.pt/2024/02/100-milhoes-de-resultados-de-exames-disponibilizados-no-portal-e-na-app-sns-24/
  - title: "Lei n.º 12/2005, de 26 de janeiro: informação genética pessoal e informação de saúde (consolidated, in Portuguese)"
    url: https://diariodarepublica.pt/dr/legislacao-consolidada/lei/2005-106603593
  - title: "Regulation (EU) 2016/679 (GDPR)"
    url: https://eur-lex.europa.eu/eli/reg/2016/679/oj
  - title: "MedlinePlus: How to Understand Your Lab Results"
    url: https://medlineplus.gov/lab-tests/how-to-understand-your-lab-results/
faq:
  - q: "Where do I see lab results from the Portuguese SNS?"
    a: "In the SNS 24 app or the personal area of the SNS 24 portal, under Receitas e exames, Exames. You see tests ordered electronically in the SNS and done at labs in the Exames Sem Papel scheme, provided you consented to sharing."
  - q: "Do the Área do Cidadão and the RSE still exist?"
    a: "The names changed. In 2026 the official pages call it the personal area (área pessoal) of the SNS 24 portal, and the SNS 24 app shows the same information. You sign in with the Chave Móvel Digital, your Cartão de Cidadão or your SNS number."
  - q: "Does OpenValens convert my results to one unit?"
    a: "No. Each result is saved in the unit you logged it in, which must be a unit the marker already uses, and OpenValens never converts values. To compare values in different units, use the unit converters."
---

If you get blood tests in Portugal, your results usually end up scattered:
some in the SNS 24 app, some in a private lab's personal area, some as a PDF in
your email or on paper. This page explains where to find each, why comparing
results from different labs takes care, and how to keep them so the comparison
is fair. The SNS 24 details were checked on 19 December 2026; the official
pages are in Portuguese, so menu names are given as they appear.

## Where your results are

### In the SNS: the SNS 24 app and portal

Results of tests ordered electronically in the SNS and done at labs that take
part in the **Exames Sem Papel** ("paperless tests") scheme appear in SNS 24.
Some hospital test results show up too, when the health unit allows it
([SNS 24](https://www.sns24.gov.pt/pt/servico/exames-e-resultados/)).

- **On the portal:** in the side menu, **Receitas e exames** → **Exames** →
  the **Resultados** tab. The **Requisições** tab shows test orders back to 2011.
- **In the app:** **Receitas e exames** → **ver tudo** → **Com resultados**.

Three conditions apply ([SNS 24](https://www.sns24.gov.pt/pt/servico/exames-e-resultados/)):

1. A result is shared only if you **consented** to sharing.
2. It depends on the lab taking part in Exames Sem Papel. In February 2024
   more than 900 contracted labs did, and sharing began on 6 May 2022
   ([SPMS](https://www.spms.min-saude.pt/2024/02/100-milhoes-de-resultados-de-exames-disponibilizados-no-portal-e-na-app-sns-24/)).
3. Seeing a result in the app **doesn't mean your doctor has seen it**.

To sign in, use the **Chave Móvel Digital** (the state's mobile digital key),
your **Cartão de Cidadão** (citizen card) or your **SNS number** (número de
utente) with your date of birth and a code sent by text or email to the
contact on the national patient register
([SNS 24](https://www.sns24.gov.pt/pt/servico/iniciar-sessao-no-portal-sns-24/)).

If you're looking for the "Área do Cidadão" or the "Registo de Saúde
Eletrónico (RSE)": the official pages now call it the **personal area of the
SNS 24 portal** (área pessoal do Portal SNS 24)
([gov.pt](https://www.gov.pt/servicos/consultar-o-meu-registo-de-saude-eletronico)).

### At private labs

Private labs publish results on their website or app. Usually the access codes
are on the receipt (talão) you get at the blood draw, or the PDF's password
arrives by text when you ask for results by email. A test done at a private lab
on an SNS request form may not appear in that lab's own personal area: look
for it in SNS 24 instead. We found no lab that publishes how long results stay
online, so **save the PDF** when you get it.

### Your right to a copy

Portugal's Lei 12/2005 says health information, including lab results, is
**the person's property**, and health services only hold it on the person's
behalf ([Lei 12/2005, article 3](https://diariodarepublica.pt/dr/legislacao-consolidada/lei/2005-106603593)).
The GDPR gives you the right to a copy of your data, in a commonly used
electronic format if you ask electronically, within one month and free of
charge ([GDPR, articles 12 and 15](https://eur-lex.europa.eu/eli/reg/2016/679/oj)).

## Why comparing takes care

[MedlinePlus](https://medlineplus.gov/lab-tests/how-to-understand-your-lab-results/)
warns that results from different labs can't simply be compared. There are
four reasons:

| What changes            | Example                                                                                            |
| ----------------------- | -------------------------------------------------------------------------------------------------- |
| The unit                | Glucose in mg/dL or mmol/L; vitamin D in ng/mL or nmol/L; HbA1c in % or mmol/mol                   |
| The method and analyser | Two analysers can give slightly different values for the same sample                               |
| The reference range     | Each lab sets or checks its own range; the same value can be flagged at one lab and not at another |
| The conditions          | Fasting or not, time of day, exercise the day before                                               |

The article on [reference ranges](/learn/labs/reference-range-vs-optimal-range)
explains where ranges come from, and the one on [fasting before a blood
test](/learn/labs/fasting-before-blood-test) covers the conditions. If you
moved to Portugal with results from another country, they may be in other
units: the converters put two values in the same unit for
[glucose](/tools/lab-units/glucose),
[cholesterol](/tools/lab-units/cholesterol),
[HbA1c](/tools/lab-units/hba1c),
[vitamin D](/tools/lab-units/vitamin-d),
[ferritin](/tools/lab-units/ferritin) and
[creatinine](/tools/lab-units/creatinine).

## What to keep with each result

For a comparison a year from now to make sense, keep with each value:

1. **The date of the blood draw** (not the date you saw the result).
2. **The lab.**
3. **The unit**, as printed on the report.
4. **The reference range printed beside it**, in the same unit.
5. **The conditions:** fasting or not.
6. **The original PDF**, so you can go back to it.

A series of results from one lab shows change more clearly than results from
several. When you change labs, expect a difference that may come from the
method alone.

## In OpenValens

The **Labs** screen in OpenValens keeps your results by marker, whichever lab
they came from:

- **One unit per marker, no conversions.** Each result is logged in a unit the
  marker already uses, and OpenValens never converts values. If a lab uses
  another unit, convert the value before you log it.
- **The lab's range stays with each result.** When a result comes with the
  reference range from the report, OpenValens stores it with that reading (low
  limit, high limit or the printed text, in the result's unit) exactly as
  recorded: no rounding, reordering or looking up a range elsewhere. A new
  result from another lab brings its own range and doesn't overwrite the
  earlier one.
- **No ranges of its own.** The shaded band on the chart is the range your lab
  printed with the result. OpenValens shows where a value sits and does not
  judge it.
- **How results get in.** You can log a result by hand (marker, value, date
  and the range as printed), and change the range later. If you connect an AI app, you can ask it to read your report and
  suggest the results, with the printed reference ranges; each suggestion
  waits on the Labs screen until you confirm it. In OpenValens Cloud you can
  also scan a photo of a report into a draft you check before saving.

You can also keep a spreadsheet log with the [blood test tracker
template](/templates/blood-test-tracker), or see what an AI app can read on
the [AI apps page](/ai-apps).
