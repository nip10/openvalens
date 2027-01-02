import { SCALE_BRIDGE_PATH } from "@openvalens/api/contracts/ble-scale-sync";
import { receiveScaleMeasurement } from "@openvalens/api/scale-bridge";
import type { Database } from "@openvalens/db";
import type { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";

export function registerScaleBridgeRoute(
  app: Hono,
  options: {
    db: Database;
    canWrite: (owner: { organizationId: string; userId: string }) => Promise<boolean>;
  },
) {
  const base = SCALE_BRIDGE_PATH + "/api";
  app.get(base + "/version", (c) => c.json({ version: "1" }));
  app.post(base + "/measurements", bodyLimit({ maxSize: 2048 }), async (c) => {
    if (c.req.header("content-type")?.split(";")[0]?.trim() !== "application/json")
      return c.body(null, 415);
    let payload: unknown;
    try {
      payload = await c.req.json();
    } catch {
      return c.body(null, 400);
    }
    try {
      const status = await receiveScaleMeasurement(options.db, {
        payload,
        authorization: c.req.header("authorization") ?? null,
        correlationId: c.get("correlationId"),
        canWrite: options.canWrite,
      });
      return c.body(null, status);
    } catch {
      // Do not surface the SQL driver error or the incoming record to request logs.
      return c.body(null, 503);
    }
  });
}
