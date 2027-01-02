# Android onboarding from launch to Today

On a fresh install, **Create a Cloud account** opens registration in one tap. **Sign in** and **Use another server** remain available. After email verification, a new member has **two steps**. Answer the eligibility question and any outstanding consent, then choose one task or tap **Explore Today**.

Tested on 2 January 2027 with OpenValens 1.5.3 (baseline `ffec1fb4` and the Cloud-first changes in this checkout), a Pixel 7 emulator running Android 16, and English in light mode. The local Cloud server captured outbound email for synthetic accounts. The app submitted the codes to the normal verification endpoints.

> **Regression checks.** Android Back stays on the required eligibility screen. Back from the device catalog returns to the task choices. The original build reached home on both paths. Both checks passed on the updated emulator build.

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

| Task                              | Action                                                                                        | What to check                                                                                               |
| --------------------------------- | --------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Connect a watch, phone or account | Choose Bluetooth, phone import or account linking.                                            | Only phone import can ask for health read access.                                                           |
| Add a lab result                  | Select a marker or add one, enter the value, unit, time and optional printed reference range. | After Save, Today shows the result in the unit entered and the supplied range.                              |
| Weight                            | Enter 70 kg, check the time and tap **Save**.                                                 | Today shows the value and time immediately. Open **View record** to see Body.                               |
| Water                             | Enter the amount, unit and time.                                                              | Opening and backing out leaves the preference alone. Saving a valid amount enables water logging if needed. |
| Last night's sleep                | Check bedtime and wake time. Quality is optional.                                             | Saving returns directly to Today with the entered times.                                                    |

### Device branch

The three choices open separately. Selecting a route alone should never request access.

- **Find a watch or ring** opens the catalog above the Bluetooth controls. Keep the device nearby and awake. Search for **Amazfit Balance 2**. Check that the input and the first match remain visible with the keyboard open. Searching the catalog alone should leave Bluetooth idle. Android Back or **Choose another task** returns to the choices.
- **Import phone data** starts with no categories checked. Select **Sleep sessions and stages** alone and use **Review permissions and import** on Android or **Continue to Apple Health** on iOS. Check the system sheet. Existing grants can shorten or remove that sheet. Apple Health keeps read grants private.
- **Link a supported account** lists the configured providers or explains that none is available. The browser handles authorisation. Sign in with the same account there.
- **Explore Today** ends setup without requiring access. **Log manually** returns to the task choices.

The phone selection narrows this import only. Later syncs apply the enabled modules and the phone’s grants, including earlier grants. Background sync and extended history are separate choices in Settings. After a successful import, change the selection and refuse a request. The earlier reading and its import time belong under **Last import**. Check **Latest attempt** for the new outcome. Try a mixed batch and open **View record** to compare the accepted reading’s local time with its import time. A queued batch has no reading until the server applies it.

