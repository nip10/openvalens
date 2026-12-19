---
title: "Cycle tracking app privacy: what to check"
description: "What period and fertility apps hold, what EU, UK and US rules and regulators have said, and a checklist of what to look for in an app's policy."
updated: 2026-12-19
reviewed: OpenValens team
category: privacy
translationKey: cycle-app-privacy
related:
  - smartwatch-privacy
  - blood-tests-in-chatgpt
  - ai-health-data-europe
sources:
  - title: "Regulation (EU) 2016/679 (General Data Protection Regulation), Articles 4(15), 9, 15, 17 and 20"
    url: https://eur-lex.europa.eu/eli/reg/2016/679/oj
  - title: "ICO: What is special category data?"
    url: https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/lawful-basis/special-category-data/what-is-special-category-data/
  - title: "ICO: ICO to review period and fertility tracking apps (7 September 2023)"
    url: https://ico.org.uk/about-the-ico/media-centre/news-and-blogs/2023/09/ico-to-review-period-and-fertility-tracking-apps/
  - title: "ICO: ICO urges all app developers to prioritise privacy (8 February 2024)"
    url: https://ico.org.uk/about-the-ico/media-centre/news-and-blogs/2024/02/ico-urges-all-app-developers-to-prioritise-privacy/
  - title: "FTC: Developer of popular women's fertility-tracking app settles FTC allegations that it misled consumers about the disclosure of their health data (13 January 2021)"
    url: https://www.ftc.gov/news-events/news/press-releases/2021/01/developer-popular-womens-fertility-tracking-app-settles-ftc-allegations-it-misled-consumers-about
  - title: "FTC: FTC finalizes order with Flo Health (22 June 2021)"
    url: https://www.ftc.gov/news-events/news/press-releases/2021/06/ftc-finalizes-order-flo-health-fertility-tracking-app-shared-sensitive-health-data-facebook-google
  - title: "FTC: Ovulation tracking app Premom will be barred from sharing health data for advertising under proposed FTC order (17 May 2023)"
    url: https://www.ftc.gov/news-events/news/press-releases/2023/05/ovulation-tracking-app-premom-will-be-barred-sharing-health-data-advertising-under-proposed-ftc
  - title: "FTC: FTC finalizes changes to the Health Breach Notification Rule (26 April 2024)"
    url: https://www.ftc.gov/news-events/news/press-releases/2024/04/ftc-finalizes-changes-health-breach-notification-rule
  - title: "Supreme Court of the United States: Dobbs v. Jackson Women's Health Organization, No. 19-1392 (24 June 2022)"
    url: https://www.supremecourt.gov/opinions/21pdf/19-1392_6j37.pdf
  - title: "HHS: Protecting the Privacy and Security of Your Health Information When Using Your Personal Cell Phone or Tablet (29 June 2022)"
    url: https://www.hhs.gov/hipaa/for-professionals/privacy/guidance/cell-phone-hipaa/index.html
  - title: "HHS: HHS issues guidance to protect patient privacy in wake of Supreme Court decision on Roe (29 June 2022)"
    url: https://www.hhs.gov/about/news/2022/06/29/hhs-issues-guidance-to-protect-patient-privacy-in-wake-of-supreme-court-decision-on-roe.html
  - title: "Bloomberg Law: Meta illegally recorded women's menstrual data, jury finds (1 August 2025)"
    url: https://news.bloomberglaw.com/ip-law/meta-illegally-recorded-womens-menstrual-data-jury-finds
  - title: "Autoriteit Persoonsgegevens: Privacyrisico's door gebruik menstruatie-apps (4 August 2026, in Dutch)"
    url: https://www.autoriteitpersoonsgegevens.nl/actueel/ap-privacyrisicos-door-gebruik-menstruatie-apps
  - title: "Mozilla Foundation: Mozilla labels 18 of 25 popular period and pregnancy tracking tech with *Privacy Not Included warning (17 August 2022)"
    url: https://www.mozillafoundation.org/en/blog/in-post-roe-v-wade-era-mozilla-labels-18-of-25-popular-period-and-pregnancy-tracking-tech-with-privacy-not-included-warning/
  - title: "OpenValens: Cycle logging (documentation)"
    url: https://github.com/nip10/openvalens/blob/main/docs/cycle-logging.md
  - title: "OpenValens: Privacy policy"
    url: https://openvalens.com/privacy
faq:
  - q: "Is cycle data health data under the GDPR?"
    a: "Yes. The GDPR defines data concerning health as personal data about a person's physical or mental health that reveals information about their health status, and makes it a special category in Article 9. An app may process it only on one of the Article 9 grounds, usually your explicit consent."
  - q: "Are US period apps covered by the federal health privacy rules?"
    a: "Usually not. HHS says those rules generally don't cover data you enter into an app for your own use, unless the app comes from your doctor, hospital or insurer, or a business working for them. The FTC's Health Breach Notification Rule, updated in 2024, does cover many health apps."
  - q: "What did the FTC find about Flo?"
    a: "In 2021 the FTC alleged that Flo shared users' health information with outside analytics companies, including Facebook's and Google's, after promising to keep it private. The final order of 22 June 2021 requires Flo to get users' affirmative consent before sharing health information and to have an independent review of its privacy practices."
  - q: "How do I get a copy of my cycle data?"
    a: "In the EU and the UK, the GDPR gives you the right of access (Article 15) and, for data you gave on the basis of consent, the right to receive it in a structured, machine-readable format (Article 20). Look for an export button first; otherwise write to the privacy contact in the app's policy."
