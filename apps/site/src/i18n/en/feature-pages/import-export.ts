/**
 * `/features/import-and-export` (#621). Checked against:
 * `apps/native/lib/health-sync/record-types.ts` and `healthkit-types.ts` (what
 * the apps read from Apple Health and Health Connect; never written back),
 * `apps/site/src/lib/devices.ts` (Bluetooth devices, counted from the code),
 * `docs/wearables.md` (makers' online accounts: optional, set up by the
 * server's operator), `docs/help/export/README.md` ("does not import export
 * files yet"), `packages/clinical-export/src/render-pdf.ts` (the printable
 * page is HTML), `apps/web/src/routes/_auth/exports.tsx` (appointment export
 * sections), `packages/clinical-export/src/extractors/clinical.ts` (Labs-screen
 * readings and their stored range are in the appointment export, #643), `docs/data-export.md` and `docs/self-hosting/privacy.md` (JSON,
 * the full ZIP backup, 24 hours, 3 a day; account deletion).
 */
import type { FeatureText } from "../../../lib/features";

export const importExport: FeatureText = {
  name: "Import and export",
  summary:
    "Bring data in from your watch, Apple Health or Health Connect; take it all out as JSON, CSV or a backup.",
  title: "Import from Apple Health and Health Connect, export everything",
  description:
    "Sync watches over Bluetooth and read Apple Health or Health Connect in OpenValens. Export a printable page, CSV, JSON or a full backup, and delete it all.",
  h1: "Your data comes in from your devices and goes out whenever you want",
  lede: "The phone apps bring in data from your watch, Apple Health or Health Connect; the export page gives you a printable page, CSV, JSON or a full backup.",
  can: [
    "Sync supported watches, rings, scales and heart-rate straps over Bluetooth with the iPhone or Android app, without the maker’s app.",
    "Read weight, body fat, steps, heart rate, active calories, distance, sleep, workouts and mindfulness from Apple Health or Health Connect.",
    "Bring a page to an appointment: choose sections and a period, and export a printable page or CSV.",
    "Move to another app with one JSON file of your records.",
    "Keep a full backup: one ZIP of all your records, as JSON and CSV per table, with your attachments and checksums.",
    "Delete your account and all its data from Settings.",
  ],
  how: [
    {
      title: "In through your phone",
      text: 'Bluetooth sync and Apple Health and Health Connect run in the iPhone and Android apps. OpenValens reads from Apple Health and Health Connect and never writes to them. <a href="/devices">Supported devices</a>.',
    },
    {
      title: "Makers’ online accounts, on your own server",
      text: "A server’s operator can also set up connections to some makers’ online accounts. They are optional, need that maker’s developer credentials, and Cloud doesn’t offer them yet.",
    },
    {
      title: "Out whenever you want",
      text: "A full backup is ready to download for 24 hours, only to you, signed in, and you can ask for up to 3 a day. Exports work even after a Cloud plan ends.",
    },
  ],
  privacy: [
    '<strong>OpenValens doesn’t import export files yet:</strong> no Apple Health export.zip, Health Connect file, FIT or CSV upload. In Cloud, a lab report can be scanned from a photo instead (<a href="/features/labs">Labs</a>). To look inside an export file, use the free health export viewer, which runs in your browser.',
    "The appointment export covers lab results, with the range from your report when it was saved, body measurements, medications, supplements, workouts, goals and clinical records. Sleep, activity, vitals, cycle and meals are in the full backup.",
    "Cycle data is never in an appointment export, only in your own full backup.",
    "The printable page is an HTML page you print from your browser, not a PDF file.",
  ],
  faq: [
    {
      q: "Can I import my Apple Health export file?",
      a: "Not yet. The iPhone app reads Apple Health directly once you allow it, but OpenValens does not import export files yet.",
    },
    {
      q: "How do I get all my data out of OpenValens?",
      a: "Ask for a full backup on the export page: one ZIP file with all your records as JSON and CSV, and your attachments. It is ready to download for 24 hours.",
    },
    {
      q: "Can I print my records for a doctor’s appointment?",
      a: "Yes. Choose the sections and the period, and export a printable page or CSV from the export page.",
    },
  ],
};
