# OpenValens

**Labs, sleep, workouts, food and your watch, in one private health record. OpenValens is open source, hosted in the EU or on your own server.**

OpenValens is an open-source (AGPL) private health record for labs, sleep, workouts, food and body measurements. Use OpenValens Cloud, hosted in the EU, or self-host it with Docker. The iPhone, Android and web apps share one record; the phone apps sync 310+ wearables over Bluetooth without the maker's cloud. AI apps connect over MCP, only if you turn it on.
"Open" means open source; it never means your records are public. Every
workspace is invite-only, and you can export all of it at any time.

> **Status.** The current version is 1.5.0
> ([Releases](https://github.com/nip10/openvalens/releases)). Self-hosting is
> one supported install; [OpenValens Cloud](https://app.openvalens.com) is the
> hosted service, with sign-up on the web. You can
> [try the demo](https://app.openvalens.com/login?demo=true) without an
> account: a read-only synthetic record, refreshed daily. The phone app is on the
> [App Store](https://apps.apple.com/app/openvalens/id6829515766) and
> [Google Play](https://play.google.com/store/apps/details?id=com.openvalens.app),
> and connects to Cloud or to your own instance.

![The OpenValens dashboard: sleep, steps, heart rate and weight tiles over a 90-day weight chart](apps/site/public/screenshots/dashboard.webp)

<table>
  <tr>
    <td width="33%"><img src="apps/site/public/screenshots/sleep.webp" alt="Sleep: last night's duration and stages, averages and a 30-day trend" /><br />Sleep</td>
    <td width="33%"><img src="apps/site/public/screenshots/meal-diary.webp" alt="Meal diary: today's energy, protein, carbohydrate, fat and fibre totals" /><br />Meal diary</td>
    <td width="33%"><img src="apps/site/public/screenshots/labs.webp" alt="Labs: one card per marker with its latest reading" /><br />Labs</td>
  </tr>
  <tr>
    <td width="33%"><img src="apps/site/public/screenshots/workouts.webp" alt="Workouts: weekly active minutes next to the WHO range, and effort points by day" /><br />Workouts</td>
    <td width="33%"><img src="apps/site/public/screenshots/dashboard-dark.webp" alt="The dashboard in dark mode" /><br />Dark mode</td>
    <td width="33%"><img src="apps/site/public/screenshots/settings.webp" alt="Settings: account, language and units" /><br />Settings</td>
  </tr>
</table>

_Every screenshot shows a synthetic demo account ("Alex Morgan", made-up
records), never a real person's data (see [Landing site](#landing-site))._

## What it does

- **Dashboard:** today's sleep, steps, heart rate and weight at a glance, with
  your weight over the last 90 days.
- **Labs:** enter lab results with the range your lab printed, adding a
  marker from a list of common ones or by name; keep each marker's readings
  together, group them into panels, and see which readings fall above or
  below the lab's range. With the AI assistant on, scan a photo of a lab
  report into a draft you check before saving.
- **Clinical records:** consultations, cardiac exams, imaging studies and
  family history, with family history linked to preventive care.
- **Body and vitals:** weight, body and private measurements, a body map, and
  vitals including HRV, SpO₂ and respiration.
- **Workouts and activity:** sessions with an effort rating, an exercise
  library and lifts; weekly active minutes next to the WHO adult range
  ([activity load](docs/activity-load.md)).
- **Meal diary:** log meals from public food catalogs (USDA FoodData Central,
  Open Food Facts) that the operator imports
  ([food catalogs](docs/self-hosting/food-catalogs.md)), your own foods or
  recipes; daily totals and micronutrients, with optional targets
  ([nutrition targets](docs/nutrition-targets.md)).
- **Sleep, cycle, supplements and custom trackers** (a number, a 1–5 scale,
  yes/no or a duration; [trackers](docs/trackers.md)).
- **Goals and scores:** goals with progress and an estimated date, and an
  experimental readiness index ([score algorithms](docs/score-algorithm.md)).
- **Preventive care:** what public-health authorities in your region publish
  for your age and sex, cited and dated, with optional reminders
  ([preventive care](docs/preventive-care.md)).
- **A timeline** of everything you recorded, with search.
- **Backups (self-hosted):** encrypted, verified backups of the database and
  stored files, daily and before every upgrade; `deploy/setup.sh restore`
  restores one, and deleted accounts stay deleted
  ([backups](docs/self-hosting/backup.md)).
- **Export and delete:** download your record (JSON, CSV or a printable page), or delete
  your account and everything you own ([privacy](docs/self-hosting/privacy.md)).
- **Sharing:** invite people to a workspace as an owner or a member. Members
  don't see your workouts, sleep or body measurements.
- **Phone and wearables:** the mobile app reads Apple Health and Health
  Connect; vendor cloud connections are optional
  ([wearables](docs/wearables.md)).
- **Connected AI apps:** point Claude, ChatGPT, Cursor or a local model at
  your own records over MCP or a REST tool API, with OAuth or a personal API
  key. Off by default on a self-hosted instance
  ([AI apps](docs/ai-apps.md)).
- **Optional AI assistant,** off by default. When an operator turns it on
  (Anthropic or any OpenAI-compatible endpoint, including a local model) and
  you consent, it can summarise your own records (the Coach screen). It is not medical advice and
  can be wrong ([AI providers](docs/ai-providers.md)).
- A mobile app (`apps/native`) that connects to Cloud or to your own instance
  ([mobile app](docs/self-hosting/mobile-app.md)); building your own is
  optional.

## What it does not do (yet)

- **Off-site backups are opt-in.** Backups stay on the host until you point
  the off-site copy at an S3-compatible bucket, and keeping the backup key off
  the server is up to you.
- Wearable vendor cloud connections need your own developer app with each
  vendor ([wearables](docs/wearables.md)); the phone path needs none.

**Intended purpose.** OpenValens is a personal record-keeping and
general-wellness app. It helps you store, organise and view your own
health-related records and track healthy habits. It is not a medical device,
it is not intended to diagnose, screen for, prevent, monitor, predict, treat or
alleviate any disease or condition, and it does not provide medical advice.
Talk to a qualified healthcare professional about your health.

## Where your data goes

Records live in your instance's Postgres database, which has no published
port. There is no analytics or telemetry. The instance only talks to services
you configure: Resend for sign-in codes, invitations and opt-in insight emails;
Let's Encrypt for the HTTPS certificate; and, only if you turn them on, an AI
provider, Open Food Facts barcode lookup, S3-compatible storage, Expo push and
one OIDC provider ([integrations](docs/integrations.md)).

## Quickstart (Docker Compose)

The one supported self-host install is the pinned Compose stack in `deploy/`,
driven by `deploy/setup.sh`. You need a Linux host with Docker Engine, the
Compose v2 plugin and `git`, a domain pointing at it, and a
[Resend](https://resend.com) API key for sign-in email. Read the
[install guide](docs/self-hosting/install.md) and the script before you run
it.

```bash
git clone https://github.com/nip10/openvalens.git
cd openvalens
git checkout "$(git tag -l 'v*' --sort=-v:refname | head -n 1)"  # the newest release tag
deploy/setup.sh install
```

The script generates every secret on the host, pulls the release's published
images (`linux/amd64` and `linux/arm64`, from `ghcr.io/nip10`), starts the stack
behind Caddy (HTTPS) and mints a one-time setup token for the first
administrator; the install guide covers the rest.

## Documentation

Read the guides on the [wiki](https://github.com/nip10/openvalens/wiki). Their source is the
Markdown in [`docs/`](docs/): the wiki is regenerated from it on every push to
`main`, so changes go through pull requests here, not wiki edits.

- **Self-hosting:** start with the
  [overview](https://github.com/nip10/openvalens/wiki/Self-hosting), then
  [Install](https://github.com/nip10/openvalens/wiki/Install),
  [Configuration](https://github.com/nip10/openvalens/wiki/Configuration),
  [Upgrading](https://github.com/nip10/openvalens/wiki/Upgrading) and
  [Backups](https://github.com/nip10/openvalens/wiki/Backups). Every variable is in the
  [environment reference](https://github.com/nip10/openvalens/wiki/Environment-reference).
- **Using OpenValens:** how
  [scores](https://github.com/nip10/openvalens/wiki/Scores),
  [insights](https://github.com/nip10/openvalens/wiki/Insights),
  [nutrition targets](https://github.com/nip10/openvalens/wiki/Nutrition-targets),
  [wearables](https://github.com/nip10/openvalens/wiki/Wearables) and the other
  features work.
- **Connected AI apps:**
  [connect claude.ai, ChatGPT, Cursor or a local model](https://github.com/nip10/openvalens/wiki/Connect-an-AI-app)
  to your own records.
- **Reference:** [AI providers](https://github.com/nip10/openvalens/wiki/AI-providers),
  [integrations](https://github.com/nip10/openvalens/wiki/Integrations) and
  [object storage](https://github.com/nip10/openvalens/wiki/Object-storage).

## Contributing

Contributions are welcome under AGPL-3.0-or-later with a
[DCO](https://developercertificate.org/) sign-off on every commit
(`git commit -s`); there is no CLA. Fixtures, tests and screenshots use
synthetic data only. See [CONTRIBUTING.md](CONTRIBUTING.md) and the
[Code of Conduct](CODE_OF_CONDUCT.md).

## Development

### Getting started

First, install the dependencies:

```bash
bun install
```

### Database setup

This project uses PostgreSQL with Drizzle ORM.

1. Make sure you have a PostgreSQL database set up.
2. Update your `apps/server/.env` file with your PostgreSQL connection details.

3. Start the local database (bound to localhost only) and apply migrations:

```bash
bun run db:start
bun run db:migrate
```

Then, run the development server:

```bash
bun run dev
```

Open [http://localhost:3001](http://localhost:3001) in your browser to see the web application.
The API is running at [http://localhost:3000](http://localhost:3000).

The mobile app uses native modules, so it needs a development build rather
than Expo Go: run `bun run --cwd apps/native ios` or `bun run --cwd apps/native android`
once, then `bun run dev:native`. For a local account with realistic synthetic
data, run `bun run demo:seed` (see [`packages/demo-seed`](packages/demo-seed/README.md)).

### UI customization

React web apps in this stack share shadcn/ui primitives through `packages/ui`.

- Change design tokens and global styles in `packages/ui/src/styles/globals.css`
- Update shared primitives in `packages/ui/src/components/*`
- Adjust shadcn aliases or style config in `packages/ui/components.json` and `apps/web/components.json`

#### Add more shared components

Run this from the project root to add more primitives to the shared UI package:

```bash
npx shadcn@latest add accordion dialog popover sheet table -c packages/ui
```

Import shared components like this:

```tsx
import { Button } from "@openvalens/ui/components/button";
```

#### Add app-specific blocks

If you want to add app-specific blocks instead of shared primitives, run the shadcn CLI from `apps/web`.

### Environment configuration

Each app owns its environment schema in `.env.schema`. Varlock generates `src/env.ts` during installation; run `bun run env:generate` after changing a schema. Commit schemas, and keep secrets in ignored env files or your deployment platform.

The complete variable list, with types, defaults and `_FILE` support, is generated into [`docs/reference/env.md`](docs/reference/env.md). Regenerate it with `bun run docs:generate` after editing a schema; `bun run docs:check` verifies it in CI.

Import the generated `ENV` accessor in application code. Shared database and auth packages receive configuration or initialized clients from the application. See [Varlock's monorepo guide](https://varlock.dev/guides/monorepos/).

Bun's automatic env loading is disabled in `bunfig.toml`; the framework integration or server bootstrap loads Varlock. Node deployments must include Varlock and its dependencies alongside the app schema.

Run standalone Node/Bun tools that use Varlock from the owning app directory so they load that app's schema and env files. `env:generate` only generates TypeScript files; it does not initialize environment values in a subsequent command.

### Development Docker Compose stack

> This is the **development** stack. To self-host OpenValens on a server, use
> the supported HTTPS install in [docs/self-hosting/](docs/self-hosting/README.md)
> (`deploy/setup.sh install`).

- Target: web + server
- Config: `docker-compose.yml` (app Dockerfiles live in `apps/*/Dockerfile`)
- Build images: bun run docker:build
- Start: bun run docker:up
- Logs: bun run docker:logs
- Stop: bun run docker:down

Environment variables are read from each app's `.env` file (baked into web builds for public variables) and overridden in `docker-compose.yml` for container networking.

For more details, see the guide on [Deploying with Docker Compose](https://www.better-t-stack.dev/docs/guides/docker).

### Formatting

- Run checks: `bun run check`

### Project structure

```
openvalens/
├── apps/
│   ├── web/           # Web app (React + TanStack Router)
│   ├── native/        # Mobile app (React Native, Expo)
│   ├── site/          # Static landing site (no third-party requests)
│   └── server/        # API server (Hono, oRPC)
├── packages/
│   ├── api/           # oRPC routers
│   ├── auth/          # Better Auth configuration and access roles
│   ├── db/            # Drizzle schema and migrations
│   ├── ui/            # Shared shadcn/ui components and styles
│   ├── i18n/          # Lingui catalogs
│   ├── labs/, nutrition/, sleep/, vitals/, activity/, body/, clinical/,
│   │   trackers/, plans/, …   # One package per health domain
│   ├── mcp/           # MCP server and REST tool API for AI apps
│   ├── ai/, coach/    # Optional AI assistant
│   ├── integrations/  # Wearables and Telegram
│   └── demo-seed/     # Synthetic demo, review and public-demo accounts
├── deploy/            # Self-host Compose stack and setup.sh
└── docs/
```

### Available scripts

- `bun run dev`: Start all applications in development mode
- `bun run build`: Build all applications
- `bun run dev:web`: Start only the web application
- `bun run dev:server`: Start only the server
- `bun run check-types`: Check TypeScript types across all apps
- `bun run dev:native`: Start the React Native/Expo development server
- `bun run db:migrate`: Apply database migrations (never use `db:push` on real data)
- `bun run db:generate`: Generate database client/types
- `bun run db:studio`: Open database studio UI
- `bun run check`: Run Oxlint and Oxfmt
- `bun run demo:seed`: Seed a synthetic demo account into a disposable database
- `bun run i18n:extract` / `bun run i18n:compile`: Update translation catalogs ([translations](docs/translations.md))
- `bun run e2e:ios` / `bun run e2e:android`: Run the Maestro mobile end-to-end tests ([e2e](docs/mobile/e2e.md))
- `bun run docker:build`: Build the Docker Compose images
- `bun run docker:up`: Build and start the Docker Compose stack
- `bun run docker:logs`: Tail logs from the Docker Compose stack
- `bun run docker:down`: Stop the Docker Compose stack

### Better Auth schema generation

After changing auth plugins or schema options, run `bun run auth:generate` from the project root. The script runs the Better Auth CLI through `varlock run` from the owning app directory, loading the auth instance from `src/services.ts`. Review the schema changes, then use your ORM's migration workflow to apply them.

### Landing site

`apps/site` is the landing site, in the app's Bloom look
([DESIGN.md](DESIGN.md)): pages pre-rendered to static HTML by
[Astro](https://astro.build), with React islands only where a page needs
JavaScript, no web fonts and no third-party requests. Headlines use Fraunces
and text uses Figtree only when they are installed on the visitor's device;
otherwise a system serif and sans stack. `bun run --cwd apps/site build` writes
it to `apps/site/dist`, with `robots.txt`, `sitemap.xml` (dated by when each
page last changed, from `apps/site/src/data/lastmod.json`) and the pages'
JSON-LD. The build fails if any page loads a resource from another origin, if
an inline script or style is not covered by the page's Content Security Policy
(Astro adds the hashes; also written to `dist/_headers`), or if the JSON-LD
disagrees with the page. `apps/site/scripts/build.test.ts` checks the output,
the banned-wording list and the stated limits in CI. After editing a page, run
`bun run --cwd apps/site lastmod` to record its new date.

Screenshots must come from synthetic data only. The ones in
`apps/site/public/screenshots` were captured from a local, disposable instance
whose only account is a synthetic demo account. `bun run demo:seed` creates
that account (Alex Morgan, about 90 days of synthetic data in every module)
deterministically in a disposable `openvalens_demo` database; see
[`packages/demo-seed`](packages/demo-seed/README.md).
`apps/site/scripts/capture-screenshots.ts` documents how to recapture them.

`apps/site/Dockerfile` serves the built site with nginx and the same headers. Set `SITE_APP_URL` to the web app's origin (for example `https://app.openvalens.com`): the app's old paths on this domain (`/rpc`, `/api`, sign-in links and app routes) are redirected there, so old app links and emailed sign-in links keep working after the app moved to its own subdomain. Any other unknown path gets the site's 404 page.

## Security

Report vulnerabilities privately as described in [SECURITY.md](SECURITY.md);
please do not open a public issue.

## License

Copyright (C) 2026 The OpenValens contributors.

OpenValens is free software under the [GNU Affero General Public License v3.0 or later](LICENSE), with an [additional permission for app-store distribution](LICENSE-APP-STORE). Contributions are accepted under the same terms with a DCO sign-off; see [CONTRIBUTING.md](CONTRIBUTING.md). The OpenValens name and logo are covered by the [trademark policy](TRADEMARK.md). Report security issues privately as described in [SECURITY.md](SECURITY.md).
