<!-- Published at https://openvalens.com/privacy from apps/site/src/pages/privacy.astro, which is the
source of truth. Change the page first, then regenerate this copy. The company's
NIPC is still to be added to section 1. -->

# Privacy policy

Version 2026-12-27 · Applies from 27 December 2026

This policy explains what personal data OpenValens collects, why, on what legal basis, where it is kept, for how long, who else receives it, and your rights. It covers:

- **OpenValens Cloud**, the hosted service at `app.openvalens.com`, on the web and in the mobile apps;
- **the OpenValens mobile apps** for iOS and Android;
- **this website**, `openvalens.com`.

**It does not cover self-hosted servers.** The app can connect to a server you or someone else runs instead of Cloud. See section 13.

## 1. Who is responsible

The controller for Cloud, the apps (when connected to Cloud) and this website is Radix Catch, Lda., a company registered in Portugal. Write to us at hello@openvalens.com for privacy requests and for support.

## 2. The short version

- Your health records are stored in the EU, in Germany. They are not sold, not used for advertising and not shared with anyone you have not chosen to share them with.
- No advertising, no advertising SDKs, and no cookies beyond the ones that keep you signed in. Cloud counts a few general events, such as signing up or using the app on a given day; it is on unless you turn it off in Settings, and never includes health data. This website counts page views without cookies.
- We process your health data on the basis of your **explicit consent**, which you give at sign-up and can withdraw.
- Optional features that send data elsewhere (the AI assistant, meal-photo drafts and lab report scans, connected AI apps, push notifications, Google or Apple sign-in, phone health data) only do so when you turn them on. Usage analytics is the exception: it is on until you turn it off.
- You can export your data and delete your account at any time, also after your subscription ends.

## 3. What we collect

