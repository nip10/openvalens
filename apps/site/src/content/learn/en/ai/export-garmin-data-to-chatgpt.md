---
title: "How to export your Garmin data to ChatGPT"
description: "Upload Garmin Connect's CSV exports to ChatGPT, or sync your Garmin to a record and connect ChatGPT over MCP. Which files to use, and what ChatGPT then sees."
updated: 2026-12-19
reviewed: OpenValens team
category: ai
translationKey: garmin-to-chatgpt
related:
  - fitbit-to-garmin
  - oura-to-ai
  - ai-health-data-europe
sources:
  - title: "Garmin Support: How Do I Export Data Out of Garmin Connect?"
    url: https://support.garmin.com/en-US/?faq=W1TvTPW8JZ6LfJSfK512Q8
  - title: "OpenAI Help Center: Uploading files, audio, and videos to ChatGPT"
    url: https://help.openai.com/en/articles/8555545-file-uploads-faq
  - title: "OpenAI Help Center: Data controls in ChatGPT"
    url: https://help.openai.com/en/articles/7730893-data-controls-faq
  - title: "OpenAI Help Center: Connecting custom MCP servers in ChatGPT"
    url: https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt
  - title: "OpenAI Help Center: Health in ChatGPT"
    url: https://help.openai.com/en/articles/20001036-health-in-chatgpt
faq:
  - q: "Can ChatGPT read Garmin's FIT files?"
    a: "FIT is Garmin's binary format, not a spreadsheet, so ChatGPT can't read it as a table. Garmin Connect's CSV exports (the activity list, reports, weight and blood pressure) are the easier files to upload."
  - q: "How long does Garmin's full data export take?"
    a: "Garmin says the download link usually arrives within 48 hours, but can take up to 30 days. The CSV exports on the Garmin Connect website download straight away."
  - q: "Does ChatGPT see the workouts my Garmin recorded through OpenValens?"
    a: "Not as a list. Through the OpenValens connection, ChatGPT's workout list holds the workouts you log in OpenValens. It sees your sleep, daily heart rate, resting heart rate, HRV, blood oxygen and breathing rate from the watch, and a 7-day step average."
---

There are two ways to get your Garmin data into ChatGPT. **Upload Garmin
Connect's CSV exports:** on the Garmin Connect website, export your activity
list, a report or your weight history as CSV, attach the file to a chat and
ask. It downloads straight away and works on any ChatGPT plan, but it is a
snapshot. **Or connect a record over MCP:** let the OpenValens app sync your
Garmin over Bluetooth, without a Garmin account, and connect ChatGPT to your
OpenValens record, so it reads your sleep, heart rate and HRV as they sync,
within the permissions you set. This page covers which Garmin files to use,
how the connection works, and what ChatGPT sees either way. Checked on 19
December 2026.

## Option 1: upload Garmin's CSV exports

Garmin Connect has several exports; these are the ones that suit an upload
([Garmin Support](https://support.garmin.com/en-US/?faq=W1TvTPW8JZ6LfJSfK512Q8)):

| What you want to ask about     | Export on the Garmin Connect website                                                                      | File                 |
| ------------------------------ | --------------------------------------------------------------------------------------------------------- | -------------------- |
| Your activities                | **Activities → All Activities → Export CSV**. Scroll to the bottom of the list first to include them all. | One row per activity |
| Trends, such as sleep or steps | **Reports**, pick a category and a period (7 days to 1 year), then **Export**                             | CSV                  |
| Weight or blood pressure       | **Health Stats → Weight** or **Blood Pressure**, pick dates, then **Export**                              | CSV                  |
| One run in detail              | Open the activity, select the gear icon, choose **Export Splits to CSV**                                  | CSV of splits        |

Garmin's full account export, from **Garmin Account Data Management → Export
Your Data**, is a ZIP of FIT files. The link usually arrives within 48 hours
and can take up to 30 days. Keep it as your backup, but FIT is a binary
format, not a table, so start with the CSV files above. ChatGPT takes CSV
files up to about 50 MB, and a Free account can upload 3 files a day
([OpenAI](https://help.openai.com/en/articles/8555545-file-uploads-faq)).

A useful first message: "This is my Garmin Connect activity list. Make a table
of total distance and time per month for running and cycling." The answer is
ChatGPT's own and can be wrong; check it against the file.

**What you share:** the whole file goes to OpenAI. On personal Free, Plus and
Pro accounts, **Improve the model for everyone** is on by default; turn it off
under **Settings → Data controls**, or use a Temporary Chat
([OpenAI](https://help.openai.com/en/articles/7730893-data-controls-faq)).

## Option 2: Garmin to OpenValens over Bluetooth, then ChatGPT over MCP

With OpenValens, as of December 2026:

1. **Sync the watch.** In the OpenValens app, open **Settings → Devices →
   Find nearby device** and connect your Garmin. 157 Garmin models sync over
   Bluetooth on iPhone and 181 on Android; check yours on the
   [Garmin page](/devices/garmin). No Garmin Connect app or account is
   needed.
2. **Connect ChatGPT.** Add OpenValens as a custom MCP server on ChatGPT's
   website, with the server address `https://app.openvalens.com/api/mcp` on
   OpenValens Cloud. ChatGPT sends you to OpenValens to sign in and approve
   what it may read. The [ChatGPT guide](/ai-apps/chatgpt) has every step.

What ChatGPT can read with the base permission, from the watch: sleep
sessions; daily heart rate (average, lowest and highest), resting heart rate,
HRV, blood oxygen and breathing rate; and a 7-day average of your steps. It
also sees your weight, labs, supplements and goals if you keep them in
OpenValens. It can't see per-day step counts, the workouts your watch
recorded (its workout list holds the workouts you log in OpenValens), your
cycle data or progress photos, or nutrition and notes unless you tick them.

Before you start, check two things:

- **Your ChatGPT plan.** OpenAI's help center documents custom MCP servers
  for Business, Enterprise and Edu workspaces, on the web only
  ([OpenAI](https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt)).
  If your plan doesn't offer it, the same connection works in Claude: see
  [Garmin data in Claude](/ai-apps/guides/garmin-claude).
- **Direct Bluetooth sync is experimental.** It runs while the OpenValens app
  is open. Body Battery and Training Readiness stay in Garmin Connect.

## Why not ChatGPT Health?

OpenAI's own Health feature, which connects Apple Health, Health Connect and
medical records, is available to eligible users in the US only, as of
December 2026
([OpenAI](https://help.openai.com/en/articles/20001036-health-in-chatgpt)).
In the EU and the UK, a file or an MCP connection are the two routes. See
[using ChatGPT or Claude with your health data in Europe](/learn/ai/chatgpt-claude-health-data-europe).
