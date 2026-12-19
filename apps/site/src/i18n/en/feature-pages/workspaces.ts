/**
 * `/features/workspaces-and-family` (#621). Checked against:
 * `packages/api/src/routers/sharing.ts` (invite as owner or member, only
 * owners invite and remove), `apps/web/src/components/invite-dialog.tsx`
 * (what members see; invites saved without email), `packages/auth/src/index.ts`
 * and `packages/auth/src/invitation-email.ts` (account and verified email
 * needed, invites expire after 2 days), `docs/private-body-measurements.md`,
 * `docs/cycle-logging.md`, `docs/ai-providers.md` and `docs/trackers.md`
 * (what stays private to each person), `docs/billing.md` (the owner pays,
 * members are covered) and `packages/api/src/access-policy.ts` (read-only
 * after a plan ends, export still works). There is no viewer role.
 */
import type { FeatureText } from "../../../lib/features";

export const workspaces: FeatureText = {
  name: "Workspaces and family",
  summary: "Invite family or a partner to your workspace by email; what is private stays private.",
  title: "Share your health record with family: workspaces and invites",
  description:
    "Invite family to your OpenValens workspace by email as members or owners. Cycle data, private measurements, photos and Coach chats stay private to each person.",
  h1: "Share your record with the people you choose",
  lede: "A workspace holds one person’s health record. Invite family or a partner by email, and each person keeps their private things private.",
  can: [
    "Invite someone by email as a member, or as another owner after a confirmation.",
    "See who is in the workspace, and remove someone; they lose access straight away.",
    "Accept an invitation by email, or from Sharing or Invitations in the app.",
    "Use it in the web app and the iPhone and Android apps.",
    "On Cloud, cover invited members under the owner’s plan: only the owner pays.",
  ],
  how: [
    {
      title: "Two roles",
      text: "Owners have full control, including inviting and removing people and deleting data. Members see the workspace’s record but can’t add entries to it. There is no separate viewer role.",
    },
    {
      title: "Invitations",
      text: "The person you invite needs an OpenValens account with a verified email. An invitation expires after 2 days. If the server can’t send email, the invitation is still saved, ready to accept in the app.",
    },
  ],
  privacy: [
    "Private to each person, owners included: cycle data, private measurements and progress photos, Coach chats, and trackers they don’t share.",
    "Members don’t see the owner’s workouts, sleep and body measurements. Steps, heart rate and other vitals belong to the workspace.",
    "Only the owner sees preventive care and can connect AI apps, because the workspace holds the owner’s record.",
    "If the owner’s Cloud plan ends, the workspace becomes read-only, and export and deletion still work.",
  ],
  faq: [
    {
      q: "Can my family use OpenValens together?",
      a: "Yes. The workspace owner invites people by email. On Cloud only the owner pays, and invited members are covered.",
    },
    {
      q: "What can a member see?",
      a: "The owner’s health record, except the owner’s workouts, sleep and body measurements, and anything private to the owner: cycle data, private measurements, progress photos, Coach chats and trackers the owner doesn’t share.",
    },
    {
      q: "Is there a view-only role?",
      a: "No. There are owners and members; members already can’t add entries to the owner’s record.",
    },
  ],
};
