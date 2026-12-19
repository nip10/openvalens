/**
 * `/features/supplements-and-habits` (#621). Checked against:
 * `apps/web/src/routes/_auth/supplements.tsx` and `packages/db/src/schema/plans.ts`
 * (supplements and medications, schedules, doses taken, corrections),
 * `packages/integrations/telegram/src/reminder-materialization.ts` (reminders
 * by Telegram or email only), `docs/goals-migration.md` and
 * `packages/plans/src/goal-model.ts` (goal sources and rules, unknown is not
 * zero, private, no notifications), `packages/plans/src/goal-suggestions.ts`
 * (goal ideas from your last 28 days), `packages/trackers/src/model.ts` and
 * `docs/trackers.md` (tracker types, templates, 50 active, phone feeds,
 * private unless shared, AI switch off for mood and stress).
 */
import type { FeatureText } from "../../../lib/features";

export const habits: FeatureText = {
  name: "Supplements, goals and trackers",
  summary:
    "Supplement doses you take, goals with streaks, and your own trackers for anything else.",
  title: "Supplement log, goals and habit trackers in one record",
  description:
    "Log supplement and medication doses, set goals on sleep, water, workouts or weight, and build your own trackers for mood, sauna or anything else.",
  h1: "Supplements, goals and the habits you track",
  lede: "Keep the supplements you take and when, set goals on your own records, and track anything else with a tracker you design.",
  can: [
    "List supplements and medications with their dose, form and schedule: morning, lunch, dinner, before bed or training days.",
    "Mark a dose as taken, log another, and correct or remove one, with a weekly history.",
    "Set goals on sleep, water, workouts, weight, a supplement or a tracker: a target, a recurring goal, a rolling average or a streak.",
    "Start from goal ideas built from your last 28 days, such as your usual sleep or water.",
    "Create trackers that count a number, a 1 to 5 scale, yes or no, or a duration, or start from templates such as mood, sauna or meditation.",
    "Feed mindfulness sessions from Apple Health or Health Connect into a tracker.",
  ],
  how: [
    {
      title: "Missing days stay unknown",
      text: "A goal counts the evidence in your records. A day with no data is unknown, not zero, and you can pause a goal and resume it.",
    },
    {
      title: "Reminders you opt into",
      text: "Supplement reminders go by Telegram or email, only if you connect Telegram or turn on daily email reminders. Goals and trackers send no notifications.",
    },
  ],
  privacy: [
    "Goals and your dose records are private to you. A tracker is private unless you share it with the workspace.",
    "Each tracker has its own switch for Coach and connected AI apps; it starts off for mood and stress.",
    "Your supplement list belongs to the workspace, so members of a shared workspace can see it.",
    "You can keep up to 50 active trackers.",
  ],
  faq: [
    {
      q: "Can OpenValens remind me to take my supplements?",
      a: "Yes, by Telegram or email, if you connect Telegram or turn on daily email reminders. There are no push reminders for supplements.",
    },
    {
      q: "Can I track my mood?",
      a: "Yes, with a mood tracker on a 1 to 5 scale. It is your own rating, and Coach and AI apps can’t read it unless you turn that on for the tracker.",
    },
    {
      q: "How do goal streaks work?",
      a: "A streak goal counts consecutive days that meet it, from your records or a daily check-in, and shows your current and best streak.",
    },
  ],
};
