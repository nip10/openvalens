---
title: Blood test tracker template
description: A free blood test tracker spreadsheet (CSV) for your lab results, with the reference range exactly as your lab printed it. Opens in Excel or Sheets.
updated: 2026-12-11
sources: []
---

# Blood test tracker template

A plain spreadsheet for keeping your lab results in one place, one row per
result. Download [`blood-test-tracker.csv`](blood-test-tracker.csv) and open
it in Excel, Numbers, Google Sheets or LibreOffice.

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

The file comes with one example row. Delete it before you add your own.

## Tips

- **One result per row.** A report with ten markers becomes ten rows with the
  same date and lab.
- **Copy the range from each report.** Labs set their own reference ranges,
  and a range can change between reports or labs. Keeping it on each row
  means you always see the range that came with that result.
- **When a range is one-sided,** such as "< 5.0", fill in only
  `reference_high` and leave `reference_low` empty.
- **Keep the units the lab used.** If a lab changes units, start new rows
  rather than converting old ones.
- **Save as CSV** if you want to keep the file in this format. Excel may
  offer to save it as a workbook instead.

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