---

A cycle tracking app holds some of the most personal data on your phone:
period dates, symptoms, sexual activity, pregnancy tests and, in some apps,
temperature and fertility signs. In the EU and the UK this is health data,
a special category with extra rules. In the US, most of these apps sit
outside the federal health privacy rules, and regulators have acted against
apps that shared it. This page sets out what the rules and the regulators
say, as of December 2026, and a checklist for reading an app's policy. It
doesn't rank or judge any app.

## What a cycle app can hold

What an app holds depends on what you log and what it reads from your
phone or watch. Commonly:

- **Cycle data:** period start and end dates, flow, spotting.
- **Symptoms and moods:** pain, headaches, mood, sleep, energy.
- **Sexual and reproductive data:** sexual activity, contraception,
  pregnancy and ovulation tests, pregnancy and pregnancy loss.
- **Body signals:** basal body temperature, cervical fluid, and data a
  watch or ring adds, such as skin temperature and heart rate.
- **Account and device data:** email, age, location, the device's
  advertising identifier, and how you use the app.

The last group matters too: an app can share no cycle entries and still
send "this person opened a pregnancy app" to an analytics or advertising
partner.

## The rules in the EU and the UK

- **It is health data.** The GDPR defines "data concerning health" as
  personal data related to a person's physical or mental health "which
  reveal information about his or her health status" (Article 4(15)).
  Article 9 makes it, with data about a person's sex life, a special
  category whose processing is prohibited unless an exception applies; the
  one apps usually rely on is the person's **explicit consent** for
  specified purposes, Article 9(2)(a)
  ([GDPR](https://eur-lex.europa.eu/eli/reg/2016/679/oj)).
- **The UK GDPR says the same.** The UK regulator, the ICO, lists "data
  concerning health" among the special categories and notes that health data
  "can be about a person's past, current or future health status"
  ([ICO](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/lawful-basis/special-category-data/what-is-special-category-data/)).
- **You can get it and have it erased.** You have the right of access
  (Article 15), to erasure (Article 17, including when you withdraw
  consent), and to portability: your data "in a structured, commonly used
  and machine-readable format" (Article 20).

What regulators have said about these apps:

- **ICO review (UK).** In September 2023 the ICO announced a review of
  period and fertility apps, after a poll it commissioned found that
  transparency over how data is used (59%) and its security (57%) worried
  women more than cost (55%), and that 17% found baby or fertility adverts
  distressing ([ICO, 7 September 2023](https://ico.org.uk/about-the-ico/media-centre/news-and-blogs/2023/09/ico-to-review-period-and-fertility-tracking-apps/)).
  It reported in February 2024 that "no serious compliance issues or
  evidence of harms were identified in this review", and reminded all app
  developers to protect users' information
  ([ICO, 8 February 2024](https://ico.org.uk/about-the-ico/media-centre/news-and-blogs/2024/02/ico-urges-all-app-developers-to-prioritise-privacy/)).
- **Dutch regulator (Netherlands).** On 4 August 2026, the Autoriteit
  Persoonsgegevens called on people to be careful about sharing sensitive
  information in menstruation apps, said it concerns special category data,
  and did not rule out an investigation of these apps
  ([AP, in Dutch](https://www.autoriteitpersoonsgegevens.nl/actueel/ap-privacyrisicos-door-gebruik-menstruatie-apps)).

As of December 2026 we found no EU or UK enforcement decision against a
period app.

## The US context

- **Federal health privacy rules mostly don't apply.** HHS says those rules
  generally don't protect health information on your personal phone, and
  "in most cases" don't cover data you enter into an app for your own use,
  unless the app is provided by a covered entity (your doctor, hospital or
  insurer) or a business working for one
  ([HHS, 29 June 2022](https://www.hhs.gov/hipaa/for-professionals/privacy/guidance/cell-phone-hipaa/index.html)).
  HHS published that guidance five days after the Supreme Court's decision
  in [Dobbs v. Jackson Women's Health Organization](https://www.supremecourt.gov/opinions/21pdf/19-1392_6j37.pdf)
  (24 June 2022), saying it covers "what's protected – and what's not – when
  using period trackers and other health information apps"
  ([HHS press release](https://www.hhs.gov/about/news/2022/06/29/hhs-issues-guidance-to-protect-patient-privacy-in-wake-of-supreme-court-decision-on-roe.html)).
- **The FTC acts on broken promises and breaches.**
  - **Flo Health (2021).** The FTC alleged that the developer of a period
    and fertility app used by more than 100 million people shared users'
    health information with outside analytics firms, including Facebook's
    and Google's, "after promising that such information would be kept
    private" ([FTC, 13 January 2021](https://www.ftc.gov/news-events/news/press-releases/2021/01/developer-popular-womens-fertility-tracking-app-settles-ftc-allegations-it-misled-consumers-about)).
    The final order requires Flo to get "the affirmative consent of users"
    before sharing health information, to have an independent review of its
    privacy practices, and to ask third parties to destroy the data
    ([FTC, 22 June 2021](https://www.ftc.gov/news-events/news/press-releases/2021/06/ftc-finalizes-order-flo-health-fertility-tracking-app-shared-sensitive-health-data-facebook-google)).
  - **Premom (2023).** The developer, Easy Healthcare, agreed to a
    $100,000 civil penalty under the Health Breach Notification Rule, a
    further $100,000 to Connecticut, the District of Columbia and Oregon,
    and a permanent ban on sharing users' health data with third parties for
    advertising ([FTC, 17 May 2023](https://www.ftc.gov/news-events/news/press-releases/2023/05/ovulation-tracking-app-premom-will-be-barred-sharing-health-data-advertising-under-proposed-ftc)).
  - **The rule itself.** In April 2024 the FTC finalised changes that
    underscore the Health Breach Notification Rule's "application to health
    apps and similar technologies" outside the federal health privacy rules
    ([FTC, 26 April 2024](https://www.ftc.gov/news-events/news/press-releases/2024/04/ftc-finalizes-changes-health-breach-notification-rule)).
- **Courts.** In a class action by Flo users, a federal jury in San
  Francisco found on 1 August 2025 that Meta violated California privacy law
  by recording users' menstrual health data
  ([Bloomberg Law](https://news.bloomberglaw.com/ip-law/meta-illegally-recorded-womens-menstrual-data-jury-finds)).
  Meta said it disagreed with the outcome.

Independent reviews exist too: in August 2022, the Mozilla Foundation
labelled 18 of 25 period and pregnancy apps and wearables it reviewed with
its "Privacy Not Included" warning
([Mozilla](https://www.mozillafoundation.org/en/blog/in-post-roe-v-wade-era-mozilla-labels-18-of-25-popular-period-and-pregnancy-tracking-tech-with-privacy-not-included-warning/)).
Apps change their policies, so read the current one.

## A checklist: what to look for in a policy

Open the app's privacy policy and its settings, and look for these answers.
Each is a question the policy should answer in plain words.

| Check                     | What to look for                                                                                                                    |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Where it is stored        | On your phone only, or on the maker's servers too? In which country or region?                                                      |
| Account                   | Can you use it without an account, or in an anonymous or offline mode?                                                              |
| Consent for health data   | In the EU or the UK, a separate, explicit consent for health data, which you can withdraw.                                          |
| Advertising and analytics | Does the policy say whether health data, or the fact that you use the app, goes to advertising or analytics partners? Named or not? |
| Other uses                | Research, AI model training or "product improvement": opt-in, opt-out, or not said?                                                 |
| Who else can see it       | A partner-sharing feature, a family account, your employer's wellness plan: who can read what, and can you turn it off?             |
| Requests from authorities | Does the policy say how the company answers legal requests for user data, and does it publish a transparency report?                |
| Export                    | A button that gives you all your entries in a file you can open (CSV or JSON), not only a PDF summary.                              |
| Deletion                  | Can you delete your data and your account from the app? Does the policy give a time frame, and does it cover backups?               |
| Encryption                | Encrypted in transit and at rest, and is any of it end-to-end encrypted, so the company can't read it?                              |
| Data from other apps      | If it reads Apple Health or Health Connect, which types, and can you revoke that access in the phone's settings?                    |

If an answer isn't in the policy, you can ask: in the EU and the UK, the
right of access covers what the company holds about you and who it shared
it with (Article 15).

## How OpenValens handles cycle data

OpenValens has an optional cycle log, so we apply the checklist to
ourselves. As of December 2026, per the
[cycle logging documentation](https://github.com/nip10/openvalens/blob/main/docs/cycle-logging.md)
and the [privacy policy](/privacy):

- **Off until you turn it on,** with its own consent, separate from every
  other setting.
- **Only you can read it.** Cycle entries are member-private: the owner of
  your workspace, its other members and other workspaces get nothing.
- **Never sent to AI apps.** Cycle data is not available to connected AI
  apps such as Claude or ChatGPT, nor to the in-app Coach. It is also left
  out of clinical exports, email, Telegram and usage analytics.
- **No cycle dates in logs.** The server writes no audit entries or logs
  that carry cycle dates.
- **Export and deletion.** Your full data export (**Download everything**)
  includes your cycle entries. **Turn off and erase** deletes every period
  you logged or imported, in every workspace, and withdraws the consent in
  one step; deleting your account deletes them too.
- **Where it is stored.** On OpenValens Cloud, on servers in Germany, or on
  a server you run yourself.
- **Estimates are labelled as estimates.** The app shows past cycle
  lengths and a low-confidence estimate; it gives no ovulation, fertile
  window or "safe days".

OpenValens is not a contraception app, and its cycle log is not meant for
planning or avoiding a pregnancy. To see how watch makers compare on the
same questions, see [smartwatch privacy compared by
brand](/learn/privacy/smartwatch-privacy-by-brand).
