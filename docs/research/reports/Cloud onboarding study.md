# Testing a second visit

For [#721](https://github.com/nip10/openvalens/issues/721) and the sync review in [#720](https://github.com/nip10/openvalens/issues/720). This is a facilitator guide, with no participant results yet.

## Start with the unprompted journey

Use a fresh synthetic account and the local test inbox. Obtain consent and have the participant use the test phone. Do not connect real devices, open personal inboxes, send invitations or start Checkout. Ask what they expect the service to do and how they would start. Let them choose an action and explain the first result in their own words. Observe before helping. Ask what, if anything, would bring them back.

Tally one first obstacle per attempt. Choose among discovery, price, registration, delivery, code or link, consent, task selection, connection, permissions, first save, finding the record again, no obstacle and unknown. Record whether help was required, whether they reached the expected result and whether they could find it again after restarting. Avoid free text, participant identifiers, medical details and recordings. Prioritise repeated blocks, especially failed or duplicate saves. Stop the study on unexpected disclosure, data loss or inaccessible controls.

## Try one change at a time

The [web preview](../../../apps/web/src/components/onboarding/study.tsx) requires a loopback web and API host, a synthetic `@example.com` trial owner and an explicitly selected variant. On the local dashboard, set `sessionStorage.setItem("ov-study", "return")` in the test browser and reload. Substitute one value from the table. Remove it with `sessionStorage.removeItem("ov-study")` and reload for the control. Use a fresh browser context for each participant. The variants send no analytics and have no response storage. Dismissal is local to the current screen.

| Variant  | When to show it                                               | Task and decision                                                                                                                                                                                                                                                                                                                                                    |
| -------- | ------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `return` | After the first successful record                             | Ask for a second entry or a check of the latest sync. Repeat on days 2–7. Tally active review separately from saving another record. Check accidental duplicate saves and dismissals.                                                                                                                                                                                |
| `trial`  | After first value in a workspace owned by the participant     | Ask when access changes, what the monthly plan costs, whether the trial automatically bills and where to manage it. Check the actual owner price fixture and end date. The preview stays hidden for missing prices, a chosen subscription, a member, expired access or self-hosting. Watch billing questions and first paid invoices only after full trial exposure. |
| `family` | Only after a useful second visit, selected by the facilitator | Ask what a member sees, what stays private, what an owner can do and how to stop future access. Show the explanation without opening an invite form. Stop on any misunderstanding about private, shared or previously copied information.                                                                                                                            |
| `exit`   | Only after the participant says they want to stop             | Let the participant choose Finish this session. They may choose one fixed reason or dismiss the question. It is a simulated end to the study. It does not sign out or cancel a plan. Count declines separately.                                                                                                                                                      |

Do not suggest reminders first. If requested, ask whether a single, opt-in reminder such as “Open OpenValens” would help. Explain how to turn it off. Never schedule a real notification during the study. Track interest, refusals and requests to disable it separately.

## Check deliberate review

Use the same fabricated record in three conditions. Let an import complete while the app stays in the background. Repeat with Today open but no interaction. Finally, ask the participant to intentionally open the newly arrived record and identify its source and date. Count only the last case as a successful review. A failed search is an attempted review. Review and a new entry remain distinct. Do not change the days 2–7 entry metric or collect events for this experiment.

Report only aggregate counts for groups with at least five eligible attempts. Keep suppression across comparisons, including any split by task. Qualitative sessions reveal obstacles, and the optional question samples people willing and able to answer. Neither estimates prevalence among visitors who never reached the dashboard. Review privacy, accessibility and evidence of repeated need before a wider test. See the [weekly reach review](../../analytics.md#weekly-cloud-acquisition-review) for the service checks that come first.

## Local verification

In a synthetic browser session, the normal dashboard had no study prompt. The return variant opened the logging action. The family explanation showed visibility and removal with no address field. The exit question appeared only after choosing to finish. A missing price hid the trial summary. A mocked owner billing response showed its monthly price and date. Unit tests cover exclusions and hidden states. No live purchase, external email, participant response or reminder was generated.
