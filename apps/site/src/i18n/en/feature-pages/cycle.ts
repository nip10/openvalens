/**
 * `/features/cycle-tracking` (#621). Checked against: `docs/cycle-logging.md`
 * (off by default, its own consent, private from owners and members, not read
 * by AI/Coach, clinical exports, Telegram, email or analytics; luteal estimate
 * only, nothing about ovulation or fertile days; turn off and erase; import
 * not called by the mobile app yet), `apps/web/src/routes/_auth/cycle.tsx`
 * (period start and end, flow, notes up to 500 characters, cycle day, past
 * cycles), `packages/mcp/src/http.ts` and `packages/mcp/src/exclusions.test.ts`
 * (never available to connected AI apps) and `packages/data-rights/src/registry.ts`
 * (in your own full export).
 */
import type { FeatureText } from "../../../lib/features";

export const cycle: FeatureText = {
  name: "Cycle tracking",
  summary: "Period logging that is off by default, private to you and never shared with AI.",
  title: "Private period tracker: cycle logging never shared with AI",
  description:
    "Log periods and flow in OpenValens, off until you turn it on. Cycle data stays private to you, out of AI, Coach, workspace sharing and clinical exports.",
  h1: "Cycle logging that stays yours",
  lede: "Log your periods and flow, see your cycle history, and know that nobody else, and no AI, can read it.",
  can: [
    "Log a period’s start and end, its flow (spotting, light, medium or heavy) and a note.",
    "Tap a day on the cycle strip to log it.",
    "See today’s cycle day, your past cycles with their lengths, and the range of your recent ones.",
    "See an estimated luteal phase, counted back from your next logged period, marked as low confidence.",
    "Turn estimates off if you use hormonal contraception or have no natural cycle.",
    "Turn cycle logging off and erase every period you logged, in one step.",
  ],
  how: [
    {
      title: "Its own consent",
      text: "Cycle logging is off by default and has its own consent, separate from every other setting. Turning it off erases your periods in every workspace.",
    },
    {
      title: "Records, not forecasts",
      text: "OpenValens counts from the periods you log. Nothing in the app estimates ovulation, a fertile window or safe days, and nothing changes your calories or targets.",
    },
  ],
  privacy: [
    "<strong>Private to you:</strong> workspace owners and other members see nothing of it.",
    "<strong>Never shared with AI:</strong> Coach doesn’t read it, and connected AI apps can never reach it. The server tells every connected app so, and an automated test checks that no AI-app code reads cycle data.",
    "It is left out of clinical exports, Telegram, email and analytics. Your own full data export includes it, as your copy.",
    "Reading periods from Apple Health or Health Connect is not in the app yet.",
  ],
  faq: [
    {
      q: "Can ChatGPT or Claude read my cycle data in OpenValens?",
      a: "No. Cycle data is never available to connected AI apps, whatever access you give them, and Coach does not read it either.",
    },
    {
      q: "Can the workspace owner see my periods?",
      a: "No. Cycle logging is private to the member who logs it. Owners and other members of the workspace see nothing.",
    },
    {
      q: "Does OpenValens tell me my fertile days?",
      a: "No. It shows your logged periods, cycle lengths and an estimated luteal phase marked as low confidence, and nothing about ovulation or fertility.",
    },
  ],
};
