import { expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dir, "..");

test("every Maestro flow runs in a group of the Android e2e workflow", () => {
  const workflow = readFileSync(join(root, ".github/workflows/mobile-e2e.yml"), "utf8");
  const groups = [...workflow.matchAll(/"flows":"([^"]+)"/g)].map((m) => m[1]!.split(","));
  expect(groups.length).toBeGreaterThan(1);

  const flows = readdirSync(join(root, "apps/native/.maestro/flows"));
  const inGroup = (name: string, prefixes: string[]) => prefixes.some((p) => name.startsWith(p));
  expect(flows.filter((name) => !groups.some((g) => inGroup(name, g)))).toEqual([]);

  // The groups run on separate emulators, so each one signs in by itself.
  for (const group of groups) {
    for (const first of ["01", "02", "03", "04-demo-account.yaml"]) {
      expect(flows.some((name) => name.startsWith(first) && inGroup(name, group))).toBe(true);
    }
  }
});
