/**
 * The `/features` hub and the words every feature page shares (#621), in
 * English. Each feature's own text is in `feature-pages/<slug>.ts`; the pt-PT
 * table (`../pt-PT/features.ts`) has the same shape.
 */
export const features = {
  section: "Features",
  hubTitle: "OpenValens features: labs, sleep, food, devices and AI",
  hubDescription:
    "Everything OpenValens keeps in one private health record: labs, sleep, workouts, food, body, vitals, cycle, preventive care, Coach and family workspaces.",
  hubHeading: "Everything in your OpenValens record",
  hubLede:
    "One private record for the things you measure, log and get tested for. Each page says what you can do, how it works and what stays private.",
  hubListLabel: "OpenValens features",
  hubShotAlt:
    "The OpenValens dashboard with sleep, steps, heart rate and weight tiles over a 90-day weight chart",
  hubShotCaption: "The dashboard of a synthetic demo account, never a real person’s records.",
  hubNote:
    "The same features on OpenValens Cloud and on your own server, in the web app and the iPhone and Android apps, unless a page says otherwise.",
  readMore: "Read more",
  canHeading: "What you can do",
  howHeading: "How it works",
  privacyHeading: "Privacy and limits",
  faqHeading: "Questions",
  relatedHeading: "Related features",
  furtherHeading: "Read next",
  allFeatures: "All features",
  ctaHeading: "Try it with your own records",
  ctaText:
    "Start a 30-day free trial with no card, or look around the demo account first. Self-hosting is free.",
  trial: "Start free trial",
  demo: "Try the demo",
  englishOnly: "in English",
  /** The note every feature page ends its privacy section with. */
  wellness:
    "OpenValens keeps your records and shows what changed in them. It is a general-wellness app, not a medical device.",
  /** Site pages a feature page links in "Read next", by English path. */
  pageLabels: {
    "/devices": "Supported devices",
    "/ai-apps": "Connect an AI app over MCP",
    "/ai-apps/mcp": "MCP reference: every tool and scope",
    "/export": "Export guides for other apps",
    "/tools/health-export-viewer":
      "Health export viewer: open an Apple Health or Health Connect export in your browser",
    "/tools/lab-units": "Lab unit converters",
    "/templates/blood-test-tracker": "Blood test tracker template",
    "/preventive-care": "Preventive care checklists for the US, England and Portugal",
    "/preventive-care/portugal": "Preventive care in Portugal",
    "/privacy": "Privacy policy",
  } as Record<string, string>,
};

export type FeaturesWords = typeof features;
