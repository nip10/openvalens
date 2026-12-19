---
title: "Using ChatGPT or Claude with your health data in Europe"
description: "ChatGPT Health and Claude's health integrations are US-only. How people in the EU and the UK can still let an AI app read their records, with consent."
updated: 2026-12-19
reviewed: OpenValens team
category: ai
translationKey: ai-health-data-europe
related:
  - reference-ranges
  - blood-tests-in-chatgpt
  - oura-to-ai
  - garmin-to-chatgpt
sources:
  - title: "OpenAI Help Center: Health in ChatGPT"
    url: https://help.openai.com/en/articles/20001036-health-in-chatgpt
  - title: "OpenAI: Introducing ChatGPT Health (7 January 2026)"
    url: https://openai.com/index/introducing-chatgpt-health/
  - title: "OpenAI: Launching Health in ChatGPT (23 July 2026)"
    url: https://openai.com/index/health-in-chatgpt/
  - title: "Notebookcheck: ChatGPT now reads health data, just not in Germany (24 July 2026)"
    url: https://www.notebookcheck.net/ChatGPT-now-reads-health-data-just-not-in-Germany.1350736.0.html
  - title: "Anthropic: Advancing Claude in healthcare and the life sciences (11 January 2026)"
    url: https://www.anthropic.com/news/healthcare-life-sciences
  - title: "Claude Help Center: Use Claude with iOS apps"
    url: https://support.claude.com/en/articles/11869619-use-claude-with-ios-apps
  - title: "Claude Help Center: Use Claude with Android apps"
    url: https://support.claude.com/en/articles/11869629-use-claude-with-android-apps
  - title: "Claude Help Center: Get started with custom connectors using remote MCP"
    url: https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp
  - title: "OpenAI Help Center: Connecting custom MCP servers in ChatGPT"
    url: https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt
faq:
  - q: "Is ChatGPT Health available in the EU or the UK?"
    a: "No. As of December 2026, OpenAI's help center lists Health in ChatGPT for eligible users in the US only. OpenAI left the EEA, Switzerland and the UK out when it announced the feature in January 2026."
  - q: "Can Claude read my Apple Health data in Europe?"
    a: "Not through Claude's own Apple Health integration, which Anthropic offers in the US only. If your iPhone syncs Apple Health into OpenValens, Claude can read those records through an OpenValens connector, in the EU and the UK too."
  - q: "Does OpenValens share my cycle data or photos with the AI app?"
    a: "No. Cycle data and progress photos are never shared with any connected app."
---

In 2026 both OpenAI and Anthropic launched ways to bring your health data into
their chat apps: Apple Health, Health Connect on Android, medical records and
lab results. Neither is available in the European Union, Switzerland or the
United Kingdom. This page sets out what each offers, where, and what people in
Europe can use instead. Availability was checked on the date above; both
companies change it often, so their help pages, linked below, have the last
word.

## ChatGPT Health: US only

OpenAI announced ChatGPT Health on
[7 January 2026](https://openai.com/index/introducing-chatgpt-health/), for
users outside the European Economic Area, Switzerland and the United Kingdom.
It said then that medical record integrations and some apps are available in
the US only, and that connecting Apple Health requires iOS.

On [23 July 2026](https://openai.com/index/health-in-chatgpt/) OpenAI began
rolling out Health in ChatGPT to logged-in users aged 18 and over in the US.
Its [help center](https://help.openai.com/en/articles/20001036-health-in-chatgpt)
now lists Health for eligible Free, Go, Plus and Pro users in the US, with
medical records from US hospital systems and provider portals. A
[Notebookcheck report](https://www.notebookcheck.net/ChatGPT-now-reads-health-data-just-not-in-Germany.1350736.0.html)
from the July launch confirms the feature is not available in Germany, the
rest of the EEA, Switzerland or the UK.

## Claude's health integrations: US only, in beta

Anthropic announced its health features on
[11 January 2026](https://www.anthropic.com/news/healthcare-life-sciences): in
the US, Claude Pro and Max subscribers can give Claude access to their lab
results and health records, with connectors from HealthEx and Function, and
with Apple Health and Health Connect.

Claude's help pages still say so. On iPhone, health features
["are currently in beta, require a Pro, Max, or Ultra plan, and are available
in the US only"](https://support.claude.com/en/articles/11869619-use-claude-with-ios-apps).
On Android, the Health Connect integration is in beta on the same plans,
limited to users in the US and Android 14 or later
([Claude Help Center](https://support.claude.com/en/articles/11869629-use-claude-with-android-apps)).

## What works in the EU and the UK: a connector to your own record

Both apps can also use **custom connectors**, which speak the Model Context
Protocol (MCP). Neither company's help page limits these by country:

- **Claude** offers custom connectors on its Free, Pro, Max, Ultra, Team and
  Enterprise plans; a Free account can add one
  ([Claude Help Center](https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp)).
- **ChatGPT** adds custom MCP servers on the web. OpenAI documents this for
  Business, Enterprise and Edu workspaces, and its answer to "Are there geo
  restrictions?" is "No"
  ([OpenAI Help Center](https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt)).
  Whether your plan allows it depends on the plan and your workspace admin.

OpenValens has an MCP server, so either app can read your OpenValens records
once you connect it. OpenValens Cloud is hosted in the EU, or you can run the
server yourself. The OpenValens iPhone and Android apps sync Apple Health or
Health Connect and supported watches into your record, so the AI app sees that
data through OpenValens, without the US-only integrations.

What you control, as the [AI apps page](/ai-apps) sets out:

- **Consent for each connection.** You choose what each app can read when you
  connect it. Your records (labs, sleep, workouts, steps, vitals, weight) are
  always included; nutrition, private body measurements, notes, custom
  trackers and your pain log are off unless you tick them. Nothing connects
  until you tick "I want to send this health data to …" yourself.
- **Never shared.** Cycle data and progress photos are never shared with any
  app.
- **Revoke at any time.** Settings → Connected AI apps shows every connection
  and its recent activity. Revoking stops new reads at once; what the app
  already read stays with it.
- **The AI app's own terms apply.** Once it has your data, its terms and
  privacy policy decide what it keeps, and may let it store your data or use
  it to train models.

What the AI app says about your records is its own answer. It is not medical
advice and can be wrong.

## How to set it up

1. Start with [OpenValens Cloud](/#pricing) or your own server, and let the
   phone app sync your health store or watch.
2. Follow the guide for your AI app: [Claude](/ai-apps/claude) or
   [ChatGPT](/ai-apps/chatgpt).
3. Or follow a guide from your device:
   [Apple Health data in Claude](/ai-apps/guides/apple-health-claude) or
   [Health Connect data in Claude on Android](/ai-apps/guides/health-connect-claude).
