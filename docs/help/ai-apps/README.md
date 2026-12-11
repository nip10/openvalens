# Connect an AI app to your OpenValens records

You can let an AI app, such as Claude, ChatGPT, Cursor or a model running on
your own computer, read your OpenValens records so it can answer questions
about your sleep, training, labs and other measures. The app reads only
**your own records in one workspace**, and only what you allow. It changes
nothing unless you also let it add entries, and then it can delete only the
entries it added.

Open **Settings → Connected AI apps** in the OpenValens web app to see what is
connected, make a personal key, read each app's recent activity and revoke
access.

## Pick your app

| App                                    | How it signs in                        | Needs a public HTTPS server |
| -------------------------------------- | -------------------------------------- | --------------------------- |
| [claude.ai](claude-ai.md)              | Sign in with OpenValens                | Yes                         |
| [Claude Desktop](claude-desktop.md)    | Sign in with OpenValens (as claude.ai) | Yes                         |
| [Claude Code](claude-code.md)          | Sign in with OpenValens, or a key      | No, with a key              |
| [Cursor](cursor.md)                    | A personal key, or sign in             | No, with a key              |
| [ChatGPT](chatgpt.md)                  | Sign in with OpenValens                | Yes                         |
| [A local model or app](local-model.md) | A personal key                         | No                          |

## Guides by device

From your watch or phone to an AI app, step by step:

- [Your Garmin data in Claude, without Garmin's cloud](guides/garmin-claude.md)
- [Amazfit (Zepp) data in ChatGPT](guides/amazfit-zepp-chatgpt.md)
- [Apple Health data in Claude](guides/apple-health-claude.md)
- [Health Connect data in Claude on Android](guides/health-connect-claude.md)
- [Huawei watch data in ChatGPT](guides/huawei-chatgpt.md)

## Before you start

- **Your server address.** It ends in `/api/mcp`, for example
  `https://openvalens.example.com/api/mcp`. Settings → Connected AI apps shows
  yours under "How to connect an app".
- **Is it turned on?** On OpenValens Cloud it is. On a self-hosted server the
  operator has to set `MCP_ENABLED=true`; until then the settings page is
  hidden. See [Connected AI apps for operators](../../ai-apps.md).
- **Only the workspace owner can connect apps for now**, because a workspace
  holds one person's records. The owner can also turn **Members can connect AI
  apps** off in Settings, which pauses every key and connection in that
  workspace.
- **Web apps need a public server.** claude.ai, Claude Desktop's connectors
  and ChatGPT connect from the vendor's own servers, not from your computer.
  Your OpenValens server must be reachable from the internet over HTTPS. A
  server on a home network or VPN works with a personal key from an app on
  your own computer (Claude Code, Cursor, a local model).

## What the app can read

You choose when you connect:

- **Your records** (always): labs, sleep, workouts, steps, vitals, weight and
  body composition, supplements and goals, including what your phone syncs
  from Apple Health or Health Connect.
- **Nutrition**, **private body measurements**, **notes**, **custom
  trackers** (including mindful minutes and daily mood from Apple Health or
  Health Connect) and your **pain log**: each off unless you tick it.

Cycle data and progress photos are never shared with any app.

Before you connect, the consent screen (and the personal key form) tells you:

- the app is a third-party app, which can be an AI service. OpenValens doesn't
  run it and has no agreement with it. Once it has your data, its own terms
  and privacy policy apply, which may let it store your data or use it to
  train models;
- which Apple Health or Health Connect data the permissions you chose include;
- your data is shared only so the app can help you with your own health and
  fitness, never used for advertising and never sold;
- disconnecting stops new reads at once but doesn't delete what the app
  already has.

**Connect** (or **Create key**) works only after you tick "I want to send this
health data to …", which is never ticked for you. This consent (`mcp-v2`) is
separate from Coach AI consent. The mobile app shows the same notice in
Settings → Connected AI apps, where you can also revoke a connection.

## Personal keys

A key works like a password for one app. Make one in **Settings → Connected AI
apps → Personal keys → Create key**: give it a name, choose what it may read
and when it expires (30, 90 or 365 days, or never), and agree to the consent.
The key starts with `ov_` and is shown **once**; copy it then. You can have up
to ten active keys. Creating one sends you a security email.

## Revoke access

In **Settings → Connected AI apps**, select **Revoke** next to the connection
or key. The app stops reading your records on its next request. What it
already read stays with the app. You can also remove the server from the app
itself (each page below says how), but revoking in OpenValens is what cuts
access.

If you get an email about a key or connection you did not make, revoke it from
the link in that email and change your sign-in details.