For an empty store, check that the source app shares a recent record with the phone’s health service. Check system access and retry. The installed Android bridge, `react-native-health-connect` 4.1.3, uses `androidx.health.connect:connect-client:1.1.0` and exposes no Matchmaking feature probe or launch method. Keep manual search and the settings shortcut. Evaluate [Matchmaking](https://developer.android.com/health-and-fitness/health-connect/ui/matchmaking) only when a bridge and a supported device can confirm availability for a type with read access. Compare recovery to a real imported record against the existing steps, without adding a permission or a required screen.

### Cloud handoff release checks

The Cloud QR and phone link open `https://openvalens.com/phone` or `/pt/phone`. Both pages offer an app link, store links and a web exit. Neither sends analytics. To enable Android verification, set the repository variable `PLAY_APP_SIGNING_SHA256` to the public, colon-separated SHA-256 fingerprint of the Play app signing certificate. The site image build uses the same argument. An unset fingerprint produces an empty association list. Check the deployed `/.well-known/assetlinks.json` and `/.well-known/apple-app-site-association` against the signed releases. Rebuild the native apps to include the verified paths.

Use a signed install and a clean phone in Safari and Chrome. Try a blocked link too. Verify that sign-in uses the same account, that an existing Cloud session can confirm the task, and that following the link while using a different server asks before switching. Self-hosted links continue to offer that server’s origin directly. Use synthetic accounts and no live submissions during local checks.

## Home screen

Look for **Today**, a greeting and the date. The bottom bar shows Training, Today, Timeline, Log, Food and Body on a new account. A first save shows a one-time receipt above the tiles. A queued entry is labelled as waiting for sync. **View record** opens the saved entry in the receipt. Change the value, tap **Save correction** and check the matching tile. Phone sync receipts link to the timeline. **Dismiss** clears the receipt. On relaunch the record remains and the receipt stays closed.

**Explore Today** offers **Add a record** and **Connect a device**. For a new member who can log, those actions return after relaunch until a record arrives or the member dismisses them. Return to Today after a phone sync to check the change. The six optional tools are in **Profile › Setup** on mobile and **Settings › Setup** on the web. Privacy choices, reminders and goals no longer contribute to a completion score.

## Other paths to check

- **Interrupted registration.** From saved Cloud sign-in, choose **Create an account**, enter the same email, then **I already have a sign-up code**. The server verifies the original request and consent. To change the address or request another email after restarting, choose **Start again or request a new code** and review the unticked boxes.
- **Existing account.** Enter the email on **Sign in**, then tap **Email me a sign-in link**. The email contains a link and a six-digit code valid for 10 minutes. Enter that code on the next screen or open the link. **Use a pre-issued access code** on the initial form is a separate path for a pre-issued review code. Requesting a sign-in link never creates an account.
- **Server-dependent choices.** Google, Apple, a configured identity provider and **Try the demo** depend on server capabilities. The demo opens read-only synthetic data. A self-hosted instance uses web setup or an invitation to create accounts. A new instance administrator may see **Your server checklist** before the numbered steps.
- **Interrupted setup.** A normal launch returns to the age and consent step if it is still unanswered. After that answer is saved, an interrupted setup resumes at the task choices. A completed or dismissed first run doesn't open automatically again.
- **Connection errors.** An empty, malformed, insecure, unreachable or incompatible address should leave a way to correct it. An already selected server can offer **Retry** or **Change server**. Review the warning about unsynced data before changing servers.
- **Email errors.** A wrong code stays on the code form. An address already registered receives a sign-in reminder instead of a new sign-up code. If account creation succeeds without a session, return to **Sign in**.

## Test references

On the combined Android build, a fresh synthetic registration was interrupted at the code screen. Relaunching, entering the same address and choosing **I already have a sign-up code** completed verification with the original email. Reopening the app after the eligibility answer restored the task chooser. Flow 03 covered both Back checks, all three connection choices, searching with the keyboard open and logging 70 kg. **View record** opened that reading. A correction to 70.5 kg updated the tile and survived a cold launch without a second receipt. On the final build, a second pass through the standalone Connect tool confirmed that the keyboard leaves the search query, first match and **Find it nearby** action visible.

Earlier local runs covered Body and the other branches. Selecting sleep alone produced a sleep-only Android read sheet. Both refusal and a grant with an empty store kept manual logging available. The lab route showed 91 mg/dL and the entered 70–100 range on both Today and Labs. Opening Water and going back left logging off. The iOS simulator covered local registration, declining to state an age, entering and leaving Connect and exploring Today. Web registration through a locally captured link reached a manual lab save with its printed range. Original QA also covered invalid email, the three age answers, renewed consent and email code sign-in. Real delivery, external identity providers, physical device pairing and populated health stores still require separate testing.

See the [registration checks](../research/notes/cloud-onboarding/access-and-store-checks.md) for controlled inboxes, interruption recovery and store builds. The [Maestro setup](e2e.md) covers the test build, ports and synthetic accounts. The default stack runs email in dry-run mode. [Flow 01](../../apps/native/.maestro/flows/01-server-choice.yaml) checks both public Cloud forms without submitting any data, then switches to the local server. [Flow 02](../../apps/native/.maestro/flows/02-sign-up-and-sign-in.yaml) uses the helper to create the account, then signs in via a magic link. It does not exercise the sign-up code form. [Flow 03](../../apps/native/.maestro/flows/03-onboarding.yaml) covers the weight and device-search route. [Shared onboarding rules](../../packages/api/src/presenters/onboarding.ts) and the [Android and iOS screen controller](../../apps/native/app/onboarding/%5Bstep%5D.tsx) define when setup opens and how it ends.
