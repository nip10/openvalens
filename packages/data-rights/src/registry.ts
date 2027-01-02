/**
 * Data-rights registry (Issue #89). Classifies every table in the Drizzle
 * schema so export and delete can prove full coverage: `registry.test.ts`
 * fails when a table is added without a classification here.
 *
 * Ownership model: an organization is one person's health record; its
 * `owner` is that person. A subject is a user plus the organizations they
 * own. Keys are SQL table names.
 */

export type TableOwnership =
  /** Rows where `organization_id` is one of the subject's organizations. */
  | { kind: "organization" }
  /** The subject's own row in `user` / `organization` (matched by `id`). */
  | { kind: "self"; match: "user" | "organization" }
  /** Rows where `user_id` is the subject. */
  | { kind: "user" }
  /** Rows reachable only through a parent table; see `CHILD_QUERIES` in export.ts. */
  | { kind: "child"; parent: string }
  /**
   * Admission grants (#63) keyed by recipient, not by owner column: matched by
   * `target_user_id` or `canonical_email`. Never by inviter — see `rowFilter`.
   */
  | { kind: "admission" }
  /** Shared catalog, no personal data. Excluded. */
  | { kind: "reference"; reason: string }
  /** Short-lived or system rows with no lasting personal data. Excluded. */
  | { kind: "system"; reason: string }
  /** Renamed to `_quarantine_legacy_*` by migration 20261001200000; dropped after retention. */
  | { kind: "retired"; reason: string };

export type TableEntry = TableOwnership & {
  /** Columns never exported (credentials, token hashes). */
  redact?: readonly string[];
};

const organization = { kind: "organization" } as const;
const RETIRED =
  "Quarantined legacy mobile-sync table (migration 20261001200000); dropped after the retention window.";

