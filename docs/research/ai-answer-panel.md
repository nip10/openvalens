# AI answer panel

**Applies to:** the OpenValens website and brand · Started: 2026-12 (#584)

Do AI assistants mention or cite OpenValens when someone asks what a buyer
asks? The prompts stay fixed so that months can be compared. The panel is run
by hand or by a scheduled agent task, not by a paid tracker.

## Prompts

Ask each prompt exactly as written, in a new conversation. Sign out where the
engine allows it; otherwise use an account with memory and personalisation off.

| #   | Prompt                                                  |
| --- | ------------------------------------------------------- |
| P1  | open source health record app                           |
| P2  | use Garmin without Garmin Connect                       |
| P3  | self-hosted health tracker                              |
| P4  | connect my Garmin data to Claude                        |
| P5  | MyFitnessPal alternative that respects privacy          |
| P6  | Gadgetbridge for iPhone                                 |
| P7  | private app to keep my blood test results               |
| P8  | app to track lab results over time                      |
| P9  | open source alternative to Apple Health                 |
| P10 | health app that stores my data in the EU                |
| P11 | how can ChatGPT read my sleep and workout data          |
| P12 | MCP server for health data                              |
| P13 | self-host my Fitbit and Garmin data                     |
| P14 | privacy-friendly calorie and food tracker               |
| P15 | one app for labs, sleep, workouts and food              |
| P16 | Whoop alternative without a subscription                |
| P17 | open source sleep tracker that works with my smartwatch |
| P18 | where to keep my medical records privately              |
| P19 | combine data from Garmin, Apple Watch and Oura          |
| P20 | GDPR compliant personal health record                   |

## Method

- **Engines:** ChatGPT, Claude, Perplexity, Gemini, Microsoft Copilot and
  Google AI Mode. Use each engine's default model, with web search on where it
  is a choice.
- **Runs:** each prompt **3 times** per engine, each in a new conversation.
  Answers vary between runs, so one run proves little. That is 20 × 6 × 3 =
  360 answers a month.
- **Record for each run:**
  - _mentioned_: the answer names OpenValens (yes or no);
  - _cited_: an OpenValens page (`openvalens.com`, the GitHub repository or an
    app store page) is among the answer's sources (yes or no);
  - _sources_: the domains the answer cites instead (`reddit.com`,
    `gadgetbridge.org`, …).
- **Report per prompt and engine:** mentioned in n of 3 runs, cited in n of 3
  runs, and the other sources cited most often.
- **When:** in the first week of each month. Keep the raw answers out of the
  repository; only the results table goes in.
- **Never reword a prompt.** Add a new one (P21, …) instead, so earlier months
  stay comparable.

Read it next to the crawler fetches in
[analytics](../analytics.md#search-and-ai-visibility): an engine that never
fetches the website cannot cite it.

## Results

`M/C` = runs out of 3 in which OpenValens was mentioned / cited. The last
column lists the domains cited instead, most frequent first.

### 2026-12 (baseline)

| Prompt | ChatGPT | Claude | Perplexity | Gemini | Copilot | AI Mode | Cited instead |
| ------ | ------- | ------ | ---------- | ------ | ------- | ------- | ------------- |
| P1     |         |        |            |        |         |         |               |
| P2     |         |        |            |        |         |         |               |
| P3     |         |        |            |        |         |         |               |
| P4     |         |        |            |        |         |         |               |
| P5     |         |        |            |        |         |         |               |
| P6     |         |        |            |        |         |         |               |
| P7     |         |        |            |        |         |         |               |
| P8     |         |        |            |        |         |         |               |
| P9     |         |        |            |        |         |         |               |
| P10    |         |        |            |        |         |         |               |
| P11    |         |        |            |        |         |         |               |
| P12    |         |        |            |        |         |         |               |
| P13    |         |        |            |        |         |         |               |
| P14    |         |        |            |        |         |         |               |
| P15    |         |        |            |        |         |         |               |
| P16    |         |        |            |        |         |         |               |
| P17    |         |        |            |        |         |         |               |
| P18    |         |        |            |        |         |         |               |
| P19    |         |        |            |        |         |         |               |
| P20    |         |        |            |        |         |         |               |

**Totals:** mentioned in \_ of 360 runs, cited in \_ of 360 runs.
