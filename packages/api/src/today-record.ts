import { sql, type Database } from "@openvalens/db";
import { isModuleEnabled, type PersonModule } from "./presenters/modules";
import type { WellnessProfileSnapshot } from "./wellness-profile-contract";

// Only these record types have a label and a module check on Today. An unknown
// or hidden type still prevents an invitation to add a first record.
const modules: Record<string, PersonModule> = {
  steps: "activity",
  distance: "activity",
  active_calories: "activity",
  workout: "activity",
  heart_rate: "heart",
  resting_heart_rate: "heart",
  hrv_rmssd: "heart",
  hrv_sdnn: "heart",
  oxygen_saturation: "heart",
  respiratory_rate: "heart",
  weight: "body",
  body_fat: "body",
  height: "body",
  sleep_session: "sleep",
  sleep_duration: "sleep",
};

type Row = {
  code: string | null;
  provider: string | null;
  observed: Date | null;
  has_records: boolean;
};

/**
 * Do not load an entire timeline to decide whether to offer setup. Check all
 * dates, including records without a dashboard tile. Use the same private
 * member/legacy visibility as timeline.list, but only name a source that
 * belongs to this member. No values, notes or device identifiers.
 */
export async function readTodayRecord(
  db: Database,
  { organizationId: org, userId: user }: { organizationId: string; userId: string },
  profile: Pick<WellnessProfileSnapshot, "enabledModules"> | null,
  canReadWeight: boolean,
) {
  const owner = sql`organization_id = ${org} and user_id = ${user}`;
  const visible = sql`organization_id = ${org} and (user_id = ${user} or user_id is null) and superseded_at is null`;
  const { rows } = await db.execute<Row>(sql`
    with latest as (
      (select sampled_at as observed, data_source_id, metric_definition_id, null::text as event_type
        from metric_sample where ${visible} order by sampled_at desc, id desc limit 1)
      union all
      (select event_at, data_source_id, null::int, event_type
        from health_event where ${visible} order by event_at desc, id desc limit 1)
      order by observed desc limit 1
    )
    select l.observed, coalesce(md.code, l.event_type) as code, pc.provider,
      l.observed is not null
      or exists(select from plain_water_entry where ${owner} and deleted_at is null)
      or exists(select from nutrition_meal_entry where ${owner} and deleted_at is null)
      or exists(select from supplement_intake where ${owner} and deleted_at is null)
      or exists(select from workout where ${owner})
      or exists(select from pain_entry where ${owner})
      or exists(select from cycle_period where ${owner})
      or exists(select from private_body_measurement where ${owner})
      or exists(select from custom_tracker_entry where ${owner})
      or exists(select from consultation where organization_id = ${org})
      or exists(select from imaging_study where organization_id = ${org})
      or exists(select from cardiac_exam where organization_id = ${org}) as has_records
    from (values (1)) as seed(n) left join latest l on true
    left join metric_definition md on md.id = l.metric_definition_id and md.organization_id = ${org}
    left join data_source ds on ds.id = l.data_source_id and ds.organization_id = ${org}
    left join provider_connection pc on pc.id = ds.provider_connection_id
      and pc.organization_id = ${org} and pc.user_id = ${user}
  `);
  const row = rows[0]!;
  const module = row.code && Object.hasOwn(modules, row.code) ? modules[row.code] : undefined;
  const latest =
    row.provider &&
    row.code &&
    row.observed &&
    module &&
    isModuleEnabled(profile, module) &&
    (module !== "body" || canReadWeight)
      ? { code: row.code, provider: row.provider, at: new Date(row.observed).toISOString() }
      : null;
  return { hasRecords: row.has_records, latest };
}
