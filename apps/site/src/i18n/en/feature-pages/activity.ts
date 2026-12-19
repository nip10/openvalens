/**
 * `/features/activity-and-workouts` (#621). Checked against:
 * `apps/web/src/routes/_auth/records/activity.tsx` (steps, active calories,
 * distance, 7-day averages, 30-day charts), `packages/plans/src/workouts.ts`
 * (session types), `packages/db/src/schema/plans.ts` (sets: reps, kg, RPE;
 * routines with progression rules), `packages/plans/src/workout-history.ts`
 * (personal records), `apps/native/components/active-workout.tsx` (rest timer,
 * mobile only), `docs/activity-load.md` (active minutes against the WHO range,
 * effort points, withheld under 18), `docs/exercise-catalog-assets.md` (wger
 * catalog, credited) and `packages/plans/src/workout-contract.ts` (private).
 */
import type { FeatureText } from "../../../lib/features";

export const activity: FeatureText = {
  name: "Activity and workouts",
  summary:
    "Steps and distance from your devices, and a workout log with sets, routines and records.",
  title: "Activity and workout log: steps, sets, routines and records",
  description:
    "Steps, active calories and distance from your devices, and a workout log with sets, reps, routines, personal records and a weekly activity card.",
  h1: "Your steps and your training, in one log",
  lede: "Daily activity comes in from your devices; your sessions, sets and routines are logged by you, in the web app or at the gym on your phone.",
  shot: {
    alt: "Workouts, with the week’s active minutes against the WHO range, effort points and a chart of effort by day",
    caption: "Workouts in the web app, from a synthetic demo account.",
  },
  can: [
    "See steps, active calories and distance by day, with 7-day averages and 30-day charts.",
    "Log a session: weights, running, cycling, swimming, tennis or other, with its duration, intensity and a 0 to 10 effort rating.",
    "Record each set’s reps, weight and RPE, and see your personal records: heaviest weight, estimated one-rep max and reps at a weight.",
    "Build routines with target sets, a rep range, rest time and a progression rule, and get a suggested weight for the next session.",
    "Train from the phone app, one exercise per screen, with a rest timer and your previous set.",
    "Pick exercises from a library built from wger, or add your own with their muscles and equipment.",
  ],
  how: [
    {
      title: "A weekly activity card",
      text: "Active minutes count moderate minutes plus twice the vigorous ones, from the intensity you log, beside the WHO range of 150 to 300 minutes a week. Effort points compare this week with your own previous four.",
    },
    {
      title: "Devices and your log, side by side",
      text: 'Steps, distance and device workouts sync from supported devices over Bluetooth, Apple Health or Health Connect, and show on Activity. Sessions you log, with their sets, are on Workouts. <a href="/devices">Supported devices</a>.',
    },
  ],
  privacy: [
    "Your workouts are private to you. Steps and heart rate belong to the workspace, so members of a shared workspace can see them.",
    "Workouts from a device show on Activity, not in your session log, and don’t count towards active minutes, because they carry no intensity you logged.",
    "There are no GPS routes or maps, and no heart rate per workout.",
    "The weekly activity card is not shown to anyone who said they are under 18.",
  ],
  faq: [
    {
      q: "Can OpenValens log strength training sets and reps?",
      a: "Yes. Each set keeps its reps, weight in kilograms and an optional RPE, and the app keeps your personal records for every exercise.",
    },
    {
      q: "Does it suggest what weight to lift next?",
      a: "If a routine has a progression rule, the app shows a suggested weight for the next session from your last one. You decide what to lift.",
    },
    {
      q: "Does it show my runs on a map?",
      a: "No. OpenValens keeps a workout’s type, time and duration, but no GPS route.",
    },
  ],
};
