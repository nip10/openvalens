import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { expect, mock, test } from "bun:test";
import * as React from "react";

const child = process.env.NATIVE_SAVE_IDS_TEST === "1";
test.skipIf(child)(
  "isolates mounted saves",
  async () => {
    const result = await promisify(execFile)(process.execPath, ["test", import.meta.path], {
      cwd: `${import.meta.dir}/..`,
      env: { ...process.env, NATIVE_SAVE_IDS_TEST: "1" },
      timeout: 25_000,
      maxBuffer: 10_000_000,
    });
    const output = `${result.stdout}${result.stderr}`;
    expect(output).toContain("3 pass");
    expect(output).toContain("0 fail");
  },
  30_000,
);

if (child) {
  const { setupMountedHarness } = await import("./workout-test-harness");
  /** What the harness's `expo-crypto` returns. */
  const PHONE_ID = "12345678-1234-4234-8234-123456789abc";
  const data: Record<string, unknown> = {
    "goals.suggestions": [
      { kind: "sleep", source: "sleep", metric: "sleep_hours", unit: "h", target: 8, usual: 7.5 },
    ],
    "plans.listSupplements": [{ id: 4, name: "Magnesium", dose: "200 mg", schedules: [] }],
    "plans.listMedications": [],
    "supplementIntake.list": [],
  };
  const saved: Array<{ path: string; input: any }> = [];
  const api = (path: string[]): any =>
    new Proxy(() => {}, {
      get: (_target, name: string) => {
        const key = path.join(".");
        if (name === "queryOptions") return () => ({ queryKey: [key] });
        if (name === "mutationOptions") return () => ({ path: key });
        if (name === "key") return () => [key];
        return api([...path, name]);
      },
    });
  mock.module("@/utils/orpc", () => ({ orpc: api([]), client: api([]) }));
  mock.module("@tanstack/react-query", () => ({
    useQuery: ({ queryKey }: { queryKey: string[] }) => ({
      data: data[queryKey[0]!] ?? [],
      isPending: false,
      isError: false,
      refetch: async () => {},
    }),
    useMutation: ({ path }: { path: string }) => ({
      isPending: false,
      isError: false,
      mutate: (input: unknown) => saved.push({ path, input }),
    }),
    useQueryClient: () => ({ invalidateQueries: async () => {} }),
  }));
  mock.module("@/lib/modules/use-modules", () => ({
    useModules: () => ({ isEnabled: () => true }),
  }));
  const Box = ({ children }: { children?: React.ReactNode }) =>
    React.createElement("div", null, children);
  const Nothing = () => null;
  mock.module("@/components/bloom", () => ({
    EmptyState: Nothing,
    ErrorState: Nothing,
    Icon: Nothing,
    InfoTip: Nothing,
    PageHeader: Nothing,
    ListCard: Box,
    Page: Box,
    Prose: Box,
    Section: Box,
    Sheet: Box,
  }));
  mock.module("@/components/reminder-days", () => ({
    ReminderDaysField: Nothing,
    ReminderDaysRow: Nothing,
  }));
  mock.module("@/components/module-hidden-note", () => ({ ModuleHiddenNote: () => null }));
  mock.module("@/components/container", () => ({
    Container: ({ children }: { children: React.ReactNode }) => children,
  }));

  /** The harness, with `crypto` as a phone has it: absent until the app adds it. */
  async function phone() {
    const h = await setupMountedHarness();
    Object.defineProperty(globalThis, "crypto", {
      value: undefined,
      configurable: true,
      writable: true,
    });
    const { installCrypto } = await import("@/lib/crypto-polyfill");
    installCrypto(globalThis, await import("expo-crypto"));
    saved.length = 0;
    return h;
  }

  test("a goal idea opens and saves as a new goal", async () => {
    const h = await phone();
    try {
      const { GoalIdeas } = await import("./goal-ideas");
      let seed: any;
      await h.render(
        React.createElement(GoalIdeas, { goals: [], onPick: (picked: any) => (seed = picked) }),
      );
      await React.act(async () => h.container.querySelector("button")!.click());
      expect(seed).toMatchObject({ id: PHONE_ID, source: "sleep" });

      const { GoalEditor } = await import("./goal-editor");
      await h.render(React.createElement(GoalEditor, { seed, onSaved: () => {} }));
      await h.click("Save goal");
      expect(saved).toHaveLength(1);
      expect(saved[0]).toMatchObject({
        path: "goals.create",
        input: { definition: { id: PHONE_ID, source: "sleep" }, clientMutationId: PHONE_ID },
      });
    } finally {
      await h.cleanup();
    }
  });

  test("a goal typed by hand saves", async () => {
    const h = await phone();
    try {
      const { GoalEditor } = await import("./goal-editor");
      await h.render(React.createElement(GoalEditor, { onSaved: () => {} }));
      await h.change(h.container.querySelector("input")!, "Read every day");
      await h.click("Save goal");
      expect(saved[0]).toMatchObject({
        path: "goals.create",
        input: {
          definition: { id: PHONE_ID, title: "Read every day" },
          clientMutationId: PHONE_ID,
        },
      });
    } finally {
      await h.cleanup();
    }
  });

  test("a dose taken saves", async () => {
    const h = await phone();
    try {
      const { default: Supplements } = await import("../app/(drawer)/supplements");
      await h.render(React.createElement(Supplements));
      await h.click("Log dose");
      expect(saved).toEqual([
        {
          path: "supplementIntake.create",
          input: expect.objectContaining({
            supplementId: 4,
            dose: "200 mg",
            clientMutationId: PHONE_ID,
          }),
        },
      ]);
    } finally {
      await h.cleanup();
    }
  });
}
