import { expect, test } from "bun:test";

import { createDb } from "./index";

const DATABASE_URL = "postgres://nobody@127.0.0.1:1/none";

test("a dropped idle connection is reported instead of ending the process", () => {
  const lost: Error[] = [];
  const db = createDb({ DATABASE_URL }, (error) => lost.push(error));
  const error = new Error("terminating connection due to administrator command");
  db.$client.emit("error", error);
  expect(lost).toEqual([error]);
});

test("scripts that pass no listener survive it too", () => {
  const db = createDb({ DATABASE_URL });
  expect(() => db.$client.emit("error", new Error("gone"))).not.toThrow();
});
