# How we describe OpenValens

**Applies to:** every place OpenValens is described · Last updated: 2026-12-11

One description of OpenValens, used word for word everywhere (#580). AI answer
engines and directories build their picture of a product from every place that
describes it, so our own surfaces must not disagree. Copy these texts; don't
paraphrase them. To change one, change it here first, then every surface in the
table below in the same pull request.

`scripts/brand.test.ts` reads the texts between the `brand:` markers and fails
when a surface it checks drifts, a text breaks its length limit, or a text uses
a term the wording rules ban (`apps/site/scripts/wording-rules.ts`).

## Name and tagline

<!-- brand:name -->

OpenValens

<!-- /brand:name -->

<!-- brand:tagline -->

Your private health record

<!-- /brand:tagline -->

The page title form is "OpenValens, your private health record". The App Store
subtitle is "Private health record".

## Short description

At most 80 characters: the Google Play short description and the MCP Registry
`description` (at most 100 there).

<!-- brand:short -->

Labs, sleep, workouts, food and your watch, in one private health record.

<!-- /brand:short -->

## One-liner

At most 160 characters: meta and Open Graph descriptions, the README's first
line, the GitHub repository description, the App Store promotional text and the
MCP server's `serverInfo.description`.

<!-- brand:one-liner -->

Labs, sleep, workouts, food and your watch, in one private health record. OpenValens is open source, hosted in the EU or on your own server.

<!-- /brand:one-liner -->

## Description

About 50 words: the README's first paragraph, directory listings (Claude
connectors, ChatGPT apps, Glama, mcp.so) and anywhere a paragraph fits.

<!-- brand:description -->

OpenValens is an open-source (AGPL) private health record for labs, sleep, workouts, food and body measurements. Use OpenValens Cloud, hosted in the EU, or self-host it with Docker. The iPhone, Android and web apps share one record; the phone apps sync 310+ wearables over Bluetooth without the maker's cloud. AI apps connect over MCP, only if you turn it on.

<!-- /brand:description -->

## Portuguese (pt-PT)

Faithful translations for the pt-PT store listing. Portuguese from Portugal.

<!-- brand:short-pt -->

Análises, sono, treinos, refeições e o seu relógio num registo de saúde privado.

<!-- /brand:short-pt -->

<!-- brand:one-liner-pt -->

Análises, sono, treinos, refeições e o seu relógio num registo de saúde privado. O OpenValens é de código aberto, alojado na UE ou no seu próprio servidor.

<!-- /brand:one-liner-pt -->

## Where each text is used

| Surface                                    | Text                    | Checked by `scripts/brand.test.ts` |
| ------------------------------------------ | ----------------------- | ---------------------------------- |
| `README.md`, bold first line               | one-liner               | yes                                |
| `README.md`, first paragraph               | description             | yes (starts with it)               |
| Google Play short description (en, pt-PT)  | short, short-pt         | yes                                |
| App Store promotional text (en, pt-PT)     | one-liner, one-liner-pt | yes                                |
| MCP `serverInfo.description`               | one-liner               | yes                                |
| `server.json` (MCP Registry) `description` | short                   | yes                                |
| ChatGPT app `plugin.json` `description`    | one-liner               | yes                                |
| Site meta and Open Graph (`apps/site`)     | one-liner               | no: the site checks its own copy   |
| Site `/llms.txt` blockquote (`apps/site`)  | one-liner               | no: read from here at build time   |
| Web app meta (`apps/web/index.html`)       | one-liner               | no                                 |
| GitHub repository description              | one-liner               | no: set in the repository settings |
| JSON-LD on the site (#581)                 | one-liner, description  | no                                 |

## Facts behind the texts

Each claim must stay true in production. Check them before a release:

- **Open source (AGPL):** GNU AGPL v3.0 or later (`LICENSE`).
- **Hosted in the EU:** OpenValens Cloud runs on a VPS in Nuremberg, Germany
  ([cloud operations](cloud-operations.md)).
- **Self-host with Docker:** [self-hosting](self-hosting/README.md).
- **310+ wearables over Bluetooth:** the home page's count of "Supported" models
  (`apps/site/scripts/devices.ts`, `supportedDeviceCount`). Some of them,
  the Garmin Edge bike computers and 34 Huawei/Honor watches, sync over
  Bluetooth Classic, which only the Android app has; on iPhone they get
  connection checks only. The iPhone count is lower (250+).
- **AI apps over MCP, only if you turn it on:** [connected AI apps](ai-apps.md).
  Every AI app needs a key or a connection the member creates.
