/**
 * `/features/body-measurements` (#621). Checked against:
 * `apps/web/src/routes/_auth/body.tsx` (weight, 7-day trend, 7- and 30-day
 * change, DEXA body composition), `packages/api/src/routers/body.ts` (weight
 * with optional body fat), `docs/private-body-measurements.md` (opt-in
 * circumferences and progress photos, private from owners and members, photo
 * metadata stripped, upload on the web only, values hidden in the mobile app),
 * `docs/body-map.md` (DEXA, training and pain layers; pain log opt-in, 0–10,
 * "a record, not a diagnosis") and `docs/ai-apps.md` (photos never reachable).
 */
import type { FeatureText } from "../../../lib/features";

export const body: FeatureText = {
  name: "Body measurements",
  summary:
    "Weight, body fat, DEXA scans, private circumferences and progress photos, and a body map.",
  title: "Body measurements: weight, body fat, circumferences and photos",
  description:
    "Track weight and body fat in OpenValens, keep DEXA scans, private circumferences and progress photos, and see training and pain on a body map.",
  h1: "Weight, body composition and the measurements you keep to yourself",
  lede: "Weight from your scale or your phone, body composition from DEXA scans, and private tape measurements and photos only you can see.",
  can: [
    "Log your weight with an optional body fat percentage, or sync it from a scale, Apple Health or Health Connect.",
    "See a 7-day weight trend and the change over 7 and 30 days.",
    "Keep DEXA scans: body fat, fat mass, lean mass and bone mass.",
    "Record waist, hip, neck, chest, upper arm and thigh in centimetres or inches, as private measurements.",
    "Add progress photos (JPEG or PNG, up to 10 MB) from the web app.",
    "Open the body map: regional composition from DEXA, the muscle groups you trained in the last 7 days, and an optional pain log.",
  ],
  how: [
    {
      title: "Private measurements",
      text: "Circumferences and progress photos are off until you turn them on. Photos lose their location and camera data on upload, are resized, and are served only to you when signed in, never through a shareable link.",
    },
    {
      title: "A pain log, if you want one",
      text: "Mark a region of the body map, rate it from 0 to 10 and add a type and a note. The app keeps what you noted, and draws no conclusions from it.",
    },
  ],
  privacy: [
    "Private measurements and progress photos are private to you: workspace owners and other members can’t see them.",
    "Progress photos are never available to connected AI apps. Private measurements reach one only with their own permission, and Coach never reads them.",
    "Your pain log is private, and Coach and AI apps read it only if you turn that on.",
    "Photos are uploaded from the web app; the phone apps show and delete them, and keep private values hidden.",
  ],
  faq: [
    {
      q: "Can other people in my workspace see my measurements?",
      a: "Not your private measurements or progress photos: they are private to you, even from the workspace owner.",
    },
    {
      q: "Does OpenValens calculate my BMI?",
      a: "No. The Body page shows your weight, its trend and your body composition; it does not show a BMI.",
    },
    {
      q: "Does the body map show where I measured?",
      a: "No. It shows regional composition from DEXA scans, the muscle groups you trained and your pain log, each as its own layer.",
    },
  ],
};
