import { sql, type Database } from "@openvalens/db";
import { MANUAL_SLEEP_ENTRY_MODE } from "@openvalens/sleep";

import {
  presentOnboardingTotals,
  type OnboardingCounts,
  type OnboardingTotals,
  type OnboardingWindowDays,
} from "./contracts/onboarding-measurement";

/**
 * Issue #444 — the onboarding totals query. What counts as a cohort, an entry
 * and a figure, and the small-group rule, are described in
 * `./contracts/onboarding-measurement`.
 */

const DAY_MS = 24 * 60 * 60_000;

/** The placeholder account the baseline migration creates on every install; not a person. */
const MIGRATION_OWNER_ID = "__migration_owner__";

type CountsRow = {
  sign_ups: number;
  setup_finished: number;
  paid_eligible: number;
  first_paid: number;
  eligible_10m: number;
  reached_10m: number;
  eligible_1d: number;
  reached_1d: number;
  eligible_7d: number;
  reached_7d: number;
  reached_days_2_7: number;
  lab_1d: number;
  imported_1d: number;
  activated_1d: number;
  activated_7d_eligible: number;
  returned_days_2_7: number;
};

/**
 * Reads the counts for the accounts created in `(from, to]`. One query; it
 * returns a single row of counts and nothing per person.
 */
