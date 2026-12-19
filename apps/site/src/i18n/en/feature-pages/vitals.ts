/**
 * `/features/vitals` (#621). Checked against: `apps/web/src/routes/_auth/records/vitals.tsx`
 * (heart rate, resting heart rate, overnight HRV, blood oxygen, breathing rate,
 * 30-day charts, "More about today"), `apps/web/src/components/blood-pressure-section.tsx`
 * (systolic and diastolic, possible duplicates), `packages/api/src/presenters/log-kinds.ts`
 * (typed blood pressure with pulse, heart rate, resting heart rate),
 * `packages/ingestion/src/mobile-records.ts` (resting HR, HRV, SpO₂ and
 * respiration from direct devices only), `packages/vitals/src/queries.ts`
 * (workspace-scoped) and `docs/releases/v1.2.0.md` (SpO₂ and respiration).
 */
import type { FeatureText } from "../../../lib/features";

export const vitals: FeatureText = {
  name: "Vitals",
  summary: "Heart rate, resting heart rate, HRV, blood oxygen, breathing rate and blood pressure.",
  title: "Vitals: heart rate, HRV, blood oxygen and blood pressure log",
  description:
    "Keep heart rate, resting heart rate, overnight HRV, blood oxygen, breathing rate and blood pressure in OpenValens, from your devices or typed in.",
  h1: "Your heart rate, HRV, blood oxygen and blood pressure",
  lede: "The vitals your watch, ring or blood pressure cuff records, by day, with 30-day charts.",
  can: [
    "See daily average, lowest and highest heart rate, and resting heart rate.",
    "Follow overnight heart rate variability (HRV, RMSSD in milliseconds), when your device records it.",
    "See blood oxygen, with the overnight average and lowest value, and breathing rate.",
    "Keep blood pressure readings, systolic and diastolic, with a chart and a list.",
    "Type in a blood pressure reading with its pulse, a heart rate or a resting heart rate.",
    "See where today’s heart rate came from, with the number of samples and the range.",
  ],
  how: [
    {
      title: "Straight from your devices",
      text: 'Resting heart rate, HRV, blood oxygen and breathing rate come from devices that sync over Bluetooth with the OpenValens app; resting heart rate can also be typed in. Heart rate also comes from Apple Health and Health Connect. <a href="/devices">Supported devices</a>.',
    },
    {
      title: "Duplicates are marked",
      text: "When the same blood pressure reading arrives twice, for example typed in and synced, the app marks it as a possible duplicate instead of counting it twice.",
    },
  ],
  privacy: [
    "Vitals belong to the workspace, so members of a shared workspace can see them.",
    "A connected AI app can read daily vitals only with read access, and add readings only if you allow it.",
    "HRV, blood oxygen and breathing rate appear only if your device records them; they are not read from Apple Health or Health Connect.",
    "There is no blood glucose, ECG or body temperature on the Vitals page.",
  ],
  faq: [
    {
      q: "Which vitals can OpenValens keep?",
      a: "Heart rate, resting heart rate, overnight HRV, blood oxygen, breathing rate and blood pressure.",
    },
    {
      q: "Can I log blood pressure by hand?",
      a: "Yes. Type in systolic and diastolic with your pulse, and the reading joins any that your devices sync.",
    },
    {
      q: "Why don’t I see HRV?",
      a: "HRV appears only when a device you sync records it. OpenValens does not read HRV from Apple Health or Health Connect.",
    },
  ],
};
