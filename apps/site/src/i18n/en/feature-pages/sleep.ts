/**
 * `/features/sleep` (#621). Checked against: `apps/web/src/routes/_auth/records/sleep.tsx`
 * (last night, stages, 7-day average, sleep debt, 30-day chart, overnight
 * blood oxygen and breathing rate, last caffeine), `packages/sleep/src/manual.ts`
 * and `packages/api/src/routers/sleep.ts` (typed nights, device night wins,
 * "possible duplicate"), `packages/sleep/src/derive-daily-summary.ts` (8-hour
 * target, naps merged), `apps/native/lib/health-sync/record-types.ts` (Apple
 * Health and Health Connect sleep) and `packages/mcp` (sleep tools).
 */
import type { FeatureText } from "../../../lib/features";

export const sleep: FeatureText = {
  name: "Sleep",
  summary: "Every night from your watch, ring or phone, with stages, averages and sleep debt.",
  title: "Sleep tracking: stages, averages and sleep debt in one record",
  description:
    "Keep every night in OpenValens: time asleep, stages, a 7-day average and sleep debt, from your watch over Bluetooth, Apple Health, Health Connect or typed in.",
  h1: "Every night, in one place",
  lede: "Sleep from your watch, ring or phone lands in one record, with last night’s stages, your weekly average and a 30-day trend.",
  shot: {
    alt: "Sleep, with last night’s duration and stages, averages and a 30-day trend",
    caption: "Sleep in the web app, from a synthetic demo account.",
  },
  can: [
    "See last night: time asleep, bedtime to wake time, and deep, REM, light and awake time.",
    "Compare your 7-day average and sleep debt with an 8-hour target.",
    "Follow a 30-day chart and open a table of every night.",
    "See overnight blood oxygen and breathing rate beside the night, when your device records them.",
    "Type in a night yourself: bedtime, wake time and an optional 1 to 5 rating.",
  ],
  how: [
    {
      title: "From your devices",
      text: 'Supported watches, rings and bands that record sleep sync it straight to the OpenValens app over Bluetooth, without the maker’s app. The iPhone app also reads sleep from Apple Health, and the Android app from Health Connect. <a href="/devices">Supported devices</a>.',
    },
    {
      title: "One night, one summary",
      text: "Naps are counted in the day’s total, with the main sleep kept apart. When a typed night overlaps a synced one, the device’s night is kept and the typed one is marked as a possible duplicate.",
    },
  ],
  privacy: [
    "Your sleep is private to you, also in a shared workspace.",
    "A connected AI app can read your sleep only if you give it read access, and add nights only if you allow that too.",
    "Stages, blood oxygen and breathing rate appear only when your device records them.",
  ],
  faq: [
    {
      q: "Can I track sleep without a watch?",
      a: "Yes. Type in your bedtime, wake time and an optional rating, or let the app read sleep from Apple Health or Health Connect.",
    },
    {
      q: "What is sleep debt in OpenValens?",
      a: "It is your average time asleep over the last 7 nights compared with an 8-hour target. It is a figure from your own records.",
    },
    {
      q: "Do I need the maker’s app for my watch’s sleep data?",
      a: "Not for the devices OpenValens supports over Bluetooth: the OpenValens app syncs them directly. Check your model in the device list.",
    },
  ],
};