export async function readOnboardingCounts(
  db: Database,
  window: { from: Date; to: Date },
): Promise<OnboardingCounts> {
  const from = window.from.toISOString();
  const to = window.to.toISOString();
  const result = await db.execute<CountsRow>(sql`
    with cohort as (
      select u."id", u."created_at",
        p.setup_status in ('completed', 'skipped') as finished,
        s.initial_trial_ends_at + interval '168 hours' as payment_end,
        s.first_paid_at
      from "user" u
      left join wellness_profile p on p.user_id = u.id
      left join subscription s on s.user_id = u.id
      where u."created_at" > ${from}::timestamptz
        and u."created_at" <= ${to}::timestamptz
        and u."id" <> ${MIGRATION_OWNER_ID}
        and u.role is distinct from 'demo'
        and lower(split_part(u.email, '@', 2)) not in ('example.com','example.org','example.net','localhost')
        and lower(u.email) !~ '[.](test|invalid|example)$'
        and not exists (
          select 1 from analytics_consent a where a.user_id = u.id and not a.enabled
        )
    ),
    manual_metrics as (
      select ms.metadata_json->>'ingestedByUserId' as user_id, ms.created_at,
             starts_with(md.code, 'blood_marker_') as lab
      from metric_sample ms
      join metric_definition md on md.id = ms.metric_definition_id and md.organization_id = ms.organization_id
      where ms.data_source_id is null and ms.superseded_at is null
        and (ms.user_id is null or ms.user_id = ms.metadata_json->>'ingestedByUserId')
        and not coalesce(ms.metadata_json ? 'aiApp', false)
        and ms.metadata_json->>'ingestedByUserId' in (select id from cohort)
        and ms.created_at between ${from}::timestamptz and ${to}::timestamptz
    ),
    -- Attribute shared readings only through their source's owner, never
    -- through workspace membership. A linked device alone does not count.
    sources as (
      select c.id as user_id, c.created_at as joined_at, ds.id, ds.organization_id
      from cohort c
      join provider_connection pc on pc.user_id = c.id
      join data_source ds on ds.provider_connection_id = pc.id and ds.organization_id = pc.organization_id
    ),
    imported as (
      select c.id as user_id from cohort c
      where exists (
        select 1 from cycle_period cp where cp.user_id = c.id and cp.source in ('healthkit','health_connect')
          and cp.created_at >= c.created_at and cp.created_at < c.created_at + interval '24 hours'
      )
      union
      select distinct s.user_id from sources s
      where exists (
        select 1 from metric_sample m where m.data_source_id = s.id and m.organization_id = s.organization_id
          and (m.user_id is null or m.user_id = s.user_id) and m.superseded_at is null
          and m.created_at >= s.joined_at and m.created_at < s.joined_at + interval '24 hours'
      ) or exists (
        select 1 from health_event e where e.data_source_id = s.id and e.organization_id = s.organization_id
          and (e.user_id is null or e.user_id = s.user_id) and e.superseded_at is null
          and e.created_at >= s.joined_at and e.created_at < s.joined_at + interval '24 hours'
      )
    ),
    entries as (
      select user_id, created_at from manual_metrics
      union all
      select "user_id", "created_at" from "plain_water_entry"
        where "deleted_at" is null and "user_id" in (select "id" from cohort)
          and not exists (select 1 from ai_app_entry a
            where a.organization_id = plain_water_entry.organization_id and a.target_table = 'plain_water_entry'
              and plain_water_entry.id = any(a.target_ids))
      union all
      select "user_id", "created_at" from "nutrition_meal_entry"
        where "deleted_at" is null and "user_id" in (select "id" from cohort)
      union all
      select "user_id", "created_at" from "supplement_intake"
        where "deleted_at" is null and "user_id" in (select "id" from cohort)
          and not exists (select 1 from ai_app_entry a
            where a.organization_id = supplement_intake.organization_id and a.target_table = 'supplement_intake'
              and supplement_intake.id = any(a.target_ids))
      union all
      select "user_id", "created_at" from "health_event"
        where "event_type" = 'sleep_session'
          and "data_source_id" is null
          and "superseded_at" is null
          and "payload_json"->>'entryMode' = ${MANUAL_SLEEP_ENTRY_MODE}
          and "user_id" in (select "id" from cohort)
          and not exists (select 1 from ai_app_entry a
            where a.organization_id = health_event.organization_id and a.target_table = 'health_event'
              and health_event.id = any(a.target_ids))
      union all
      select "user_id", "created_at"::timestamptz from "workout"
        where "user_id" in (select "id" from cohort)
          and not exists (select 1 from ai_app_entry a
            where a.organization_id = workout.organization_id and a.target_table = 'workout'
              and workout.id = any(a.target_ids))
      union all
      select "user_id", "created_at" from "pain_entry"
        where "user_id" in (select "id" from cohort)
          and not exists (select 1 from ai_app_entry a
            where a.organization_id = pain_entry.organization_id and a.target_table = 'pain_entry'
              and pain_entry.id = any(a.target_uuids))
      union all
      select "user_id", "created_at" from "cycle_period"
        where "source" = 'manual' and "user_id" in (select "id" from cohort)
      union all
      select "user_id", "created_at" from "private_body_measurement"
        where source = 'manual' and "user_id" in (select "id" from cohort)
      union all
      select user_id, created_at from custom_tracker_entry t
        where logged_by_user_id = user_id and user_id in (select id from cohort)
          and not exists (select 1 from ai_app_entry a
            where a.organization_id = t.organization_id and a.target_table = 'custom_tracker_entry'
              and t.id = any(a.target_uuids))
    ),
    per_account as (
      select
        c."created_at" as signed_up_at, c.finished, c.payment_end, c.first_paid_at,
        min(e."created_at") as first_entry_at,
        exists (select 1 from manual_metrics m where m.lab and m.user_id = c.id
          and m.created_at >= c.created_at and m.created_at < c.created_at + interval '24 hours') as lab,
        i.user_id is not null as imported,
        i.user_id is not null or coalesce(min(e.created_at) < c.created_at + interval '24 hours',false) as activated,
        coalesce(
          bool_or(
            e."created_at" >= c."created_at" + interval '24 hours'
            and e."created_at" < c."created_at" + interval '168 hours'
          ),
          false
        ) as active_days_2_7
      from cohort c
      left join entries e on e.user_id = c."id"
        and e.created_at >= c.created_at and e.created_at <= ${to}::timestamptz
      left join imported i on i.user_id = c.id
      group by c."id", c."created_at", c.finished, c.payment_end, c.first_paid_at, i.user_id
    )
    select
      count(*)::int as sign_ups,
      count(*) filter (where finished)::int as setup_finished,
      count(*) filter (where payment_end <= ${to}::timestamptz)::int as paid_eligible,
      count(*) filter (where payment_end <= ${to}::timestamptz
        and first_paid_at >= signed_up_at and first_paid_at < payment_end)::int as first_paid,
      count(*) filter (where signed_up_at <= ${to}::timestamptz - interval '10 minutes')::int
        as eligible_10m,
      count(*) filter (
        where signed_up_at <= ${to}::timestamptz - interval '10 minutes'
          and first_entry_at < signed_up_at + interval '10 minutes'
      )::int as reached_10m,
      count(*) filter (where signed_up_at <= ${to}::timestamptz - interval '24 hours')::int
        as eligible_1d,
      count(*) filter (
        where signed_up_at <= ${to}::timestamptz - interval '24 hours'
          and first_entry_at < signed_up_at + interval '24 hours'
      )::int as reached_1d,
      count(*) filter (where signed_up_at <= ${to}::timestamptz - interval '168 hours')::int
        as eligible_7d,
      count(*) filter (
        where signed_up_at <= ${to}::timestamptz - interval '168 hours'
          and first_entry_at < signed_up_at + interval '168 hours'
      )::int as reached_7d,
      count(*) filter (
        where signed_up_at <= ${to}::timestamptz - interval '168 hours' and active_days_2_7
      )::int as reached_days_2_7,
      count(*) filter (where signed_up_at <= ${to}::timestamptz - interval '24 hours' and lab)::int as lab_1d,
      count(*) filter (where signed_up_at <= ${to}::timestamptz - interval '24 hours' and imported)::int as imported_1d,
      count(*) filter (where signed_up_at <= ${to}::timestamptz - interval '24 hours' and activated)::int as activated_1d,
      count(*) filter (where signed_up_at <= ${to}::timestamptz - interval '168 hours' and activated)::int as activated_7d_eligible,
      count(*) filter (where signed_up_at <= ${to}::timestamptz - interval '168 hours' and activated and active_days_2_7)::int as returned_days_2_7
    from per_account
  `);
  const row = result.rows[0];
  const n = (value: unknown) => Number(value ?? 0);
  return {
    signUps: n(row?.sign_ups),
    setup_finished: { eligible: n(row?.sign_ups), reached: n(row?.setup_finished) },
    first_paid: { eligible: n(row?.paid_eligible), reached: n(row?.first_paid) },
    first_entry_10m: { eligible: n(row?.eligible_10m), reached: n(row?.reached_10m) },
    first_entry_1d: { eligible: n(row?.eligible_1d), reached: n(row?.reached_1d) },
    first_entry_7d: { eligible: n(row?.eligible_7d), reached: n(row?.reached_7d) },
    first_lab_1d: { eligible: n(row?.eligible_1d), reached: n(row?.lab_1d) },
    first_import_1d: { eligible: n(row?.eligible_1d), reached: n(row?.imported_1d) },
    activated_1d: { eligible: n(row?.eligible_1d), reached: n(row?.activated_1d) },
    returned_days_2_7: {
      eligible: n(row?.activated_7d_eligible),
      reached: n(row?.returned_days_2_7),
    },
    active_days_2_7: { eligible: n(row?.eligible_7d), reached: n(row?.reached_days_2_7) },
  };
}

/** The onboarding totals for sign-ups in the last `windowDays` days, ending `now`. */
export async function readOnboardingTotals(
  db: Database,
  windowDays: OnboardingWindowDays,
  now = new Date(),
): Promise<OnboardingTotals> {
  const from = new Date(now.getTime() - windowDays * DAY_MS);
  const counts = await readOnboardingCounts(db, { from, to: now });
  return presentOnboardingTotals(counts, { windowDays, from, to: now });
}
