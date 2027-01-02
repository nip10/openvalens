import { z } from "zod";

const id = z.number().int().positive();
const at = z.string().datetime({ offset: true });
export const expectedScope = z.string().min(1).max(512);
export const savedRecordRef = z.strictObject({
  kind: z.enum(["weight", "lab", "sleep", "water"]),
  id,
});
export type SavedRecordRef = z.infer<typeof savedRecordRef>;
export const savedRecordInput = z.strictObject({ expectedScope, ref: savedRecordRef.optional() });

export const savedRecord = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("weight"), id, at, value: z.number(), unit: z.literal("kg") }),
  z.object({
    kind: z.literal("lab"),
    id,
    at,
    value: z.number(),
    unit: z.string().nullable(),
    code: z.string(),
    displayName: z.string(),
    range: z
      .object({
        low: z.number().nullable(),
        high: z.number().nullable(),
        text: z.string().nullable(),
      })
      .nullable(),
  }),
  z.object({
    kind: z.literal("water"),
    id,
    at,
    value: z.number(),
    unit: z.literal("ml"),
    revision: id,
  }),
  z.object({ kind: z.literal("sleep"), id, at, endAt: at }),
]);
export type SavedRecord = z.infer<typeof savedRecord>;

// Water uses plainWater.change with its existing revision and receipt.
export const correctRecordInput = z.discriminatedUnion("kind", [
  z.strictObject({
    expectedScope,
    kind: z.enum(["weight", "lab"]),
    id,
    previous: z.number().finite(),
    value: z.number().finite().min(0).max(100_000),
  }),
  z.strictObject({
    expectedScope,
    kind: z.literal("sleep"),
    id,
    previous: at,
    previousEnd: at,
    startAt: at,
    endAt: at,
  }),
]);
export type CorrectRecordInput = z.infer<typeof correctRecordInput>;
