# Configuration

**Applies to:** OpenValens 1.7.0 · Last updated: 2026-12-22

A self-hosted instance is configured in three places:

1. **`deploy/.env`** — the non-secret settings of the Compose stack, written by
   `deploy/setup.sh`.
2. **`deploy/secrets/`** — one file per secret, read by the server through
   `<KEY>_FILE` variables ([secrets layout](install.md#secrets-layout)).
3. **Product settings** — display preferences an instance administrator edits in
   the web app.

The complete list of server, web, native and database variables, with types,
defaults and `_FILE` support, is the generated
[environment reference](../reference/env.md). It describes every variable the
code accepts; the Compose stack exposes only the subset below.

## `deploy/.env`

Every variable that `deploy/compose.yml` reads from `deploy/.env` (CI checks
that this table and the Compose file list the same variables). "Written by
`install`" means `deploy/setup.sh install` writes the key on every run, keeping
the value already in `deploy/.env`; add any other key by hand
([Applying a change](#applying-a-change)).

| Variable                                     | Written by `install`    | Default                  | Purpose                                                                                                                                                                                                                                                                                                                                        |
| -------------------------------------------- | ----------------------- | ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `OPENVALENS_DOMAIN`                          | yes                     | —                        | Bare domain served over HTTPS; also sets `BETTER_AUTH_URL`, `CORS_ORIGIN` and the web build's API origin.                                                                                                                                                                                                                                      |
| `ACME_EMAIL`                                 | yes                     | —                        | Contact address for Let's Encrypt certificate notices. Required by `install` in every mode; with `OPENVALENS_SITE_SCHEME=http` no certificate is requested and it is unused.                                                                                                                                                                   |
| `EMAIL_FROM`                                 | yes                     | —                        | Sender of app email, e.g. `OpenValens <noreply@example.org>`. See [Email](email.md).                                                                                                                                                                                                                                                           |
| `OPENVALENS_VERSION`                         | yes (every run)         | —                        | Tag of the locally built images; `upgrade` refreshes it from `git describe`.                                                                                                                                                                                                                                                                   |
| `OPENVALENS_PRE_MIGRATE_BACKUP`              | yes                     | `pg_dump`                | Pre-migrate backup mode: `pg_dump` (an encrypted backup of the database and stored files), `hook` or `none`. See [Backups](backup.md).                                                                                                                                                                                                         |
| `OPENVALENS_BACKUP_RETAIN`                   | yes                     | `10`                     | Number of pre-migrate backups to keep; `0` keeps all.                                                                                                                                                                                                                                                                                          |
| `OPENVALENS_BACKUP_DAILY_RETAIN`             | yes                     | `14`                     | Number of daily backups to keep; `0` keeps all. See [Backups](backup.md).                                                                                                                                                                                                                                                                      |
| `BACKUP_OFFSITE_S3_BUCKET`                   | yes                     | empty (off)              | Bucket for the optional [off-site copy](backup.md#off-site-copy) of the encrypted backups. Needs the two `deploy/secrets/backup/BACKUP_OFFSITE_S3_*` key files.                                                                                                                                                                                |
| `BACKUP_OFFSITE_S3_ENDPOINT`                 | yes                     | empty                    | S3-compatible endpoint origin for the off-site copy; empty means AWS S3.                                                                                                                                                                                                                                                                       |
| `BACKUP_OFFSITE_S3_REGION`                   | yes                     | empty                    | Signing region of the off-site bucket; empty means `us-east-1`.                                                                                                                                                                                                                                                                                |
| `BACKUP_OFFSITE_S3_PREFIX`                   | yes                     | `openvalens`             | Folder inside the off-site bucket.                                                                                                                                                                                                                                                                                                             |
| `BACKUP_OFFSITE_S3_FORCE_PATH_STYLE`         | yes                     | `false`                  | `true` for MinIO and other path-style endpoints.                                                                                                                                                                                                                                                                                               |
| `OPENVALENS_OFFSITE_POLL_SECONDS`            | no                      | `30`                     | How often the off-site uploader looks for new backups.                                                                                                                                                                                                                                                                                         |
| `OPENVALENS_BACKUP_SCHEDULE`                 | yes                     | `on`                     | `off` stops the daily backups (you back up yourself); readiness then never reports them stale. See [Backups](backup.md#using-your-own-backups-instead).                                                                                                                                                                                        |
| `OPENVALENS_BACKUP_HOST_ID`                  | yes (generated once)    | random                   | This host's folder in the off-site bucket; retention only prunes this folder. Delete the line when moving `deploy/.env` to a new host.                                                                                                                                                                                                         |
| `OPENVALENS_BACKUP_HOUR`                     | yes                     | `3`                      | Hour (0-23, UTC) of the daily encrypted backup and its verify.                                                                                                                                                                                                                                                                                 |
| `STORAGE_PROVIDER`                           | yes                     | `local`                  | Object storage: `local` (the `storage` volume) or `s3`. See [Object storage](../storage.md).                                                                                                                                                                                                                                                   |
| `STORAGE_S3_ENDPOINT`                        | yes                     | empty                    | S3-compatible endpoint origin; empty means the AWS regional endpoint.                                                                                                                                                                                                                                                                          |
| `STORAGE_S3_REGION`                          | yes                     | empty                    | Signing region (`auto` for Cloudflare R2); empty means `us-east-1`.                                                                                                                                                                                                                                                                            |
| `STORAGE_S3_BUCKET`                          | yes                     | empty                    | Private bucket name. Without it (or the keys) `s3` storage is `off`.                                                                                                                                                                                                                                                                           |
| `STORAGE_S3_FORCE_PATH_STYLE`                | yes                     | `false`                  | `true` for MinIO.                                                                                                                                                                                                                                                                                                                              |
| `STORAGE_S3_SSE`                             | yes                     | `AES256`                 | Server-side encryption header: `AES256` or `none` (MinIO without KMS).                                                                                                                                                                                                                                                                         |
| `RESEND_API_KEY_FILE`                        | yes (secret file)       | empty                    | `/run/secrets/RESEND_API_KEY` when that secret file exists; empty means email is dry-run.                                                                                                                                                                                                                                                      |
| `EMAIL_AUDIT_BCC_FILE`                       | yes (secret file)       | empty                    | `/run/secrets/EMAIL_AUDIT_BCC`: a compliance mailbox that gets a BCC of sensitive access-control emails. See [Email](email.md).                                                                                                                                                                                                                |
| `AI_API_KEY_FILE`                            | yes (secret file)       | empty                    | `/run/secrets/AI_API_KEY`, the key for `AI_PROVIDER`. Optional for local OpenAI-compatible servers. See [AI provider](#ai-provider).                                                                                                                                                                                                           |
| `ANTHROPIC_API_KEY_FILE`                     | yes (secret file)       | empty                    | `/run/secrets/ANTHROPIC_API_KEY`, the legacy Anthropic key; on its own it selects Anthropic ([optional providers](#optional-providers)).                                                                                                                                                                                                       |
| `TELEGRAM_BOT_TOKEN_FILE`                    | yes (secret file)       | empty                    | `/run/secrets/TELEGRAM_BOT_TOKEN` to enable Telegram delivery ([optional providers](#optional-providers)).                                                                                                                                                                                                                                     |
| `STORAGE_S3_ACCESS_KEY_ID_FILE`              | yes (secret file)       | empty                    | `/run/secrets/STORAGE_S3_ACCESS_KEY_ID` when that secret file exists.                                                                                                                                                                                                                                                                          |
| `STORAGE_S3_SECRET_ACCESS_KEY_FILE`          | yes (secret file)       | empty                    | `/run/secrets/STORAGE_S3_SECRET_ACCESS_KEY` when that secret file exists.                                                                                                                                                                                                                                                                      |
| `OIDC_CLIENT_SECRET_FILE`                    | yes (secret file)       | empty                    | `/run/secrets/OIDC_CLIENT_SECRET`, the OIDC client secret. See [Single sign-on](oidc.md).                                                                                                                                                                                                                                                      |
| `GOOGLE_CLIENT_SECRET_FILE`                  | yes (secret file)       | empty                    | `/run/secrets/GOOGLE_CLIENT_SECRET`, the Google OAuth client secret. See [Google and Apple sign-in](google-apple-sign-in.md).                                                                                                                                                                                                                  |
| `APPLE_PRIVATE_KEY_FILE`                     | yes (secret file)       | empty                    | `/run/secrets/APPLE_PRIVATE_KEY`, the Sign in with Apple `.p8` key. See [Google and Apple sign-in](google-apple-sign-in.md).                                                                                                                                                                                                                   |
| `WEARABLES_OURA_CLIENT_SECRET_FILE`          | yes (secret file)       | empty                    | `/run/secrets/WEARABLES_OURA_CLIENT_SECRET`, your Oura app's client secret. See [Wearables](../wearables.md).                                                                                                                                                                                                                                  |
| `WEARABLES_WHOOP_CLIENT_SECRET_FILE`         | yes (secret file)       | empty                    | `/run/secrets/WEARABLES_WHOOP_CLIENT_SECRET`, your WHOOP app's client secret. See [Wearables](../wearables.md).                                                                                                                                                                                                                                |
| `WEARABLES_POLAR_CLIENT_SECRET_FILE`         | yes (secret file)       | empty                    | `/run/secrets/WEARABLES_POLAR_CLIENT_SECRET`, your Polar app's client secret. See [Wearables](../wearables.md).                                                                                                                                                                                                                                |
| `WEARABLES_POLAR_WEBHOOK_SECRET_FILE`        | yes (secret file)       | empty                    | `/run/secrets/WEARABLES_POLAR_WEBHOOK_SECRET`, the Polar webhook signature key; without it Polar is polled.                                                                                                                                                                                                                                    |
| `WEARABLES_WITHINGS_CLIENT_SECRET_FILE`      | yes (secret file)       | empty                    | `/run/secrets/WEARABLES_WITHINGS_CLIENT_SECRET`, your Withings app's client secret. See [Wearables](../wearables.md).                                                                                                                                                                                                                          |
| `WEARABLES_GOOGLE_HEALTH_CLIENT_SECRET_FILE` | yes (secret file)       | empty                    | `/run/secrets/WEARABLES_GOOGLE_HEALTH_CLIENT_SECRET`, your Google Health app's client secret. See [Wearables](../wearables.md).                                                                                                                                                                                                                |
| `OPENVALENS_ALLOW_MIGRATE_WITHOUT_BACKUP`    | no                      | empty                    | Must be exactly `I_HAVE_A_BACKUP` for `OPENVALENS_PRE_MIGRATE_BACKUP=none` to be accepted.                                                                                                                                                                                                                                                     |
| `CSP_MODE`                                   | no                      | `enforce`                | Content Security Policy for the web app and the API: `enforce` or `report-only` (the rollback). See [Content Security Policy](#content-security-policy).                                                                                                                                                                                       |
| `ANALYTICS_ENABLED`                          | no                      | `false`                  | Optional product analytics; remains off unless explicitly enabled. Requires the PostHog token and IP-capture attestation below.                                                                                                                                                                                                                |
| `POSTHOG_PROJECT_TOKEN_FILE`                 | yes (secret file)       | empty                    | Optional EU PostHog project token file path; keep the token in `deploy/secrets/server/POSTHOG_PROJECT_TOKEN`, not `deploy/.env`.                                                                                                                                                                                                               |
| `POSTHOG_IP_CAPTURE_DISABLED`                | no                      | `false`                  | Operator attestation only; set `true` only after disabling IP capture in the EU PostHog project. This setting does not configure PostHog.                                                                                                                                                                                                      |
| `SENTRY_DSN`                                 | no                      | —                        | Optional server error reporting to Sentry; off when unset. See [error reporting](#error-reporting-sentry).                                                                                                                                                                                                                                     |
| `SENTRY_ENVIRONMENT`                         | no                      | `NODE_ENV`               | Sentry environment for server, web and mobile events, e.g. `production` or `staging`.                                                                                                                                                                                                                                                          |
| `SENTRY_RELEASE`                             | no                      | —                        | Release tag (e.g. the deployed commit) shared by server and web events.                                                                                                                                                                                                                                                                        |
| `SOURCE_CODE_URL`                            | no                      | upstream repository      | Source link shown under Settings → About (AGPL-3.0 section 13). Set it to your fork's public repository if you run a modified version; see [licensing](licensing.md).                                                                                                                                                                          |
| `DEPLOYMENT_MODE`                            | no                      | `self-hosted`            | `self-hosted` keeps the instance invite-only. `cloud` is for OpenValens Cloud: anyone can create an account at `/signup`, and the server refuses to start without the `LEGAL_*` settings.                                                                                                                                                      |
| `LEGAL_TERMS_URL`                            | no                      | empty                    | Terms of service page linked from the sign-up form.                                                                                                                                                                                                                                                                                            |
| `LEGAL_TERMS_VERSION`                        | no                      | empty                    | Terms version recorded, with a timestamp, for every new account.                                                                                                                                                                                                                                                                               |
| `LEGAL_PRIVACY_URL`                          | no                      | empty                    | Privacy policy page linked from the sign-up form.                                                                                                                                                                                                                                                                                              |
| `LEGAL_PRIVACY_VERSION`                      | no                      | empty                    | Privacy policy version recorded, with a timestamp, for every new account.                                                                                                                                                                                                                                                                      |
| `LEGAL_HEALTH_CONSENT_VERSION`               | no                      | empty                    | Cloud only: version of separate explicit health-data consent recorded for new accounts and re-consent. The link uses `LEGAL_PRIVACY_URL`; ignored on self-host.                                                                                                                                                                                |
| `STRIPE_SECRET_KEY_FILE`                     | yes (secret file)       | empty                    | `/run/secrets/STRIPE_SECRET_KEY`, the Stripe API key (a restricted `rk_` key is recommended). Required when `DEPLOYMENT_MODE=cloud`; see [billing](../billing.md).                                                                                                                                                                             |
| `STRIPE_WEBHOOK_SECRET_FILE`                 | yes (secret file)       | empty                    | `/run/secrets/STRIPE_WEBHOOK_SECRET`, the signing secret (`whsec_`) of the webhook endpoint `https://<domain>/api/billing/webhook`.                                                                                                                                                                                                            |
| `STRIPE_PRICE_MONTHLY`                       | no                      | empty                    | Stripe price id (`price_`) of the monthly plan, €7.99 with VAT included.                                                                                                                                                                                                                                                                       |
| `STRIPE_PRICE_ANNUAL`                        | no                      | empty                    | Stripe price id (`price_`) of the annual plan, €69 with VAT included.                                                                                                                                                                                                                                                                          |
| `STRIPE_PORTAL_CONFIGURATION`                | no                      | empty                    | Stripe Customer Portal configuration id (`bpc_`); empty uses the account default. Set it when the Stripe account also serves another product.                                                                                                                                                                                                  |
| `LEGAL_CHECKOUT_ACK_VERSION`                 | no                      | empty                    | Cloud only: version of the two checkout acknowledgements recorded with every Checkout Session. Set only after legal review; required when `DEPLOYMENT_MODE=cloud`; see [billing](../billing.md).                                                                                                                                               |
| `BILLING_PAST_DUE_GRACE_DAYS`                | no                      | `7`                      | Cloud only: days a workspace keeps full access after a renewal payment fails, before it becomes read-only; see [billing](../billing.md#what-each-state-allows-issue-298).                                                                                                                                                                      |
| `CLOUD_ENDED_RETENTION_MONTHS`               | no                      | empty                    | Cloud only: months an owner may stay read-only before their account is deleted (warning email 30 days before). Empty never deletes. State the value in the privacy policy.                                                                                                                                                                     |
| `CLOUD_ENDED_RETENTION_DRY_RUN`              | no                      | `false`                  | Cloud only: `true` counts and logs the retention warnings and deletions that are due without sending or deleting anything.                                                                                                                                                                                                                     |
| `VITE_SENTRY_DSN`                            | no                      | —                        | Optional browser error reporting, built into the web image; also allowed in the web CSP.                                                                                                                                                                                                                                                       |
| `API_MAX_BODY_BYTES`                         | no                      | `1048576`                | Largest accepted API request body, in bytes; bigger bodies get `413` before parsing. Photo and lab report uploads have their own 11 MiB cap (10 MiB file plus framing).                                                                                                                                                                        |
| `EMAIL_REPLY_TO`                             | no                      | empty                    | Reply-to address of app email; empty means the `EMAIL_FROM` address.                                                                                                                                                                                                                                                                           |
| `EMAIL_DRY_RUN`                              | no                      | `false`                  | `true` logs email instead of sending it. Without a Resend key email is dry-run regardless.                                                                                                                                                                                                                                                     |
| `TELEGRAM_CONNECT_TOKEN_TTL_SECONDS`         | no                      | `600`                    | Lifetime of a Telegram connect link, in seconds.                                                                                                                                                                                                                                                                                               |
| `AI_PROVIDER`                                | no                      | empty (off)              | `anthropic` or `openai-compatible`. Empty means AI is off unless `ANTHROPIC_API_KEY_FILE` is set. See [AI provider](#ai-provider).                                                                                                                                                                                                             |
| `AI_BASE_URL`                                | no                      | empty                    | Provider API base URL, reachable from the `server` container. Required for `openai-compatible`; must not embed credentials.                                                                                                                                                                                                                    |
| `AI_PROVIDER_NAME`                           | no                      | empty (the host)         | Name the apps show as who generates the Coach's replies, for `openai-compatible` (for example `Mistral AI`). Empty shows the `AI_BASE_URL` host. At most 80 characters.                                                                                                                                                                        |
| `AI_MODEL`                                   | no                      | empty                    | Model id. Required for `openai-compatible`; empty means `claude-sonnet-5-5` for `anthropic`.                                                                                                                                                                                                                                                   |
| `AI_SUPPORTS_STRUCTURED_OUTPUTS`             | no                      | empty (false)            | `true` only if the endpoint honours JSON-schema `response_format`.                                                                                                                                                                                                                                                                             |
| `AI_RATE_LIMIT_PER_MINUTE`                   | no                      | `20`                     | Coach chat requests per user and workspace per minute.                                                                                                                                                                                                                                                                                         |
| `AI_MONTHLY_COST_LIMIT`                      | no (Cloud with AI: yes) | empty (no cap)           | Monthly AI cost limit per person, in `AI_COST_CURRENCY` (for example `1.50`). Counted per calendar month (UTC); needs both AI prices. See [AI providers › Monthly usage cap](../ai-providers.md#monthly-usage-cap).                                                                                                                            |
| `AI_PRICE_INPUT_PER_MTOK`                    | with a cap              | empty                    | Price of one million input tokens of `AI_MODEL`, in `AI_COST_CURRENCY`.                                                                                                                                                                                                                                                                        |
| `AI_PRICE_OUTPUT_PER_MTOK`                   | with a cap              | empty                    | Price of one million output tokens of `AI_MODEL`, in `AI_COST_CURRENCY`.                                                                                                                                                                                                                                                                       |
| `AI_PRICE_CACHED_INPUT_PER_MTOK`             | no                      | the input price          | Price of one million prompt-cache reads.                                                                                                                                                                                                                                                                                                       |
| `AI_COST_CURRENCY`                           | no                      | `EUR`                    | ISO 4217 code of the limit and prices. Display only; nothing is converted.                                                                                                                                                                                                                                                                     |
| `MCP_ENABLED`                                | no                      | empty (off; on in Cloud) | `true` turns on the MCP server at `/api/mcp` and the REST tool API at `/api/v1/tools/<name>`, so members can point an AI app at their own records with a personal API key. Web connectors (claude.ai, ChatGPT) need a public HTTPS domain; on a LAN or VPN use personal keys from a local client such as Claude Code.                          |
| `MCP_RATE_LIMIT_PER_GRANT_PER_MINUTE`        | no                      | `60`                     | Tool calls per personal key per minute before `429` with `Retry-After`. Per server process.                                                                                                                                                                                                                                                    |
| `MCP_RATE_LIMIT_PER_MEMBER_PER_MINUTE`       | no                      | `120`                    | Tool calls per member per minute across all of their keys. Per server process.                                                                                                                                                                                                                                                                 |
| `MCP_WRITE_ENTRIES_PER_CALL`                 | no                      | `100`                    | Most entries one AI app write call may add or delete.                                                                                                                                                                                                                                                                                          |
| `MCP_WRITE_ENTRIES_PER_DAY`                  | no                      | `1000`                   | Most entries one key or connection may add in any 24 hours, then `429` with `Retry-After`.                                                                                                                                                                                                                                                     |
| `OPENAI_APPS_CHALLENGE`                      | no                      | empty (off)              | The token OpenAI shows when it verifies the domain of a ChatGPT app whose MCP server is this one, served at `/.well-known/openai-apps-challenge`. Only for publishing your own ChatGPT app; see [MCP directories](../mcp-directories.md).                                                                                                      |
| `FOOD_LOOKUP_PROVIDER`                       | no                      | empty (off)              | `openfoodfacts` enables live barcode lookup for codes missing from the local catalogs. See [Food catalogs](food-catalogs.md#live-barcode-lookup).                                                                                                                                                                                              |
| `FOOD_LOOKUP_USER_AGENT`                     | no                      | empty                    | `AppName/Version (contact)` sent to the provider; required for live lookup.                                                                                                                                                                                                                                                                    |
| `FOOD_LOOKUP_BASE_URL`                       | no                      | empty                    | Provider or privacy-proxy origin; empty means the public Open Food Facts API.                                                                                                                                                                                                                                                                  |
| `PUSH_PROVIDER`                              | no                      | empty (off)              | `expo` enables insight push notifications through the Expo push service. The server needs no credential, but phones can only register with an app built with an EAS project ID and APNs/FCM credentials in that EAS project: see [Push notifications](mobile-app.md#push-notifications). Pushes carry only generic text, never a health value. |
| `STORAGE_MAX_OBJECT_BYTES`                   | no                      | `26214400`               | Largest stored object (today, a progress photo), in bytes; at most 100 MiB.                                                                                                                                                                                                                                                                    |
| `STORAGE_SIGNED_URL_TTL_SECONDS`             | no                      | `300`                    | Lifetime of a signed download URL, in seconds; at most 3600.                                                                                                                                                                                                                                                                                   |
| `OIDC_PROVIDER_ID`                           | no                      | empty                    | Id of the optional OIDC provider, used in its redirect URI. See [Single sign-on](oidc.md).                                                                                                                                                                                                                                                     |
| `OIDC_CLIENT_ID`                             | no                      | empty                    | OIDC client id. See [Single sign-on](oidc.md).                                                                                                                                                                                                                                                                                                 |
| `OIDC_DISCOVERY_URL`                         | no                      | empty                    | The IdP's `https` discovery document URL. See [Single sign-on](oidc.md).                                                                                                                                                                                                                                                                       |
| `OIDC_DISPLAY_NAME`                          | no                      | empty                    | Sign-in button label; empty means "Single sign-on".                                                                                                                                                                                                                                                                                            |
| `GOOGLE_CLIENT_ID`                           | no                      | empty (off)              | Google OAuth web client id; with its secret file it enables "Continue with Google". See [Google and Apple sign-in](google-apple-sign-in.md).                                                                                                                                                                                                   |
| `APPLE_CLIENT_ID`                            | no                      | empty (off)              | Apple Services ID for web sign-in; with the team id, key id and key file it enables "Continue with Apple".                                                                                                                                                                                                                                     |
| `APPLE_TEAM_ID`                              | no                      | empty                    | Apple Developer Team ID.                                                                                                                                                                                                                                                                                                                       |
| `APPLE_KEY_ID`                               | no                      | empty                    | Key ID of the Sign in with Apple key.                                                                                                                                                                                                                                                                                                          |
| `APPLE_APP_BUNDLE_ID`                        | no                      | empty                    | iOS bundle ID allowed to sign in with the native Apple sheet; `com.openvalens.app` for the store app.                                                                                                                                                                                                                                          |
| `DEMO_ACCOUNT_EMAIL`                         | no                      | empty (off)              | Dedicated public read-only demo account, provisioned with `demo:seed:public`. Must differ from `REVIEW_ACCOUNT_EMAIL`; see [public demo](../public-demo.md).                                                                                                                                                                                   |
| `REVIEW_ACCOUNT_EMAIL`                       | no                      | empty (off)              | Email of one existing account that app store reviewers sign in to with a fixed code. Off unless the code file is also set; see [store review account](../store-review-account.md).                                                                                                                                                             |
| `REVIEW_ACCOUNT_CODE_FILE`                   | yes (secret file)       | empty                    | `/run/secrets/REVIEW_ACCOUNT_CODE`, the fixed sign-in code for `REVIEW_ACCOUNT_EMAIL`, at least 12 characters.                                                                                                                                                                                                                                 |
| `WEARABLES_WEBHOOKS`                         | no                      | `false`                  | `true` registers vendor webhooks on connect; needs public HTTPS. Otherwise wearables are polled. See [Wearables](../wearables.md).                                                                                                                                                                                                             |
| `WEARABLES_OURA_CLIENT_ID`                   | no                      | empty (off)              | Your Oura developer app client id; with its secret file it enables Oura.                                                                                                                                                                                                                                                                       |
| `WEARABLES_WHOOP_CLIENT_ID`                  | no                      | empty (off)              | Your WHOOP developer app client id; with its secret file it enables WHOOP.                                                                                                                                                                                                                                                                     |
| `WEARABLES_POLAR_CLIENT_ID`                  | no                      | empty (off)              | Your Polar developer app client id; with its secret file it enables Polar.                                                                                                                                                                                                                                                                     |
| `WEARABLES_WITHINGS_CLIENT_ID`               | no                      | empty (off)              | Your Withings developer app client id; with its secret file it enables Withings.                                                                                                                                                                                                                                                               |
| `WEARABLES_GOOGLE_HEALTH_ENABLED`            | no                      | `false`                  | `true` allows the Google Health adapter (public preview). See [Wearables](../wearables.md).                                                                                                                                                                                                                                                    |
| `WEARABLES_GOOGLE_HEALTH_CLIENT_ID`          | no                      | empty (off)              | Your Google Cloud OAuth client id for the Google Health API.                                                                                                                                                                                                                                                                                   |
| `OPENVALENS_HTTP_PORT`                       | yes                     | `80`                     | Where Caddy publishes HTTP: `<port>` on every interface, or `<IP>:<port>` on one address (behind a proxy on this host, a private or loopback address). In https mode Let's Encrypt needs the public port 80. `install` also reads it from the environment. See [Behind a TLS-terminating proxy](install.md#behind-a-tls-terminating-proxy).    |
| `OPENVALENS_HTTPS_PORT`                      | yes                     | `443`                    | Where Caddy publishes HTTPS (TCP and UDP), as `<port>` or `<IP>:<port>`. Still published in http mode, so bind it to `127.0.0.1:<free port>` there: `setup.sh` refuses http mode while it is on every interface. `install` also reads it from the environment.                                                                                 |
| `OPENVALENS_SITE_SCHEME`                     | yes                     | `https`                  | `http` makes Caddy serve plain HTTP and skip certificates, for when a proxy in front (a load balancer, a tunnel, a reverse proxy on this host) terminates TLS and forwards to `OPENVALENS_HTTP_PORT`. `install` also reads it from the environment. See [Behind a TLS-terminating proxy](install.md#behind-a-tls-terminating-proxy).           |

`install` also writes `COMPOSE_PROFILES`: `offsite` when the off-site copy is
configured (a bucket and both key files), empty otherwise. It starts the
optional `backup-offsite` service; do not set it by hand.

A "secret file" key is set to `/run/secrets/<KEY>` exactly when
`deploy/secrets/server/<KEY>` exists and is not empty, and emptied otherwise, so
the stack never points at a missing file. Secret values themselves never go in
`deploy/.env`: a key such as `AI_API_KEY=...` written there is ignored by the
stack, and `install` warns about it (by name only).

### Applying a change

Add or edit keys at the end of `deploy/.env`, below the line

```text
# --- Your settings: deploy/setup.sh install keeps everything below ---
```

then run:

```bash
deploy/setup.sh upgrade
```

`upgrade` keeps every key in `deploy/.env` and every value in it. It refreshes
`OPENVALENS_VERSION`, and adds any key marked "yes" above that the file does
not have yet (a key a newer version introduced, such as the backup settings),
with its default, just above the marker line. It prints the names of the keys
it added; `upgrade --dry-run` lists them first. Like every start of the stack,
it takes a pre-migrate backup first ([Upgrading](upgrading.md)).

Re-running `deploy/setup.sh install` is also safe. It rewrites the keys marked
"yes" above, keeping their current values (the secret-file keys follow
`deploy/secrets/server/`), and copies every other line — your keys and
comments below the marker, and any key you added elsewhere in the file —
unchanged. It never regenerates a secret. To change the domain or the email
settings through the installer's questions, run
`deploy/setup.sh install --reconfigure`; to preview the result first, add
`--dry-run`, which works on a private copy of `deploy/.env`.

### Before the first install

`install` reads `OPENVALENS_SITE_SCHEME`, `OPENVALENS_HTTP_PORT` and
`OPENVALENS_HTTPS_PORT` from the environment and writes them to `deploy/.env`
([Headless install](install.md#headless-install)). For any other key that must
be in place for the very first start, create `deploy/.env` yourself with the
marker line and your keys below it; `install` keeps them and writes its own
keys above:

```bash
umask 077
printf '%s\n' '# --- Your settings: deploy/setup.sh install keeps everything below ---' \
  'EMAIL_REPLY_TO=support@example.org' >deploy/.env
deploy/setup.sh install
```

Do not set such a key only in your shell for `install`: Compose prefers the
shell's value, so it applies once, and the next `upgrade` or `restore`, run
without it, falls back to the default.

### What the stack does not expose

`deploy/compose.yml` passes every server variable from the
[environment reference](../reference/env.md) through, except:

- the values the stack sets itself: `NODE_ENV` (`production`),
  `BETTER_AUTH_URL` and `CORS_ORIGIN` (from `OPENVALENS_DOMAIN`),
  `STORAGE_LOCAL_DIR` (the `storage` volume), `DATA_EXPORT_DIR` (the private
  non-backed-up `exports` volume) and the generated secrets
  `DATABASE_URL`, `BETTER_AUTH_SECRET`, `CRON_SECRET` and
  `TELEGRAM_WEBHOOK_SECRET`;
- `AUTH_DEV_MAGIC_LINK_CONSOLE`, which works only in development;
- `TELEGRAM_API_BASE_URL`, an override for local testing.

CI checks this list against the server schema, so a new server variable cannot
be added without deciding whether the stack passes it through. Changing
`deploy/compose.yml` itself is not supported: it is overwritten when you check
out a new version.

## Optional providers

A default install needs no vendor account. Each optional integration is off or
dry-run until you add its key, and the readiness probe reports its state
without revealing any value:

| Family      | Provider                                    | Enable                                                                                                   | Default   |
| ----------- | ------------------------------------------- | -------------------------------------------------------------------------------------------------------- | --------- |
| `email`     | Resend                                      | `RESEND_API_KEY` secret (see [Email](email.md))                                                          | `dry-run` |
| `ai`        | Anthropic or OpenAI-compatible              | `AI_PROVIDER` and its settings (see [AI provider](#ai-provider)), or only the `ANTHROPIC_API_KEY` secret | `off`     |
| `messaging` | Telegram                                    | `TELEGRAM_BOT_TOKEN` secret + `TELEGRAM_BOT_TOKEN_FILE`                                                  | `off`     |
| `storage`   | Local disk or S3-compatible                 | `STORAGE_PROVIDER=s3`, `STORAGE_S3_*` and the two key secrets (see [Object storage](../storage.md))      | `local`   |
| `oidc`      | Generic                                     | OIDC settings + client secret (see [Single sign-on](oidc.md))                                            | `off`     |
| `wearables` | Oura, WHOOP, Polar, Withings, Google Health | `WEARABLES_<VENDOR>_CLIENT_ID` + client secret file (see [Wearables](../wearables.md))                   | `off`     |

To add a key, write it to a file the containers can read, point the matching
`_FILE` variable at the mount path, and apply:

```bash
# bash: the key is read from a hidden prompt, never from the command line
read -rs -p 'Anthropic API key: ' key && echo &&
  printf '%s\n' "$key" >deploy/secrets/server/ANTHROPIC_API_KEY && unset key
chmod 0444 deploy/secrets/server/ANTHROPIC_API_KEY
echo 'ANTHROPIC_API_KEY_FILE=/run/secrets/ANTHROPIC_API_KEY' >>deploy/.env
deploy/setup.sh upgrade
```

Then check the result:

```bash
curl -fsS -X POST https://<domain>/api-reference/health/readiness \
  -H 'Content-Type: application/json' -d '{}'
```

`checks.integrations.ai.state` reads `configured` once a key is present. It
shows that a key is configured, not that the provider accepts it.

Instead of appending the `_FILE` line yourself, you can re-run
`deploy/setup.sh install`: it sets the `_FILE` variable of every secret file
present in `deploy/secrets/server/`.

AI features send data to the provider only behind the in-app consent gates:
once a provider is configured, the workspace owner turns on **Settings → AI
for this workspace**, and each person turns on **Settings → AI processing**
for themselves. See [Turning AI on](../ai-providers.md#turning-ai-on).
Telegram also needs its webhook registered; see [Telegram](#telegram). Object storage defaults to private local
disk on the `storage` volume; to use an S3-compatible bucket (S3, R2, MinIO) set
`STORAGE_PROVIDER=s3` and the `STORAGE_S3_*` settings described in
[Object storage](../storage.md). The adapter rules and the planned families
(wearables #60) are in [docs/integrations.md](../integrations.md).

### AI provider

AI is off by default. To use Anthropic, add the key as the `AI_API_KEY` secret
(or the legacy `ANTHROPIC_API_KEY`, as above) and set:

```bash
AI_PROVIDER=anthropic
```

To use an OpenAI-compatible Chat Completions endpoint (Ollama, vLLM,
llama.cpp, LM Studio or a hosted compatible API), add to `deploy/.env`:

```bash
AI_PROVIDER=openai-compatible
AI_BASE_URL=http://ollama.internal:11434/v1
AI_MODEL=<a model the endpoint serves>
# AI_SUPPORTS_STRUCTURED_OUTPUTS=true   # only if it honours JSON-schema response_format
```

and, if the endpoint needs a key, write it to
`deploy/secrets/server/AI_API_KEY` (mode `0444`, as above) with
`AI_API_KEY_FILE=/run/secrets/AI_API_KEY`. Then run `deploy/setup.sh upgrade`.

`AI_BASE_URL` is resolved from inside the `server` container: `localhost`
there is the container itself, not the host. Use a host name the container can
reach, such as another service on a network `server` joins, or the host's
address. A misconfigured selection (for example `openai-compatible` without
`AI_BASE_URL` or `AI_MODEL`) stops the server at startup with
`AI_CONFIG_INVALID`; check `docker compose -f deploy/compose.yml logs server`.
Model choice, tool-calling and structured-output behaviour are in
[AI providers](../ai-providers.md).

Meal-photo drafts and lab report scans (**Scan a report**, [Lab report
scans](../lab-report-drafts.md)) use the same settings; there is nothing else
to set. A photo needs a model that accepts images. A PDF is sent only with
`AI_PROVIDER=anthropic` (or the legacy `ANTHROPIC_API_KEY` on its own): an
OpenAI-compatible endpoint gets photos only, and the web app then offers no
PDF.

### Telegram

Telegram delivers the daily reminders. Members connect their own chat from
**Settings → Telegram**, and react 👍 or 👎 to a reminder to mark it done or
skipped.

The `remindersDailyRun` job (see [Scheduled jobs](#scheduled-jobs)) runs
hourly. Each member's reminders for their local day are created and sent once,
from the **Reminder time** they chose in their notification settings (08:00 by
default), in the time zone of those settings (UTC when unset). A member gets
one reminder per active supplement or medication taken daily (or with no
frequency set), per weekly or training-day item on the weekdays the member
chose for it, and per scheduled event that recurs that day. Weekly and
training-day items with no days chosen are not reminded (the supplements page
says so). Training days are chosen by hand because the app has no per-member
training calendar to read them from. Only members who chose a channel get
reminders: those who connected Telegram, or who turned on **Daily reminders by
email** in their notification settings (off by default, and separate from the
weekly insight email, because each email names the item). Without a Telegram
bot, reminders still go out by email to the members who turned it on.

If the job misses runs, a member's reminders go out at the next run on the same
local day. Reminders for a day that has already ended are never sent, so an
outage does not end in a burst of old reminders.

Email-only members receive one daily grouped digest. Its immutable snapshot
includes all eligible pending reminders present at preparation time; items added
after that cutoff remain pending and are not sent in another email that day.
Retries reuse the frozen message and provider idempotency key for up to 23 hours
after snapshot creation. Apply the digest table migration with the normal
pre-migration backup procedure before deploying this worker, and stop/drain old
cron workers before switching to the new worker to avoid mixed-version races.

1. Create a bot with [@BotFather](https://t.me/BotFather) (`/newbot`) and keep
   the token it gives you private.
2. Save the token as a secret and apply it:

   ```bash
   read -rs -p 'Telegram bot token: ' key && echo &&
     printf '%s\n' "$key" >deploy/secrets/server/TELEGRAM_BOT_TOKEN && unset key
   chmod 0444 deploy/secrets/server/TELEGRAM_BOT_TOKEN
   echo 'TELEGRAM_BOT_TOKEN_FILE=/run/secrets/TELEGRAM_BOT_TOKEN' >>deploy/.env
   deploy/setup.sh upgrade
   ```

3. Register the webhook with Telegram. Replace `<domain>` with your domain.
   `curl` reads its settings from standard input, so the token and the webhook
   secret never appear on a command line:

   ```bash
   curl -fsS -K - <<EOF
   url = "https://api.telegram.org/bot$(cat deploy/secrets/server/TELEGRAM_BOT_TOKEN)/setWebhook"
   data-urlencode = "url=https://<domain>/api/integrations/telegram/webhook"
   data-urlencode = "secret_token=$(cat deploy/secrets/server/TELEGRAM_WEBHOOK_SECRET)"
   data-urlencode = "allowed_updates=[\"message\",\"message_reaction\"]"
   EOF
   ```

   Telegram answers `{"ok":true,"result":true,...}`. `allowed_updates` must
   include `message` (for the `/start` that connects a chat) and
   `message_reaction` (for reminder reactions); Telegram does not send
   reactions unless they are listed.

`checks.integrations.messaging.state` in the readiness response reads
`configured` once the token is present. To connect, a member presses
**Connect** under Settings → Telegram, then **Open in Telegram** and **Start**.
The bot replies to confirm, and the settings page shows the chat as connected.
A connect link works once and expires after
`TELEGRAM_CONNECT_TOKEN_TTL_SECONDS` (10 minutes by default).

### Content Security Policy

The web app and the API send an enforced Content Security Policy by default
(`CSP_MODE=enforce`). If enforcement breaks sign-in or the app shell, roll back
to report-only while you investigate:

```bash
echo 'CSP_MODE=report-only' >>deploy/.env
deploy/setup.sh upgrade
```

The setting reaches both the `server` and the `web` containers. Remove the line
(or set `CSP_MODE=enforce`) and run `upgrade` again to re-enforce. The rollout
and the violation reports are described in
[docs/security-csp.md](../security-csp.md).

### Error reporting (Sentry)

Off by default: nothing is sent anywhere unless you set a DSN. To report server
errors to your own Sentry project (EU data residency is a Sentry project
setting):

```bash
echo 'SENTRY_DSN=https://<public-key>@<org>.ingest.de.sentry.io/<project>' >>deploy/.env
echo 'SENTRY_ENVIRONMENT=production' >>deploy/.env
echo "SENTRY_RELEASE=openvalens@$(git rev-parse --short HEAD)" >>deploy/.env
deploy/setup.sh upgrade
```

Add `VITE_SENTRY_DSN=...` as well to report browser errors; it is built into the
web image, and its origin is added to the web Content Security Policy. The
mobile app reads `EXPO_PUBLIC_SENTRY_DSN` at build time and reports JavaScript
errors only. Use a separate Sentry project (DSN) per app if you want them apart;
`SENTRY_ENVIRONMENT` and `SENTRY_RELEASE` apply to all of them.

The server reports every failure it logs at `error`, including those in
scheduled jobs and background work, not only failed requests.

Every event is reduced to the error type, code locations, release and
environment, plus the log event name (such as `cron.ingestion.job.failure`) and
error code (such as a PostgreSQL SQLSTATE) of a logged failure, before it leaves
the instance: no error messages, request data,
headers, cookies, URLs, user, device details or breadcrumbs, and no performance
tracing. The readiness probe reports `"sentry": true` while server reporting is
on. Events also keep the source-map debug ids (no personal data), so Sentry
can match browser errors to uploaded source maps.

The mobile app reports its version as the release (`openvalens-app@1.5.2`)
unless `EXPO_PUBLIC_SENTRY_RELEASE` is set. It keeps the error code of a failed
request (such as `UNAUTHORIZED`), and reports, as a warning, a watch, ring or
scale it could not find, connect, save or sync: the step and device family (such
as `direct_device.connect.garmin`) and a fixed error code, never the device's
name or a reading.

**Web source maps (optional).** Building the web image with the build argument
`SENTRY_AUTH_TOKEN` (an organization auth token) turns on the Sentry Vite
plugin: the build makes hidden source maps, uploads them to `SENTRY_ORG` /
`SENTRY_PROJECT` (also build arguments), then deletes them, so they are never
served. A failed upload doesn't fail the build. The token is used by the
builder stage only and is not in the final image. Never put it in `deploy/.env`
or the running stack. Without it, the build makes no source maps.

**Mobile source maps (optional).** Set `SENTRY_AUTH_TOKEN`, `SENTRY_ORG` and
`SENTRY_PROJECT` in the build environment (for store builds: EAS environment
variables, with the token as a secret) and each release build uploads its
source maps, so app crash reports name the file and line. A failed upload
doesn't fail a store build. Without all three, the build has no Sentry step.

## Product settings

An instance administrator sets installation-wide display preferences in the
web app at `https://<domain>/admin/settings`:

| Setting | Values                    | Default  |
| ------- | ------------------------- | -------- |
| Units   | `metric`, `imperial`      | `metric` |
| Locale  | `en-US`, `en-GB`, `en-CA` | `en-US`  |

They change how values are displayed, never how they are stored (storage stays
metric). Saving requires a live, non-impersonated session of an instance
administrator, whose authority is re-checked on every save, and
each change is recorded in a dedicated audit that stores the changed setting
names and revision, never the values. The same page shows, read-only, which
server configuration keys are present; it never shows a value and cannot
change one.

## Scheduled jobs

The Compose stack does **not** schedule anything. Six jobs must be triggered
from the host, authenticated with the generated `CRON_SECRET`:

| Endpoint                      | Suggested schedule      | Job                                                                    |
| ----------------------------- | ----------------------- | ---------------------------------------------------------------------- |
| `/rpc/cron/remindersDailyRun` | `5 * * * *` (hourly)    | Daily supplement, medication and event reminders                       |
| `/rpc/cron/ingestionRun`      | `*/15 * * * *` (15 min) | Retry and replay of queued ingestion work, up to 50 jobs per run       |
| `/rpc/cron/insightsRun`       | `20 * * * *` (hourly)   | Opt-in insight and preventive-care reminder push and email             |
| `/rpc/cron/wearablesSync`     | `*/15 * * * *` (15 min) | Cloud wearable sync; a no-op without a wearable vendor                 |
| `/rpc/cron/photoCleanupRun`   | `40 * * * *` (hourly)   | Finishes deleting removed progress photos (25 per run)                 |
| `/rpc/cron/billingRun`        | `50 * * * *` (hourly)   | OpenValens Cloud trial emails and Stripe erasure; a no-op on self-host |

Add them to the crontab of the user who ran `deploy/setup.sh` (that user can
read `deploy/secrets/`); replace both placeholders:

```bash
5 * * * *    curl -fsS -X POST https://<domain>/rpc/cron/remindersDailyRun -H "Authorization: Bearer $(cat /path/to/openvalens/deploy/secrets/server/CRON_SECRET)" -H 'Content-Type: application/json' -d '{"json":{}}' >/dev/null
*/15 * * * * curl -fsS -X POST https://<domain>/rpc/cron/ingestionRun -H "Authorization: Bearer $(cat /path/to/openvalens/deploy/secrets/server/CRON_SECRET)" -H 'Content-Type: application/json' -d '{"json":{}}' >/dev/null
20 * * * *   curl -fsS -X POST https://<domain>/rpc/cron/insightsRun -H "Authorization: Bearer $(cat /path/to/openvalens/deploy/secrets/server/CRON_SECRET)" -H 'Content-Type: application/json' -d '{"json":{}}' >/dev/null
*/15 * * * * curl -fsS -X POST https://<domain>/rpc/cron/wearablesSync -H "Authorization: Bearer $(cat /path/to/openvalens/deploy/secrets/server/CRON_SECRET)" -H 'Content-Type: application/json' -d '{"json":{}}' >/dev/null
40 * * * *   curl -fsS -X POST https://<domain>/rpc/cron/photoCleanupRun -H "Authorization: Bearer $(cat /path/to/openvalens/deploy/secrets/server/CRON_SECRET)" -H 'Content-Type: application/json' -d '{"json":{}}' >/dev/null
50 * * * *   curl -fsS -X POST https://<domain>/rpc/cron/billingRun -H "Authorization: Bearer $(cat /path/to/openvalens/deploy/secrets/server/CRON_SECRET)" -H 'Content-Type: application/json' -d '{"json":{}}' >/dev/null
```

A call without the bearer token is rejected with HTTP `401`. A successful call
returns `{"json":{"status":"ok",...}}`. Response details and logs are in
[deployment.md](../deployment.md#7-scheduled-jobs).

### Admission maintenance

Expired setup and invitation grants are not removed automatically. Prune them
occasionally (bounded to 500 per run):

```bash
docker compose -f deploy/compose.yml run --rm --no-deps -T --workdir /app migrate \
  bash scripts/admission.sh prune --limit 500 --allow-remote
```

`--allow-remote` is required because the database host is the `postgres`
service, not loopback. The command prints `Pruned expired admission grants.`
