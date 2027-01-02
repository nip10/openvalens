import { z } from "zod";

// The File exporter writes UTC instants (Date.toISOString) and kg. Keep
// the wire format independent from the export's optional user and metadata.
export const scaleImportReading = z.strictObject({
  measuredAt: z.iso.datetime({ precision: 3 }).refine((value) => {
    const ms = Date.parse(value);
    return Number.isFinite(ms) && new Date(ms).toISOString() === value;
  }),
  weightKg: z.number().min(2).max(500),
  bodyFatPercent: z.number().gt(0).lt(100).optional(),
  bodyWaterPercent: z.number().gt(0).lt(100).optional(),
});
export type ScaleImportReading = z.infer<typeof scaleImportReading>;

export const SCALE_IMPORT_BATCH_SIZE = 100;
export const importBleScaleSyncInput = z.strictObject({
  expectedContext: z.strictObject({
    userId: z.string().min(1),
    organizationId: z.string().min(1),
  }),
  timeZone: z
    .string()
    .min(1)
    .max(64)
    .refine((timeZone) => {
      try {
        new Intl.DateTimeFormat("en", { timeZone });
        return true;
      } catch {
        return false;
      }
    }),
  readings: z
    .array(scaleImportReading)
    .min(1)
    .max(SCALE_IMPORT_BATCH_SIZE)
    .refine((rows) => new Set(rows.map((r) => r.measuredAt)).size === rows.length),
});

export const recordPhoneScaleInput = importBleScaleSyncInput.omit({ readings: true }).extend({
  reading: scaleImportReading.pick({ weightKg: true, measuredAt: true }),
});
export const scaleBridgeOwnerInput = importBleScaleSyncInput.pick({ expectedContext: true });
export const scaleBridgeConnectInput = importBleScaleSyncInput
  .omit({ readings: true })
  .extend({ includeComposition: z.boolean() });
export const SCALE_BRIDGE_PATH = "/api/integrations/ble-scale-sync";

export const importBleScaleSyncOutput = z.strictObject({
  imported: z.number().int().nonnegative(),
  duplicates: z.number().int().nonnegative(),
  conflicts: z.number().int().nonnegative(),
});
