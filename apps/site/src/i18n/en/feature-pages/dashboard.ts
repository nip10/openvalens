/**
 * `/features/dashboard-and-timeline` (#621). Checked against:
 * `apps/web/src/routes/_auth/dashboard.tsx` and `docs/releases/v1.3.0.md`
 * (today so far, sleep, steps, resting heart rate, weight tiles, weight
 * trend), `docs/insight-rules.md` (fixed rules, no AI, 14 baseline days and 5
 * of the last 7, not stored, "not useful" hides a kind for 30 days, none for
 * under-18s), `apps/web/src/routes/_auth/records/timeline.tsx` (filters, search,
 * go to a day, "via <app>"; a plain list in the mobile app) and
 * `docs/score-algorithm.md` (readiness index, experimental, from your own
 * 28-day medians, withheld for under-18s, not stored).
 */
import type { FeatureText } from "../../../lib/features";

export const dashboard: FeatureText = {
  name: "Dashboard, timeline and scores",
  summary:
    "Today at a glance, what changed against your usual, every record by day, and an experimental readiness index.",
  title: "Health dashboard and timeline: what changed in your records",
  description:
    "The OpenValens dashboard shows today, your trends and what changed against your usual, by fixed rules; the timeline lists every record by day.",
  h1: "Today, what changed, and every day before it",
  lede: "The dashboard shows today and how your recent days compare with your usual; the timeline lists everything you recorded, day by day.",
  shot: {
    alt: "The OpenValens dashboard with sleep, steps, heart rate and weight tiles over a 90-day weight chart",
    caption:
      "The dashboard in the web app, from a synthetic demo account; dark when your system is.",
  },
  can: [
    "See today so far: sleep, steps, meals and water, then tiles for sleep, steps, resting heart rate and weight.",
    "Read short notes on what changed in your sleep, resting heart rate, steps, weight trend or a tracker, compared with your usual.",
    "Mark a note “Not useful” to hide that kind for 30 days.",
    "Scroll the timeline day by day, filter it by type or source, search it, or jump to a day (web app).",
    "See which entries a connected AI app added, marked “via” the app’s name.",
    "Check the readiness index, an experimental number from your sleep, resting heart rate and steps against your own last 28 days.",
  ],
  how: [
    {
      title: "Fixed rules, no AI",
      text: "What-changed notes come from documented, versioned rules, not from AI. A note needs 14 days of history and data on 5 of the last 7 days, and is worked out again each time, not stored.",
    },
    {
      title: "Your own baseline",
      text: "Notes and the readiness index compare you with your own usual. Comparisons with published reference values are off until you turn them on. The readiness index works without a wearable too, from sleep and steps you type in.",
    },
  ],
  privacy: [
    "The notes say “different from your usual”, never what it means for your health.",
    "The readiness index is labelled experimental and unvalidated, and is never blended into a single health score.",
    "Notes and the readiness index are not shown to anyone who said they are under 18.",
    "A connected AI app sees only counts from the timeline, never its titles or notes.",
  ],
  faq: [
    {
      q: "Does AI write the dashboard notes?",
      a: "No. They come from fixed, versioned rules that compare your recent days with your own usual. With AI turned on, a note can offer a link to ask Coach about it.",
    },
    {
      q: "What is the readiness index?",
      a: "An experimental number that compares your sleep, resting heart rate and steps, and optionally HRV and mood, with your own medians over the previous 28 days.",
    },
    {
      q: "Can I see everything I logged on one day?",
      a: "Yes. The timeline lists every record by day, and in the web app you can jump to a date, filter by type and search.",
    },
  ],
};
