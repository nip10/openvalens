/**
 * The home page's English text (`components/pages/HomePage.astro`). Strings
 * that hold links or emphasis are HTML; everything else is plain text. The
 * pt-PT table (`../pt-PT/home.ts`) has the same shape.
 */
import { GITHUB_URL } from "../../lib/site";

/** Figures the copy states, counted at build time (`lib/devices.ts`). */
export type HomeFigures = {
  /** "280+" devices that sync on Android, and on iPhone. */
  androidCount: string;
  iphoneCount: string;
  /** Supported models that sync on iPhone, of all Supported models. */
  iosSync: number;
  models: number;
  /** Supported Garmin models that sync on Android, and on iPhone. */
  garminAndroid: number;
  garminIos: number;
};

export const home = {
  title: "OpenValens, your private health record",
  description:
    "Labs, sleep, workouts, food and your watch, in one private health record. OpenValens is open source, hosted in the EU or on your own server.",
  hero: {
    title: "Your whole health record, on your terms.",
    answer:
      "OpenValens is an open-source (AGPL) private health record for labs, sleep, workouts, food and body measurements, for people who want their health data in one place they control. Use OpenValens Cloud, hosted in the EU, or self-host it with Docker. The iPhone and Android apps sync Garmin, Huawei, Amazfit and other watches over Bluetooth, without the maker’s cloud. AI apps such as Claude or ChatGPT can use it only if you connect them.",
    trial: "Start free trial",
    demo: "Try the demo",
    selfHost: "Self-host it",
    note: "30 days free, no card required. The demo uses read-only synthetic data.",
    shotAlt:
      "The OpenValens dashboard with sleep, steps, heart rate and weight tiles over a 90-day weight chart",
    phoneAlt: "The same dashboard at phone width",
    caption: "A synthetic demo account, never a real person’s records.",
  },
  why: {
    eyebrow: "Why OpenValens",
    title: "What makes OpenValens different from a closed health app?",
    lede: "You can read its code, choose where it runs and take every record with you. A closed app asks you to trust code you can’t read, on servers you don’t choose.",
    /** In the order of the icons in the component: code, watch, flask, speech bubble. */
    pillars: [
      {
        title: "Open source and yours",
        paragraphs: [
          "The code is public under the GNU AGPL, and Cloud runs the same code. Export everything as JSON, or chosen records as CSV or a printable page. Delete it at any time, or run the app on your own server. No lock-in.",
        ],
        note: "“Open” means open source. It never means your records are public: every workspace is invite-only.",
      },
      {
        title: "Your devices, without their cloud",
        paragraphs: [
          "Many Garmin and Amazfit watches, Huawei bands, and rings, scales and heart-rate straps sync straight to the OpenValens app over Bluetooth. Your records go to your OpenValens server, not to the maker’s.",
        ],
        note: "Some watches need a pairing key from the maker’s account, once.",
        link: { href: "#devices", label: "About devices", arrow: "↓" },
      },
      {
        title: "The depth of your record",
        paragraphs: [
          "Keep your lab results marker by marker, and ask Coach how they changed. See the preventive care that public-health authorities publish for the US, England and Portugal, with the source of each item. Print a summary of chosen records to take to your doctor, and share a workspace with your family, each with their own role.",
        ],
      },
      {
        title: "Your own AI",
        paragraphs: [
          "Ask Coach about your own records and what changed in them. On your own server, run it on Anthropic or any OpenAI-compatible service, including a model on your own machine. Cloud includes it, with a monthly cap.",
          "Or connect your own AI app, such as claude.ai, ChatGPT, Claude Code or another MCP client. It reads your records and, if you allow it, adds entries, such as meal drafts you confirm.",
          'Each connection is opt-in: you choose what it may read and add, and you can revoke it at any time. Cycle data and progress photos are never shared. <a class="text-link" href="/ai-apps">How to connect <span aria-hidden="true">→</span></a>',
        ],
        note: "Optional and off by default. It is not medical advice and can be wrong. Once an AI app has your data, its own terms apply.",
      },
    ],
    contrast: {
      title: "A closed app and OpenValens",
      closed: "A closed app",
      ours: "OpenValens",
      closedLabel: "Closed",
      oursLabel: "OpenValens",
      rows: [
        ["The code", "Private", "Public, under the GNU AGPL"],
        ["Where it runs", "On the company’s servers", "On Cloud in the EU, or on your own server"],
        [
          "Taking your records with you",
          "Whatever the app offers",
          "Everything, as JSON; chosen records as CSV or a printable page",
        ],
        [
          "Your watch",
          "Through the maker’s app and account",
          "Many models straight over Bluetooth",
        ],
        [
          "AI",
          "The provider the company picked",
          "Off until you turn it on; on your own server, any provider or a local model; or an AI app you connect",
        ],
      ],
    },
  },
  screens: {
    title: "What can you keep in OpenValens?",
    lede: "Sleep, activity, heart rate and vitals, body measurements, a meal diary with the USDA and Open Food Facts catalogs, labs, supplements and goals, in one record.",
    /** In the order of the screenshots in the component. */
    shots: [
      {
        alt: "Sleep, with last night’s duration and stages, averages and a 30-day trend",
        caption: "Sleep",
      },
      {
        alt: "Meal diary, with today’s energy, protein, carbohydrate, fat and fibre totals",
        caption: "Meal diary",
      },
      { alt: "Labs, one card per marker with its latest reading", caption: "Labs" },
      { alt: "The dashboard in dark mode", caption: "The dashboard at night" },
    ],
  },
  devices: {
    eyebrow: "Devices",
    title: (figures: HomeFigures) =>
      `Works with ${figures.androidCount} devices on Android and ${figures.iphoneCount} on iPhone, from Garmin, Huawei, Amazfit and more, without their apps.`,
    paragraphs: [
      "The OpenValens app talks to many watches, rings, scales and heart-rate straps directly over Bluetooth. It never asks for your account with the maker. Apple Health and Health Connect sync too.",
      "The list shows which models are supported and which are still experimental. The Garmin Edge bike computers sync only with the Android app. Some Amazfit, Xiaomi and Fossil watches need their pairing key, which you get once from the maker’s account.",
    ],
    button: "See all supported devices",
  },
  ways: {
    eyebrow: "Two ways to use OpenValens",
    title: "Should you use OpenValens Cloud or self-host it?",
    lede: "Choose Cloud if you want us to run the server for you in the EU. Choose self-hosting if you want to run it on your own server, for free.",
    cloud: {
      availability: "OpenValens Cloud",
      title: "A workspace, looked after for you",
      text: "We run the server in the EU, with updates and daily database backups. Sign up on the web and use it from your browser or the app.",
      note: "€7.99/month or €69/year, VAT included, after a 30-day trial.",
      link: "Start free trial",
    },
    self: {
      availability: "Available to run yourself",
      title: "Your server, your setup",
      text: "The OpenValens software is free. Install the same app on a server you manage; you choose and pay for hosting, and are responsible for its operation and data.",
      link: "Read the self-hosting guide",
    },
    shared:
      "Both options use the same open-source app. Export your records or delete them at any time.",
    apps: {
      title: "The app for iPhone and Android",
      text: "Sign in to Cloud or to your own server from the same app.",
      label: "Mobile apps",
      appStore: "Download on the App Store",
      googlePlay: "Get it on Google Play",
    },
  },
  install: {
    title: "How do you self-host OpenValens?",
    text: "Install it with Docker Compose. You need a Linux host with Docker, a domain and a Resend API key. Every release is tagged on GitHub. Read the script and the guide first.",
    guide: "Read the install guide",
    all: "All guides",
    newestTag: "the newest release tag",
  },
  pricing: {
    eyebrow: "Simple pricing",
    title: "How much does OpenValens cost?",
    text: "One Cloud plan, paid monthly or yearly once your 30-day trial ends. Self-hosting stays free.",
    monthly: { amount: "€7.99", per: " / month" },
    yearly: { amount: "€69", per: " / year" },
    vat: "VAT included",
    includes: [
      "30-day free trial, no card required",
      "AI coach with a monthly usage cap",
      "The workspace owner pays; invited members are covered",
      "Export or delete your records at any time",
      "The same app and features",
    ],
    button: "Start free trial",
  },
  limits: {
    title: "What can’t OpenValens do yet?",
    items: [
      '<strong>Some Bluetooth integrations are experimental.</strong> The <a href="/devices">device list</a> shows which models are still experimental.',
      "<strong>Off-site backups are opt-in.</strong> Encrypted daily backups stay on the host until you add a bucket.",
      "<strong>Wearable accounts need setup.</strong> Connecting a maker’s online account is optional and needs that provider’s credentials on the server. Cloud doesn’t offer these connections yet.",
    ],
  },
  faq: {
    eyebrow: "Questions",
    title: "Frequently asked questions",
    items: (figures: HomeFigures, signup: string) => [
      {
        id: "faq-free",
        question: "Is OpenValens free?",
        paragraphs: [
          `The software is free: run it on your own server and you pay only for your hosting. OpenValens Cloud, where we run the server for you, costs €7.99 a month or €69 a year, VAT included, after a 30-day free trial with no card required. Members the owner invites to a workspace don’t pay. <a class="text-link" href="${signup}">Start free trial</a>`,
        ],
      },
      {
        question: "Is it really open source?",
        paragraphs: [
          `Yes. The server, the web app and the mobile app are public on <a href="${GITHUB_URL}">GitHub</a> under the GNU AGPL v3.0 or later, and every release is tagged. You can read the code, run it on your own server and change it. Cloud runs the same code.`,
        ],
      },
      {
        id: "faq-iphone",
        question: "Does it work on iPhone?",
        paragraphs: [
          `Yes. The OpenValens app is on the App Store and Google Play, and the web app works in any modern browser. On iPhone, ${figures.iosSync} of the ${figures.models} Supported devices sync over Bluetooth. The Garmin Edge bike computers sync only with the Android app, and some Huawei and Honor watches pair only on Android (<a href="/devices#iphone">which devices</a>). The iPhone app also syncs with Apple Health, and the Android app with Health Connect.`,
        ],
      },
      {
        id: "faq-garmin",
        question: "Can I use my Garmin without Garmin Connect?",
        paragraphs: [
          `Yes, for ${figures.garminAndroid} Supported Garmin models. The OpenValens app syncs them straight over Bluetooth, with no Garmin account and no Garmin Connect app; ${figures.garminIos} of them sync with the iPhone app too. The protocol work is ported from Gadgetbridge, the free and open-source app for wearables. Check your model in the <a href="/devices#garmin">device list</a>.`,
        ],
      },
      {
        id: "faq-ai-apps",
        question: "Can ChatGPT or Claude read my health data?",
        paragraphs: [
          'Only if you connect them. You can connect claude.ai, ChatGPT, Claude Code or another MCP client to your record; you choose what each may read and add, and you can revoke it at any time. Cycle data and progress photos are never shared. Once an AI app has your data, its own terms apply. <a class="text-link" href="/ai-apps">How to connect an AI app</a>',
        ],
      },
      {
        id: "faq-storage",
        question: "Where is my data stored?",
        paragraphs: [
          'On OpenValens Cloud, in the EU: on servers of netcup GmbH in Nuremberg, Germany, in a database that is not reachable from the internet (<a href="/privacy#storage">privacy policy</a>). On your own server, your records stay in its database, with no published port.',
          "A self-hosted server still talks to a few services. <strong>Resend</strong> sends sign-in and invitation emails and <strong>Let’s Encrypt</strong> issues the HTTPS certificate. On first start, the server downloads the public exercise catalog and its images from wger.de and GitHub. Food catalogs are optional downloads you run. If the store app crashes, it sends us a crash report without health data. AI, connected AI apps, barcode lookup, S3 storage, push and single sign-on stay off unless you turn them on.",
        ],
      },
      {
        question: "Can you read my data?",
        paragraphs: [
          "On Cloud, your records are encrypted in transit but not end to end. Only authorised staff can reach the production systems, only to run and secure the service, and we look at your account only at your request or to investigate abuse or a security incident.",
          'Your records are never sold or used for advertising. There is no tracking; usage analytics on Cloud is optional, off until you turn it on, and never includes health data. The <a href="/privacy">privacy policy</a> has the details.',
        ],
      },
      {
        id: "faq-self-host",
        question: "Can I self-host it?",
        paragraphs: [
          'Yes. The software is free under the GNU AGPL. Install it with Docker Compose on a Linux host with a domain and a Resend API key, and sign in to it from the same web and phone apps. You run the server, its backups and upgrades, and you are responsible for its data. <a class="text-link" href="/self-hosting/install">How to install it</a>',
        ],
      },
      {
        question: "Is it medical advice?",
        paragraphs: [
          "No. OpenValens keeps your records and shows what changed in them. It is a general-wellness app for your own records, not a medical device, and the AI coach can be wrong. Talk to a qualified healthcare professional about anything that worries you.",
        ],
      },
      {
        question: "What happens if you shut down?",
        paragraphs: [
          'If we ever stop offering Cloud, we give at least 90 days’ notice, refund any prepaid time you have not used, and keep export available until the end of the notice period (<a href="/terms">terms</a>). The app is open source, so it does not disappear with us: you, or anyone, can keep running it.',
        ],
      },
    ],
  },
  purpose: { title: "Intended purpose" },
  footer: {
    licence: `Free software under the <a href="${GITHUB_URL}/blob/main/LICENSE">GNU AGPL v3.0 or later</a>, with an <a href="${GITHUB_URL}/blob/main/LICENSE-APP-STORE">app-store permission</a>.`,
    trademarks:
      "Apple and the Apple logo are trademarks of Apple Inc., registered in the U.S. and other countries. App Store is a service mark of Apple Inc. Google Play and the Google Play logo are trademarks of Google LLC.",
    links: [
      { href: `${GITHUB_URL}/blob/main/CONTRIBUTING.md`, label: "Contributing" },
      { href: `${GITHUB_URL}/blob/main/SECURITY.md`, label: "Report a vulnerability" },
      { href: `${GITHUB_URL}/blob/main/TRADEMARK.md`, label: "Trademark policy" },
    ],
  },
};

export type HomeText = typeof home;
