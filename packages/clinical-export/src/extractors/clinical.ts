// Source: anchovy/apps/web/src/lib/export/extractors/clinical.ts
// Clinical / body / weight domain extractors. Every read goes through the
// existing target repositories in `@openvalens/clinical`, `@openvalens/body`,
// `@openvalens/labs` and Drizzle tables, each filtered by the active
// organization id. The package does not invent new DB access — the only direct
// DB queries are simple `bloodMarker`-by-`bloodPanel` and
// `supplement`+`supplementSchedule` joins, both already filtered by the target
// repositories' contracts.
import type { Database } from "@openvalens/db";
import { bloodMarker, bloodPanel, cardiacExam, imagingStudy } from "@openvalens/db/schema/clinical";
import { medication, supplement, supplementSchedule } from "@openvalens/db/schema/plans";
import { weightCheckin } from "@openvalens/db/schema/body";
import { ownOrUnattributed } from "@openvalens/db/member-private";
import { listLabReadings, type LabReading } from "@openvalens/labs";
import { and, desc, eq, sql } from "drizzle-orm";
import {
  getLatestCanonicalWeight,
  getLatestDexaScan,
  listAllDexaScans,
  listLegacyCheckins,
} from "@openvalens/body";
import type { ExportBloodRecord, ExportPayloadDataByDomain } from "../types";
import type { ExportPayloadScope } from "../build-payload";
import { maxIsoDate, selectLatestBodyWeight } from "./body-source";

const LAB_CODE_PREFIX = "blood_marker_";

/**
 * Lab results (#643): every reading the Labs screen shows (`blood_marker_*`
 * metric samples) plus the rows of older imported blood panels, newest first.
 * The app no longer writes blood panels, but imported workspaces still hold
 * them, so they stay in. A panel row that repeats a Labs reading (same
 * marker, day and value) is listed once, as the Labs reading.
 */
export async function extractBlood(
  db: Database,
  scope: ExportPayloadScope,
): Promise<ExportPayloadDataByDomain["blood"]> {
  const [readings, panelRows] = await Promise.all([
    listLabReadings(db, scope.organizationId),
    extractBloodPanelRows(db, scope),
  ]);
  return mergeLabResults(readings.map(labReadingRecord), panelRows);
}

function labReadingRecord(reading: LabReading): ExportBloodRecord {
  return {
    recordedAt: reading.sampledAt,
    markerKey: reading.code.startsWith(LAB_CODE_PREFIX)
      ? reading.code.slice(LAB_CODE_PREFIX.length)
      : reading.code,
    markerName: reading.displayName,
    value: reading.value,
    unit: reading.unit,
    refRangeLow: reading.referenceRange?.low ?? null,
    refRangeHigh: reading.referenceRange?.high ?? null,
    refRangeText: reading.referenceRange?.text ?? null,
    flag: null,
  };
}

function sameResultKey(record: ExportBloodRecord): string {
  return JSON.stringify([
    record.markerKey.toLowerCase(),
    record.recordedAt?.slice(0, 10) ?? null,
    record.value,
  ]);
}

/** Labs readings and panel rows in one list, newest first, without repeats. */
export function mergeLabResults(
  labReadings: readonly ExportBloodRecord[],
  panelRows: readonly ExportBloodRecord[],
): ExportBloodRecord[] {
  const seen = new Set(labReadings.map(sameResultKey));
  const merged = [...labReadings, ...panelRows.filter((row) => !seen.has(sameResultKey(row)))];
  // Stable sort: rows on the same date keep their source order.
  return merged.sort((left, right) => {
    const a = left.recordedAt ?? "";
    const b = right.recordedAt ?? "";
    return a < b ? 1 : a > b ? -1 : 0;
  });
}

async function extractBloodPanelRows(
  db: Database,
  scope: ExportPayloadScope,
): Promise<ExportBloodRecord[]> {
  // blood_marker rows are org-scoped; we still join to the panel to surface the
  // recordedAt (panel date) in the export. The join predicate enforces
  // matching org on both sides so a foreign panel id can never surface.
  const rows = await db
    .select({
      markerId: bloodMarker.id,
      panelId: bloodPanel.id,
      panelDate: bloodPanel.date,
      testKey: bloodMarker.testKey,
      testName: bloodMarker.testName,
      valueNumeric: bloodMarker.valueNumeric,
      valueText: bloodMarker.valueText,
      unit: bloodMarker.unit,
      refRangeLow: bloodMarker.refRangeLow,
      refRangeHigh: bloodMarker.refRangeHigh,
      refRangeText: bloodMarker.refRangeText,
      flag: bloodMarker.flag,
    })
    .from(bloodMarker)
    .innerJoin(
      bloodPanel,
      sql`${bloodMarker.panelId} = ${bloodPanel.id} and ${bloodMarker.organizationId} = ${bloodPanel.organizationId}`,
    )
    .where(eq(bloodMarker.organizationId, scope.organizationId))
    .orderBy(desc(bloodPanel.date), desc(bloodPanel.id), desc(bloodMarker.id));

  return rows.map((row) => ({
    recordedAt: row.panelDate,
    markerKey: row.testKey,
    markerName: row.testName,
    value: row.valueNumeric ?? row.valueText,
    unit: row.unit,
    refRangeLow: row.refRangeLow,
    refRangeHigh: row.refRangeHigh,
    refRangeText: row.refRangeText,
    flag: row.flag,
  }));
}

