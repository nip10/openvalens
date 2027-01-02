# Android onboarding from launch to Today

On a fresh install, **Create a Cloud account** opens registration in one tap. **Sign in** and **Use another server** remain available. After email verification, a new member has **two steps**. Answer the eligibility question and any outstanding consent, then choose one task or tap **Explore Today**.

Tested on 2 January 2027 with OpenValens 1.5.3 (baseline `ffec1fb4` and the Cloud-first changes in this checkout), a Pixel 7 emulator running Android 16, and English in light mode. The local Cloud server captured outbound email for synthetic accounts. The app submitted the codes to the normal verification endpoints.

> **Regression checks.** Android Back stays on the required eligibility screen. Back from the device catalog returns to Connect. The original build reached home on both paths. Both checks passed on the updated emulator build.

## Cloud and local entry

On the original build, **Where is your account?** → **Use OpenValens Cloud** opened sign-in, with **Create an account** below the other sign-in options. On the updated build, **Create a Cloud account** opens the in-app email form directly. Android Back returns to Cloud sign-in. **Sign in** also opens that screen directly. Both buttons select `app.openvalens.com`. We checked the public forms without submitting any information. A saved session opens Today or resumes unfinished setup.

The [Cloud acquisition review](../research/reports/Cloud%20acquisition%20and%20onboarding.md) explains the changes and the remaining work. The rest of the walkthrough uses the disposable local server.

## Start with a new local account

Use an Android test build with no saved server or session and a new synthetic email address. Clearing local app data alone won't make an existing account new. The server remembers setup progress.

| Screen                    | Action                                                                                                                                          | What to check                                                                                                                                            |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Launch                    | Open OpenValens.                                                                                                                                | After the splash, the OpenValens Cloud card appears. A saved or build-time server skips it.                                                              |
| OpenValens Cloud          | Tap **Use another server**, type `http://localhost:3410` and tap **Connect**.                                                                   | The app checks the server. Confirm **Signing in to localhost:3410** before entering test data.                                                           |
| Sign in                   | Tap **Create an account**. Scroll if needed.                                                                                                    | The form opens inside the app. **Change server** returns to the server picker after confirmation.                                                        |
| Create your account       | Enter an unused `@example.com` address. Check the terms of service, privacy policy and health data consent separately. Tap **Email me a code**. | All three boxes start empty. The action stays disabled until all three are checked. The consent shows its version. An invalid email keeps the form open. |
| Enter the code we emailed | Check the destination, enter the six digits and tap **Create account**.                                                                         | The code lasts one hour. **Send a new code** and **Use a different email** are available. Success signs the user in and opens setup.                     |

**Local QA.** The test build permits HTTP for local addresses. The emulator reaches the host through `adb reverse`. This server runs in Cloud mode, so it offers registration even though we entered it under **Use another server**. Keep test data on localhost. A server link or QR code can prefill the address for confirmation.

## 1. Before you start

**Are you 18 or older?** has three answers. **Continue** starts disabled. There is no **Skip**.

- **Yes, I'm 18 or older** enables adult personalisation.
- **No, I'm under 18** and **Prefer not to say** still allow record keeping. The app explains that personal guidance and references stay off.
- If the server requires consent and the current version hasn't been accepted, **Health data consent** also appears. Check **I agree to this health data processing** to proceed. A new account that accepted the current version at registration doesn't need to repeat it.

Tap **Continue**. This saves the answer. Birth year, sex, region, goals and module choices can wait until after arrival on Today.

## 2. Choose a task

**What would you like to do first?** opens a tool directly. The list depends on modules and role. **Back** from a form returns to the choices. **Back** from the choices revisits the eligibility answer. **Explore Today** ends setup without requiring a record, a device or a permission grant.

| Task                     | Action                                                                                        | What to check                                                                                               |
| ------------------------ | --------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Connect a watch or phone | Choose a category, search for your model or open **Choose your device**.                      | The permission sheet requires a separate action. The catalog returns to Connect.                            |
| Add a lab result         | Select a marker or add one, enter the value, unit, time and optional printed reference range. | After Save, Today shows the result in the unit entered and the supplied range.                              |
| Weight                   | Enter 70 kg, check the time and tap **Save**.                                                 | Today shows the value and time immediately. Open **View record** to see Body.                               |
| Water                    | Enter the amount, unit and time.                                                              | Opening and backing out leaves the preference alone. Saving a valid amount enables water logging if needed. |
| Last night's sleep       | Check bedtime and wake time. Quality is optional.                                             | Saving returns directly to Today with the entered times.                                                    |

