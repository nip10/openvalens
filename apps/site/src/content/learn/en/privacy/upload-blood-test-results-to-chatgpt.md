---
title: "Is it safe to upload your blood test results to ChatGPT?"
description: "What OpenAI's settings and terms say about lab reports you upload: training, retention, EU and US rules, and five steps that limit what you share."
updated: 2026-12-19
reviewed: OpenValens team
category: privacy
translationKey: blood-tests-in-chatgpt
related:
  - lab-report-via-ai
  - ai-health-data-europe
  - reference-ranges
  - oura-to-ai
sources:
  - title: "OpenAI Help Center: Data controls in ChatGPT"
    url: https://help.openai.com/en/articles/7730893-data-controls-faq
  - title: "OpenAI Help Center: Temporary chat in ChatGPT"
    url: https://help.openai.com/en/articles/8914046-temporary-chat-faq
  - title: "OpenAI Help Center: Chat and file retention in ChatGPT"
    url: https://help.openai.com/en/articles/8983778-chat-and-file-retention-policies-in-chatgpt
  - title: "OpenAI Help Center: Health in ChatGPT"
    url: https://help.openai.com/en/articles/20001036-health-in-chatgpt
  - title: "OpenAI: Launching Health in ChatGPT (23 July 2026)"
    url: https://openai.com/index/health-in-chatgpt/
  - title: "OpenAI: EU Privacy Policy (updated 24 August 2026)"
    url: https://openai.com/policies/eu-privacy-policy/
  - title: "Regulation (EU) 2016/679 (General Data Protection Regulation), Articles 4(15) and 9"
    url: https://eur-lex.europa.eu/eli/reg/2016/679/oj
  - title: "HHS: Covered Entities and Business Associates"
    url: https://www.hhs.gov/hipaa/for-professionals/covered-entities/index.html
  - title: "Anthropic Privacy Center: Is my data used for model training?"
    url: https://privacy.claude.com/en/articles/10023580-is-my-data-used-for-model-training
faq:
  - q: "Does OpenAI train on the lab reports I upload?"
    a: "It can, on personal accounts. On personal Free, Plus and Pro accounts, the setting Improve the model for everyone is on by default, and it covers the content you share. Turn it off under Settings, then Data controls, or use a Temporary Chat. OpenAI doesn't train on Business, Enterprise or Edu workspaces by default."
  - q: "Is a Temporary Chat deleted straight away?"
    a: "No. OpenAI says it may keep a copy of a temporary chat for up to 30 days for safety purposes. It isn't used to train models, doesn't appear in your history and doesn't create memories."
  - q: "Is ChatGPT Health available in Europe?"
    a: "No. As of December 2026, OpenAI lists Health in ChatGPT for eligible users in the US only. In the EU and the UK, a lab report you upload goes into an ordinary chat, under your normal data controls."
---

Uploading a lab report to ChatGPT is common, and whether it is safe for you
depends on two things you control: **what is in the file**, and **which
settings the chat runs under**. As of December 2026, on personal Free, Plus
and Pro accounts, OpenAI may use what you share to train its models unless
you turn **Improve the model for everyone** off; chats and files stay until
you delete them; and a report carries your name, date of birth and patient
numbers unless you remove them. So: remove the identifiers, turn training off
or use a Temporary Chat, and delete the chat when you're done. This page sets
out what OpenAI's help pages say, the legal context in the EU and the US, and
five practical steps, without telling you not to do it.

## What OpenAI's pages say, as of December 2026

