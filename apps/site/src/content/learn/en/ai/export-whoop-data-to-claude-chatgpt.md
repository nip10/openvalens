---
title: "How to export your WHOOP data to Claude or ChatGPT"
description: "Upload WHOOP's CSV export to Claude or ChatGPT, or connect a record over MCP. The steps, what WHOOP's files hold, and what each route shares."
updated: 2026-12-19
reviewed: OpenValens team
category: ai
translationKey: whoop-to-ai
related:
  - oura-to-ai
  - ai-health-data-europe
  - blood-tests-in-chatgpt
sources:
  - title: "WHOOP: Data Export and New App Integrations for Members (16 November 2026)"
    url: https://www.whoop.com/us/en/thelocker/access-your-whoop-data-with-new-integrations-data-export-options/
  - title: "OpenAI Help Center: Uploading files, audio, and videos to ChatGPT"
    url: https://help.openai.com/en/articles/8555545-file-uploads-faq
  - title: "Claude Help Center: Upload files to Claude"
    url: https://support.claude.com/en/articles/8241126-uploading-files-to-claude
  - title: "OpenAI Help Center: Temporary chat in ChatGPT"
    url: https://help.openai.com/en/articles/8914046-temporary-chat-faq
  - title: "Anthropic Privacy Center: Is my data used for model training?"
    url: https://privacy.claude.com/en/articles/10023580-is-my-data-used-for-model-training
  - title: "Claude Help Center: Get started with custom connectors using remote MCP"
    url: https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp
  - title: "OpenAI Help Center: Connecting custom MCP servers in ChatGPT"
    url: https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt
faq:
  - q: "How long does WHOOP's data export take?"
    a: "WHOOP says the export usually arrives by email within a few minutes, and can take up to 24 hours for a large date range or your whole history."
  - q: "Why don't my WHOOP days match calendar days?"
    a: "WHOOP groups its export by physiological cycle, from one sleep to the next, not by calendar day. Tell the AI app so before you ask about a date."
  - q: "Does WHOOP send HRV or Recovery to Apple Health?"
    a: "No. WHOOP says it doesn't send HRV to Apple Health, because Apple Health stores HRV as SDNN and WHOOP calculates RMSSD, and Recovery and Strain scores aren't on the list it sends. Both are in the CSV export."
---

To use your WHOOP data in Claude or ChatGPT, you can **upload WHOOP's CSV
export**: in the WHOOP app, open the menu, choose **Data Export**, pick a date
range, and attach the CSV files WHOOP emails you to a chat. It is the only
route that carries Recovery, Strain and HRV, but it is a snapshot, and the AI
company gets every row you upload. The other route is to **connect a record
over MCP**: let WHOOP write to Apple Health or Health Connect, let a record
such as OpenValens read it, and connect that record to the AI app, which then
reads only what you allow. This page gives both, with what WHOOP's files hold
and what each route shares. Checked on 19 December 2026.

## Option 1: upload WHOOP's CSV export

### Get the files

WHOOP's steps, from its
[16 November 2026 article](https://www.whoop.com/us/en/thelocker/access-your-whoop-data-with-new-integrations-data-export-options/):

1. Open the WHOOP app and tap the menu icon in the bottom right.
2. Scroll down and select **Data Export**.
3. Choose the date range, then tap **Export**.
4. Download the CSV files from the email. WHOOP says it usually arrives
   within minutes, and can take up to 24 hours for your whole history.

Leaving WHOOP? Choose your entire history and download the files before your
membership ends, as WHOOP advises.

### What the files hold

- Several CSV files: **physiological cycles** (with HRV and Recovery scores),
  **sleeps**, **workouts** and **Journal entries**.
- Daily scores, resting heart rate, HRV, respiratory rate and sleep stage
  details.
- Rows are grouped by physiological cycle, from one sleep to the next, not by
  calendar day.

Your Journal entries are the answers you logged about your days. If you don't
want to share them, leave that file out.

### Upload and ask

ChatGPT takes CSV files up to about 50 MB, with 3 uploads a day on a Free
account ([OpenAI](https://help.openai.com/en/articles/8555545-file-uploads-faq)).
Claude takes up to 20 files per chat
([Claude Help Center](https://support.claude.com/en/articles/8241126-uploading-files-to-claude)),
so the cycles, sleeps and workouts files fit in one conversation. Start by
telling the app how the files work: "These are WHOOP exports. Each row is a
physiological cycle, from one sleep to the next. List my weekly average
resting heart rate for the last 12 weeks." The answer is the app's own and
can be wrong.

### What you share

The files go to the AI company. In ChatGPT, a **Temporary Chat** isn't used to
train models and may be kept up to 30 days for safety
([OpenAI](https://help.openai.com/en/articles/8914046-temporary-chat-faq));
otherwise your **Improve the model for everyone** setting applies. In Claude,
your **Model Improvement** setting applies, and incognito chats are never used
for training
([Anthropic](https://privacy.claude.com/en/articles/10023580-is-my-data-used-for-model-training)).

## Option 2: connect a record over MCP

What WHOOP sends to your phone, per WHOOP:

| Store                    | WHOOP sends                                                                                                               | Not sent                          |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------- | --------------------------------- |
| Apple Health (iPhone)    | Workouts, active energy, heart rate, sleep, resting heart rate, respiratory rate, blood oxygen; steps if you turn them on | HRV, Recovery and Strain scores   |
| Health Connect (Android) | Exercise, calories, steps, sleep, resting heart rate, respiratory rate, blood oxygen                                      | WHOOP Age, Pace of Aging, VO2 Max |

With OpenValens, as of December 2026:

1. In the WHOOP app, turn on the Apple Health or Health Connect integration
   under **Integrations**.
2. In the OpenValens app, allow **Settings → Health data**. Of what WHOOP
   sends, it reads steps, sleep and workouts, plus heart rate and active
   energy on iPhone.
3. Connect [Claude](/ai-apps/claude) or [ChatGPT](/ai-apps/chatgpt) to
   OpenValens and choose what it may read. Claude offers custom connectors
   from its Free plan up
   ([Claude Help Center](https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp));
   OpenAI documents custom MCP servers for Business, Enterprise and Edu
   workspaces on the web
   ([OpenAI](https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt)).

The connection never shares cycle data or progress photos, leaves nutrition,
notes and other extras off unless you tick them, and can be revoked under
**Settings → Connected AI apps**. What the app already read stays under its
own terms.

For Recovery and HRV without a file: on a self-hosted OpenValens server, a
WHOOP account connection with your own WHOOP developer app brings in overnight
HRV, resting heart rate and sleep, and stores the Recovery score. WHOOP's
straps don't sync to OpenValens over Bluetooth.

## Which to choose

| You want                                               | Route                                                                                        |
| ------------------------------------------------------ | -------------------------------------------------------------------------------------------- |
| Recovery, Strain and HRV in the answer                 | Upload the CSV export                                                                        |
| Questions that mix WHOOP data with lab results or food | Connect a record                                                                             |
| To keep the AI app away from your Journal              | Connect a record, or leave the Journal file out                                              |
| An option in the EU or the UK                          | Either: see [AI apps and health data in Europe](/learn/ai/chatgpt-claude-health-data-europe) |