export const DATA_RIGHTS_REGISTRY: Readonly<Record<string, TableEntry>> = Object.freeze({
  // Identity
  analytics_consent: { kind: "user" },
  user_preference: { kind: "user" },
  user: { kind: "self", match: "user" },
  organization: { kind: "self", match: "organization" },
  account: {
    kind: "user",
    redact: [
      "access_token",
      "refresh_token",
      "id_token",
      "access_token_expires_at",
      "refresh_token_expires_at",
      "password",
    ],
  },
  session: { kind: "user", redact: ["token"] },
  member: organization,
  invitation: organization,
  organization_role: organization,
  access_request: organization,
  access_request_decision: { kind: "child", parent: "access_request" },
  admin_notification: organization,
  access_audit_log: organization,
  onboarding_state: organization,
  verification: {
    kind: "system",
    reason: "Short-lived sign-in tokens that expire within minutes.",
  },

  // Body
  user_ai_consent: { kind: "user" },
  dexa_scan: organization,
  dexa_regional: organization,
  scale_bridge_grant: { kind: "user", redact: ["token_hash"] },
  weight_event: organization,
  daily_weight: organization,
  daily_weight_override: organization,
  body_comp_event: organization,
  weight_checkin: organization,
  // Issue #85 private manual measurements and their off-by-default member opt-in.
  private_body_measurement: { kind: "user" },
  private_body_measurement_preference: { kind: "user" },
  // Cycle logging (#91): member-private, under its own consent.
  cycle_preference: { kind: "user" },
  cycle_import: { kind: "user" },
  cycle_period: { kind: "user" },
  // Custom trackers (#441): the owner's trackers and every entry in them,
  // including entries a collaborator logged into a shared tracker.
  custom_tracker: { kind: "user" },
  custom_tracker_entry: { kind: "user" },
  // Phone feeds (#452): which tracker each phone feed fills.
  custom_tracker_feed: { kind: "user" },
  // Deleted imports (#506): the source records of imported entries the member deleted.
  custom_tracker_entry_tombstone: { kind: "user" },
  // Pain log (#442): the member's own ratings and their opt-in.
  pain_entry: { kind: "user" },
  pain_preference: { kind: "user" },

  // Clinical
  photo_cleanup_intent: {
    kind: "system",
    reason: "Internal durable object-cleanup intents; not personal-data export material.",
  },
  blood_panel: organization,
  blood_marker: organization,
  cardiac_exam: organization,
  cardiac_measurement: organization,
  imaging_study: organization,
  consultation: organization,
  family_history: organization,
  optimal_range: {
    kind: "reference",
    reason: "Shared reference ranges, not user data.",
  },
  blood_marker_info: {
    kind: "reference",
    reason: "Shared marker descriptions, not user data.",
  },

  // Coach
  ai_feedback: organization,
  coach_profile: organization,
  insight: organization,
  // Member-private (`user_id`): exported to its author only; erased with the
  // author or with a workspace being erased (see export.ts row filters).
  chat_message: organization,
  // AI usage per person per month (#299): token counts, estimated cost and
  // call count only, no content. The person's own: exported, and erased with
  // the account.
  ai_usage_month: { kind: "user" },
  // Connected AI apps (#439): the member's grants (workspace, scopes, AI-app
  // consent version, times), their personal keys and the per-call usage
  // record (tool, status, row count; never arguments or results). Exported to
  // the member with the key digest redacted; erasing the account or the
  // workspace removes every grant, key and call row.
  ai_app_grant: { kind: "user" },
  ai_app_key: { kind: "user", redact: ["key_hash"] },
  ai_app_call: { kind: "user" },
  // AI app writes (#439, M2): the receipt of each write call (mutation id,
  // tool, entry count and entry ids; the request fingerprint is redacted) and
  // each entry an app wrote with the grant that wrote it. The member's own:
  // exported, and erased with the account or the workspace.
  ai_app_write: { kind: "user", redact: ["fingerprint"] },
  ai_app_entry: { kind: "user" },
  // AI app drafts (#439, M2c): what an app sent that waits for the member's
  // review (a meal draft, a lab result, a workout). The member's own:
  // exported, and erased with the account or the workspace.
  ai_app_draft: { kind: "user" },
  // OAuth 2.1 for AI apps (#439, M1b), owned by Better Auth. The member's
  // consents and opaque tokens (each pointing at its `ai_app_grant`) are
  // theirs: exported with the token digests and the stored refresh response
  // redacted, and erased with the account. Revoking a grant deletes them.
  oauth_consent: { kind: "user" },
  oauth_access_token: { kind: "user", redact: ["token"] },
  oauth_refresh_token: {
    kind: "user",
    redact: ["token", "rotation_replay_response", "confirmation"],
  },
  // AI app clients are registered anonymously (DCR, `user_id` null) or
  // discovered (CIMD) and shared by every member who connects them; unused
  // dynamic registrations are deleted after 24 hours. Only a client a member
  // registered while signed in has a `user_id`; it is theirs.
  oauth_client: { kind: "user", redact: ["client_secret"] },
  oauth_resource: {
    kind: "reference",
    reason: "The MCP endpoint OAuth tokens are issued for; server configuration.",
  },
  oauth_client_resource: {
    kind: "system",
    reason: "Links an AI app client to the MCP endpoint; no member data.",
  },
  oauth_client_assertion: {
    kind: "system",
    reason: "Single-use client assertion ids that expire within minutes.",
  },
  coach_template: {
    kind: "reference",
    reason: "Shared coach presets, not user data.",
  },

  // Health record and ingestion
  data_source: organization,
  metric_definition: organization,
  metric_source_preference: organization,
  ingestion_job: organization,
  ingestion_batch: organization,
  metric_sample: organization,
  health_event: organization,
  ingestion_error: organization,
  ingestion_raw_artifact: organization,
  provenance_link: organization,
  health_connect_sync: organization,
  health_connect_record: organization,
  ingestion_log: organization,
  provider_connection: organization,
  mobile_sync_session: { kind: "retired", reason: RETIRED },
  mobile_sync_session_chunk: { kind: "retired", reason: RETIRED },
  mobile_pairing_code: { kind: "retired", reason: RETIRED },
  mobile_pairing_rate_limit: { kind: "retired", reason: RETIRED },
  mobile_device_session: { kind: "retired", reason: RETIRED },

  // Nutrition (#74). Snapshots hold the subject's logged food/nutrient history.
  nutrition_food: organization,
  nutrition_food_snapshot: organization,
  nutrition_meal: organization,
  nutrition_meal_entry: organization,
  nutrition_goal: organization,
  // Meal diary (#77): day-complete markers, favourites and the offline replay ledger.
  nutrition_diary_day: organization,
  nutrition_favorite_food: organization,
  nutrition_diary_mutation: organization,
  // Saved meals/recipes and their immutable revision history, plus durable
  // batch replay receipts, are private to the member who created them.
  nutrition_template: organization,
  nutrition_template_revision: { kind: "organization", redact: ["fingerprint"] },
  nutrition_diary_batch: { kind: "organization", redact: ["fingerprint"] },
  // Energy estimate (#76): target proposals with the estimate they came from.
  nutrition_energy_proposal: organization,
  // Nutrition targets (#80): member settings and self-declarations.
  nutrition_target_settings: { kind: "user" },
  // Coach nutrition context consent (#86): the member's own opt-in; matched by user_id.
  nutrition_coach_consent: { kind: "user" },
  // Plain-water diary (#83): member-private entries and preferences.
  plain_water_entry: { kind: "user" },
  plain_water_preference: { kind: "user" },
  plain_water_mutation: { kind: "user" },
  // Public food catalogs (#72): instance-wide FDC / Open Food Facts mirrors and
  // their import ledger; no tenant or personal columns.
  nutrition_catalog_release: {
    kind: "reference",
    reason: "Food catalog import ledger (artifact, license, attribution), not user data.",
  },
  nutrition_catalog_fdc_food: {
    kind: "reference",
    reason: "USDA FoodData Central mirror (CC0), not user data.",
  },
  nutrition_catalog_off_product: {
    kind: "reference",
    reason: "Open Food Facts mirror (ODbL), not user data.",
  },
  nutrition_catalog_off_overlay: {
    kind: "reference",
    reason: "Instance-level Open Food Facts corrections (ODbL), no author identity.",
  },

  // Integrations
  telegram_account: organization,
  telegram_connect_token: { kind: "organization", redact: ["token_hash"] },
  telegram_webhook_event: {
    kind: "system",
    reason: "Telegram update ids kept only to de-duplicate webhooks; no message content.",
  },
  daily_reminder: organization,
  daily_reminder_email_digest: organization,
  // Cloud wearables (#60): OAuth link per person and vendor. Token ciphertext
  // and the OAuth state hash are never exported; deleting the subject removes
  // them with the workspace (the vendor grant is revoked on disconnect).
  wearable_connection: {
    kind: "organization",
    redact: ["access_token_ciphertext", "refresh_token_ciphertext"],
  },
  wearable_oauth_state: { kind: "organization", redact: ["state_hash"] },

  // Object storage (#62). Metadata only (content type, size, checksum). Photos
  // export for their uploader across memberships (safe-field allowlist in
  // export.ts); other objects keep the owned-organization scope. The bytes are
  // erased from the storage backend by the caller of `deleteSubjectData` using
  // the keys collected before the transaction; deletion/preview scope stays
  // organization-only (see `deletionRowFilter`).
  stored_object: organization,

  // Data rights
  erasure_ledger: {
    kind: "system",
    reason:
      "Erasure records (ids and row counts only) that must outlive deleted data so restores can be re-erased.",
  },
  data_export_job: {
    kind: "system",
    reason: "Export job metadata and lifecycle state; no exported health payload or archive bytes.",
  },

  // Backups (#64): written by the self-host backup service, read by readiness
  // and the admin panel.
  backup_run: {
    kind: "system",
    reason:
      "Backup, verify and restore run log (backup id, size, times, value-free failure step); no personal data.",
  },
  backup_schedule: {
    kind: "system",
    reason: "Instance-wide singleton with the next planned backup time; no personal data.",
  },

  // Instance admission (#63)
  instance_admission: {
    kind: "system",
    reason: "Singleton bootstrap row (admission state and generation) with no personal data.",
  },
  admission_grant: {
    kind: "admission",
    redact: ["invitation_token_hash", "verification_code_hash"],
  },
  // Cloud public sign-up (#294): the pending link (token digest redacted) and
  // the legal documents an account accepted, both keyed by `user_id`. The
  // app's code digest is redacted like the token digest.
  sign_up_request: { kind: "user", redact: ["token_hash", "code_hash"] },
  legal_acceptance: { kind: "user" },
  // Cloud billing (#297). The owner's plan (status, trial end, Stripe ids) is
  // theirs: exported, and erased with the account. Erasing a row that reached
  // Stripe queues the customer in `billing_customer_erasure` (database
  // trigger), which cancels the subscription now and deletes the customer.
  subscription: { kind: "user" },
  billing_checkout_acknowledgement: { kind: "user" },
  billing_webhook_event: {
    kind: "system",
    reason:
      "Stripe event ids and types already applied (idempotency), pruned after 90 days; no payload and no link to a person.",
  },
  billing_customer_erasure: {
    kind: "system",
    reason:
      "Outbox of Stripe customer ids of already-erased accounts, kept only until Stripe confirms the cancellation and deletion.",
  },
  global_security_event: {
    kind: "system",
    reason:
      "Minimal global security record (ids and event type only, no email); user references are nulled on delete.",
  },
  csp_violation_event: {
    kind: "system",
    reason:
      "Append-only CSP violation log (host/path-prefix/hashed policy only); the correlation id links to a request log line, never to a user row.",
  },

  // Product display settings (#58)
  product_settings: {
    kind: "system",
    reason:
      "Instance-wide singleton display preferences (units/locale) with no personal data, like instance_admission.",
  },
  product_settings_audit: {
    kind: "system",
    reason:
      "Value-free instance-wide settings audit (changed key names, revision, actor id); the actor reference is nulled on delete, so no lasting personal data remains.",
  },

  // Wellness profile (#98): user-owned, never organization-scoped.
  wellness_profile: { kind: "user" },
  // Reference comparisons (#96): the person's per-metric opt-ins; no values.
  reference_comparison_opt_in: { kind: "user" },

  // Insights (#92): the person's own feedback, delivery preferences, phones and
  // delivery history. Insights themselves are recomputed, never stored. Keyed
  // by `user_id` so a member's rows in someone else's workspace go with them.
  insight_preference: {
    kind: "user",
    redact: ["email_unsubscribe_token_hash"],
  },
  insight_feedback: { kind: "user" },
  insight_delivery: { kind: "user" },
  push_device: { kind: "user", redact: ["expo_push_token"] },

  // Preventive care (#97): the person's self-declared criteria, their own dates,
  // reminders and decisions per guideline item, and the library opt-in. The
  // guideline items are repo data, never stored.
  preventive_care_setting: { kind: "user" },
  preventive_care_declaration: { kind: "user" },
  preventive_care_item_state: { kind: "user" },

  // Plans
  supplement: { kind: "child", parent: "supplement_schedule" },
  supplement_schedule: organization,
  supplement_change: organization,
  medication: organization,
  // Goal identity/history is private to its author; the organization scope is
  // retained for container erasure, with explicit owner filtering in export.
  goal: organization,
  goal_checkin: organization,
  goal_definition: organization,
  goal_milestone: organization,
  goal_lifecycle: organization,
  goal_mutation: { kind: "organization", redact: ["fingerprint"] },
  goal_ownership_assignment: organization,
  goal_water_link: organization,
  goal_water_cutover: organization,
  supplement_intake: organization,
  workout: organization,
  workout_exercise: { kind: "child", parent: "workout" },
  workout_routine: { kind: "user" },
  workout_routine_exercise: { kind: "child", parent: "workout_routine" },
  workout_operation: { kind: "user", redact: ["fingerprint"] },
  // Mixed global/custom table: org classification excludes NULL-org catalog rows from subject export/erasure.
  exercise: organization,
  exercise_translation: { kind: "child", parent: "exercise" },
  exercise_muscle: { kind: "child", parent: "exercise" },
  exercise_equipment: { kind: "child", parent: "exercise" },
  exercise_media: { kind: "child", parent: "exercise" },
  exercise_catalog_asset: {
    kind: "reference",
    reason:
      "Global wger publication manifest and storage inventory; contains no subject-owned object or operator identity.",
  },
  exercise_catalog_bootstrap: {
    kind: "reference",
    reason:
      "Instance-wide record of the one automatic exercise catalog import (#400); holds no person or workspace data.",
  },
  exercise_catalog_mutation: { kind: "user", redact: ["fingerprint"] },
  workout_set: { kind: "child", parent: "workout_exercise" },
  workout_mutation: { kind: "user", redact: ["fingerprint"] },
  weekly_review: organization,
  calendar_event: organization,
  scheduled_event: organization,
});

/** Tables whose rows belong to a subject and are exported. */
export function isExported(entry: TableEntry): boolean {
  return (
    entry.kind === "organization" ||
    entry.kind === "self" ||
    entry.kind === "user" ||
    entry.kind === "child" ||
    entry.kind === "admission"
  );
}