**Account and sign-in data.** Your email address; your name if you add one (or Apple shares it the first time you sign in with Apple); your language; your sign-in methods (for Google or Apple, the provider's stable account id and encrypted tokens, never your password for those services); your sessions (with the IP address and browser or device type that opened them); the versions of our terms, this policy and the health-data consent you accepted, and when.

**Health and wellness data (special category data).** Whatever you choose to record, which can include: weight and body composition, body scans (DEXA), body measurements, laboratory results, vital signs (for example heart rate, blood pressure, heart-rate variability), sleep, activity and workouts, nutrition and water, supplements and medications, menstrual cycle, pain, goals, custom trackers you create (for example meditation minutes or a mood scale), clinical records and notes, preventive-care answers (which can include smoking history, pregnancy and **family medical history, which is data about your relatives**), your wellness profile, private progress photos, and the scores and insights the app calculates from all of this. Health data is a special category of personal data under Article 9 GDPR.

**Phone health data.** If you allow it, the mobile app reads from **Apple Health** (iOS) or **Health Connect** (Android): steps, heart rate, resting heart rate, heart-rate variability, blood oxygen (SpO₂), respiratory rate, sleep, weight, body fat, active energy, distance and workouts. Heart-rate variability is read as Apple Health stores it (SDNN) on iOS and as Health Connect stores it (RMSSD) on Android; the two are kept separate and never converted. If you link a custom tracker to Apple Health or Health Connect, it also reads your mindfulness sessions (Mindful Minutes in Apple Health, mindfulness sessions in Health Connect) and, on iOS 18 or later, your daily moods from State of Mind in Apple Health; each one is saved as an entry in that tracker and is part of your record like any other entry, including for export and deletion. It asks for these only when you link a tracker, and stops reading them when you unlink it. It only reads; it never writes to Apple Health or Health Connect. You choose each permission in the system's own screen and can revoke it there. This data reaches another app only if you connect one yourself (section 7).

**AI assistant.** If you use the assistant, your messages and its replies, and counts of how much you used it each month (tokens, estimated cost, number of calls; never the content). Meal-photo drafts and lab report scans are counted in the same way.

**Connected AI apps.** If you connect an AI app (section 7): each connection, with the app's name, the permissions you chose, the version of the consent you gave and when, and when it was last used or revoked; for a personal key, and for the sign-in tokens of an app that signs in, only a digest, never the key or token itself. A usage record of each call (which tool, when, whether it worked and how many rows it returned; never what the app asked or what it received). The entries an app adds and the drafts waiting for your review, each marked with the app that wrote it.

**Billing data.** For a workspace owner: plan, subscription status, trial and period dates, the Stripe customer and subscription ids, and the versions of the checkout acknowledgements you accepted. Stripe itself collects your payment card, billing address and the email for receipts.

**Devices and notifications.** If you turn on push notifications, a push token for each phone. Your notification preferences and a history of what was sent (when and on which channel, not the content).

**Workspace sharing.** The workspaces you belong to, your role, invitations you sent or received (with the invitee's email), and an access log of who viewed or changed records in a workspace.

**Technical and security data.** Server and proxy logs (IP address, time, request path without query values, response status, a request id), security events (for example a sign-in or a deletion, recorded with ids only), rate-limiting counters, and browser security-policy reports reduced to host and path. Logs never contain health values.

**Error reports.** If the server, web app or mobile app crashes, a report with the error type, the code location (file, function, line), the release, and the runtime and operating system name and version. Error messages, URLs, request data, user, device and session details are removed before sending (section 7).

**Support.** What you write to us and our replies.

**Usage analytics.** Unless you turn off **Settings › Share usage analytics**: that you signed up, finished setting up, used OpenValens on a given day, opened the analytics setting or started a subscription, when, whether it was on the web, iPhone or Android, and a scrambled id made from your account. If you change the setting, your choice (section 7).

**Visits to this website.** The pages viewed and the sign-up, demo and app store links clicked, the site you came from, campaign tags in the link, and your browser, operating system, device type, language and time zone (section 7).

**What we do not collect.** No advertising identifiers, no location, no contacts, no microphone. The app uses the camera only while you scan a food barcode, take a meal photo or take a photo of a lab report. A barcode scan keeps no image. A meal photo or a photo of a lab report (on the web, also a photo you pick) is sent once for an AI draft and is not stored (section 7).

## 4. Why we use it and on what legal basis

| Purpose                                                                                                                                         | Data                                                                                              | Legal basis (GDPR)                                                                                                                                                                           |
| ----------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Storing, organising and showing your health records, calculating scores and insights, syncing phone health data, sharing with people you invite | Health and wellness data, phone health data                                                       | **Explicit consent**, Art. 9(2)(a) and Art. 6(1)(a).                                                                                                                                         |
| AI assistant, meal-photo drafts and lab report scans                                                                                            | Your messages and the records the assistant uses to answer; the meal photo or lab report you send | **Explicit consent**, Art. 9(2)(a), given separately when you turn on AI processing.                                                                                                         |
| Connected AI apps                                                                                                                               | The records the connection's permissions allow and the entries the app adds                       | **Explicit consent**, Art. 9(2)(a), given separately for each connection.                                                                                                                    |
| Opt-in insight emails and push notifications                                                                                                    | Insight text (email), generic text (push), contact details, push token                            | Consent, Art. 6(1)(a) (and 9(2)(a) where the content is health data).                                                                                                                        |
| Usage analytics in Cloud and on this website, to learn how many people find, use and keep using OpenValens, and improve it                      | The usage events and website visits described in section 3. Never health data                     | Legitimate interest, Art. 6(1)(f). You can object at any time: in Cloud by turning it off in Settings, on this website by turning on Do Not Track or Global Privacy Control in your browser. |
| Your account, sign-in, the subscription, billing emails, support                                                                                | Account, billing and support data                                                                 | Performance of the contract, Art. 6(1)(b).                                                                                                                                                   |
| Invoices and tax records                                                                                                                        | Billing data held by Stripe                                                                       | Legal obligation, Art. 6(1)(c) (Portuguese tax and accounting law).                                                                                                                          |
| Security, preventing abuse, investigating incidents, error reports, keeping backups                                                             | Technical, security and error data; backups of all data                                           | Legitimate interest, Art. 6(1)(f): keeping the service and your data safe.                                                                                                                   |
| Proving consent and honouring deletions after a restore                                                                                         | Consent records, erasure records (ids and row counts)                                             | Legal obligation, Art. 6(1)(c) (Art. 7(1) and Art. 17 GDPR).                                                                                                                                 |

**Explicit consent to health data.** When you create a Cloud account, and again when this consent changes, you give your explicit consent to us processing your health data to provide the service. Because keeping your health records is what Cloud does, we cannot provide Cloud without it. You can withdraw it at any time by writing to hello@openvalens.com or by deleting your account; withdrawal does not affect processing before it. When you withdraw, we stop processing your health data except to let you export it, and delete it as described in section 8.

We do not use your data for automated decisions with legal or similarly significant effects, and we do not build advertising profiles.

## 5. Where your data is stored

Cloud runs on servers of **netcup GmbH** in Nuremberg, Germany. Your records live in a database that is not reachable from the internet, and progress photos and exports in private storage on the same servers. Backups are kept on the same infrastructure in the EU.

The mobile app keeps a cache of recently viewed data and a queue of changes not yet sent on your phone, separated per account, and your session in the phone's secure storage. They are removed when you sign out or uninstall the app.

## 6. Who receives your data

We use a small number of service providers (processors) who act on our instructions under a data-processing agreement. The full list, with locations and transfer safeguards, is on the [subprocessors page](https://openvalens.com/subprocessors). In short:

- **netcup** (hosting, Germany): all data, as described in section 5.
- **Resend** (email): your email address and each email we send you. This includes the content of the weekly insights email if you turn it on.
- **Stripe** (payments, workspace owners only): your email and a random reference that is not your account id. Never your name, workspace or health data. Stripe also acts as an independent controller for payment processing, fraud prevention and its own legal obligations.
- **Microsoft (Azure OpenAI)** (AI assistant, meal-photo drafts and lab report scans, only when you use them): your message and the records needed to answer it, or the meal photo or lab report photo you send.
- **Expo, Apple (APNs) and Google (Firebase Cloud Messaging)** (push, only if you turn on notifications): your push token and the notification. Push text is fixed and generic and never contains a health value.
- **Sentry** (error reports): the reduced crash reports described in section 3.
- **PostHog** (usage analytics, unless you turn it off, and visits to this website; stored in the EU, in Frankfurt, Germany): the events described in section 7. Never health data.

**People you share with.** Members you invite into your workspace see what their role allows. Records you add to someone else's workspace are visible to its owner and members according to their roles. Some records are private to the member who logged or synced them, and no role, including the workspace owner's, can see another member's. They include your workouts (including workouts synced from your device), sleep, weigh-ins and body composition, your personal goals, the supplements you mark as taken, your pain log, and your custom trackers unless you share one with the workspace. Workouts, sleep, weigh-ins and body composition saved before OpenValens 1.2.0 that have no recorded author stay visible to the workspace, as before. Other device readings, such as heart rate and steps, and imported reports, such as lab results and body scans, belong to the workspace.

**Our staff.** Only authorised people can access the production systems, and only to run and secure the service. We look at your account only at your request (for example to help you with a problem) or to investigate abuse or a security incident.

**Services you choose to connect** are independent controllers, under their own privacy policies: Google or Apple when you sign in with them; Apple Health or Health Connect on your phone; a wearable vendor if you connect your account with it, which then sends us your data from that vendor; and an AI app you connect, which receives what it reads from us under its own terms and privacy policy.

**Authorities.** We disclose data only where the law requires it, and we tell you unless the law forbids it.

We do **not** sell or rent your data, share it with advertisers or data brokers, or use it to train AI models.

## 7. Specific features

**Apple Health and Health Connect.** Data read from Apple Health or Health Connect is used only to show and analyse it in your OpenValens record and in features you turn on (such as the AI assistant or a connected AI app). It is never used for advertising or marketing, never sold, never shared with data brokers, and never used to decide eligibility for credit, insurance or employment. We do not store it in iCloud. Our use of Health Connect data follows the Health Connect permissions policy, including its Limited Use requirements.

Data from Apple Health or Health Connect can reach an AI app you connect yourself (see Connected AI apps below), and only with your explicit consent for that connection: before you connect, the consent screen names the app, says which Apple Health or Health Connect data its permissions include, and needs you to tick a box that is not ticked for you. Once the app has the data, its own terms and privacy policy apply, and we cannot guarantee how it protects or uses it. You can disconnect it at any time, on the web or in the mobile app; that stops new reads but does not delete what the app already has.

**AI assistant.** The assistant is off until the workspace owner allows AI in the workspace **and** you turn on AI processing for yourself; you can turn it off at any time. When you send a message, we send it, the previous messages of that conversation and the health records needed to answer to **Microsoft's Azure OpenAI service**, which generates the reply. Microsoft may process the request in any of its Azure regions worldwide, and keeps the data it stores, such as abuse-monitoring records, in the United States. Your conversations are private to you, also in a shared workspace. Under Microsoft's terms, this data is not used to train AI models and is not shared with OpenAI. Microsoft checks requests automatically for abuse; a request its checks flag may be stored and reviewed by authorised Microsoft staff. There is a monthly usage allowance; we count usage, never content.

**Meal-photo drafts and lab report scans.** You can start a meal draft from a photo of a meal, or a draft of lab results from a photo of a lab report. A PDF is not accepted. Both use AI processing and are off until the workspace owner allows AI in the workspace **and** you turn on AI processing for yourself. Meal-photo drafts also have their own switch in your nutrition settings, off until you turn it on. Before each send, the screen names the provider (in Cloud, **Azure OpenAI**) and you confirm sending that one photo. We first remove the photo's metadata, such as the location where it was taken. We then send it to Microsoft once and drop it: we store neither the photo nor the draft. Nothing from a lab report is saved until you review the draft and save the results you keep; those become lab results in your record. Microsoft's terms are the same as for the assistant, and these scans count towards the same monthly usage allowance.

**Connected AI apps.** You can connect your own AI app, such as claude.ai or ChatGPT, to your own records in a workspace you own, by signing in from the app (OAuth) or with a personal key. Each connection is off until you set it up, and you choose its permissions: reading your records, and separately reading nutrition, private body measurements, notes, custom trackers and your pain log, and adding entries, each off by default. A custom tracker or your pain log is readable only while its own switch for the Coach and connected AI apps is on. Cycle data and progress photos are never available to connected AI apps. Meals, lab results and workouts with exercises the app does not know wait as drafts until you review them. The workspace owner can turn connected AI apps off for the workspace. You can revoke a connection at any time in Settings; it stops on its next request, and the entries it added stay until you delete them.

What a connected app reads is sent to that app and its provider, which process it under their own terms and privacy policy, not ours. We do not control what they do with it. Your consent for connected AI apps is separate from your consent for the AI assistant. We keep a usage record of each call for 90 days, with the tool, the time, the status and the number of rows, never what the app asked or what it received.

**Push notifications.** You allow them in your phone's settings and can turn them off there or in the app.

**Error reporting.** Before any crash report leaves the server or your device it is reduced to an allowlist: exception type, code frames, release, environment, runtime and OS name and version. Messages, URLs and query strings, request data, cookies, headers, user and device details and breadcrumbs are removed, and reports without an exception are dropped. Sentry can see the IP address of the connection that sends a report.

**Usage analytics.** Cloud counts a few general events through **PostHog**, which stores the data in its EU cloud in Frankfurt, Germany. It is on unless you turn off **Settings › Share usage analytics**, which you can do at any time. Before 27 December 2026 it was off unless you turned it on. We use it only to learn how many people use OpenValens and keep using it, so we can improve it.

Our server sends the events, not the app in your browser or phone, which contains no analytics code. There are five: you signed up, you finished setting up, you used OpenValens that day, you opened this setting, and you started a subscription. Each event contains its name, the time, whether you used the web, iPhone or Android, a random-looking id, and an instruction not to build a profile. The id is made from your account with a secret key that only our server has. It is the same each time, so we can count people rather than events, and PostHog cannot trace it back to you. We could, so we do not call this anonymous. No health data, records, names of the features you use, free text, page addresses, cookies, device details or your IP address are sent. PostHog sees our server's IP address, not yours, and our PostHog project is set to discard IP addresses.

Turning analytics off stops new events at once. You can ask us for the events already sent under your id, or to delete them, while your account exists. Once your account is deleted we can no longer work out which id was yours; the events left are deleted when their retention period ends (section 8).

**Cookies.** Cloud uses only strictly necessary cookies to keep you signed in and protect sign-in. No tracking or advertising cookies, so there is no cookie banner.

**This website.** `openvalens.com` sets no cookies, stores nothing in your browser and loads nothing from third parties (its security policy forbids it). It counts page views and clicks on sign-up, demo and app store links with **PostHog**, through our own server. Search terms and other details after the “?” in an address are removed, except campaign tags, and of the site you came from only its name is kept. To tell visitors apart, PostHog turns your IP address and browser type into a code with a key that it changes and deletes daily, then discards the IP address, so you cannot be recognised on another day. Visits are not linked to an OpenValens account. Nothing is counted if your browser sends Do Not Track or Global Privacy Control, nor on the [health export viewer](https://openvalens.com/tools/health-export-viewer), whose security policy blocks every connection. The web server keeps standard access logs (IP address, time, page, browser type) for 14 days for security.

## 8. How long we keep it

| Data                                                                       | Kept for                                                                                                                                                                                   |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Account, health records, photos, AI conversations                          | While your account exists. Deleted when you delete your account.                                                                                                                           |
| After your access ends (trial ended, subscription cancelled or unpaid)     | Read-only for 6 months, then deleted. We email you at least 30 days before.                                                                                                                |
| Backups                                                                    | Up to 14 days after deletion, then overwritten. If a backup is ever restored, your deletion is applied again.                                                                              |
| Sessions                                                                   | Until you sign out or they expire.                                                                                                                                                         |
| Unfinished sign-up links                                                   | Deleted about a day after they expire.                                                                                                                                                     |
| Server and proxy logs                                                      | 14 days.                                                                                                                                                                                   |
| Security events and erasure records                                        | Ids and counts only, no content. Your user reference is removed from security events when you delete your account; erasure records are kept so a deletion can be repeated after a restore. |
| Invoices (held by Stripe)                                                  | 10 years, as Portuguese tax law requires. They contain your billing email and address, never health data.                                                                                  |
| Error reports (Sentry)                                                     | 30 days.                                                                                                                                                                                   |
| Usage analytics events (PostHog)                                           | 12 months. PostHog deletes older events in a monthly clean-up, so an event can last up to 13 months.                                                                                       |
| Connected AI app usage records                                             | 90 days.                                                                                                                                                                                   |
| AI requests (Azure OpenAI), including meal photos and lab reports you scan | Not kept by Microsoft, except a request its abuse checks flag, which it may keep for review. We do not store the photo, or the draft made from it.                                         |
| Emails (Resend)                                                            | Delivery logs according to Resend's retention; we keep no copy of the content.                                                                                                             |
| Support emails                                                             | 2 years after the request is closed.                                                                                                                                                       |

## 9. Transfers outside the EU

Your health records are stored in the EU. Some providers are based in, or use infrastructure in, the United States or elsewhere (Resend, Stripe, Microsoft, Expo, Apple, Google, Sentry and PostHog). When data is transferred outside the European Economic Area, we rely on an adequacy decision (including the EU–US Data Privacy Framework for certified companies) or on the European Commission's Standard Contractual Clauses, as listed for each provider on the [subprocessors page](https://openvalens.com/subprocessors). You can ask us for a copy of the safeguards.

## 10. Your rights

You have the right to:

- **access** your data and get a copy;
- **portability**: receive the data you gave us in a machine-readable format. In the app, **Settings › Export records** prepares a complete export of your account as a ZIP file, and you can also export the clinical record (JSON) and sections (CSV, or a printable page) at any time;
- **rectification**: correct it, mostly directly in the app;
- **erasure**: delete your account and everything in workspaces you own in **Settings › Delete account and all data**, at any time and in every subscription state (see [how to delete your account](https://openvalens.com/support#delete-account)). If a workspace you own holds another member's own entries, such as their workouts, sleep, weigh-ins, body composition or private body measurements, deletion is refused, and nothing is deleted, until that member is removed from the workspace, so their records are never deleted with yours;
- **restriction** and **objection** (to processing based on legitimate interest, such as usage analytics, which you can turn off yourself);
- **withdraw consent** at any time (health data, AI assistant, connected AI apps, insight emails, push), without affecting earlier processing.

Write to hello@openvalens.com. We answer within one month (extendable by two months for complex requests, in which case we tell you). We may need to confirm it is you.

You can also complain to a supervisory authority: in Portugal, the **Comissão Nacional de Proteção de Dados (CNPD)**, [www.cnpd.pt](https://www.cnpd.pt), or the authority where you live or work.

## 11. Security

Data is encrypted in transit (HTTPS). The database has no public port, stored files are private and only reachable through short-lived signed links, sign-in tokens from Google and Apple are encrypted at rest, and logs carry no health values. Account deletion needs a recent sign-in and a typed confirmation. If a breach puts your data at risk, we notify the CNPD within 72 hours where required and tell you without undue delay when the risk to you is high.

## 12. Children

Cloud is not for people under 16. If you add records about a child as their parent or guardian, you are responsible for doing so lawfully.

## 13. Using the app with a self-hosted server

The mobile app can connect to OpenValens Cloud or to any OpenValens server you choose. When you connect it to a **self-hosted server**:

- the app talks **only to that server** (and, for features you turn on, to the phone's own health store and to Expo, Apple or Google for push, as configured by that server);
- the **operator of that server is the controller** of your data and decides what it collects, which providers it uses and how long it keeps data. Ask them for their privacy policy;
- **this policy does not apply** to your data on that server: we do not see your records, your account or your use of the app;
- **one exception: crash reports.** If the store app has error reporting built in and it crashes, the reduced crash report described in section 7 (no personal data beyond the connection IP address Sentry sees) comes to us whichever server you use, and this policy applies to it.

## 14. Changes to this policy

We update this policy when our processing changes. We tell you by email or in the app before a material change applies, and ask for your consent again when the law requires it. Earlier versions stay available on request and in the history of this page.
