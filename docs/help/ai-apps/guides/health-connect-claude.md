# Health Connect data in Claude on Android

**In short:** the OpenValens app for Android reads Health Connect (weight,
body fat, steps, heart rate, sleep, workouts and more, from any app or watch
that writes there) with your permission and sends it to your OpenValens
server. You then add OpenValens to Claude as a custom connector, once, on
claude.ai, and use it from Claude on your phone. Claude never sees your cycle
data or progress photos, and you can revoke it at any time.

OpenValens steps checked against the code of OpenValens 1.3.0 in December 2026. The Claude steps are on the [claude.ai page](../claude-ai.md), checked
against Anthropic's guides in November 2026.

## What you need

- An Android phone with Health Connect and the OpenValens app from Google
  Play, signed in to OpenValens Cloud or to your own server.
- A Claude plan that allows custom connectors (see the
  [claude.ai page](../claude-ai.md#what-you-need)). Claude connects from
  Anthropic's cloud, so a self-hosted server must be reachable over public
  HTTPS.

## 1. Sync Health Connect to OpenValens

1. In the OpenValens app, open **Settings**. Under **Health data**, the first
   row is **Health Connect**.
2. Tap **Continue** and allow the data types in Health Connect's permission
   screen. OpenValens asks only for the types of the modules you have turned
   on: weight, body fat, steps, heart rate, active calories, distance, sleep
   and workouts, plus mindfulness for custom trackers. The row then shows how
   many data types you allowed.
3. Tap **Sync now** for a first sync. With **Background sync** on, the app
   syncs again every few hours, when Android allows.

## 2. Connect Claude

Add the connector in a browser, on your phone or a computer:

1. In claude.ai, go to **Customize > Connectors**, select **Add**, then **Add
   custom connector**.
2. Enter a name (for example `OpenValens`) and the server address:
   `https://app.openvalens.com/api/mcp` on OpenValens Cloud, or
   `https://<your server>/api/mcp` on your own server. Click **Continue**,
   then **Add** and **Connect**.
3. OpenValens opens. Sign in, choose the workspace, tick only the extra
   records you want to share, tick "I want to send this health data to …" and
   select **Connect**.

The connector belongs to your Claude account, and Anthropic makes the
connection from its own cloud for every Claude client, the mobile apps
included. Anthropic's
[help article](https://support.claude.com/en/articles/11175166-getting-started-with-custom-connectors-using-remote-mcp)
doesn't describe adding one from the Android app, which is why you add it on
claude.ai first. If it doesn't show in the Claude app, use claude.ai in your
phone's browser.

## What Claude can and can't see

With the base permission, **Your records**, Claude can read what your phone
synced from Health Connect:

- sleep sessions;
- daily heart rate (average, lowest, highest);
- your daily weight and weight trend, and body composition;
- a 7-day average of your steps, in the health snapshot;
- your labs, supplements and goals, if you keep them in OpenValens.

Mindfulness sessions are a custom tracker: Claude reads them only if you tick
**Custom trackers** and the tracker's own AI switch is on.

It can't read:

- your **cycle data** or **progress photos**: no app can, whatever you tick;
- nutrition, private body measurements, notes or your pain log, unless you
  tick them;
- per-day step counts: only the 7-day average;
- the workouts Health Connect recorded: Claude's workout list holds the
  workouts you log in OpenValens.

It can add entries only if you tick a write permission, and then it can
delete only the entries it added.

## Revoke access

- In OpenValens: **Settings → Connected AI apps**, then **Revoke** next to
  Claude. The Android app has the same list under Settings → Integrations →
  Connected AI apps. Claude's next request is refused.
- In claude.ai: remove the connector under **Customize > Connectors**.
  Removing it there alone does not revoke it in OpenValens.

To stop the phone sending Health Connect data to OpenValens as well, remove
OpenValens's permissions in Health Connect.

What Claude already read stays with Anthropic under its own terms.

## Where your data goes

On OpenValens Cloud your records are stored in the EU, with our hosting
provider in Germany. Each AI app connection asks for your consent on its own,
and once Claude has your data, Anthropic's terms and privacy policy apply to
it.

## Try it

> How long did I sleep each night last week?

> **Example from the synthetic demo account.** The demo account (Alex
> Morgan) holds generated data, not a real person's, and the demo cannot be
> connected to an AI app. This answer was written from what the sleep tool
> returns for it. The demo data is regenerated every day, so the numbers are
> rounded.
>
> Each of the last seven nights was between about 8 h 20 min and 9 h 10 min,
> longer than your usual 7 to 8 hours over the previous months.
