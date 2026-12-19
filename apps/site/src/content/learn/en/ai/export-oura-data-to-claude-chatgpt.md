---
title: "How to export your Oura data to Claude or ChatGPT"
description: "Two ways to give Claude or ChatGPT your Oura data: upload Oura's export file, or connect a record over MCP. Steps, limits and what each one shares."
updated: 2026-12-19
reviewed: OpenValens team
category: ai
translationKey: oura-to-ai
related:
  - ai-health-data-europe
  - whoop-to-ai
  - blood-tests-in-chatgpt
sources:
  - title: "Oura Member Care: Export & Share Your Oura Data"
    url: https://support.ouraring.com/hc/en-us/articles/360025441594
  - title: "Oura Member Care: Apple Health Integration"
    url: https://support.ouraring.com/hc/en-us/articles/360025438734-Apple-Health-Integration
  - title: "Oura Member Care: Health Connect by Android Integration"
    url: https://support.ouraring.com/hc/en-us/articles/10786105824531-Health-Connect-by-Android-Integration
  - title: "OpenAI Help Center: Uploading files, audio, and videos to ChatGPT"
    url: https://help.openai.com/en/articles/8555545-file-uploads-faq
  - title: "Claude Help Center: Upload files to Claude"
    url: https://support.claude.com/en/articles/8241126-uploading-files-to-claude
  - title: "OpenAI Help Center: Data controls in ChatGPT"
    url: https://help.openai.com/en/articles/7730893-data-controls-faq
  - title: "Anthropic Privacy Center: Is my data used for model training?"
    url: https://privacy.claude.com/en/articles/10023580-is-my-data-used-for-model-training
  - title: "Claude Help Center: Get started with custom connectors using remote MCP"
    url: https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp
  - title: "OpenAI Help Center: Connecting custom MCP servers in ChatGPT"
    url: https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt
faq:
  - q: "Does Oura's export need an active membership?"
    a: "No. Oura says the download from the Membership Hub is available to all Oura users, with or without an active membership. It can take up to 10 days to be ready."
  - q: "Does OpenValens sync an Oura ring over Bluetooth?"
    a: "No. As of December 2026, Oura rings are not on OpenValens's device list. Oura data reaches OpenValens through Apple Health or Health Connect, which needs a Gen2 ring or an active membership on Gen3 and later."
  - q: "Why are my sleep times huge numbers in the Oura file?"
    a: "Oura's export gives durations in seconds, not hours and minutes. Tell the AI app so, or divide by 3,600 to get hours."
---

There are two ways to give Claude or ChatGPT your Oura data. **Upload Oura's
export file to a chat:** request it in Oura's Membership Hub (it can take up
to 10 days), then attach the file and ask your question. That works for any
Oura user, on any plan of either app, but it is a one-off snapshot and you
share the whole file. **Or connect a record over MCP:** let Oura write to
Apple Health or Health Connect, let a personal health record such as
OpenValens read it, and connect that record to Claude or ChatGPT, so the app
reads only what you allow and sees new nights as they sync. This page gives
the steps for both and what each one shares. Checked on 19 December 2026.

## Option 1: upload Oura's export file

### Get the file

