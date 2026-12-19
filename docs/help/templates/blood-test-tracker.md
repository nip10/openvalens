---
title: Blood test tracker template
description: A free blood test tracker for Excel, Google Sheets or CSV, plus a printable sheet, with the reference range exactly as your lab printed it.
updated: 2026-12-19
sources:
  - https://medlineplus.gov/lab-tests/how-to-understand-your-lab-results/
---

# Blood test tracker template

A plain spreadsheet for keeping your lab results in one place, one row per
result. It comes in three forms with the same columns:

- [blood-test-tracker.xlsx](https://openvalens.com/templates/blood-test-tracker.xlsx)
  for Excel, Numbers, LibreOffice or Google Sheets;
- [blood-test-tracker.csv](https://openvalens.com/templates/blood-test-tracker.csv),
  plain text that any spreadsheet app or script can read;
- a printable sheet with 20 rows, for A4 or US Letter paper, at the bottom of
  [this page on the site](https://openvalens.com/templates/blood-test-tracker#printable).

It is a record-keeping sheet only. It has no "optimal" ranges and no
formulas, and it doesn't say whether a value is good or bad. The only range
in it is the one your lab printed on your report.

## Columns

| Column           | What to put in it                                                                                 | Example       |
| ---------------- | ------------------------------------------------------------------------------------------------- | ------------- |
| `date`           | The date the sample was taken, as `YYYY-MM-DD`. Use the collection date if the report shows one.  | `2026-01-15`  |
| `marker`         | The test name as printed on the report.                                                           | `Haemoglobin` |
| `value`          | The number on the report, with a dot for decimals.                                                | `14.2`        |
| `unit`           | The unit printed next to the value. Copy it exactly: units differ between labs.                   | `g/dL`        |
| `reference_low`  | The lower limit of the reference range as printed on the report. Leave it empty if there is none. | `13.0`        |
| `reference_high` | The upper limit as printed. Leave it empty if there is none.                                      | `17.0`        |
| `lab`            | The lab or clinic that ran the test.                                                              | `Example Lab` |
| `notes`          | Anything else you want to remember, such as "fasting" or "repeat test".                           | `fasting`     |

The file comes with one example row. Delete it before you add your own. In
the Excel file, the date is a real date and the numbers are numbers, so you
can sort the sheet and chart a marker straight away.

## Tips

- **One result per row.** A report with ten markers becomes ten rows with the
  same date and lab.
- **Copy the range from each report.** Labs set their own reference ranges,
  and you can't compare results from different labs against one range
  ([MedlinePlus: lab test results](https://medlineplus.gov/lab-tests/how-to-understand-your-lab-results/)).
  A range can also change between reports. Keeping it on each row means you
  always see the range that came with that result. See
  [reference range vs optimal range](https://openvalens.com/learn/labs/reference-range-vs-optimal-range)
  for why a lab's range is the one to keep.
- **When a range is one-sided,** such as "< 5.0", fill in only
  `reference_high` and leave `reference_low` empty.
- **Keep the units the lab used.** The same test can be reported in
  different units, such as mg/dL or mmol/L (MedlinePlus). If a lab changes
  units, start new rows rather than converting old ones. To see the same
  value in another unit, use the
  [lab unit converters](https://openvalens.com/tools/lab-units).
- **Filter by marker** to see one test over time: in Excel or Google Sheets,
  turn on a filter on the header row and pick a marker.
- **Save as CSV** if you want to keep the CSV file in that format. Excel may
  offer to save it as a workbook instead.

To open either file in Google Sheets, go to **File → Import → Upload**.

## Using it with OpenValens

OpenValens can't import this file. There is no lab CSV import yet, and
importing lab reports is not available yet. The sheet is for your own
records.

In OpenValens, results are kept marker by marker. Open **Labs** and use
**+** → **Log a lab result** to add a reading. Each marker shows your
readings over time, and where your lab printed a reference range with a
result, the app shows it next to that reading.

To take your results to an appointment, use **Clinical export** in the app.
See the [doctor visit summary template](doctor-visit-summary.md).
