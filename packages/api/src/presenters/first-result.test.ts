import { expect, test } from "bun:test";
import { labResult, quickResult, stageResult, takeResult } from "./first-result";

test("receipt preserves the entered unit, date and offline state", () => {
  expect(
    quickResult(
      "weight",
      "Weight",
      { value: "156", "value:unit": "lb", observedAt: "2027-01-02T09:30" },
      true,
    ),
  ).toMatchObject({ value: "156 lb", when: "2027-01-02 09:30", queued: true, path: "/body" });
  expect(quickResult("water", "Water", { quantity: "8", "quantity:unit": "fl_oz" })).toMatchObject({
    value: "8 fl oz",
  });
  expect(
    quickResult("sleep", "Sleep", { bedtime: "2027-01-01T22:30", wakeAt: "2027-01-02T07:15" }),
  ).toMatchObject({ value: "2027-01-01 22:30 – 2027-01-02 07:15" });
});

test("a lab receipt uses the printed range, never an inferred range", () => {
  expect(
    labResult("Glucose", "91", "mg/dL", "2027-01-02T10:01", { low: "70", high: "100", text: "" }),
  ).toMatchObject({ title: "Glucose", value: "91 mg/dL (70–100)", when: "2027-01-02 10:01" });
  expect(
    labResult("Glucose", "91", "mg/dL", "2027-01-02", { low: "", high: "", text: "" }),
  ).toMatchObject({ value: "91 mg/dL" });
});

test("a receipt is consumed once and cannot cross sessions, workspaces or clients", () => {
  const client = {};
  const session = { id: "a", activeOrganizationId: "team" };
  const result = quickResult("weight", "Weight", { value: "70" });
  stageResult(client, session, result);
  expect(takeResult({}, session)).toBeNull();
  expect(takeResult(client, session)).toEqual(result);
  expect(takeResult(client, session)).toBeNull();
  for (const other of [
    { ...session, id: "b" },
    { ...session, activeOrganizationId: "elsewhere" },
  ]) {
    stageResult(client, session, result);
    expect(takeResult(client, other)).toBeNull();
    expect(takeResult(client, session)).toBeNull();
  }
});
