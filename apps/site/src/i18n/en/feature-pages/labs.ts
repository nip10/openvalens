/**
 * `/features/labs` (#621). Checked against: `apps/web/src/routes/_auth/records/labs.tsx`
 * (readings, panels, adding a marker from the catalog or by name),
 * `packages/api/src/presenters/lab-marker-catalog.ts` (the markers and units on
 * the list), `packages/labs/src/reference-range.ts` (the lab's own range, never a
 * population range), `packages/api/src/presenters/labs.ts` (above/below the
 * range, panels), `packages/api/src/presenters/clinical-units.ts` (display-only
 * mg/dL ↔ mmol/L), `apps/web/src/components/lab-marker-history.tsx` (history,
 * web only), `packages/api/src/ai-app-writes.ts` (lab drafts from AI apps),
 * `packages/api/src/lab-report-drafts.ts` and
 * `apps/web/src/components/lab-report-scan.tsx` (Scan a report: a photo, a PDF
 * only with Anthropic, so photos only in Cloud; `apps/native/app/scan-lab-report.tsx`
 * reaches phones with the next app update) and
 * `apps/web/src/components/clinical-record-dialog.tsx` (cardiac, imaging,
 * family history; read-only in the mobile app).
 */
import type { FeatureText } from "../../../lib/features";

export const labs: FeatureText = {
  name: "Labs and clinical records",
  summary:
    "Lab results marker by marker, in panels, with every earlier reading, and your exam reports.",
  title: "Lab results tracker: markers, panels, units and history",
  description:
    "Keep blood test results marker by marker in OpenValens, grouped in panels, in the units you choose, with every earlier reading and your exam reports.",
  h1: "Keep your lab results marker by marker",
  lede: "Each result keeps its value, unit and date, so you can compare a marker’s readings over the years.",
  shot: {
    alt: "Labs, one card per marker with its latest reading, beside the form to add a reading",
    caption: "Labs in the web app, from a synthetic demo account.",
  },
  can: [
    "Add a marker from a list of common ones, or by the name your report prints, with the unit your lab uses.",
    "Log a reading: the value, in the marker’s unit, the day of the draw and, if you like, the range your lab printed.",
    "Scan a photo of a lab report into a draft you check and edit before saving: in Cloud on the web, and in the iPhone and Android apps from the next app update.",
    "See markers grouped in panels: lipids, metabolic, blood count and iron, thyroid, vitamins, inflammation and other.",
    "Keep the range your lab printed with each result, change it later, and see whether the reading sits above or below it.",
    "Open a marker for its chart and every earlier reading, each with its own range (web app).",
    "Show glucose, cholesterol, triglycerides and creatinine in mg/dL or mmol/L, or as the lab reported them.",
    "Keep cardiac exams, imaging studies and family history in Clinical, beside your labs.",
  ],
  how: [
    {
      title: "Readings, not judgements",
      text: "When a result has your lab’s own range, OpenValens shows where the value sits against it and does not judge it. It never adds a population or “optimal” range of its own.",
    },
    {
      title: "Units stay as recorded",
      text: "A converted value is labelled “Converted from” its original unit. The stored value never changes, and a range in another unit gets no above or below label.",
    },
    {
      title: "From an AI app, as a draft",
      text: 'If you connect an AI app and allow it to add lab results, it can send each result with the range from your report. Each one waits on the Labs screen until you confirm or discard it. <a href="/ai-apps">How AI apps connect</a>.',
    },
  ],
  privacy: [
    "Lab results are part of your record. A connected AI app reads them only if you give it read access, and Coach only if you turn on AI.",
    "Clinical records (cardiac, imaging and family history) are not available to connected AI apps.",
    "<strong>Scan a report</strong> reads a photo of a lab report into a draft, and nothing is saved until you check it. The photo goes to the AI provider named on screen (in Cloud, Azure OpenAI) only after you turn on AI and confirm sending it.",
    "In the iPhone and Android apps, Labs shows the latest values and ranges, and Clinical is read-only.",
  ],
  faq: [
    {
      q: "Can I import a PDF of my blood test?",
      a: "Not in Cloud, but you can scan a photo of it. Scan a report reads the photo into a draft you check and edit before saving, on the web and, from the next app update, in the iPhone and Android apps. You can still add readings one marker at a time, or have a connected AI app send them as drafts you confirm.",
    },
    {
      q: "Which reference range does OpenValens use?",
      a: "Only the one your lab printed. You can type it when you log a result and change it later, and a connected AI app can send it with a result. OpenValens never adds a range of its own.",
    },
    {
      q: "Can I see my results in mmol/L instead of mg/dL?",
      a: "Yes, for glucose, cholesterol, triglycerides and creatinine. Choose the units in Settings; the stored value never changes.",
    },
    {
      q: "What if my marker is not on the list?",
      a: "Type its name as your report prints it, and the unit your lab uses. Its results are kept in that unit, exactly as you type them.",
    },
  ],
};
