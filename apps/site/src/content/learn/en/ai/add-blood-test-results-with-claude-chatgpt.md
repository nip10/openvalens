---
title: "How to add a blood test to OpenValens with Claude or ChatGPT"
description: "Photograph your lab report, let Claude or ChatGPT read it, and check each result before it is saved in OpenValens. Steps, limits and what goes wrong."
updated: 2026-12-20
reviewed: OpenValens team
category: ai
translationKey: lab-report-via-ai
related:
  - blood-tests-in-chatgpt
  - read-lab-report
  - ai-health-data-europe
sources:
  - title: "Claude Help Center: Upload files to Claude"
    url: https://support.claude.com/en/articles/8241126-uploading-files-to-claude
  - title: "OpenAI Help Center: Uploading files, audio, and videos to ChatGPT"
    url: https://help.openai.com/en/articles/8555545-file-uploads-faq
  - title: "Claude Help Center: Get started with custom connectors using remote MCP"
    url: https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp
  - title: "OpenAI Help Center: Connecting custom MCP servers in ChatGPT"
    url: https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt
  - title: "MedlinePlus: How to Understand Your Lab Results"
    url: https://medlineplus.gov/lab-tests/how-to-understand-your-lab-results/
faq:
  - q: "Can Claude or ChatGPT create a new marker in OpenValens?"
    a: "It can propose one. A result for a marker you don't have yet arrives with the marker, in the unit the app read from the report, and the marker is added only when you save that result. If you discard it, nothing is added."
  - q: "Will the AI app convert mmol/L to mg/dL?"
    a: "No. OpenValens refuses a result in a unit the marker doesn't use, and never converts it. For glucose, cholesterol, triglycerides and creatinine you can choose to see results in mg/dL or mmol/L in Settings; the stored value doesn't change."
  - q: "My report says <0.5. Can I save that?"
    a: "Not as written. OpenValens stores a number, so a result printed as below or above a limit can't be saved with its < or > sign. Leave it out rather than save the limit as if it were the result."
  - q: "Does the AI app see my whole report?"
    a: "Yes, if you attach it: the photo or PDF goes to the AI company, under its own terms. Crop it to the results table first. What it then sends to OpenValens is only the marker, value, unit, date and printed range of each result."
---

You can photograph a lab report, attach it to a chat with Claude or ChatGPT,
and have the app send each result to OpenValens. Nothing is saved straight
away: each result waits on your **Labs** screen until you compare it with the
report and save it. A result for a marker you don't have yet comes with that
marker, in the unit printed on the report, and the marker is added only when
you save the result. This page gives the steps, what OpenValens accepts and
refuses, and the reading mistakes to look for. Checked on 20 December 2026.

## What you need

- **An OpenValens account**, on the web or the iPhone or Android app.
- **Claude or ChatGPT, connected to OpenValens.** Claude offers custom
  connectors on its Free plan (one connector) and its paid plans
  ([Claude Help Center](https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp)).
  OpenAI documents custom MCP servers for Business, Enterprise and Edu
  workspaces, on the web
  ([OpenAI](https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt)).
