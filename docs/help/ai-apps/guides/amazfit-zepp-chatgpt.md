# Amazfit (Zepp) data in ChatGPT

**In short:** the OpenValens app for iPhone and Android reads an Amazfit
watch directly over Bluetooth once you enter the watch's 16-byte key, with no
Zepp login, and sends steps, heart rate and sleep to your OpenValens server.
You then add OpenValens to ChatGPT as a custom MCP server and approve what it
may read. ChatGPT never sees your cycle data or progress photos, and you can
revoke it at any time.

OpenValens steps checked against the code of OpenValens 1.3.0 in December 2026. The ChatGPT steps are on the [ChatGPT page](../chatgpt.md), checked
against OpenAI's guide in November 2026.

## What you need

- An Amazfit watch the device list marks **Supported**: Zepp OS models
  ([Amazfit, Zepp OS](https://openvalens.com/devices#zepp_os)) or older
  Amazfit, Zepp and Mi Band models
  ([older Amazfit](https://openvalens.com/devices#huami_legacy)).
- The watch's **device authentication key**: 32 hexadecimal characters
  (16 bytes). Zepp gives it out once, from your Zepp account;
  [Gadgetbridge's pairing guide](https://gadgetbridge.org/basics/pairing/huami-xiaomi-server/)
  explains how to get it. Never enter your Zepp password in OpenValens.
- The OpenValens app from the App Store or Google Play, signed in to
  OpenValens Cloud or to your own server.
- A ChatGPT plan and workspace that allow custom MCP servers, on the web (see
  the [ChatGPT page](../chatgpt.md#what-you-need)). ChatGPT connects from
  OpenAI's servers, so a self-hosted server must be reachable over public
  HTTPS.

Direct Bluetooth support is experimental: it runs while the app is open, and
no model is verified on hardware yet.

## 1. Sync the watch to OpenValens

1. In the OpenValens app, open **Settings**, then **Devices** under
   Integrations.
2. Under **Direct devices**, tap **Find nearby device**, then **Connect** next
   to your watch.
3. The first time, tap **Save connected device as new binding**.
4. Enter the key under **Device authentication key**. The app links to
   **Gadgetbridge pairing help** if you don't have it yet.
5. Tap **Sync steps**. Zepp OS watches sync per-minute steps, heart rate and
   sleep (on older models, sleep is estimated from activity minutes).
6. If the app shows **Retry upload**, tap it to send the saved records to your
   server.

If the app says "The device rejected the authentication key", check the
16-byte key and try again.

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
- daily heart rate (average, lowest, highest) and resting heart rate;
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
  ChatGPT. The mobile app has the same list under Settings → Integrations →
  Connected AI apps. ChatGPT's next request is refused.
- In ChatGPT: disconnect or remove the plugin from its settings.

What ChatGPT already read stays with OpenAI under its own terms.

## Where your data goes

On OpenValens Cloud your records are stored in the EU, with our hosting
provider in Germany. Zepp's servers are not involved after you have the key:
the app talks to the watch directly. Each AI app connection asks for your
consent on its own, and once ChatGPT has your data, OpenAI's terms and
privacy policy apply to it.

## Try it

> @OpenValens How did I sleep this week compared with the rest of the last
> three months?

> **Example from the synthetic demo account.** The demo account (Alex
> Morgan) holds generated data, not a real person's, and the demo cannot be
> connected to an AI app. This answer was written from what the sleep tool
> returns for it. The demo data is regenerated every day, so the numbers are
> rounded.
>
> This week your nights were longer than usual: between about 8 h 20 min and
> 9 h 10 min. Over the previous months you slept about 7 hours on weeknights
> and nearly 8 hours at weekends.
