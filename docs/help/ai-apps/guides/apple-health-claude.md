# Apple Health data in Claude

**In short:** the OpenValens app for iPhone reads Apple Health (weight, body
fat, steps, heart rate, sleep, workouts and more) with your permission and
sends it to your OpenValens server. You then add OpenValens to Claude as a
custom connector and approve what it may read. Claude reads your records
through OpenValens, never your cycle data or progress photos, and you can
revoke it at any time.

OpenValens steps checked against the code of OpenValens 1.3.0 in December 2026. The Claude steps are on the [claude.ai page](../claude-ai.md), checked
against Anthropic's guides in November 2026.

## What you need

- An iPhone with the OpenValens app from the App Store, signed in to
  OpenValens Cloud or to your own server.
- A Claude plan that allows custom connectors (see the
  [claude.ai page](../claude-ai.md#what-you-need)). Claude connects from
  Anthropic's cloud, so a self-hosted server must be reachable over public
  HTTPS.

## 1. Sync Apple Health to OpenValens

1. In the OpenValens app, open **Settings**. Under **Health data**, the first
   row is **Apple Health**.
2. Tap **Continue** and allow the data types in Apple's Health permission
   screen. OpenValens asks only for the types of the modules you have turned
   on: weight, body fat, steps, heart rate, active calories, distance, sleep
   and workouts, plus mindful minutes and State of Mind for custom trackers.
3. Tap **Sync now** for a first sync. With **Background sync** on, the app
   syncs again every few hours, when iOS allows.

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

The consent screen says which Apple Health data each permission includes.
The full steps are on the [claude.ai page](../claude-ai.md#steps); the
connector also works in Claude Desktop ([Claude Desktop](../claude-desktop.md)).

## What Claude can and can't see

With the base permission, **Your records**, Claude can read what your iPhone
synced from Apple Health:

- sleep sessions;
- daily heart rate (average, lowest, highest);
- your daily weight and weight trend, and body composition;
- a 7-day average of your steps, in the health snapshot;
- your labs, supplements and goals, if you keep them in OpenValens.

Mindful minutes and State of Mind are custom trackers: Claude reads them only
if you tick **Custom trackers** and the tracker's own AI switch is on.

It can't read:

- your **cycle data** or **progress photos**: no app can, whatever you tick;
- nutrition, private body measurements, notes or your pain log, unless you
  tick them;
- per-day step counts: only the 7-day average;
- the workouts Apple Health recorded: Claude's workout list holds the
  workouts you log in OpenValens.

It can add entries only if you tick a write permission, and then it can
delete only the entries it added.

## Revoke access

- In OpenValens: **Settings → Connected AI apps**, then **Revoke** next to
  Claude. The iPhone app has the same list under Settings → Integrations →
  Connected AI apps. Claude's next request is refused.
- In claude.ai: remove the connector under **Customize > Connectors**.
  Removing it there alone does not revoke it in OpenValens.

To stop the iPhone sending Apple Health data to OpenValens as well, turn the
types off in the iPhone's Health settings for OpenValens.

What Claude already read stays with Anthropic under its own terms.

## Where your data goes

On OpenValens Cloud your records are stored in the EU, with our hosting
provider in Germany. Each AI app connection asks for your consent on its own,
and once Claude has your data, Anthropic's terms and privacy policy apply to
it.

## Try it

> What has my weight done over the last 90 days?

> **Example from the synthetic demo account.** The demo account (Alex
> Morgan) holds generated data, not a real person's, and the demo cannot be
> connected to an AI app. This answer was written from what the weight trend
> tool returns for it. The demo data is regenerated every day, so the numbers
> are rounded.
>
> Your weight went from about 68.4 kg 90 days ago to about 67.0 kg a month
> ago, and it is around 66.3 kg now: a steady drop of about 2 kg. You weighed
> in on most mornings.