### Device branch

Health Connect starts with no categories checked. Select sleep, activity, heart or body to enable **Review permissions**. The first request asks for read access to selected categories only. Background access and extended history are separate in Settings. On iOS the button says **Continue**. Apple Health does not reveal whether read access was denied.

Try **Sleep sessions and stages** alone and inspect the operating system sheet. After denial or an empty sync, use **Log manually**, change phone permissions or retry. A granted permission alone does not count as a record. The sync distinguishes waiting for processing, no new records, partial access and failure. **Go to Today** ends setup.

Search for **Amazfit Balance 2**. A result explains the model's connection path. **Choose your device** opens the catalog. Press Android Back, verify the Connect screen is still there, then press Back again to return to the task choices.

## Home screen

Look for **Today**, a greeting and the date. The bottom bar shows Training, Today, Timeline, Log, Food and Body on a new account. A first save shows a one-time receipt above the tiles. A queued entry is labelled as waiting for sync. **View record** opens the relevant section. **Dismiss** clears the receipt. On relaunch the record remains and the receipt stays closed.

**Explore Today** offers **Add a record** and **Connect a device**. The six optional tools are in **Profile › Setup** on mobile and **Settings › Setup** on the web. Privacy choices, reminders and goals no longer contribute to a completion score.

## Other paths to check

- **Interrupted registration.** From saved Cloud sign-in, choose **Create an account**, enter the same email, then **I already have a sign-up code**. The server verifies the original request and consent. To change the address or request another email after restarting, choose **Start again or request a new code** and review the unticked boxes.
- **Existing account.** Enter the email on **Sign in**, then tap **Email me a sign-in link**. The email contains a link and a six-digit code valid for 10 minutes. Enter that code on the next screen or open the link. **Use a pre-issued access code** on the initial form is a separate path for a pre-issued review code. Requesting a sign-in link never creates an account.
- **Server-dependent choices.** Google, Apple, a configured identity provider and **Try the demo** depend on server capabilities. The demo opens read-only synthetic data. A self-hosted instance uses web setup or an invitation to create accounts. A new instance administrator may see **Your server checklist** before the numbered steps.
- **Interrupted setup.** A normal launch returns to the age and consent step if it is still unanswered. After that answer is saved, an interrupted setup resumes at the task choices. A completed or dismissed first run doesn't open automatically again.
- **Connection errors.** An empty, malformed, insecure, unreachable or incompatible address should leave a way to correct it. An already selected server can offer **Retry** or **Change server**. Review the warning about unsynced data before changing servers.
- **Email errors.** A wrong code stays on the code form. An address already registered receives a sign-in reminder instead of a new sign-up code. If account creation succeeds without a session, return to **Sign in**.

## Test references

The updated Android run covered local email registration, code verification, the two Back checks, saving 70 kg, opening Body and a cold launch. Selecting sleep alone produced a sleep-only Android read sheet. Both refusal and a grant with an empty store kept manual logging available. The lab route showed 91 mg/dL and the entered 70–100 range on both Today and Labs. Opening Water and going back left logging off. The iOS simulator covered local registration, declining to state an age, entering and leaving Connect and exploring Today. Web registration through a locally captured link reached a manual lab save with its printed range. Original QA also covered invalid email, the three age answers, renewed consent and email code sign-in. Real delivery, external identity providers, physical device pairing and populated health stores still require separate testing.

See the [registration checks](../research/notes/cloud-onboarding/access-and-store-checks.md) for controlled inboxes, interruption recovery and store builds. The [Maestro setup](e2e.md) covers the test build, ports and synthetic accounts. The default stack runs email in dry-run mode. [Flow 01](../../apps/native/.maestro/flows/01-server-choice.yaml) checks both public Cloud forms without submitting any data, then switches to the local server. [Flow 02](../../apps/native/.maestro/flows/02-sign-up-and-sign-in.yaml) uses the helper to create the account, then signs in via a magic link. It does not exercise the sign-up code form. [Flow 03](../../apps/native/.maestro/flows/03-onboarding.yaml) covers the weight and device-search route. [Shared onboarding rules](../../packages/api/src/presenters/onboarding.ts) and the [Android and iOS screen controller](../../apps/native/app/onboarding/%5Bstep%5D.tsx) define when setup opens and how it ends.