Oura's steps
([Oura Member Care](https://support.ouraring.com/hc/en-us/articles/360025441594)):

1. Log in to the **Membership Hub** with your Oura account.
2. Select **Export data**, then **Request your data**.
3. Wait for Oura's email. Oura says it can take up to 10 days.
4. Download the export from the Membership Hub.

It works with or without an active membership. Durations in the file are in
**seconds**: 24,030 seconds of sleep is 6 hours 40 minutes. The columns
follow Oura's API V2 data models.

### Upload it

| App     | Limits that matter for an Oura file (December 2026)                                                                                                               |
| ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ChatGPT | CSV files and spreadsheets up to about 50 MB. Free accounts can upload 3 files a day ([OpenAI](https://help.openai.com/en/articles/8555545-file-uploads-faq)).    |
| Claude  | Up to 20 files per chat; for CSV files Claude extracts the text ([Claude Help Center](https://support.claude.com/en/articles/8241126-uploading-files-to-claude)). |

Then ask questions about the data itself, for example: "Durations are in
seconds. Make a table of my average total sleep by month in 2026." The app's
answer is its own and can be wrong; check figures against the file.

### What you share

The whole file goes to the AI company, and its settings decide what happens
next:

- **ChatGPT:** on personal Free, Plus and Pro accounts, **Improve the model
  for everyone** is on by default. Turn it off under **Settings → Data
  controls**, or use a Temporary Chat, which isn't used for training and may
  be kept up to 30 days for safety
  ([OpenAI](https://help.openai.com/en/articles/7730893-data-controls-faq)).
- **Claude:** whether chats help train Claude depends on **Model
  Improvement** in your privacy settings; incognito chats are never used for
  that ([Anthropic](https://privacy.claude.com/en/articles/10023580-is-my-data-used-for-model-training)).

Open the file first and delete the rows or columns you don't want to share.

## Option 2: connect a record over MCP

Here the AI app doesn't get a file; it asks a server for your records, within
the permissions you gave it. With OpenValens, as of December 2026:

1. **Let Oura write to your phone.** In the Oura app: **Settings → Data
   sharing → Apple Health** on iPhone, or **Health Connect** on Android. Oura
   offers this for Gen2 rings, and for Gen3 and later with an active
   membership
   ([Apple Health](https://support.ouraring.com/hc/en-us/articles/360025438734-Apple-Health-Integration),
   [Health Connect](https://support.ouraring.com/hc/en-us/articles/10786105824531-Health-Connect-by-Android-Integration)).
2. **Let OpenValens read it.** In the OpenValens app, allow **Settings →
   Health data**. Of what Oura writes, OpenValens reads steps, heart rate,
   active energy, sleep, workouts and weight. On iPhone the first sync reads
   the whole history; on Android, the last 30 days.
3. **Connect the AI app.** Add OpenValens as a custom connector in
   [Claude](/ai-apps/claude) or a custom MCP server in
   [ChatGPT](/ai-apps/chatgpt), sign in, and choose what it may read.

What changes compared with a file:

- **You choose what it reads.** Your records are always included; nutrition,
  private body measurements, notes, custom trackers and the pain log are off
  unless you tick them. Cycle data and progress photos are never shared with
  any app. Revoke the connection under **Settings → Connected AI apps**.
- **It stays current.** New nights appear once your phone syncs.
- **It is not Oura's full data.** Readiness, Sleep and Activity scores and
  Oura's HRV don't reach OpenValens through either phone store. On a self-hosted
  OpenValens server, an Oura account connection with your own Oura developer
  app adds overnight HRV, resting heart rate, sleep and daily steps, and
  stores Oura's Readiness score.
- **Plans.** Claude offers custom connectors on its Free plan and up
  ([Claude Help Center](https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp)).
  OpenAI documents custom MCP servers for Business, Enterprise and Edu
  workspaces, on the web
  ([OpenAI](https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt)).
- **Once read, the AI app's terms apply** to what it received, as with a file.

OpenValens doesn't sync Oura rings over Bluetooth. If you want a ring with no
subscription that does, supported Colmi rings sync directly to the app: see
the [Colmi page](/devices/colmi-rings) and our
[Oura and WHOOP comparison](/compare/oura-whoop).

## Which to choose

- **One question about the past year:** upload the export.
- **Ongoing questions, alongside lab results or food:** a connected record.
- **You live in the EU or the UK:** ChatGPT's and Claude's own health
  integrations are US-only, so a file or an MCP connection are the two routes
  open to you. See
  [using ChatGPT or Claude with your health data in Europe](/learn/ai/chatgpt-claude-health-data-europe).
