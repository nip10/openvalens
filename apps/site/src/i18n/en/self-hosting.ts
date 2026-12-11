/**
 * `/self-hosting` in English (#588); rendered by
 * `components/pages/SelfHostingPage.astro`. Strings with links or code are
 * HTML. `guide(file)` is the site path of a guide rendered from
 * `docs/self-hosting`.
 */
import { GITHUB_URL } from "../../lib/site";

/** Facts read at build time (`lib/selfHosting.ts`, `lib/changelog.ts`). */
export type SelfHostingFacts = {
  vcpu: number | string;
  ramGb: number | string;
  diskGb: number | string;
  /** "linux/amd64 and linux/arm64". */
  platforms: string;
  /** "openvalens-server, openvalens-web, …". */
  images: string;
  registry: string;
  guides: number;
  guide: (file: string) => string;
};

export const selfHosting = {
  title: "Self-hosted health record: run OpenValens on your own server",
  description:
    "OpenValens is a free, open-source health record you run on your own Linux server with Docker Compose: one script to install and upgrade, encrypted backups, the same web and phone app.",
  crumb: "Self-hosting",
  eyebrow: "Self-hosting",
  heading: "A self-hosted health record you control",
  lede: "OpenValens is a free, open-source health record (GNU AGPL v3.0 or later) that you can run on your own Linux server with Docker Compose. You get the same web app and the same iPhone and Android app as OpenValens Cloud, for labs, sleep, workouts, food and your watch. One script installs it, upgrades it and takes encrypted backups, and your records stay in your server’s database.",
  facts: {
    label: "Self-hosting at a glance",
    latest: "Latest release",
    version: (version: string) => `Version ${version}`,
    images: "Images",
    onGhcr: (platforms: string) => `${platforms}, on GHCR`,
    database: "Database",
    postgres: (major: string) => `PostgreSQL ${major}, in the stack`,
    planFor: "Plan for",
    resources: (facts: SelfHostingFacts) =>
      `${facts.vcpu} vCPU, ${facts.ramGb} GB RAM, ${facts.diskGb} GB disk`,
    guides: "Guides",
    guideCount: (count: number) => `${count} guides`,
  },
  whatYouGet: {
    heading: "What you get",
    items: [
      "<strong>The whole app on one host:</strong> the web app, the server, PostgreSQL and Caddy, which gets and renews the HTTPS certificate. Only Caddy publishes ports; the database has no route to the internet.",
      '<strong>Published images for every release</strong>, so installing and upgrading pull instead of build (see <a href="#images">images</a>).',
      "<strong>Encrypted backups by default:</strong> daily and before every upgrade, each one checked by restoring it into a scratch database.",
      "<strong>The store apps work with it:</strong> the OpenValens app for iPhone and Android signs in to your server as well as to Cloud.",
      "<strong>AI on your terms:</strong> the AI coach and connected AI apps are off until you turn them on, and the coach can use a model on your own hardware.",
      "<strong>Invite-only:</strong> the first account becomes the administrator, and everyone else joins by invitation.",
    ],
  },
  requirements: {
    heading: "Requirements",
    items: (facts: SelfHostingFacts) => [
      `A Linux host with Docker Engine, the Compose v2 plugin and <code>git</code>. Ubuntu 24.04 LTS is the reference. Plan for ${facts.vcpu} vCPU, ${facts.ramGb} GB RAM and ${facts.diskGb} GB free disk.`,
      "A domain whose DNS record points at the host, with ports 80 and 443 open (or a proxy in front that serves HTTPS).",
      'A <a href="https://resend.com">Resend</a> API key and a verified sender: account setup and invitations send a one-time code by email, so the first administrator cannot finish setup without it.',
    ],
    more: (facts: SelfHostingFacts) =>
      `The full list, with measured install times and memory, is in the <a href="${facts.guide("install.md")}">install guide</a>.`,
  },
  install: {
    heading: "Install",
    text: "Install from the newest release tag. The script asks for your domain and email settings, generates every secret on the host, starts the stack and gives you a one-time setup token for the first administrator. Read the script and the guide first.",
    button: "Read the install guide",
  },
  images: {
    heading: "Images",
    text: (facts: SelfHostingFacts) =>
      `Every release from 1.3.0 on publishes ${facts.images} images to <code>${facts.registry}</code> for ${facts.platforms}, tagged with the release. On a release tag, <code>deploy/setup.sh</code> pulls them and checks that each image was built from the commit you checked out; anything else builds the images from your checkout. Each image has a signed build provenance you can check:`,
    version: "version",
  },
  upgrades: {
    heading: "Upgrades and backups",
    text: (facts: SelfHostingFacts) =>
      `An upgrade is a <code>git checkout</code> of the new release tag and one command. It takes an encrypted, verified backup before it migrates, and the server starts only if the migrations succeed. <a href="${facts.guide("upgrading.md")}">Upgrading</a> covers failures and rolling back.`,
    backups: (facts: SelfHostingFacts) =>
      `Backups run by themselves: every day and before every upgrade, encrypted with a key the install generates, checked, keeping the last 14 daily ones. <code>deploy/setup.sh backup now</code> takes one on demand and <code>deploy/setup.sh restore</code> puts one back. Keep a copy of the backup key off the server, and turn on the optional off-site copy to any S3-compatible bucket. See <a href="${facts.guide("backup.md")}">Backups</a>.`,
  },
  localAi: {
    heading: "AI with a local model",
    text: (facts: SelfHostingFacts) =>
      `The AI coach is off by default. Point it at Anthropic or at any OpenAI-compatible server, such as Ollama, vLLM, llama.cpp or LM Studio on your own hardware, with three settings in <code>deploy/.env</code> (<a href="${facts.guide("configuration.md")}#ai-provider">Configuration</a>):`,
    model: "a model the endpoint serves",
    apps: 'To let an AI app such as Claude Code or a local model read your records, set <code>MCP_ENABLED=true</code>; see <a href="/ai-apps">Connect an AI app</a> and the <a href="/ai-apps/mcp">MCP reference</a>.',
  },
  phoneApp: {
    heading: "The phone app on your server",
    text: (facts: SelfHostingFacts) =>
      `You don’t need to build the app. On first launch, the OpenValens app from the App Store or Google Play asks where your account is: choose <strong>My own server</strong> and enter your address, such as <code>https://health.example.org</code>. Your server needs HTTPS with a valid certificate, which the install sets up. See <a href="${facts.guide("mobile-app.md")}">Connecting the mobile app</a>.`,
  },
  limits: {
    heading: "Not there yet",
    items: (facts: SelfHostingFacts) => [
      "<strong>One supported install.</strong> The Docker Compose stack driven by <code>deploy/setup.sh</code>; no Helm chart or single binary.",
      "<strong>Off-site backups are opt-in.</strong> Backups stay on the host until you add a bucket or copy them off, and there is no point-in-time recovery.",
      `<strong>Scheduled jobs are yours to add.</strong> The stack schedules nothing by itself: reminders and other jobs run from your crontab (<a href="${facts.guide("configuration.md")}#scheduled-jobs">Scheduled jobs</a>).`,
      `<strong>Food catalogs start empty.</strong> Food search and barcode scans need the catalogs you import (<a href="${facts.guide("food-catalogs.md")}">Food catalogs</a>).`,
      '<strong>Some Bluetooth devices are experimental.</strong> The <a href="/devices">device list</a> shows which.',
    ],
  },
  compareLabel: "Cloud or self-host",
  guides: {
    heading: "Guides",
    text: `Every page is generated from the Markdown in <a href="${GITHUB_URL}/tree/main/docs/self-hosting">docs/self-hosting</a>, the same text as on GitHub and the wiki.`,
    listName: "Self-hosting guides",
  },
};

export type SelfHostingText = typeof selfHosting;
