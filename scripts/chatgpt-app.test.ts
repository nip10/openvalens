import { afterEach, describe, expect, test } from "bun:test";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { APP_ROOT, checkChatGptApp, contrast } from "./chatgpt-app";

const temps: string[] = [];
afterEach(() => {
  for (const dir of temps.splice(0)) rmSync(dir, { recursive: true, force: true });
});

/** A copy of the package with `plugin.json` changed by `edit`. */
function withPlugin(edit: (plugin: any) => void): string {
  const dir = mkdtempSync(join(tmpdir(), "openvalens-chatgpt-app-"));
  temps.push(dir);
  cpSync(APP_ROOT, dir, { recursive: true });
  const plugin = JSON.parse(readFileSync(join(dir, "plugin.json"), "utf8"));
  edit(plugin);
  writeFileSync(join(dir, "plugin.json"), JSON.stringify(plugin));
  return dir;
}

describe("ChatGPT app package (#591)", () => {
  test("is ready to upload", () => {
    expect(checkChatGptApp()).toEqual([]);
  });

  test("names a tool that does not exist", () => {
    const dir = withPlugin((plugin) => {
      plugin.extensions["com.openai"].review.test_cases.positive[0].tools_triggered =
        "healthSnapshot, getEverything";
    });
    expect(checkChatGptApp(dir)).toEqual([
      "plugin.json review.test_cases.positive[0].tools_triggered: getEverything is not an MCP tool",
    ]);
  });

  test("needs exactly five positive and three negative cases", () => {
    const dir = withPlugin((plugin) => {
      plugin.extensions["com.openai"].review.test_cases.positive.pop();
      plugin.extensions["com.openai"].review.test_cases.negative.push({
        description: "Extra",
        prompt: "Extra",
      });
    });
    expect(checkChatGptApp(dir)).toEqual([
      "plugin.json review.test_cases.positive: 4 cases; exactly 5",
      "plugin.json review.test_cases.negative: 4 cases; exactly 3",
    ]);
  });

  test("refuses credentials in the package and banned listing terms", () => {
    const dir = withPlugin((plugin) => {
      plugin.extensions["com.openai"].review.test_credentials = { user: "x" };
      plugin.extensions["com.openai"].interface.shortDescription = "Detect problems early";
    });
    const problems = checkChatGptApp(dir);
    expect(problems).toContain(
      "plugin.json: .extensions.com.openai.review.test_credentials is rejected by the upload; enter it in the dashboard instead",
    );
    expect(problems.some((problem) => problem.includes("banned term"))).toBe(true);
  });

  test("brand colours have the contrast OpenAI asks for", () => {
    expect(contrast("#C2512E", "#FFFFFF")).toBeGreaterThanOrEqual(2);
    expect(contrast("#E98A62", "#212121")).toBeGreaterThanOrEqual(2);
    expect(contrast("#FFFFFF", "#FFFFFF")).toBe(1);
  });
});
