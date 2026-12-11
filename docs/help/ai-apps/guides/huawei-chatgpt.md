# Huawei watch data in ChatGPT

**In short:** the OpenValens app for Android reads many Huawei and Honor bands
and watches directly over Bluetooth, with no Huawei ID and no Huawei Health
app, and sends steps, heart rate and sleep to your OpenValens server. You then
add OpenValens to ChatGPT as a custom MCP server and approve what it may read.
ChatGPT never sees your cycle data or progress photos, and you can revoke it
at any time. You need an Android phone: these watches don't sync to the
iPhone app.

OpenValens steps checked against the code of OpenValens 1.3.0 in December 2026. The ChatGPT steps are on the [ChatGPT page](../chatgpt.md), checked
against OpenAI's guide in November 2026.

## What you need

- A Huawei or Honor model the
  [device list](https://openvalens.com/devices#huawei) marks **Supported**,
  such as the Huawei Band 4, 6, 7, 8, 9 and 10, the first Huawei Watch GT or
  the first Watch Fit. Newer watches, such as the Watch GT 2 and later, use Bluetooth
  Classic: the Android app can sync them, but the device list still marks
  them experimental.
- An Android phone with the OpenValens app from Google Play, signed in to
  OpenValens Cloud or to your own server. On iPhone the app can't sync these
  watches: Huawei's sign-in needs the watch's Bluetooth address, which iOS
  doesn't give apps.
- A ChatGPT plan and workspace that allow custom MCP servers, on the web (see
  the [ChatGPT page](../chatgpt.md#what-you-need)). ChatGPT connects from
  OpenAI's servers, so a self-hosted server must be reachable over public
  HTTPS.

Direct Bluetooth support is experimental: it runs while the app is open, and
no model is verified on hardware yet.

## 1. Sync the watch to OpenValens

1. If the watch is paired with the Huawei Health app or another phone, unpair
   it there first.
2. In the OpenValens app, open **Settings**, then **Devices** under
   Integrations.
3. Under **Direct devices**, tap **Find nearby device**, then **Connect** next
   to your watch.
4. The first time, tap **Save connected device as new binding**.
5. Tap **Sync steps**. The watch's history downloads: exact-minute steps,
   heart rate and sleep. Newer watches ask you to confirm pairing on the watch
   the first time: tap Confirm there within 30 seconds.
6. Tap **Retry upload** to send the saved records to your server.

No key is needed: the app signs in to the watch by itself.

## 2. Connect ChatGPT

1. Go to [ChatGPT Plugins](https://chatgpt.com/plugins), select the plus
   button, then **Add custom MCP server**.
2. Enter a name (for example `OpenValens`). Under **Connection**, enter the
   **Server URL**: `https://app.openvalens.com/api/mcp` on OpenValens Cloud, or
   `https://<your server>/api/mcp` on your own server.
3. For authentication, choose **OAuth**, review the warning and select **I
   understand and want to continue**.
4. Select **Create as a plugin**, then install it.
5. On the OpenValens consent screen, choose the workspace, tick only the
   extra records you want to share, tick "I want to send this health data to
   …" and select **Connect**.

In a chat, type `@` and pick the plugin. ChatGPT cannot use personal keys; it
always signs in.

## What ChatGPT can and can't see

With the base permission, **Your records**, ChatGPT can read:

- sleep sessions;
- daily heart rate (average, lowest, highest);
- a 7-day average of your steps, in the health snapshot;
- your weight, labs, supplements and goals, if you keep them in OpenValens.

It can't read:

- your **cycle data** or **progress photos**: no app can, whatever you tick;
- nutrition, private body measurements, notes, custom trackers or your pain
  log, unless you tick them;
- per-day step counts: only the 7-day average.

It can add entries only if you tick a write permission, and then it can
delete only the entries it added.

## Revoke access

- In OpenValens: **Settings → Connected AI apps**, then **Revoke** next to
  ChatGPT. The Android app has the same list under Settings → Integrations →
  Connected AI apps. ChatGPT's next request is refused.
- In ChatGPT: disconnect or remove the plugin from its settings.

What ChatGPT already read stays with OpenAI under its own terms.

## Where your data goes

On OpenValens Cloud your records are stored in the EU, with our hosting
provider in Germany. Huawei's servers are not involved: the app talks to the
watch directly. Each AI app connection asks for your consent on its own, and
once ChatGPT has your data, OpenAI's terms and privacy policy apply to it.

## Try it

> @OpenValens On how many nights this week did I sleep more than 8 hours?

> **Example from the synthetic demo account.** The demo account (Alex
> Morgan) holds generated data, not a real person's, and the demo cannot be
> connected to an AI app. This answer was written from what the sleep tool
> returns for it. The demo data is regenerated every day, so the numbers are
> rounded.
>
> On all seven: your nights this week were between about 8 h 20 min and
> 9 h 10 min.
