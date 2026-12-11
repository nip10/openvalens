# Your Garmin data in Claude, without Garmin's cloud

**In short:** the OpenValens app for iPhone and Android reads your Garmin
watch directly over Bluetooth, with no Garmin Connect account, and sends the
records to your OpenValens server. You then add OpenValens to Claude as a
custom connector and approve what it may read. Claude sees your sleep, heart
rate, resting heart rate, HRV, blood oxygen and respiration from the watch,
never your cycle data or progress photos, and you can revoke it at any time.

OpenValens steps checked against the code of OpenValens 1.3.0 in December 2026. The Claude steps are on the [claude.ai page](../claude-ai.md), checked
against Anthropic's guides in November 2026.

## What you need

- A Garmin watch the [device list](https://openvalens.com/devices#garmin)
  marks **Supported**. Watches sync over Bluetooth LE on iPhone and Android.
  Edge bike computers sync recorded rides on Android only; other Garmin
  devices (navigators, chest straps) get connection checks only.
- The OpenValens app from the App Store or Google Play, signed in to
  OpenValens Cloud or to your own server.
- A Claude plan that allows custom connectors (see the
  [claude.ai page](../claude-ai.md#what-you-need)). Claude connects from
  Anthropic's cloud, so a self-hosted server must be reachable over public
  HTTPS.

Direct Bluetooth support is experimental: it runs while the app is open, and
no model is verified on hardware yet.

## 1. Sync the watch to OpenValens

1. In the OpenValens app, open **Settings**, then **Devices** under
   Integrations.
2. Under **Direct devices**, tap **Find nearby device**, then **Connect** next
   to your watch.
3. The first time, tap **Save connected device as new binding**.
4. Tap **Sync steps**. The watch's FIT files sync when it connects:
   exact-minute steps, heart rate, sleep, nightly HRV, resting heart rate,
   blood oxygen, respiration and workouts.
5. Tap **Retry upload** to send the saved records to your server.

If the app says "The Garmin watch refused to open its data link", close other
apps connected to the watch, restart it, then sync again. On days when your
phone or a cloud account also sends steps, those steps count for the whole
day and the watch's steps are kept aside.

## 2. Connect Claude

1. In claude.ai, go to **Customize > Connectors**, select **Add**, then **Add
   custom connector**.
2. Enter a name (for example `OpenValens`) and the server address:
   `https://app.openvalens.com/api/mcp` on OpenValens Cloud, or
   `https://<your server>/api/mcp` on your own server. Click **Continue**,
   then **Add** and **Connect**.
3. OpenValens opens in your browser. Sign in, choose the workspace, tick only
   the extra records you want to share, tick "I want to send this health data
   to …" and select **Connect**.

The full steps, including Team and Enterprise plans, are on the
[claude.ai page](../claude-ai.md#steps). The connector also works in Claude
Desktop ([Claude Desktop](../claude-desktop.md)).

## What Claude can and can't see

The consent screen lists what you are sharing. With the base permission,
**Your records**, Claude can read:

- sleep sessions;
- daily heart rate (average, lowest, highest), resting heart rate, HRV, blood
  oxygen and respiration;
- a 7-day average of your steps, in the health snapshot;
- your weight, labs, supplements and goals, if you keep them in OpenValens.

It can't read:

- your **cycle data** or **progress photos**: no app can, whatever you tick;
- nutrition, private body measurements, notes, custom trackers or your pain
  log, unless you tick them;
- per-day step counts: only the 7-day average;
- the workouts your watch recorded: Claude's workout list holds the workouts
  you log in OpenValens.

It can add entries only if you tick a write permission, and then it can
delete only the entries it added.

## Revoke access

- In OpenValens: **Settings → Connected AI apps**, then **Revoke** next to
  Claude. The mobile app has the same list under Settings → Integrations →
  Connected AI apps. Claude's next request is refused.
- In claude.ai: remove the connector under **Customize > Connectors**.
  Removing it there alone does not revoke it in OpenValens.

What Claude already read stays with Anthropic under its own terms.

## Where your data goes

On OpenValens Cloud your records are stored in the EU, with our hosting
provider in Germany. Garmin's servers are not involved: the app talks to the
watch directly. Each AI app connection asks for your consent on its own, and
once Claude has your data, Anthropic's terms and privacy policy apply to it.

## Try it

> How has my resting heart rate changed over the last three months?

> **Example from the synthetic demo account.** The demo account (Alex
> Morgan) holds generated data, not a real person's, and the demo cannot be
> connected to an AI app. This answer was written from what the daily vitals
> tool returns for it. The demo data is regenerated every day, so the numbers
> are rounded.
>
> Your resting heart rate was about 62 bpm three months ago and about 60 bpm
> a month ago. Over the last week it has been around 56 bpm. OpenValens keeps
> your records; it can't tell you what the change means for your health, so
> ask a healthcare professional if it worries you.