| Question                          | Answer                                                                                                                                                                                                                                                                                                                                     |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Is my upload used for training?   | On personal Free, Plus and Pro accounts, "data sharing is enabled by default". Turn **Improve the model for everyone** off under **Settings → Data controls**. Business, Enterprise and Edu workspaces aren't used for training ([OpenAI](https://help.openai.com/en/articles/7730893-data-controls-faq)).                                 |
| Does opting out cover everything? | Not feedback: rating a reply with thumbs up or down may let the whole conversation be used for training, even if you opted out.                                                                                                                                                                                                            |
| How long is it kept?              | Until you delete it. A deleted chat is scheduled for permanent deletion within 30 days, unless OpenAI must keep it longer for security or legal obligations. Files saved to your Library stay unless you choose **Also delete files** ([OpenAI](https://help.openai.com/en/articles/8983778-chat-and-file-retention-policies-in-chatgpt)). |
| And a Temporary Chat?             | Not used for training, not in your history, no new memories; OpenAI may keep a copy for up to 30 days for safety ([OpenAI](https://help.openai.com/en/articles/8914046-temporary-chat-faq)).                                                                                                                                               |

### The ChatGPT Health gap in Europe

OpenAI's Health feature, launched in the US on
[23 July 2026](https://openai.com/index/health-in-chatgpt/), connects medical
records, Apple Health and Health Connect, and OpenAI says the data synced
through it "is not used to train our foundation models"
([OpenAI](https://help.openai.com/en/articles/20001036-health-in-chatgpt)).
It is available to eligible users in the US only. In the EU and the UK there
is no Health space: a lab report you upload goes into an ordinary chat, and
the general settings above are what apply. Conversations about Health data
follow your model-improvement setting even in the US.

## The legal context

- **In the EU.** The GDPR counts data concerning health as a special category
  of personal data, which may only be processed under the conditions in
  Article 9, such as explicit consent
  ([GDPR](https://eur-lex.europa.eu/eli/reg/2016/679/oj)). For users in the
  EEA and Switzerland, OpenAI's EU privacy policy names **OpenAI Ireland
  Limited** as the controller, says you can choose whether your content is
  used to train its models, and lists your right to object to processing
  based on legitimate interests
  ([OpenAI](https://openai.com/policies/eu-privacy-policy/)). You also keep
  the right to ask for a copy of your data or its deletion.
- **In the US.** The Health Insurance Portability and Accountability Act's
  rules apply to health care providers, health plans and clearinghouses, and
  their business associates. HHS says an organisation that doesn't meet those
  definitions doesn't have to comply with them
  ([HHS](https://www.hhs.gov/hipaa/for-professionals/covered-entities/index.html)).
  A report you upload to a consumer chat app yourself is covered by that
  app's own terms and privacy policy, not by the rules your lab follows.

## Five steps before you upload

1. **Remove what identifies you.** Name, date of birth, address, patient or
   record number, national health number (such as an NHS or SNS number),
   the requesting doctor and any barcode or QR code. A black box drawn over a
   PDF can leave the text underneath, so crop a screenshot to the results
   table, or type the values instead.
2. **Turn training off, or use a Temporary Chat.** **Settings → Data controls
   → Improve the model for everyone.** A Temporary Chat is also kept out of
   your history and memory.
3. **Skip the feedback buttons** on that conversation if you have opted out.
4. **Ask about the numbers, not for a verdict.** For example: "Put these
   results in a table with the reference range the lab printed, and list
   which values are outside it." The range your lab printed is the one that
   applies ([why ranges differ](/learn/labs/reference-range-vs-optimal-range)).
   What ChatGPT says is its own answer. It is not medical advice and can be
   wrong. Take your questions to your doctor.
5. **Delete the chat and the file afterwards**, with **Also delete files**,
   if you don't want them kept.

The same thinking applies to Claude: whether chats are used to train depends
on the **Model Improvement** privacy setting, and incognito chats are never
used for that
([Anthropic](https://privacy.claude.com/en/articles/10023580-is-my-data-used-for-model-training)).

## The alternative: a connected record

Instead of uploading the report, you can keep your results in a personal
health record and let the AI app read them through a connection you approve.
With OpenValens, your lab results sit in your record on OpenValens Cloud in
the EU or on your own server, and Claude or ChatGPT can read them over MCP:

- you choose what each connection may read, and it gets the values it asks
  for rather than the scanned report with your address and patient numbers;
- cycle data and progress photos are never shared with any app;
- you can revoke the connection at any time under **Settings → Connected AI
  apps**.

It doesn't change the AI company's rules: once the app has read your
results, its terms and your training settings apply to them, as with an
upload. How to set it up is in
[using ChatGPT or Claude with your health data in Europe](/learn/ai/chatgpt-claude-health-data-europe).
