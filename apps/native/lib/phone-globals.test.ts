import { describe, expect, test } from "bun:test";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";

const ROOT = join(import.meta.dir, "../../..");
const NATIVE = join(ROOT, "apps/native");
const SOURCE = /(?<!\.d)\.tsx?$/;
const NOT_SHIPPED = /\.test\.|test-helpers|test-harness/;

/** What a phone's engine does not have; see scripts/test/phone-globals.ts. */
const MISSING =
  /\.toSorted\(|\b(?:Object|Map)\.groupBy\b|\bArray\.fromAsync\b|\bIntl\.(?:RelativeTimeFormat|ListFormat|Segmenter|DisplayNames|DurationFormat)\b|\bcrypto\??\.subtle\b|\bnew (?:SharedArrayBuffer|FinalizationRegistry)\b/;

const missingIn = (source: string) =>
  source
    .replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, " "))
    .split("\n")
    .flatMap((line, i) => {
      const found = MISSING.exec(line.replace(/(^|\s)\/\/.*/, ""));
      return found ? [`${i + 1} ${found[0]}`] : [];
    });

/** Every source file in the app, and what it imports from the shared packages. */
function shippedFiles(): string[] {
  const queue = ["app", "components", "contexts", "lib", "src", "utils"]
    .map((dir) => join(NATIVE, dir))
    .filter(existsSync)
    .flatMap((dir) =>
      readdirSync(dir, { recursive: true, encoding: "utf8" }).map((f) => join(dir, f)),
    )
    .filter((file) => SOURCE.test(file) && !NOT_SHIPPED.test(file));
  const parsers = {
    ts: new Bun.Transpiler({ loader: "ts" }),
    tsx: new Bun.Transpiler({ loader: "tsx" }),
  };
  const seen = new Set<string>();
  for (let file = queue.pop(); file; file = queue.pop()) {
    if (seen.has(file)) continue;
    seen.add(file);
    // `import type` is erased, so server code a type comes from is not followed.
    const parser = file.endsWith("x") ? parsers.tsx : parsers.ts;
    for (const { path } of parser.scanImports(readFileSync(file, "utf8"))) {
      const shared = path.startsWith("@openvalens/");
      if (!shared && !(path.startsWith(".") && file.startsWith(join(ROOT, "packages")))) continue;
      const target = Bun.resolveSync(path, dirname(file));
      if (SOURCE.test(target)) queue.push(target);
    }
  }
  return [...seen];
}

describe("code that ships in the phone app", () => {
  test("uses no function the phone's engine lacks", () => {
    const files = shippedFiles();
    expect(files.some((file) => file.includes("packages/api/src/presenters"))).toBe(true);
    const problems = files.flatMap((file) =>
      missingIn(readFileSync(file, "utf8")).map((at) => `${relative(ROOT, file)}:${at}`),
    );
    expect(problems).toEqual([]);
  });

  test("the check finds them, and allows what the app adds", () => {
    expect(missingIn("const a = list.toSorted();")).toEqual(["1 .toSorted("]);
    expect(missingIn("\nawait globalThis.crypto.subtle.digest(x)")).toHaveLength(1);
    expect(missingIn("Object.groupBy(rows, key)")).toHaveLength(1);
    expect(missingIn("query.groupBy(table.id); // list.toSorted()")).toEqual([]);
    expect(missingIn("globalThis.crypto.randomUUID()")).toEqual([]);
  });
});

describe("the test runtime is as poor as a phone", () => {
  test("crypto is only what the app's polyfill adds", () => {
    expect(Object.keys(globalThis.crypto).sort()).toEqual(["getRandomValues", "randomUUID"]);
    expect(globalThis.crypto.randomUUID()).toHaveLength(36);
  });

  test("functions the phone's engine lacks are gone", () => {
    expect("toSorted" in []).toBe(false);
    expect("groupBy" in Object).toBe(false);
    expect("ListFormat" in Intl).toBe(false);
  });
});