- **The report** as a photo, a screenshot or the lab's PDF. Both apps read
  images and PDFs you attach
  ([Claude](https://support.claude.com/en/articles/8241126-uploading-files-to-claude),
  [ChatGPT](https://help.openai.com/en/articles/8555545-file-uploads-faq)).

Without a connection, any plan of either app can still read the report into a
table that you type in yourself: see the last section.

## Step 1: connect the app and allow lab results

Follow the setup for [Claude](/ai-apps/claude) or
[ChatGPT](/ai-apps/chatgpt). On the OpenValens consent screen, under **What
the app may add**, tick **Suggest lab results**. It starts unticked, like
every permission to add something. It lets the app:

- send results that wait for you to save them, in the unit each marker
  already uses, or with a new marker you don't have yet;
- delete only the results it added.

If you connected the app earlier without it, connect again and tick it this
time.

## Step 2: send the report

Attach the report and ask the app to add it, for example:

> Add the results on this report to OpenValens as lab results, collected on
> 12 March 2026. Use each unit exactly as printed and don't convert. Include
> a reference range only where the report prints one. Skip any result
> written with < or >.

OpenValens checks every result before it becomes a draft, and tells the app
why when it refuses one:

| What the app sends                           | What happens                                                                  |
| -------------------------------------------- | ----------------------------------------------------------------------------- |
| A marker you have, in its unit               | A draft for you to check.                                                     |
| A marker you have, in another unit           | Refused, with the accepted unit. Nothing is converted.                        |
| `mg/dl` for a marker in `mg/dL`, or `umol/L` | Accepted: case, spaces and the µ sign spelled as `u` or `μ` count as one.     |
| A marker you don't have yet                  | A draft that proposes the marker, in the unit sent. Added only when you save. |
| A common marker by another name              | Matched: "Glicose", "glucose" and "Glucose" are all the glucose marker.       |
| A new marker in two units in one go          | Refused. A marker keeps one unit.                                             |
| A value below 0 or above 100,000             | Refused, as in the form you type in.                                          |
| A collection date more than ten years ago    | Refused. Older history goes in through the app's own screens.                 |
| A reference range                            | Kept only if sent, labelled as the range from the report.                     |
| Up to 100 results in one go                  | Accepted, each as its own draft.                                              |

Common markers are matched to OpenValens's list of 44 by their code or their
name in English or Portuguese, so the same marker doesn't end up in your labs
twice. A marker that isn't on the list keeps the name the app sent, as
printed on your report.

Results the app sends no range for get none: OpenValens never adds a range
of its own. The range your lab printed is the one that applies to your
result, because labs set ranges for their own methods
([MedlinePlus](https://medlineplus.gov/lab-tests/how-to-understand-your-lab-results/)).

## Step 3: check each result and save it

Open **Labs**. The results wait under **Waiting for your review**, each
labelled with the app's name. Hold the report next to them and, for each
one, choose **Save to my labs** or **Discard**. Nothing is in your labs until
you save it.

What to look for, because a photo is easy to misread:

- **The decimal point.** 1.5 read as 15, or a European 6,5 read as 65.
- **Neighbouring rows.** HDL and LDL, or T3 and T4, swapped on a dense page.
- **The wrong column.** The upper limit of the range taken as the value.
- **The date.** The date the report was printed, not the date of the draw.
- **A flag letter.** An H or L next to a value read as part of it.

If the app added something wrong, discard the draft. To remove everything an
app added, use **Settings → Connected AI apps**.

### A new marker's unit

A result that adds a marker is marked **New marker**, with the unit it will
be kept in. Check that unit against the report before you save, because every
later result for that marker must use it; nothing is converted. These are the markers most often printed in two units:

| Marker            | Units labs print    |
| ----------------- | ------------------- |
| Glucose           | mg/dL, mmol/L       |
| Total cholesterol | mg/dL, mmol/L       |
| HbA1c             | %, mmol/mol         |
| Creatinine        | mg/dL, µmol/L       |
| Vitamin D (25-OH) | ng/mL, nmol/L       |
| Ferritin          | ng/mL, µg/L         |
| Insulin           | µU/mL, mU/L, pmol/L |

If you change labs and the new one prints another unit, OpenValens refuses
those results rather than mix two units in one marker.

## What the AI app keeps

The photo or PDF you attach goes to the AI company and is kept under its
terms and your chat settings, whatever OpenValens does with the results.
Crop the image to the results table, so your name, date of birth and patient
numbers stay out. What OpenValens receives from the app is only the marker,
value, unit, date and printed range of each result. The settings to check
before you upload are in
[is it safe to upload your blood test results to ChatGPT?](/learn/privacy/upload-blood-test-results-to-chatgpt)

## Without a connection

On any plan of either app, ask: "Make a table of every result on this
report: the name as printed, the value, the unit, the reference range as
printed, and the collection date. Don't convert anything." Then type the
results in yourself under **Labs → Log a lab result**, with the range as
printed, choosing **Add a marker…** for any you don't have yet. It takes longer, but the app never gets
access to your record. Either way, what the app tells you about the numbers
is its own answer and can be wrong; take questions about your results to
your doctor.
