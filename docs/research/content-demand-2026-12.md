# OpenValens content research: ranked page inventory (as of 2026-12-19)

I had no keyword-volume data, so demand here is inferred, not measured. I ran about 400 seed queries through Google autocomplete (US English, plus pt-PT/PT for Portuguese) and checked competition with web searches. Each row uses the same three signals:

- **Autocomplete depth.** "AC deep" means the seed returned 10 long-tail suggestions, often with numbers, countries or "reddit". "AC thin" means few or none. A long numeric tail (like "vitamin d 30 ng ml to nmol l") usually means high volume.
- **Competition.** H = big medical or brand sites own the results. M = mixed. L = forums, directories or small sites.
- **Priority.** 1 to 5, where 5 means build first. "YMYL" marks health pages that Google judges more strictly ("Your Money or Your Life").

The raw autocomplete dumps (about 400 seeds, en and pt-PT) were working files and are not committed.

## What matters most

1. **Big platform changes in 2026 are sending people looking for somewhere to move.**
   - The Fitbit app became the Google Health app on May 19, 2026 ([Google blog](https://blog.google/products-and-platforms/products/google-health/google-health-app/), [ghacks](https://www.ghacks.net/2026/05/10/fitbit-app-becomes-google-health-on-may-19-with-annual-subscription-price-increase/)).
   - The deadline to move a Fitbit account to Google was May 19, 2026, and deletion of Fitbit data started July 15, 2026 ([Google help](https://support.google.com/googlehealth/answer/14237024), [9to5Google](https://9to5google.com/2026/01/31/fitbit-google-account-may-2026-deadline/)).
   - Google Fit is being retired, and its developer APIs are deprecated in 2026 ([Android dev FAQ](https://developer.android.com/health-and-fitness/guides/health-connect/migrate/migration-faq)).
   - Garmin Connect+ ($6.99/mo) still drives "alternative" searches ([TechRadar](https://www.techradar.com/health-fitness/ill-switch-to-another-brand-i-polled-over-1-000-garmin-users-to-see-what-they-thought-of-garmins-connect-premium-tier-one-year-after-its-launch)).
   - Autocomplete confirms the demand: "google health app alternative (for fitbit / reddit)", "google health app sucks", "google fit retired", "transfer fitbit data to garmin connect", "fitbit alternative no google".
2. **The AI health features are not available in Europe.** ChatGPT Health is not available in the EEA, UK or Switzerland ([doctors.net.uk](https://www.doctors.net.uk/news/chatgpt-health-regulatory-hurdles-delay-rollout-across-uk-and-europe), [Notebookcheck](https://www.notebookcheck.net/ChatGPT-now-reads-health-data-just-not-in-Germany.1350736.0.html)). Claude's health integrations are US-only ([MacRumors](https://www.macrumors.com/2026/01/22/claude-ai-adds-apple-health-connectivity/), [Anthropic help](https://support.claude.com/de/articles/11869619-use-claude-with-ios-apps)). People are searching for exactly this: "claude apple health europe / uk / canada / australia", "chatgpt apple health eu", "export oura data to claude", "export whoop data to chatgpt", "export garmin data to chatgpt". The MCP server is a direct answer for EU users.
3. **Nobody serves "Gadgetbridge for iPhone".** Gadgetbridge is Android-only. Searches for "gadgetbridge ios", "gadgetbridge iphone" and "gadgetbridge alternative ios" only find AlternativeTo and a dev.to post ([AlternativeTo](https://alternativeto.net/software/gadgetbridge)). OpenValens syncs Garmin (157 models), Xiaomi Smart Band 8–10, Colmi, Amazfit and Huawei/Honor bands on iPhone.
   - **Caveat:** newer Huawei watches (GT 4–7, Fit 3–5) only get a connection check on iPhone. So "Huawei Watch on iPhone" pages must say so plainly. The stronger Huawei angle is on Android: "huawei health play store / apk / instalar", because the app is often missing from Google Play.
4. **Lab unit conversions have deep numeric long tails and weak competition.** Results are mostly Mayo's lab table, unitslab, calculator.academy, Omni and MDCalc. Each blood marker has its own conversion factor, so each page is genuinely unique, not templated filler.
5. **Portuguese has gaps you can win.** Autocomplete adds "portugal" to lab queries ("vitamina d valores referência portugal", "tsh valores de referência em portugal", "b12 … portugal"). Other gaps: "hemoglobina glicada ifcc" (Portuguese labs report mmol/mol), "rastreios por idade ministério da saúde", and the pt-PT phrasing "análises ao sangue". Brazilian-Portuguese sites dominate, and their units and guidelines are wrong for Portugal. For example, Brazil reclassified 12/8 blood pressure in 2025, while Portugal follows the ESC 2024 guideline.
6. **Biomarker explainers are high-risk YMYL against Cleveland Clinic, Mayo, MedlinePlus and Healthline.** Only build the ones with a data or units angle, or a recent guideline change. Example: ASH 2026 raised the adult ferritin cutoff to ≤30 ng/mL, and to ≤50 ng/mL for high-risk groups ([HCPLive](https://www.hcplive.com/view/ash-issues-new-ferritin-thresholds-for-iron-deficiency-diagnosis), [US Pharmacist](https://www.uspharmacist.com/article/ash-guidelines-raise-ferritin-thresholds-for-iron-deficiency/)). Autocomplete already shows "ferritin normal range new guidelines / 2026 / change".

**What the site already covers** (from the sitemap):

- **Compare pages:** bearable, cronometer, exist, fasten-health, garmin-connect, huawei-health, myfitnesspal, oura-whoop, zepp.
- **Export guides:** apple-health, cronometer, fitbit, garmin, health-connect, huawei-health, myfitnesspal, oura, samsung-health, whoop, zepp.
- **AI guides:** amazfit-zepp-chatgpt, apple-health-claude, garmin-claude, health-connect-claude, huawei-chatgpt.
- **Templates:** blood-test-tracker, doctor-visit-summary.
- **Model pages:** only Garmin Edge and Huawei/Honor.
- **Unpublished:** `dist/compare/gadgetbridge.html` is built but not in the sitemap.

---

## Cluster 1: Lab-result education (mostly YMYL)

| #   | Page / query phrasing                                                                                                          | Demand                                 | Competition                                  | Format                                                                     | Pri |
| --- | ------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------- | -------------------------------------------- | -------------------------------------------------------------------------- | --- |
| 1   | "best app to track blood test results", "blood test results tracker spreadsheet/excel", "free app to track blood test results" | AC deep, commercial                    | L–M (App Store pages, affiliate roundups)    | Comparison + template download                                             | 5   |
| 2   | "upload blood test results apple health" (Apple Health has no manual lab entry outside Health Records)                         | AC present                             | L                                            | How-to                                                                     | 5   |
| 3   | "ferritin normal range new guidelines 2026"                                                                                    | AC: "new guidelines", "2026", "change" | M (trade news; patient sites slow to update) | Explainer + old vs new cutoff table, ng/mL = µg/L. YMYL                    | 4   |
| 4   | "optimal range vs reference range", "why are lab reference ranges different"                                                   | AC present                             | M                                            | Explainer (fits product: keeps each lab's own ranges). Low YMYL            | 4   |
| 5   | "apob vs ldl (reddit / ldl-p / lpa)"                                                                                           | AC deep incl. reddit                   | M (Attia/biohacker blogs)                    | Explainer + how to track both. YMYL                                        | 4   |
| 6   | "lipoprotein(a) levels chart", nmol/L vs mg/dL (no reliable conversion)                                                        | AC deep                                | M                                            | Explainer + table. YMYL                                                    | 4   |
| 7   | "vitamin d levels range", "vitamin d levels too high"                                                                          | AC deep                                | H                                            | Thresholds by society (Endocrine Society 2024, IOM, PT labs) + units. YMYL | 3   |
| 8   | "hba1c chart uk nhs / usa / pdf"                                                                                               | AC deep, geo                           | H                                            | % and mmol/mol chart, printable. YMYL                                      | 4   |
| 9   | "b12 levels 2000 / too high", pg/mL vs pmol/L                                                                                  | AC deep                                | H                                            | Explainer. YMYL                                                            | 3   |
| 10  | "tsh normal range by age (female/male)"                                                                                        | AC deep                                | H                                            | Table with sources. YMYL                                                   | 3   |
| 11  | "egfr by age chart (women/men/uk)"                                                                                             | AC deep                                | H (NKF)                                      | Table + CKD-EPI 2021 note. YMYL                                            | 3   |
| 12  | "hs crp vs crp"                                                                                                                | AC present                             | M–H                                          | Short explainer. YMYL                                                      | 3   |
| 13  | "non hdl cholesterol normal range"                                                                                             | AC deep                                | M–H                                          | Explainer + calculator link                                                | 3   |
| 14  | "triglyceride hdl ratio (insulin resistance / chart)"                                                                          | AC deep                                | M                                            | Explainer + calculator                                                     | 3   |
| 15  | "transferrin saturation normal range", "iron panel interpretation"                                                             | AC deep                                | M–H                                          | Explainer. YMYL                                                            | 3   |
| 16  | "fasting insulin vs a1c / vs fasting glucose"                                                                                  | AC deep                                | M                                            | Explainer                                                                  | 3   |
| 17  | "testosterone levels by age chart nmol/l / ng/dl"                                                                              | AC very deep, unit-specific            | H                                            | Unit-dual table. YMYL                                                      | 3   |
| 18  | "homocysteine levels (and mthfr)"                                                                                              | AC deep                                | M                                            | Explainer. YMYL                                                            | 2   |
| 19  | "how to read blood test results (cbc / liver / kidney)"                                                                        | AC deep                                | H                                            | Hub linking marker pages                                                   | 3   |
| 20  | "what blood tests should i get annually", "blood tests to ask for at annual physical"                                          | AC deep                                | H                                            | Checklist by country, linked to /preventive-care. YMYL                     | 3   |
| 21  | "blood test results nhs app (how long)"                                                                                        | AC present (UK)                        | M                                            | How to keep NHS app results long-term                                      | 3   |
| 22  | "blood test before fasting / how long"                                                                                         | AC deep                                | H                                            | Short FAQ                                                                  | 2   |
| 23  | "uric acid levels in gout"                                                                                                     | AC deep                                | H                                            | Explainer. YMYL                                                            | 2   |
| 24  | "cortisol levels throughout the day"                                                                                           | AC deep                                | H                                            | Skip unless converter-linked                                               | 1   |

## Cluster 2: Unit converters and calculators

Build these as one tool hub (`/tools/lab-units`), plus one page per marker. Each page shows the factor and its source, a table of common values (to catch "30 ng/ml to nmol/l"-style queries), and notes on where the factor differs.

| #   | Query                                                                            | Demand                                | Competition                        | Notes                                                                                           | Pri |
| --- | -------------------------------------------------------------------------------- | ------------------------------------- | ---------------------------------- | ----------------------------------------------------------------------------------------------- | --- |
| 1   | "lab units converter", "blood test unit converter", "medical lab unit converter" | AC present                            | M (Mayo table, unitslab)           | Hub                                                                                             | 5   |
| 2   | "glucose mg/dl to mmol/l (table/chart/conversion factor)" + reverse              | AC very deep                          | M (Diabetes UK, calculators)       | ×18.016                                                                                         | 5   |
| 3   | "cholesterol mmol/l to mg/dl", "ldl 70/100/190 mg dl to mmol l", HDL             | AC very deep, numeric                 | M                                  | ×38.67                                                                                          | 5   |
| 4   | "triglycerides mmol/l to mg/dl"                                                  | AC deep                               | M                                  | ×88.57                                                                                          | 4   |
| 5   | "hba1c to mmol/mol (calculator/formula)", "a1c to average glucose chart"         | AC very deep                          | M (Omni, diabetes sites)           | IFCC/NGSP formula + eAG                                                                         | 5   |
| 6   | "vitamin d ng/ml to nmol/l", "vitamin d 30/40/50 ng ml to nmol l" + reverse      | AC very deep                          | L–M                                | ×2.496, D2 ×2.423 ([CDC NHANES](https://wwwn.cdc.gov/nchs/nhanes/vitamind/analyticalnote.aspx)) | 5   |
| 7   | "iu to mcg vitamin d", "5000 iu to mcg", "mcg to iu"                             | AC very deep                          | M                                  | 1 µg = 40 IU (D only; A differs)                                                                | 5   |
| 8   | "b12 pg/ml to pmol/l", "b12 300/500 pg ml to pmol l"                             | AC deep, numeric                      | L                                  | ×0.738                                                                                          | 4   |
| 9   | "creatinine umol/l to mg/dl"                                                     | AC deep                               | L–M                                | ÷88.4                                                                                           | 4   |
| 10  | "testosterone ng/dl to nmol/l", "300 ng dl to nmol l"                            | AC deep, numeric                      | L–M                                | ×0.0347                                                                                         | 4   |
| 11  | "estradiol pg/ml to pmol/l" (numeric tail)                                       | AC deep                               | L                                  | ×3.671                                                                                          | 3   |
| 12  | "uric acid mg/dl to umol/l"                                                      | AC deep                               | L                                  | ×59.48                                                                                          | 3   |
| 13  | "homa-ir calculator (mmol/l / mg/dl)"                                            | AC deep, unit-specific                | M                                  | Both unit inputs                                                                                | 4   |
| 14  | "ldl calculator (friedewald / martin hopkins / sampson / high triglycerides)"    | AC deep                               | M (MDCalc)                         | Shows all 3 formulas side by side                                                               | 3   |
| 15  | "remnant cholesterol calculator (mmol l / mg dl)"                                | AC present                            | L                                  |                                                                                                 | 3   |
| 16  | "cholesterol ratio calculator (nhs / uk / mmol l)"                               | AC deep                               | M                                  | TC/HDL                                                                                          | 3   |
| 17  | "triglyceride hdl ratio calculator"                                              | AC                                    | L–M                                |                                                                                                 | 3   |
| 18  | "egfr calculator ckd-epi / from creatinine"                                      | AC deep                               | H (NKF, MDCalc). YMYL              | CKD-EPI 2021 race-free                                                                          | 3   |
| 19  | "transferrin saturation calculation"                                             | AC                                    | L                                  |                                                                                                 | 2   |
| 20  | "free testosterone calculator"                                                   | AC deep                               | M                                  | Vermeulen                                                                                       | 2   |
| 21  | "waist to height ratio calculator (nhs/uk/female)"                               | AC deep (but "army" intent dominates) | M                                  | Target NHS/health intent                                                                        | 3   |
| 22  | "protein calculator / protein daily intake per kg"                               | AC deep                               | H                                  | EFSA 0.83 g/kg vs sport ranges                                                                  | 3   |
| 23  | "sleep debt calculator (free/app/by age)"                                        | AC deep                               | L (thin tools)                     | Uses synced sleep                                                                               | 3   |
| 24  | "heart rate zones calculator (karvonen/hrr/garmin)"                              | AC deep                               | M                                  |                                                                                                 | 3   |
| 25  | "max heart rate by age formula"                                                  | AC deep                               | H                                  | 220−age vs Tanaka                                                                               | 2   |
| 26  | "vo2 max calculator (cooper 12-minute / 1.5 mile)"                               | AC deep                               | M                                  |                                                                                                 | 2   |
| 27  | BMI / TDEE / body-fat calculators                                                | AC huge                               | H (NHS, CDC, big calculator sites) | Skip, or only as an in-app tie-in                                                               | 1   |

## Cluster 3: Wearable metric explainers

Brand blogs own the head terms: [WHOOP](https://www.whoop.com/thelocker/normal-hrv-range-age-gender), [Oura](https://ouraring.com/blog/average-hrv/), [Welltory](https://welltory.com/hrv-chart-by-age/), [Ultrahuman](https://www.ultrahuman.com/blog/hrv-chart-by-age-528000-ring-users-heart-rate-variability-compared/), RingConn. OpenValens can't be neutral on its own data, but it is the only one of these that is neutral across brands. Use that as the angle.

| #   | Query                                                                                                                                | Demand                        | Competition                      | Format                                            | Pri |
| --- | ------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------- | -------------------------------- | ------------------------------------------------- | --- |
| 1   | "hrv by age garmin / apple watch / fitbit" + "why HRV differs between Garmin, Oura, Whoop, Apple" (rMSSD vs SDNN, overnight vs spot) | AC deep with device modifiers | M                                | Comparison table of how each device measures HRV  | 4   |
| 2   | "sleep stages accuracy (garmin/fitbit/whoop/oura/ringconn/apple)", "what percentage of sleep stages is normal"                       | AC deep                       | M                                | Per-device table citing validation studies        | 4   |
| 3   | "why do my wearables disagree" (two devices, different steps/sleep/HR)                                                               | Forum-frequent, AC thin       | L                                | Explainer; fits users with several devices        | 4   |
| 4   | "how much deep sleep / rem sleep do you need (by age)"                                                                               | AC very deep                  | H                                | Short answer + device caveats                     | 3   |
| 5   | "what is a good hrv while sleeping / at night"                                                                                       | AC deep                       | M–H                              |                                                   | 3   |
| 6   | "resting heart rate increase when sick / before period / after flu shot"                                                             | AC deep                       | M                                | Trend-reading guide                               | 3   |
| 7   | "resting heart rate by age (chart, women)"                                                                                           | AC deep                       | H                                |                                                   | 2   |
| 8   | "vo2 max by age chart" + "garmin vo2 max accuracy"                                                                                   | AC deep                       | M–H                              |                                                   | 3   |
| 9   | "spo2 during sleep normal (garmin)", "normal lowest spo2 during sleep"                                                               | AC deep                       | M. YMYL (apnea)                  |                                                   | 3   |
| 10  | "respiratory rate during sleep (normal/high/low)"                                                                                    | AC deep                       | M                                |                                                   | 3   |
| 11  | "garmin body battery explained / always low / vs training readiness"                                                                 | AC deep                       | M (Garmin, DC Rainmaker, Reddit) | Honest note: Body Battery stays in Garmin Connect | 3   |
| 12  | "hrv status garmin (unbalanced / what is good / ms meaning)"                                                                         | AC very deep                  | M                                |                                                   | 3   |
| 13  | "amazfit pai meaning / score"                                                                                                        | AC present                    | L                                |                                                   | 3   |
| 14  | "huawei trusleep accuracy / 5.0"                                                                                                     | AC deep                       | L                                |                                                   | 3   |
| 15  | "blood pressure smartwatch accuracy (huawei watch d2)"                                                                               | AC deep                       | M                                | Ties to Watch D2/D3 model pages                   | 3   |
| 16  | "garmin stress score meaning", "garmin sleep score explained"                                                                        | AC deep                       | M                                |                                                   | 2   |
| 17  | "whoop recovery score formula", "oura readiness score always low"                                                                    | AC deep                       | M                                |                                                   | 2   |
| 18  | "training load (garmin/coros/apple) meaning"                                                                                         | AC deep                       | M                                |                                                   | 2   |
| 19  | "skin temperature smartwatch", "irregular rhythm notifications"                                                                      | AC deep                       | H (Apple). YMYL                  |                                                   | 1   |

## Cluster 4: Device how-tos (strongest product fit)

| #   | Query                                                                                                                                                                               | Demand                           | Competition               | Format                                                                                        | Pri |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- | ------------------------- | --------------------------------------------------------------------------------------------- | --- |
| 1   | "gadgetbridge iphone / ios / alternative ios / para iphone / für iphone"                                                                                                            | AC present in several languages  | L (AlternativeTo, dev.to) | Landing page; publish the hidden /compare/gadgetbridge                                        | 5   |
| 2   | "mi band 10 iphone (app / compatibility / reddit)", "mi band ios app", "xiaomi band 10 iphone notification"                                                                         | AC very deep                     | L–M                       | Model pages for Smart Band 8/9/10 (iPhone syncs)                                              | 5   |
| 3   | "colmi ring app for iphone", "colmi ring apple health", "colmi ring app not working", "colmi r09 vs r10"                                                                            | AC deep                          | L                         | Model pages R02–R12 + Apple Health bridge                                                     | 5   |
| 4   | "smart ring without subscription (reddit/uk/…)"                                                                                                                                     | AC very deep, geo                | M (affiliate listicles)   | Buyer guide built on sync-support data                                                        | 5   |
| 5   | "fitness tracker without subscription (reddit)", "whoop alternative no subscription", "oura without subscription"                                                                   | AC deep                          | M                         | Guide; Amazfit Helio Strap is "Supported"                                                     | 4   |
| 6   | Garmin watch model pages (Forerunner 165/265/965, Venu 3/4, vivoactive 5/6, Instinct 2/3, Fenix 7/8): "use garmin watch without app/phone", "gadgetbridge garmin forerunner/venu 3" | AC per model                     | L                         | Extend existing model template (today only Edge)                                              | 4   |
| 7   | "garmin connect plus (worth it / alternative / reddit)"                                                                                                                             | AC deep                          | M (news)                  | Compare page                                                                                  | 4   |
| 8   | "huawei health play store / apk / instalar" (Android)                                                                                                                               | PT AC present; global AC for apk | L–M                       | "Use a Huawei watch on Android without installing Huawei Health"                              | 4   |
| 9   | "connect huawei health to apple health / google fit / health connect"                                                                                                               | AC present in several places     | M (forums)                | How-to; recurring pain                                                                        | 4   |
| 10  | "huawei watch iphone (compatible / app / reddit)"                                                                                                                                   | AC very deep                     | M                         | Honest page: Bands sync on iPhone; GT 4–7 and Fit 3–5 are connection check only               | 3   |
| 11  | "amazfit iphone (app / reddit / notifications)", "zepp app alternative ios"                                                                                                         | AC deep                          | L–M                       |                                                                                               | 4   |
| 12  | "amazfit helio strap (vs fitbit air / export data)"                                                                                                                                 | AC deep                          | M                         | Model page                                                                                    | 4   |
| 13  | "garmin export all data / download all sleep data / account management center"                                                                                                      | AC deep                          | M                         | Extend /export/garmin                                                                         | 3   |
| 14  | "pebble app (core devices) health data"                                                                                                                                             | AC thin, new                     | L                         | Hub update ([App Store](https://apps.apple.com/app/id6743771967) lists steps, sleep, HR sync) | 3   |
| 15  | "casio watch apple health"                                                                                                                                                          | AC present                       | L                         |                                                                                               | 3   |
| 16  | "xiaomi watch iphone (compatibility / app)"                                                                                                                                         | AC deep                          | L                         |                                                                                               | 3   |
| 17  | "delete garmin data / account"                                                                                                                                                      | AC deep                          | M                         | Part of privacy guide                                                                         | 2   |
| 18  | Scales and BP cuffs "without app" (Beurer, Sanitas)                                                                                                                                 | Not checked                      | —                         | Check demand before building                                                                  | 2   |

## Cluster 5: Data portability and migration

| #   | Query                                                                                                                 | Demand       | Competition               | Format                                                                  | Pri |
| --- | --------------------------------------------------------------------------------------------------------------------- | ------------ | ------------------------- | ----------------------------------------------------------------------- | --- |
| 1   | "google fit retired / shutdown / alternative / alternative open source"                                               | AC present   | M (news)                  | Migration guide + alternative                                           | 5   |
| 2   | "google health app alternative (for fitbit / reddit)", "google health app sucks / not syncing"                        | AC deep, new | L                         | Alternative page                                                        | 5   |
| 3   | "transfer fitbit data to garmin connect", "move data from fitbit to garmin", "switching from fitbit to garmin reddit" | AC very deep | M (Reddit, FitnessSyncer) | Guide: keep one history across watches                                  | 5   |
| 4   | "transfer apple health data to android", "transfer health data from iphone to android"                                | AC deep      | L–M                       | Guide                                                                   | 5   |
| 5   | "switch from apple watch to garmin (reddit / forerunner / instinct)"                                                  | AC deep      | M                         | Same pattern                                                            | 4   |
| 6   | "migrate google fit data to google health"                                                                            | AC present   | L                         | How-to + your-own-copy alternative                                      | 4   |
| 7   | "apple health export to csv / excel / pdf / parser / splitter"                                                        | AC deep      | L–M                       | Add CSV and PDF output to existing viewer tool                          | 5   |
| 8   | "health connect export (data / csv / export.db / gpx)", "health connect backup restore"                               | AC deep      | L                         | Extend /export/health-connect; viewer reads export.db                   | 4   |
| 9   | "google takeout fitbit", "fitbit data lost / deleted"                                                                 | AC present   | M                         | Refresh /export/fitbit for post-July 2026 reality                       | 4   |
| 10  | "withings export data (to excel / apple health / garmin)"                                                             | AC deep      | L                         | New export guide                                                        | 4   |
| 11  | "polar flow export data", "coros export (all data / sleep)", "suunto export data"                                     | AC deep each | L                         | 3 new export guides                                                     | 3   |
| 12  | "amazfit / zepp export data", "amazfit helio export"                                                                  | AC present   | L                         | Extend /export/zepp                                                     | 3   |
| 13  | "samsung health export sleep / food / blood pressure"                                                                 | AC deep      | L–M                       | Extend existing                                                         | 3   |
| 14  | "myfitnesspal export not working / free / food log"                                                                   | AC deep      | M                         | Refresh existing                                                        | 3   |
| 15  | "cronometer export to apple health / all data"                                                                        | AC present   | L                         | Refresh                                                                 | 2   |
| 16  | "xiaomi mi fitness export data"                                                                                       | AC thin      | L                         | New guide                                                               | 3   |
| 17  | GDPR Article 15/20 request letters for Garmin, Huawei, Zepp, Xiaomi, Oura, Whoop                                      | AC empty     | L                         | Template plus per-vendor contact table; mostly for AI answers and EU/PT | 2   |

## Cluster 6: Nutrition reference (EU EFSA vs US NASEM)

| #   | Query                                                                                                               | Demand            | Competition                           | Format                                                                                  | Pri |
| --- | ------------------------------------------------------------------------------------------------------------------- | ----------------- | ------------------------------------- | --------------------------------------------------------------------------------------- | --- |
| 1   | "efsa dietary reference values (summary / iron / protein / water)"                                                  | AC deep           | L–M (EFSA's own DRV Finder is clunky) | Clean table hub, EU vs US side by side                                                  | 4   |
| 2   | "vitamin d recommended daily intake (uk / ireland / canada / europe)"                                               | AC very deep, geo | H on US terms, M on EU                | EFSA 15 µg AI ([EFSA](https://www.efsa.europa.eu/en/press/news/161028)) vs US RDA vs UK | 4   |
| 3   | "iron daily intake women (over 40 / 50 / on period)"                                                                | AC deep           | H                                     | Per nutrient: EU vs US                                                                  | 3   |
| 4   | "magnesium daily intake (uk / max / upper limit)"                                                                   | AC deep           | M–H                                   | Same template                                                                           | 3   |
| 5   | "protein daily intake per kg (women / men)"                                                                         | AC deep           | H                                     | Same                                                                                    | 3   |
| 6   | "fiber daily intake"                                                                                                | AC deep           | M                                     | Same                                                                                    | 3   |
| 7   | "sodium daily limit", "potassium daily intake (uk / ckd)", "calcium daily intake (over 50)", "omega 3 daily intake" | AC deep each      | M–H                                   | Same template, about 15 nutrients                                                       | 3   |
| 8   | "recommended daily sugar intake eu"                                                                                 | AC present        | L–M                                   |                                                                                         | 3   |
| 9   | "daily value vs rda"                                                                                                | AC present        | M                                     |                                                                                         | 2   |
| 10  | "food diary template (free / pdf / excel / google sheets / printable)"                                              | AC very deep      | M (template sites)                    | /templates download                                                                     | 5   |
| 11  | "food diary and symptom tracker", "food diary template for stomach problems"                                        | AC present        | L–M                                   | Template + app tie-in                                                                   | 4   |
| 12  | "open food facts app vs yuka"                                                                                       | AC present        | L–M                                   |                                                                                         | 3   |
| 13  | "barcode scanner calorie counter free"                                                                              | AC deep           | H (app stores)                        |                                                                                         | 2   |
| 14  | "usda food database (api / download / excel)"                                                                       | AC deep           | M                                     | Note on how OpenValens uses USDA data                                                   | 2   |

## Cluster 7: Alternatives

| #   | Query                                                                                                        | Demand                 | Competition                                                                                                  | Format                  | Pri |
| --- | ------------------------------------------------------------------------------------------------------------ | ---------------------- | ------------------------------------------------------------------------------------------------------------ | ----------------------- | --- |
| 1   | "self hosted fitness tracker / health tracker (reddit)", "self hosted apple health (alternative)"            | AC deep                | L (GitHub, Unraid listings, SparkyFitness, Open Wearables)                                                   | Roundup + self-host CTA | 5   |
| 2   | "open source health app (android / best)", "open source apple health"                                        | AC deep                | L                                                                                                            | Roundup                 | 5   |
| 3   | "open source calorie counter / tracker (ios / android / github / reddit)", "open source myfitnesspal"        | AC very deep           | L (AlternativeTo, OpenNutriTracker, [selfhostedworld](https://selfhostedworld.com/alternative/myfitnesspal)) | Roundup                 | 5   |
| 4   | "apple health alternative android", "does android have a health app like iphone"                             | AC present             | L–M                                                                                                          | Compare                 | 5   |
| 5   | "open source fitbit alternative", "fitbit alternative (no subscription / no google / reddit / 2026)"         | AC deep                | M                                                                                                            | Compare                 | 4   |
| 6   | "samsung health alternative (foss / iphone / galaxy watch)"                                                  | AC deep                | L                                                                                                            | Compare                 | 4   |
| 7   | "mi fitness alternative (open source / ios / reddit)"                                                        | AC deep                | L                                                                                                            | Compare                 | 4   |
| 8   | "personal health record app (free / best / phr apps)", "personal health record template / vs patient portal" | AC deep                | M                                                                                                            | Pillar page + template  | 4   |
| 9   | "supplement tracker app (reddit / apple health)"                                                             | AC deep                | L                                                                                                            | Feature page            | 4   |
| 10  | "period tracker privacy / cycle tracking app privacy / best cycle tracking app privacy"                      | AC deep incl. lawsuits | M                                                                                                            | Privacy feature page    | 4   |
| 11  | "symptom tracker app for chronic illness"                                                                    | AC deep                | M                                                                                                            | Feature page            | 3   |
| 12  | "health journal / diary app"                                                                                 | AC deep                | M                                                                                                            | Feature page            | 3   |
| 13  | "whoop alternative app for apple watch", "withings alternative app"                                          | AC present             | M                                                                                                            |                         | 3   |
| 14  | "quantified self app (best)"                                                                                 | AC present             | L                                                                                                            |                         | 3   |
| 15  | "weight tracker app with graph", "body measurement tracker app"                                              | AC deep                | H                                                                                                            |                         | 2   |
| 16  | "medication tracker app"                                                                                     | AC deep                | H (Apple Health has meds)                                                                                    |                         | 2   |
| 17  | "strava alternative open source"                                                                             | AC deep                | M                                                                                                            | Off-core                | 1   |
| 18  | Refresh existing compare pages with 2026 facts (Garmin Connect+, Google Health rename)                       | —                      | —                                                                                                            |                         | 4   |

## Cluster 8: Preventive care (YMYL)

| #   | Query                                                                                                                                           | Demand                 | Competition                            | Format                                     | Pri |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- | -------------------------------------- | ------------------------------------------ | --- |
| 1   | Screening ages compared across US, UK and Portugal ("colonoscopy age guidelines", "mammogram age to start / stop", "cervical screening age uk") | AC very deep for each  | H per country; **L for cross-country** | One table page, citing USPSTF, NHS and DGS | 4   |
| 2   | "uspstf recommendations by age calculator"                                                                                                      | AC present             | M (USPSTF app)                         | Interactive checklist tool                 | 4   |
| 3   | "preventive care checklist form (pdf / male / female)"                                                                                          | AC deep                | M (insurers)                           | Printable template                         | 4   |
| 4   | "health screenings for women by age (18–39 / 40–64 / 65+)"                                                                                      | AC mirrors MedlinePlus | H                                      | Section on /preventive-care/us             | 3   |
| 5   | "health checks for men over 40", "nhs health check (blood tests / eligibility / at 40)"                                                         | AC deep                | H (NHS)                                | Section on /preventive-care/england        | 3   |
| 6   | "what blood tests should i get annually / annual blood work list"                                                                               | AC deep                | H                                      | Link to cluster 1                          | 3   |
| 7   | "annual physical exam checklist by age / female"                                                                                                | AC present             | M                                      |                                            | 3   |
| 8   | Single topics: lung screening, AAA (NHS men at 65), osteoporosis screening, diabetes screening (USPSTF 35–70)                                   | AC deep                | H                                      | Sections, not pages                        | 2   |

## Cluster 9: Portuguese (pt-PT)

| #   | Query                                                                                                                                                                                        | Demand                      | Competition                              | Format                                                                    | Pri |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------- | ---------------------------------------- | ------------------------------------------------------------------------- | --- |
| 1   | "vitamina d valores referência portugal / por idade / mulher"                                                                                                                                | AC with "portugal" modifier | L–M (pt-BR sites, journal PDFs)          | PT thresholds (<20 / 20–30 / ≥30 ng/mL) in nmol/L too                     | 5   |
| 2   | "hemoglobina glicada ifcc (valores normais / tabela)"                                                                                                                                        | AC deep                     | L                                        | % ↔ mmol/mol table                                                        | 5   |
| 3   | "como ler análises clínicas / ao sangue / colesterol"                                                                                                                                        | AC deep                     | M (pt-BR)                                | Hub page                                                                  | 5   |
| 4   | "análises ao sangue em jejum pode beber água / quantas horas"                                                                                                                                | AC very deep                | M                                        | FAQ                                                                       | 4   |
| 5   | "rastreios por idade ministério da saúde", "rastreio cancro colorretal (idade / como é feito)", "rastreio cancro da mama idade portugal", "rastreio colo do útero de quanto em quanto tempo" | AC deep                     | L–M (SNS, DGS PDFs)                      | Expand /pt/preventive-care/portugal into subpages                         | 5   |
| 6   | "tsh valores de referência em portugal / gravidez"                                                                                                                                           | AC deep                     | M                                        | Explainer. YMYL                                                           | 4   |
| 7   | "vitamina b12 valores de referência portugal"                                                                                                                                                | AC with "portugal"          | L–M                                      |                                                                           | 4   |
| 8   | "ferritina valores normais (mulher)" + ASH 2026                                                                                                                                              | AC deep                     | M (pt-BR)                                |                                                                           | 4   |
| 9   | "resultados análises unilabs / synlab / germano de sousa / joaquim chaves / cuf / sns 24"                                                                                                    | Navigational AC             | M                                        | One page: "save and compare results from different labs". No lab branding | 4   |
| 10  | "registo de saúde eletrónico área do cidadão", "sns 24 resultados análises"                                                                                                                  | AC deep                     | M (SNS)                                  | How to download your records and keep them                                | 4   |
| 11  | "tensão arterial valores normais por idade / tabela", "pressão arterial valores 2026"                                                                                                        | AC deep                     | M (pt-BR news on the Brazil 2025 change) | ESC 2024 table, PT-specific. YMYL                                         | 4   |
| 12  | "variabilidade da frequência cardíaca valores normais / durante o sono"                                                                                                                      | AC deep                     | L                                        |                                                                           | 4   |
| 13  | "sono profundo tempo ideal / quantas horas", "sono rem vs profundo"                                                                                                                          | AC deep                     | M                                        |                                                                           | 4   |
| 14  | "calculadora tfg (ckd epi 2021)", "conversor mg/dl mmol/l (glicose / colesterol / creatinina)"                                                                                               | AC deep                     | L–M                                      | PT versions of cluster 2 tools                                            | 4   |
| 15  | "exportar dados garmin connect / do garmin"                                                                                                                                                  | Top AC suggestion           | L                                        | PT export guides                                                          | 4   |
| 16  | "huawei health para iphone", "mi band app iphone / app saúde iphone", "anel inteligente colmi"                                                                                               | AC present                  | L                                        | PT versions of the device hubs                                            | 4   |
| 17  | "chatgpt saúde" + "ChatGPT Health não disponível em Portugal: alternativa"                                                                                                                   | AC present                  | L                                        |                                                                           | 4   |
| 18  | "creatinina valores de referência (idoso)", "tgp alta", "proteína c reativa ultrassensível", "ácido úrico valores", "triglicéridos valores", "hemograma completo valores"                    | AC deep each                | M (pt-BR)                                | Marker pages, hand-written. YMYL                                          | 3   |
| 19  | "frequência cardíaca em repouso ideal / mulher", "frequência cardíaca máxima por idade", "zonas de frequência cardíaca calculadora"                                                          | AC deep                     | M                                        |                                                                           | 3   |
| 20  | "saturação de oxigénio valores normais"                                                                                                                                                      | AC deep                     | M                                        |                                                                           | 3   |
| 21  | "body battery garmin como funciona", "vo2 max tabela homem"                                                                                                                                  | AC deep                     | L                                        |                                                                           | 3   |
| 22  | "dose diária recomendada vitamina d / b12 / ómega 3"                                                                                                                                         | AC deep                     | M (pt-BR ANVISA values are wrong for PT) | EFSA values                                                               | 3   |
| 23  | "diário alimentar pdf / para imprimir"                                                                                                                                                       | AC deep                     | M                                        | Template                                                                  | 4   |
| 24  | "contador de calorias gratuito", "alternativa gratuita ao myfitnesspal"                                                                                                                      | AC present                  | M–H (FatSecret)                          |                                                                           | 3   |
| 25  | "calculadora proteína diária", "calculadora imc"                                                                                                                                             | AC deep                     | H                                        |                                                                           | 2   |

## Cluster 10: AI and health data

| #   | Query                                                                                                       | Demand                | Competition                                                                                                                                    | Format                                                  | Pri |
| --- | ----------------------------------------------------------------------------------------------------------- | --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- | --- |
| 1   | "chatgpt health europe / eu", "chatgpt apple health europe" → "Use ChatGPT with your health data in Europe" | AC present            | L (news only)                                                                                                                                  | Guide + MCP CTA                                         | 5   |
| 2   | "claude apple health europe / uk / canada / australia", "claude health connect europe"                      | AC lists every region | L                                                                                                                                              | Guide                                                   | 5   |
| 3   | "export oura data to claude / chatgpt"                                                                      | Exact AC              | L–M ([wellnessproject.ai](https://wellnessproject.ai/sv/guides/connect-oura-to-claude) runs programmatic multilingual guides; MCP directories) | Guide                                                   | 5   |
| 4   | "export whoop data to claude / chatgpt"                                                                     | Exact AC              | L                                                                                                                                              | Guide                                                   | 5   |
| 5   | "export garmin (connect) data to chatgpt"                                                                   | AC deep               | L–M                                                                                                                                            | Add ChatGPT twin of garmin-claude                       | 5   |
| 6   | "is it safe to upload blood test results to chatgpt", "can i upload my blood test results to chatgpt"       | AC deep               | L–M                                                                                                                                            | Privacy explainer                                       | 5   |
| 7   | "chatgpt blood test analysis prompt", "chatgpt read blood test results"                                     | AC deep               | M                                                                                                                                              | Prompt library + "not a diagnosis" framing              | 4   |
| 8   | "export apple health to chatgpt"                                                                            | AC present            | M                                                                                                                                              |                                                         | 4   |
| 9   | "mcp server garmin (github / docker / chatgpt)", "mcp server apple health", "oura mcp server"               | AC present            | L (GitHub, MCP directories)                                                                                                                    | Comparison: one-time-file MCPs vs synced, consented MCP | 4   |
| 10  | "ChatGPT Health vs Claude health vs MCP"                                                                    | Inferred              | L                                                                                                                                              | Comparison                                              | 4   |
| 11  | "ai blood test analysis free"                                                                               | AC deep               | M–H (AI startups)                                                                                                                              |                                                         | 3   |
| 12  | Brand × assistant pages for Samsung Health, Google Health/Fitbit, Mi Band, Colmi                            | AC thin               | L                                                                                                                                              | Only where AC shows demand                              | 3   |
| 13  | "local llm health data (ollama)"                                                                            | Thin                  | L                                                                                                                                              | Refresh /ai-apps/local-model                            | 2   |

## Cluster 11 (added): Privacy

All of these are factual comparisons with cited privacy policies. None of them disparage the vendors.

| Query                                                                                 | Demand        | Pri |
| ------------------------------------------------------------------------------------- | ------------- | --- |
| "zepp app privacy concerns / reddit"                                                  | AC deep, L    | 4   |
| "smartwatch privacy concerns", "best smartwatch privacy", "xiaomi smartwatch privacy" | AC deep, M    | 4   |
| "oura privacy concerns / reddit", "whoop privacy concerns lab results"                | AC deep, M    | 3   |
| "garmin connect privacy settings / data privacy"                                      | AC deep, M    | 3   |
| "is apple health data secure", "health app data privacy"                              | AC present, H | 2   |

## Cluster 12 (added): Templates and printables (extend /templates)

| Query                                                                                    | Demand                            | Pri |
| ---------------------------------------------------------------------------------------- | --------------------------------- | --- |
| "blood pressure log printable / sheet free / pdf"                                        | AC very deep; competition M (AHA) | 5   |
| "food diary template pdf / excel / google sheets"                                        | AC very deep                      | 5   |
| "blood test results tracker spreadsheet / excel" (add an .xlsx to the existing template) | AC present                        | 5   |
| "body measurement tracker printable / excel"                                             | AC deep                           | 4   |
| "preventive care checklist pdf"                                                          | AC deep                           | 4   |
| "personal health record template"                                                        | AC present                        | 4   |
| Symptom diary, supplement log, sleep diary                                               | Partly checked                    | 3   |

---

## Top 50 to build first

1. Gadgetbridge for iPhone (also publish the hidden /compare/gadgetbridge)
2. Use ChatGPT/Claude with Apple Health and Health Connect in Europe/UK (ChatGPT Health and Claude health are not available there)
3. Google Health app (ex-Fitbit) alternative
4. Google Fit alternative / Google Fit retired: what to do with your data
5. Transfer Fitbit data to Garmin: keep one history when you switch
6. Transfer Apple Health data to Android
7. Lab unit converter hub
8. Glucose mg/dL ↔ mmol/L (table)
9. Cholesterol (LDL/HDL/total) and triglycerides mg/dL ↔ mmol/L
10. Vitamin D ng/mL ↔ nmol/L
11. Vitamin D IU ↔ mcg
12. HbA1c % ↔ mmol/mol + average glucose chart
13. Best way to track blood test results over time (comparison + spreadsheet template)
14. How to add blood test results to Apple Health (and what to use instead)
15. Is it safe to upload blood test results to ChatGPT?
16. Export Oura data to Claude/ChatGPT
17. Export Whoop data to Claude/ChatGPT
18. Export Garmin data to ChatGPT
19. Mi Band / Xiaomi Smart Band 10 iPhone app (+ Band 8/9 model pages)
20. Colmi ring app for iPhone / Apple Health (+ R02–R12 model pages)
21. Smart ring without subscription (buyer guide)
22. Self-hosted health and fitness tracker (r/selfhosted angle)
23. Open-source calorie counter / MyFitnessPal alternative roundup
24. Open-source health app (Android/iOS) roundup
25. Apple Health alternative for Android
26. Connect Huawei Health to Apple Health / Google Fit / Health Connect
27. PT: vitamina D valores de referência em Portugal
28. PT: hemoglobina glicada IFCC: valores e tabela
29. PT: como ler análises ao sangue (+ jejum FAQ)
30. PT: rastreios por idade em Portugal (colorretal, mama, colo do útero)
31. Screening ages compared: US vs UK vs Portugal
32. Ferritin normal range: the 2026 ASH cutoffs explained
33. Optimal range vs reference range: why labs differ
34. ApoB vs LDL (+ Lp(a) units)
35. HRV by age, and why Garmin, Oura, Whoop and Apple numbers differ
36. Sleep stage accuracy by device
37. Food diary template (PDF/Excel/Sheets) + food and symptom diary
38. Blood pressure log printable
39. EFSA vs US nutrient reference values table (hub)
40. Vitamin D daily intake: EU vs US vs UK
41. Fitness tracker / Whoop alternative without subscription
42. Garmin Connect+ alternative: is it worth it?
43. Garmin watch model pages (top 20 watches, iPhone/Android status)
44. B12, creatinine and testosterone converters (batch of 3)
45. HOMA-IR calculator (mg/dL and mmol/L)
46. Health Connect export (CSV / export.db) + viewer support
47. Withings, Polar, Coros and Suunto export guides
48. PT: variabilidade da frequência cardíaca: valores normais
49. Period/cycle tracker privacy
50. Amazfit on iPhone without Zepp + Helio Strap model page

## Avoiding a scaled-content penalty on programmatic pages

**The policy.** Google's scaled content abuse policy (March 2024) targets many pages made mainly to manipulate rankings, however they were produced ([Google Search Central](https://developers.google.com/search/blog/2024/03/core-update-spam-policies)). Volume alone is not a violation. But John Mueller has warned that low-value programmatic pages make Google doubt the whole site, and that old pages keep counting against it after a cleanup ([SEJ](https://searchenginejournal.com/google-says-old-low-value-pages-may-affect-site-recovery/588837), [TechWyse](https://www.techwyse.com/news/search-seo/google-john-mueller-programmatic-seo-site-trust-recovery)). YMYL pages get the strictest review, so the risk is higher here than for a typical SaaS site.

**Device model pages (biggest risk: 190 Garmin models and more).**

- Only index a model if it has unique facts: per-platform sync status, the specific metrics that sync, Bluetooth Classic vs BLE, Gadgetbridge status, and a known-issues note.
- Set "connection check only" and "experimental, nothing syncs" models to noindex, or merge them into the brand hub table, as is done now for unlinked rows.
- Merge sizes and variants into one page (Forerunner 265/265S, Band 9/9 Active).
- Don't generate "model × assistant" or "model × country" pages.

**Converter pages.**

- Each needs the marker-specific factor with its primary source (for example CDC NHANES 2.4959 for 25(OH)D, and the D2 exception).
- Add a common-values table matching the numeric searches, a "which unit does your country use" note (US mg/dL; UK, PT and EU vary), and a worked example from a real lab report layout.
- Don't build pages for unit pairs nobody searches.

**Biomarker and nutrient pages (YMYL).**

- Hand-write them. Show a named reviewer and their credentials, and a last-reviewed date (the site already has an editorial policy).
- Cite guidelines rather than consumer sites, and present ranges as "your lab's range is what applies".
- Make no diagnosis or treatment claims, in line with the not-a-medical-device position.
- Start with about 10 markers that have a units or guideline-change hook. Don't mass-produce 60.
- For nutrients, each page must carry the EU vs US difference and the reason for it, otherwise it duplicates NIH ODS.

**AI guides.**

- wellnessproject.ai already publishes programmatic multilingual "connect X to Y" guides. Win on real steps, real screenshots, privacy and consent details, and the EU availability angle, not on page count.

**Portuguese pages.**

- Write in pt-PT, not machine-converted from English or pt-BR. Use PT units, PT lab terms (TGP, análises ao sangue) and DGS/SNS sources. Real localization makes them unique and avoids pt-BR duplicate signals.

**Quality controls.**

- Release in small batches and watch Search Console index coverage. Noindex anything that goes "crawled, not indexed" for 60+ days rather than letting it pile up.
- Keep llms.txt and the markdown page twins current: AI answer engines cite structured tables, conversion factors and dated guideline changes, which suits clusters 2, 5 and 10.

**Facts to verify before writing:** exact mammogram and colorectal age ranges for DGS 2026, and the current Google Fit API shutdown date. My searches did not settle either.
