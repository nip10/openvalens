/**
 * `/features/coach-and-ai` (#621). Checked against: `docs/ai-providers.md`
 * (off by default; server, workspace and person switches; Anthropic or any
 * OpenAI-compatible endpoint; chats private to their author; Cloud's monthly
 * cap), `packages/ai/src/tools/index.ts` (read-only tools),
 * `packages/api/src/presenters/ai-consent.ts` (what Coach reads; notes never
 * sent), `docs/cycle-logging.md` (no cycle data), `docs/ai-apps.md` and
 * `docs/reference/mcp-tools.json` (connected AI apps over MCP: OAuth or a
 * personal key, read and write scopes, drafts for meals and lab results,
 * "via <app>", revoke; cycle data and progress photos never reachable; on in
 * Cloud, off by default when self-hosted) and `packages/mcp/src/grants.ts`
 * (only the workspace owner connects apps).
 */
import type { FeatureText } from "../../../lib/features";

export const coach: FeatureText = {
  name: "Coach and AI apps",
  summary:
    "An optional AI chat about your own records, and AI apps you connect over MCP. Off by default.",
  title: "Coach and AI apps: AI on your health records, off by default",
  description:
    "Ask Coach about your own records, or connect Claude, ChatGPT or another MCP client. Off by default, you choose what each may read, and you can revoke it.",
  h1: "AI on your records, only if you turn it on",
  lede: "Ask Coach what changed in your records, or let an AI app you already use read them and add entries, with permissions you choose.",
  shot: {
    alt: "OpenValens settings in the web app, with Coach and AI processing among the sections",
    caption: "Settings in the web app: Coach and AI processing have their own sections.",
  },
  can: [
    "Chat with Coach about your labs, heart rate, steps, sleep, weight and body composition, supplements, goals and a summary of your timeline.",
    "Let Coach read your nutrition totals, trackers or pain log only if you turn each of those on.",
    "Connect claude.ai, ChatGPT, Claude Code or another MCP client to your record, by sign-in or a personal key.",
    "Choose what each app may read, and whether it may add entries such as water, workouts, sleep or supplement doses.",
    "Review meals and lab results an app sends as drafts before they enter your record.",
    "See what each app added, delete everything one app wrote, and revoke it at any time.",
  ],
  how: [
    {
      title: "Three switches",
      text: "AI is off by default. The server needs an AI provider, the workspace owner turns on AI for the workspace, and each person turns on AI processing for themselves.",
    },
    {
      title: "Your choice of model",
      text: "On your own server, Coach runs on Anthropic or any OpenAI-compatible service, including a model on your own machine. On Cloud it runs on Azure OpenAI (Microsoft), with a monthly usage cap per person.",
    },
    {
      title: "Reads, never writes",
      text: 'Coach reads your records through tools and changes nothing. Connected AI apps work over MCP, the open protocol for AI tools. <a href="/ai-apps">How to connect an AI app</a>.',
    },
  ],
  privacy: [
    "Cycle data and progress photos are never shared, with Coach or with any connected AI app. Your notes are never sent to Coach.",
    "Your Coach chats are private to you, also in a shared workspace.",
    "Only the workspace owner can connect AI apps, because a workspace holds one person’s records. Once an AI app has your data, its own terms apply.",
    "It is not medical advice and can be wrong.",
  ],
  faq: [
    {
      q: "Is the AI on by default?",
      a: "No. Coach needs an AI provider on the server, the workspace owner’s switch and your own consent. Connected AI apps need you to connect each one.",
    },
    {
      q: "Can I use a local model?",
      a: "Yes, on your own server: Coach works with any OpenAI-compatible endpoint, such as a model running on your own machine.",
    },
    {
      q: "Can a connected AI app change my records?",
      a: "Only if you allow it. Reading is the default; each kind of entry it may add is a separate permission, meals and lab results arrive as drafts you confirm, and an app can delete only what it wrote.",
    },
  ],
};
