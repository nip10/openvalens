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
    a: "No. As of December 2026, a connected AI app can only add results to markers you already have, in the unit each marker uses. You add a new marker yourself, in Labs, the first time you log a result for it."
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
report and save it. There is one catch. The AI app can only add results to
**markers you already have**, in the unit each one uses, so the first report
with a new marker is added by you, and the ones after it can come in through
the app. This page gives the steps, what the app refuses, and the reading
mistakes to look for. Checked on 20 December 2026.

## What you need

- **An OpenValens account.** Adding a new marker works in the web app.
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

- add results for your own markers, in a unit the marker already uses;
- delete only the results it added.

If you connected the app earlier without it, connect again and tick it this
time.

## Step 2: the first report, add your markers

The app can't create a marker. If your account has no marker for a result,
OpenValens refuses it and tells the app which markers you do have. So the
first time a marker appears on one of your reports, you log that result
yourself. The app can still save you the reading:

1. Attach the report and ask: "Make a table of every result on this report:
   the name as printed, the value, the unit, the reference range as printed,
   and the collection date. Don't convert anything."
2. In OpenValens, open **Labs** and select **Log a lab result** (or **+ →
   Lab result**).
3. Under **Marker**, choose **Add a marker…**, then pick it from the list or
   choose **Not listed: type its name**.
4. Choose the **Unit on your report**. When a marker comes in more than one
   unit, nothing is preselected, on purpose.
5. Type the value and the collection date, and save.

The list has 44 common markers, grouped as on most reports: lipids,
metabolic, blood count and iron, thyroid, vitamins, inflammation and other.
These are the ones most often printed in two units:

| Marker            | Units on the list   |
| ----------------- | ------------------- |
| Glucose           | mg/dL, mmol/L       |
| Total cholesterol | mg/dL, mmol/L       |
| HbA1c             | %, mmol/mol         |
| Creatinine        | mg/dL, µmol/L       |
| Vitamin D (25-OH) | ng/mL, nmol/L       |
| Ferritin          | ng/mL, µg/L         |
| Insulin           | µU/mL, mU/L, pmol/L |

The unit you choose stays with the marker: later results for it are kept in
that unit, exactly as typed. Pick the unit your usual lab prints.

## Step 3: later reports, let the app send them

Attach the next report and ask the app to add it, for example:

> Add the results on this report to OpenValens as lab results, collected on
> 12 March 2026. Use each unit exactly as printed and don't convert. Include
> a reference range only where the report prints one. Skip any result
> written with < or >.

OpenValens checks every result before it becomes a draft, and tells the app
why when it refuses one:

| What the app sends                           | What happens                                                              |
| -------------------------------------------- | ------------------------------------------------------------------------- |
| A marker you don't have                      | Refused; the app is told your markers. Add it yourself (step 2).          |
| A unit the marker doesn't use                | Refused, with the accepted unit. Nothing is converted.                    |
| `mg/dl` for a marker in `mg/dL`, or `umol/L` | Accepted: case, spaces and the µ sign spelled as `u` or `μ` count as one. |
| A value below 0 or above 100,000             | Refused, as in the form you type in.                                      |
| A collection date more than ten years ago    | Refused. Older history goes in through the app's own screens.             |
| A reference range                            | Kept only if sent, labelled as the range from the report.                 |
| Up to 100 results in one go                  | Accepted, each as its own draft.                                          |

Results the app never sends a range for get none: OpenValens never adds a
range of its own. The range your lab printed is the one that applies to your
result, because labs set ranges for their own methods
([MedlinePlus](https://medlineplus.gov/lab-tests/how-to-understand-your-lab-results/)).

## Step 4: check each result and save it

Open **Labs**. The results wait under **Waiting for your review**, each
labelled with the app's name. Hold the report next to them and, for each
one, choose **Save to my labs** or **Discard**. It works in the web app and
the iPhone and Android apps. Nothing is in your labs until you save it.

What to look for, because a photo is easy to misread:

- **The decimal point.** 1.5 read as 15, or a European 6,5 read as 65.
- **Neighbouring rows.** HDL and LDL, or T3 and T4, swapped on a dense page.
- **The wrong column.** The upper limit of the range taken as the value.
- **The date.** The date the report was printed, not the date of the draw.
- **A flag letter.** An H or L next to a value read as part of it.

If the app added something wrong, discard the draft. To remove everything an
app added, use **Settings → Connected AI apps**.

## What the AI app keeps

The photo or PDF you attach goes to the AI company and is kept under its
terms and your chat settings, whatever OpenValens does with the results.
Crop the image to the results table, so your name, date of birth and patient
numbers stay out. What OpenValens receives from the app is only the marker,
value, unit, date and printed range of each result. The settings to check
before you upload are in
[is it safe to upload your blood test results to ChatGPT?](/learn/privacy/upload-blood-test-results-to-chatgpt)

## Without a connection

On any plan of either app, ask for the table from step 2 and type the
results in yourself under **Labs → Log a lab result**. It takes longer, but
the app never gets access to your record. Either way, what the app tells you
about the numbers is its own answer and can be wrong; take questions about
your results to your doctor.
