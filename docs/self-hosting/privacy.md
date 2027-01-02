# Privacy and data rights

**Applies to:** OpenValens 1.5.3 · Last updated: 2026-12-22

This page is for operators. It describes where a self-hosted instance keeps
data, what the app lets people do with their own data, and the gaps you need
to know about. It is not legal advice.

## Who is responsible

Whoever runs an instance decides who uses it and holds their data. The
OpenValens project does not receive any of it: a default install sends nothing
to the project and has no analytics or error reporting. If people other than
you use your instance, data-protection law (for example the GDPR) may make you
responsible for their health data; take advice where it matters.

## Where data lives

| Data                                     | Where                                            |
| ---------------------------------------- | ------------------------------------------------ |
| Accounts, workspaces and health data     | Postgres, in the `postgres_data` volume          |
| Encrypted backups (database and files)   | `backups` volume ([Backups](backup.md))          |
| Server and proxy logs (no health values) | Docker's `json-file` logs, 3 × 10 MB per service |
| Secrets                                  | `deploy/secrets/` on the host                    |

Data leaves the host only through providers you enable
([Configuration](configuration.md#optional-providers)):

- **Resend** receives each email's recipient, subject and body (sign-in links,
  verification codes, invitations, reminders).
- **Your AI provider** (Anthropic, or the OpenAI-compatible endpoint you set
  in `AI_BASE_URL`) receives the content of AI conversations, the health data
  the AI features use, and a meal photo or lab report a person sends for a
  draft, only after the user consents in the app. A photo or PDF is sent once,
  without its metadata, after the person confirms it, and is not stored
  ([Lab report scans](../lab-report-drafts.md)).
- **Telegram** receives the reminder messages sent to users who connect it.

Caddy also contacts Let's Encrypt to obtain certificates for your domain, with
the `ACME_EMAIL` contact address and no user data.

## What people can do in the app

### Export

The **Clinical export** page (`/exports`, also in the mobile app) downloads a
person's clinical record as a JSON bundle, or selected sections as CSV or
PDF. The JSON bundle is capped (200 records by default), so it is **not** a
complete export.

For a complete copy, the same page (web and mobile) has **Keep a full
backup**: it prepares one ZIP of everything the person owns, with JSON and CSV
per table, their stored attachments such as progress photos, and a manifest
with row counts and SHA-256 checksums. The person prepares and downloads it
themselves, so you don't need server access to answer a request for a full
copy of someone's data.

Nutrition goals and energy-target proposals are exported only for the member
who recorded them, including when that member collaborates in another person's
workspace. Deleting an owned workspace removes every member's goals and
proposals contained in that workspace; deleting a member also removes their
own rows from workspaces that remain.

### Delete everything

**Settings → Delete account and all data** (web and mobile) permanently
deletes the person's account and every workspace they own, with all its
records:

- The page shows how many rows will be deleted and links to the export first.
- It requires a sign-in within the last 10 minutes (the page can email a fresh
  sign-in link) and typing `DELETE`.
- It is blocked while a workspace they own has another owner; that owner must
  be removed, or the workspace transferred, first.
- It is refused (`CONFLICT`) while a workspace they own holds another member's
  private records: workouts and routines, personal goals, supplement intakes,
  sleep nights, weigh-ins and body composition (`weight_event`,
  `daily_weight`, `daily_weight_override`, `body_comp_event`,
  `weight_checkin`, attributed `metric_sample` rows) or private body
  measurements. Deleting the workspace would destroy that member's records,
  so nothing is erased until they are removed. Legacy rows saved before
  authors were recorded (no `user_id`) belong to the workspace and are erased
  with it.
- Deletion runs in one database transaction. An erasure-ledger row keeps the
  deleted ids and row counts, without the data itself, so the deletion can be
  repeated after a restore.

Deletion removes data from the live database and object storage. **Earlier
backups still contain it** until they age out of retention (14 daily backups
by default) or you delete them, including copies you made. Restoring a backup
does not bring it back: `deploy/setup.sh restore` re-applies the erasure ledger
and erases the person again; see
[Backups](backup.md#deleted-accounts-and-the-erasure-ledger).
Application logs do not contain health values, so they hold nothing to delete
beyond identifiers.

## Onboarding totals

**Administration › Configuration** (`/admin/settings`, instance administrators only)
shows how new accounts get started. The cohort covers the last 30, 90 or
365 days and excludes the migration placeholder, demo role, reserved test
addresses (example.com, example.net, example.org, localhost and the .test,
.invalid and .example suffixes) and accounts with a saved analytics opt-out.
Use a reserved address or explicitly opt out every QA and review account. The server computes totals on demand from existing
records. It sends no events or health data to external analytics services.

- **Finished setup** includes Explore and explicit skips even when the account
  has no records. Each other figure is computed independently.
- **First entry** counts a manual save before 10 minutes, 24 hours or 168 hours.
  Entries include metric samples and lab results saved by the member, water,
  meals, supplement intakes, manual sleep, workouts, pain, manual cycle
  periods, the member's own tracker entries and private body measurements.
  The server excludes delegated AI writes identified by the AI tag or entry
  ledger. A draft the member re-enters manually can still count. A queued
  entry counts when accepted by the server, once. This measures a recorded
  action and cannot establish the exact time someone reopened the app.
- **Activation** counts each account once for a retained entry or an imported
  metric sample, health event or cycle period in the first 24 hours. Save time determines
  inclusion, even when a lab draw or night of sleep was earlier. The page
  also shows the fractions with a manual lab save and with an import. A device
  connection, permission grant or queued batch alone contributes nothing.
  Device samples and events require a source tied to the account in the
  same workspace. Cycle imports use the member on the imported period.
  A shared record alone gives other workspace members no credit.
- **Return after activation** counts a further entry from hour 24 up to
  hour 168 among activated accounts with seven complete days of follow-up.
  Automatic syncs never count toward return. The separate **Any entry on
  days 2–7** figure includes people making their first entry late.
- **First paid invoice** applies to new Cloud trials with a recorded original
  deadline and seven complete days after it. The earliest verified positive
  live subscription payment must precede that cutoff. Trial starts, test
  events, free invoices and Checkout sessions contribute no payments.
  A 30-day window cannot cover a 30-day trial plus seven days. Use 90 or 365
  days after verifying webhook coverage as described in [billing](../billing.md).
- **Retention of records matters.** Deleted or superseded records no longer
  count. Totals can change as a result.

- **Each figure counts only the accounts old enough for it.** The 10-minute
  figure leaves out accounts created less than 10 minutes ago, the 1-day figure
  those under a day old, and the 7-day and days 2–7 figures those under 7 days
  old.
- **Small groups are hidden.** When fewer than **5** accounts count toward a
  figure, the page shows neither the count nor the share, only that it is not
  shown. The number of new accounts is always shown.
- **Aggregates only.** The page and its API (`adminSettings.onboardingTotals`)
  return counts and shares. They never return an account id, a name, an email
  or a row per person.

The minimum of 5 keeps one small group from showing what a few people did. It
does not stop someone comparing two windows (30 and 90 days) to narrow things
down, and an administrator with database access can see the records anyway.
Take the figures as a rough signal on a small instance.

## Not covered yet

- A complete export in the app (#89).
- Export and deletion coverage for every module: each new module adds its own
  coverage (#89).
