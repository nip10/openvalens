import { test, expect } from "bun:test";
import { Hono } from "hono";
import type { Database } from "@openvalens/db";
import { registerScaleBridgeRoute } from "./scale-bridge-route";

test("the HealthLog probe is public but measurements need the narrow bearer credential", async () => {
  const app = new Hono();
  registerScaleBridgeRoute(app, { db: {} as Database, canWrite: async () => false });
  const prefix = "/api/integrations/ble-scale-sync/api";
  expect((await app.request(prefix + "/version")).status).toBe(200);
  const post = (body: string, type = "application/json") =>
    app.request(prefix + "/measurements", {
      method: "POST",
      body,
      headers: { "content-type": type, cookie: "session=test" },
    });
  expect((await post("{}")).status).toBe(401);
  expect((await post("{}", "text/plain")).status).toBe(415);
  expect((await post("{")).status).toBe(400);
  expect((await post(JSON.stringify({ junk: "a".repeat(3000) }))).status).toBe(413);
  expect((await app.request(prefix + "/measurements")).status).toBe(404);
});
