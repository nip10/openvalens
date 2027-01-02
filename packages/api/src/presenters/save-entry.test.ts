import { expect, test } from "bun:test";
import type { AppRouterClient } from "../routers";
import { parseLabRangeFields, parseLabValue } from "./lab-range-input";
import {
  createLabWriter,
  saveSetupEntry,
  sendSetupWrite,
  type LabWrite,
  type SetupWrite,
} from "./save-entry";

const scope = "member:workspace";
const observedAt = "2026-03-05T05:30:00.000Z";
const marker = { kind: "custom", name: "Synthetic report", unit: "unit/L" } as const;
const entry: LabWrite = {
  marker,
  observedAt,
  value: 0.0007,
  range: { low: null, high: 1.5, text: "< 1.5" },
};
const options = { scope, firstRun: true, queue: () => false };
test("local decimals retain report precision, one-sided ranges, and no inferred minimum", () => {
  expect(parseLabValue("0,0007", "pt-PT")).toBe(entry.value);
  expect(parseLabValue("0.0007", "en")).toBe(entry.value);
  expect(parseLabValue("0.0007", "pt-PT")).toBe(entry.value);
  expect(parseLabValue("2,000", "en")).toBeNull();
  expect(parseLabValue("100000,0001", "pt-PT")).toBeNull();
  expect(parseLabRangeFields({ low: "", high: "1,5", text: "< 1.5" }, "pt-PT")).toEqual({
    ok: true,
    range: entry.range,
  });
});

test("a lost reply following marker creation can be retried offline then replayed once", async () => {
  let markers = 0;
  let online = false;
  const samples = new Map<string, number>();
  const writes: SetupWrite[] = [];
  const api = {
    labs: {
      addMarker: async () => {
        markers++;
        return { code: "blood_marker_synthetic", unit: marker.unit };
      },
    },
    healthRecord: {
      ingestMetricSample: async (input: { dedupeHash: string }) => {
        if (!samples.has(input.dedupeHash)) samples.set(input.dedupeHash, samples.size + 1);
        if (!online) throw new Error("reply lost");
        return { id: samples.get(input.dedupeHash) };
      },
    },
  } as unknown as AppRouterClient;
  const submit = createLabWriter();
  expect(await submit(entry, { ...options, api })).toBe("retry");
  expect(
    await submit(entry, {
      ...options,
      api,
      queue(write) {
        writes.push(write);
        return true;
      },
    }),
  ).toMatchObject({ queued: true, queueId: expect.stringMatching(/^manual-/) });
  expect(markers).toBe(1);
  expect(writes).toHaveLength(1);
  expect(writes[0]).toMatchObject({
    type: "metric",
    input: {
      expectedScope: scope,
      metricCode: "blood_marker_synthetic",
      observedAt,
      valueNumeric: entry.value,
      payload: {
        unit: marker.unit,
        refRangeLow: null,
        refRangeHigh: 1.5,
        refRangeText: "< 1.5",
        refRangeSource: "report",
        firstRun: true,
      },
    },
  });
  online = true;
  expect(await sendSetupWrite(writes[0]!, api)).toEqual({ kind: "lab", id: 1 });
  expect(samples.size).toBe(1);
});

test("a marker stored in another unit blocks ingestion, rejection never claims a queued result", async () => {
  let ingested = 0;
  let queued = 0;
  const api = {
    labs: { addMarker: async () => ({ code: "blood_marker_synthetic", unit: "unit/L" }) },
    healthRecord: {
      ingestMetricSample: async () => {
        ingested++;
        throw { code: "INVALID_INPUT" };
      },
    },
  } as unknown as AppRouterClient;
  const submit = createLabWriter();
  const config = {
    ...options,
    api,
    queue: () => {
      queued++;
      return true;
    },
  };
  expect(await submit({ ...entry, marker: { ...marker, unit: "unit/mL" } }, config)).toBe("unit");
  expect(ingested).toBe(0);
  expect(await submit(entry, config)).toBe("rejected");
  expect(queued).toBe(0);
});

test("Water queues opt-in with the drink only after durable acceptance and reuses the mutation id", async () => {
  const writes: SetupWrite[] = [];
  let failure: unknown = { code: "INVALID_INPUT" };
  const api = {
    plainWater: {
      add: async () => {
        if (failure) throw failure;
        return { outcome: "applied", entry: { id: 42 } };
      },
    },
  } as unknown as AppRouterClient;
  const input = {
    quantity: 132,
    unit: "ml",
    timeZone: "UTC",
    observedAt,
    clientMutationId: "client",
  } as const;
  const attempt = (accept: boolean) =>
    saveSetupEntry(
      { type: "water", input },
      {
        ...options,
        api,
        id: "client",
        enableLogging: true,
        queue(write) {
          if (accept) writes.push(write);
          return accept;
        },
      },
    );
  await expect(attempt(true)).rejects.toMatchObject({ code: "INVALID_INPUT" });
  failure = { code: "ACCESS_READ_ONLY" };
  await expect(attempt(true)).rejects.toMatchObject({ code: "ACCESS_READ_ONLY" });
  failure = new Error("offline");
  await expect(attempt(false)).rejects.toThrow("offline");
  expect(writes).toHaveLength(0);
  expect(await attempt(true)).toEqual({ queued: true, queueId: "first-client" });
  expect(writes).toEqual([
    {
      type: "water",
      input: {
        ...input,
        enableLogging: true,
        clientMutationId: "first-client",
        expectedScope: scope,
      },
    },
  ]);
  failure = null;
  expect(await sendSetupWrite(writes[0]!, api)).toEqual({ kind: "water", id: 42 });
});
