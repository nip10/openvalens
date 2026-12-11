/** `/support` in English; rendered by `components/pages/ArticlePage.astro`. */
import type { Article } from "../article";
import { APP_URL, CONTACT_EMAIL, GITHUB_URL } from "../../lib/site";

const MAIL = `<a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>`;

export const support: Article = {
  title: "Support · OpenValens",
  description:
    "Get help with OpenValens: signing in, billing, exporting and deleting your account.",
  eyebrow: "Help",
  heading: "Support",
  crumb: "Support",
  byline: false,
  intro: [
    {
      p: `Write to ${MAIL} from the email address of your account. We reply on working days, usually within two. Tell us whether you use OpenValens Cloud or your own server, and which app (web, iPhone or Android) and version.`,
    },
    {
      p: 'Is OpenValens Cloud down? The <a href="https://stats.uptimerobot.com/hYgbJCzAWr" id="status">status page</a> shows whether the site, the app, the server and email are up, checked every five minutes.',
    },
    {
      p: "<strong>OpenValens cannot help with medical questions.</strong> Talk to a qualified healthcare professional about your health. In an emergency, call 112 (or your local emergency number).",
      note: true,
    },
  ],
  sections: [
    {
      id: "sign-in",
      heading: "Signing in",
      blocks: [
        {
          ul: [
            "<strong>Email link.</strong> Enter your email and open the link we send. Links expire after a short time and work once; if one has expired, ask for a new one. Check your spam folder if nothing arrives within a few minutes.",
            "<strong>Google or Apple.</strong> Use the same method you created the account with. If you chose “Hide my email” with Apple, your account uses Apple's relay address.",
            "<strong>The app asks for a server.</strong> Choose <strong>OpenValens Cloud</strong> for a Cloud account, or enter the address of your own server.",
          ],
        },
      ],
    },
    {
      id: "billing",
      heading: "Subscription and invoices",
      blocks: [
        {
          p: "The workspace owner manages the subscription on the web, in <strong>Settings › Plan &amp; billing</strong>: plan, trial, card, invoices and cancellation. Invited members are covered by the owner's plan and never pay.",
        },
      ],
    },
    {
      id: "export",
      heading: "Export your data",
      blocks: [
        {
          p: "In <strong>Settings › Export records</strong>, prepare a complete export of your account and download it as a ZIP file when it is ready. You can also download the clinical record as JSON and single sections as CSV or a printable page.",
        },
      ],
    },
    {
      id: "delete-account",
      heading: "Delete your account and data",
      blocks: [
        {
          p: "You can delete your OpenValens Cloud account and all of its data at any time, in any subscription state, also after a trial has ended. There are three ways.",
        },
        { h3: "In the app" },
        {
          ol: [
            "Open the OpenValens app on your iPhone or Android phone and sign in.",
            "Open <strong>Settings</strong> and go to <strong>Delete account</strong>.",
            "Type the requested text and tap <strong>Delete everything</strong>. You may be asked to sign in again first.",
          ],
        },
        { h3: "On the web" },
        {
          ol: [
            `Sign in at <a href="${APP_URL}">app.openvalens.com</a>.`,
            "Open <strong>Settings</strong> and choose <strong>Delete account and all data</strong>.",
            "Confirm by typing the requested text. You may be asked to sign in again first.",
          ],
        },
        { h3: "By email" },
        {
          p: `Write to ${MAIL} from the email address of your account and ask us to delete it. This also works if you cannot sign in. We confirm it is you and delete the account within one month.`,
        },
        { h3: "What is deleted" },
        {
          p: "Your account and everything recorded about you (health records, photos, AI conversations, sessions and push tokens), and every workspace you own with everything in it. Your memberships in other people's workspaces end. An active subscription is cancelled. If another person also owns one of your workspaces, the app asks you to remove them or transfer the workspace first. If a workspace you own holds another member's own entries, such as their workouts, sleep, weigh-ins or body composition, deletion is refused until that member is removed, so their records are never deleted with yours.",
        },
        { h3: "What is kept" },
        {
          ul: [
            "<strong>Invoices</strong>, which Stripe keeps for 10 years, as Portuguese tax law requires. They contain your billing email and address, never health data.",
            "<strong>Backups</strong>, for up to 14 days after deletion, then overwritten. If a backup is ever restored, your deletion is applied again.",
            "<strong>Security events and erasure records</strong>, with ids and counts only and no content. Your user reference is removed from security events; erasure records are kept so a deletion can be repeated after a restore.",
          ],
        },
        {
          p: "To stop syncing without deleting anything, remove OpenValens's access in Apple Health or Health Connect, and sign out of the app.",
        },
      ],
    },
    {
      id: "privacy",
      heading: "Privacy requests",
      blocks: [
        {
          p: `For access, correction, objection or any other request under the GDPR, write to ${MAIL}. The <a href="/privacy">privacy policy</a> explains what we collect and your rights.`,
        },
      ],
    },
    {
      id: "self-hosting",
      heading: "Self-hosting",
      blocks: [
        {
          p: `If you run your own server, the <a href="${GITHUB_URL}/blob/main/docs/self-hosting/install.md">install guide</a> and <a href="${GITHUB_URL}/tree/main/docs/self-hosting">self-hosting docs</a> cover setup, backups and upgrades. Report bugs and ask questions in <a href="${GITHUB_URL}/issues">GitHub issues</a>. Your server's operator, not OpenValens, is responsible for the data on it.`,
        },
      ],
    },
    {
      id: "security",
      heading: "Security issues",
      blocks: [
        {
          p: `Please do not report vulnerabilities in public issues. Follow the <a href="${GITHUB_URL}/blob/main/SECURITY.md">security policy</a>.`,
        },
      ],
    },
  ],
};