export async function extractBody(
  db: Database,
  scope: ExportPayloadScope,
): Promise<ExportPayloadDataByDomain["body"]> {
  const [latestDexa, latestCanonicalWeight] = await Promise.all([
    getLatestDexaScan(db, scope.organizationId),
    getLatestCanonicalWeight(db, scope.organizationId, scope.userId ?? null),
  ]);

  const latestLegacyWeight = latestCanonicalWeight
    ? undefined
    : await getLatestLegacyWeightFromRepo(db, scope.organizationId, scope.userId ?? null);
  const latestWeight = selectLatestBodyWeight(
    latestCanonicalWeight
      ? { date: latestCanonicalWeight.date, weightKg: latestCanonicalWeight.weightKg }
      : undefined,
    latestLegacyWeight,
  );

  const dexaDate = latestDexa?.date ?? null;
  const weightDate = latestWeight?.date ?? null;

  return {
    asOfDate: maxIsoDate(dexaDate, weightDate),
    weightKg: latestWeight?.weightKg ?? latestDexa?.weight ?? null,
    bodyFatPct: latestDexa?.bodyFatPct ?? latestWeight?.bodyFatPct ?? null,
    leanMassKg:
      latestDexa?.leanMass !== null && latestDexa?.leanMass !== undefined
        ? latestDexa.leanMass / 1000
        : null,
    bmi: latestDexa?.bmi ?? null,
  };
}

async function getLatestLegacyWeightFromRepo(
  db: Database,
  organizationId: string,
  userId: string | null,
) {
  // Mirror of `getLatestWeight` fallback when canonical is missing.
  const rows = await listLegacyCheckins(db, organizationId, userId, 1);
  const row = rows[0];
  if (!row) return undefined;
  return { date: row.date, weightKg: row.weightKg, bodyFatPct: row.bodyFatPct };
}

export async function extractMedications(
  db: Database,
  scope: ExportPayloadScope,
): Promise<ExportPayloadDataByDomain["medications"]> {
  const rows = await db
    .select()
    .from(medication)
    .where(eq(medication.organizationId, scope.organizationId))
    .orderBy(desc(medication.id));

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    dose: row.dose,
    route: row.route,
    protocol: row.protocol,
    frequency: row.frequency,
    status: row.status,
    notes: row.notes,
  }));
}

export async function extractSupplements(
  db: Database,
  scope: ExportPayloadScope,
): Promise<ExportPayloadDataByDomain["supplements"]> {
  const rows = await db
    .select({
      supplementId: supplement.id,
      scheduleId: supplementSchedule.id,
      name: supplement.name,
      dose: supplement.dose,
      form: supplement.form,
      category: supplement.category,
      timeOfDay: supplementSchedule.timeOfDay,
      quantity: supplementSchedule.quantity,
      frequency: supplementSchedule.frequency,
      status: supplementSchedule.status,
      notes: supplementSchedule.notes,
    })
    .from(supplement)
    .innerJoin(supplementSchedule, eq(supplement.id, supplementSchedule.supplementId))
    .where(eq(supplementSchedule.organizationId, scope.organizationId))
    .orderBy(desc(supplement.id), desc(supplementSchedule.id));

  return rows.map((row) => ({
    id: row.supplementId,
    scheduleId: row.scheduleId,
    name: row.name,
    dose: row.dose,
    form: row.form,
    category: row.category,
    timeOfDay: row.timeOfDay,
    quantity: row.quantity,
    frequency: row.frequency,
    status: row.status,
    notes: row.notes,
  }));
}

export async function extractDexa(
  db: Database,
  scope: ExportPayloadScope,
): Promise<ExportPayloadDataByDomain["dexa"]> {
  const rows = await listAllDexaScans(db, scope.organizationId);
  return rows.map((row) => ({
    id: row.id,
    date: row.date,
    weightKg: row.weight,
    bodyFatPct: row.bodyFatPct,
    leanMassKg: row.leanMass !== null ? row.leanMass / 1000 : null,
    bmi: row.bmi,
    rmr: row.rmr,
    sourceFile: row.sourceFile,
  }));
}

export async function extractCardiac(
  db: Database,
  scope: ExportPayloadScope,
): Promise<ExportPayloadDataByDomain["cardiac"]> {
  const rows = await db
    .select()
    .from(cardiacExam)
    .where(eq(cardiacExam.organizationId, scope.organizationId))
    .orderBy(desc(cardiacExam.date), desc(cardiacExam.id));
  return rows.map((row) => ({
    id: row.id,
    date: row.date,
    type: row.type,
    facility: row.facility,
    physician: row.physician,
    conclusion: row.conclusion,
    sourceFile: row.sourceFile,
  }));
}

export async function extractImaging(
  db: Database,
  scope: ExportPayloadScope,
): Promise<ExportPayloadDataByDomain["imaging"]> {
  const rows = await db
    .select()
    .from(imagingStudy)
    .where(eq(imagingStudy.organizationId, scope.organizationId))
    .orderBy(desc(imagingStudy.date), desc(imagingStudy.id));
  return rows.map((row) => ({
    id: row.id,
    date: row.date,
    type: row.type,
    bodyPart: row.bodyPart,
    facility: row.facility,
    physician: row.physician,
    conclusion: row.conclusion,
    sourceFile: row.sourceFile,
  }));
}

export async function extractWeight(
  db: Database,
  scope: ExportPayloadScope,
): Promise<ExportPayloadDataByDomain["weight"]> {
  const rows = await db
    .select()
    .from(weightCheckin)
    .where(
      and(
        eq(weightCheckin.organizationId, scope.organizationId),
        // Weigh-ins are private per member (#509): own and legacy unattributed only.
        ownOrUnattributed(weightCheckin.userId, scope.userId),
      ),
    )
    .orderBy(desc(weightCheckin.date), desc(weightCheckin.id));
  return rows.map((row) => ({
    id: row.id,
    date: row.date,
    weightKg: row.weightKg,
    bodyFatPct: row.bodyFatPct,
    notes: row.notes,
  }));
}
