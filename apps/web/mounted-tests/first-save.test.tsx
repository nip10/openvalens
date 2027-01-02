import { expect, mock, test } from "bun:test";
import { I18nProvider } from "@lingui/react";
import { englishI18n } from "@openvalens/i18n/testing";
import { EMPTY_WELLNESS_PROFILE } from "@openvalens/api/wellness-profile-contract";
import { RPCHandler } from "@orpc/server/fetch";
import { os } from "@orpc/server";
import { z } from "zod";
import { createMountedRouter } from "./router-fixture";

const mounted = process.env.MOUNTED_FIRST_SAVE_TEST === "1";
test.skipIf(!mounted)(
  "a cold read retries and a fresh client resumes a drink without another add",
  async () => {
    const data = { session: { id: "session", activeOrganizationId: "org" }, user: { id: "user" } };
    mock.module("../src/lib/auth-client", () => ({ authClient: { useSession: () => ({ data }) } }));
    const { render, screen, cleanup, waitFor } = await import("@testing-library/react/pure");
    const user = (await import("@testing-library/user-event")).default.setup();
    const { QueryClient, QueryClientProvider, useQuery } = await import("@tanstack/react-query");
    const { createElement } = await import("react");
    const { WelcomeFlow } = await import("../src/components/onboarding/welcome-flow");
    const { FirstResultCard, useTodayRecord } =
      await import("../src/components/onboarding/finish-setup-card");
    const { orpc } = await import("../src/utils/orpc");
    let weights: { date: string; weightKg: number; source: string }[] = [];
    function Today() {
      const today = useTodayRecord();
      const weight = useQuery(
        orpc.body.displayWeights.queryOptions({ input: { limit: 90, timeZone: "UTC" } }),
      );
      return (
        <>
          <FirstResultCard today={today} />
          <span>{weight.data?.[0]?.weightKg ?? "No weight"}</span>
        </>
      );
    }
    const { stopSyncEngine } = await import("../src/utils/sync-engine");
    const profile = {
      ...EMPTY_WELLNESS_PROFILE,
      eligibility: { state: "declined" },
      setupStatus: "in_progress",
    };
    let offline = true;
    let adds = 0;
    let completions = 0;
    let entry: null | {
      kind: string;
      id: number;
      value: number;
      unit: string;
      at: string;
      revision: number;
    } = null;
    const procedure = os.input(z.any());
    let latest: { code: string; provider: string; at: string } | null = null;
    const rpc = new RPCHandler({
      body: { displayWeights: procedure.handler(() => weights) },
      timeline: {
        today: procedure.handler(() => ({ hasRecords: !!entry || !!latest, latest, mayAdd: true })),
      },
      access: {
        status: procedure.handler(() => ({
          mode: "cloud",
          level: "full",
          viewer: "owner",
          state: "trialing",
        })),
      },
      profile: {
        get: procedure.handler(() => {
          if (offline) throw new Error("synthetic outage");
          return profile;
        }),
        update: procedure.handler(({ input }) => {
          if (input.setupStatus !== "completed") throw new Error("Unexpected profile update");
          completions++;
          if (completions === 1) throw new Error("synthetic interruption");
          return { ...profile, setupStatus: "completed" };
        }),
      },
      adminSettings: {
        access: procedure.handler(() => ({ isInstanceAdmin: false })),
        productSettings: procedure.handler(() => ({ units: "metric" })),
      },
      healthConsent: { status: procedure.handler(() => ({ required: false })) },
      sharing: { me: procedure.handler(() => ({ role: "owner" })) },
      quickLog: {
        savedRecord: procedure.handler(({ input }) =>
          input.expectedScope === "user:org" ? entry : null,
        ),
      },
      plainWater: {
        getPreferences: procedure.handler(() => ({ enabled: false })),
        add: procedure.handler(({ input }) => {
          if (input.enableLogging !== true || input.expectedScope !== "user:org")
            throw new Error("Unexpected drink");
          adds++;
          entry = {
            kind: "water",
            id: 12,
            value: input.quantity,
            unit: "ml",
            at: input.observedAt,
            revision: 1,
          };
          return { outcome: "applied", entry };
        }),
        change: procedure.handler(({ input }) => {
          if (!entry || input.id !== entry.id || input.expectedRevision !== entry.revision)
            throw new Error("Wrong target");
          entry = { ...entry, value: input.quantity, revision: 2 };
          return { outcome: "applied", entry };
        }),
      },
    });
    const original = globalThis.fetch;
    const urls: string[] = [];
    Object.defineProperty(globalThis, "fetch", {
      configurable: true,
      writable: true,
      value: async (input: RequestInfo | URL, init?: RequestInit) => {
        const req = new Request(input, init);
        urls.push(req.url);
        const result = await rpc.handle(req, { prefix: "/rpc", context: {} });
        if (!result.response) throw new Error("Unexpected request");
        return result.response;
      },
    });
    const fresh = () =>
      new QueryClient({
        defaultOptions: { queries: { retry: false, retryDelay: 0 }, mutations: { retry: false } },
      });
    let client = fresh();
    function mount(component: typeof WelcomeFlow | typeof Today) {
      const { router, RouterProvider } = createMountedRouter(
        createElement(QueryClientProvider, { client }, createElement(component)),
      );
      render(
        createElement(
          I18nProvider,
          { i18n: englishI18n },
          createElement(RouterProvider, { router }),
        ),
      );
    }
    try {
      mount(WelcomeFlow);
      const retry = await screen.findByRole("button", { name: "Retry" });
      expect(screen.queryByText("Water")).toBeNull();
      offline = false;
      await user.click(retry);
      await user.click(await screen.findByRole("button", { name: /Water/ }));
      const amount = await screen.findByLabelText("Amount");
      await user.clear(amount);
      await user.type(amount, "243");
      await user.click(screen.getByRole("button", { name: "Save" }));
      await waitFor(() => expect(completions).toBe(1));
      expect(adds).toBe(1);
      cleanup();
      client.clear();
      client = fresh();
      mount(WelcomeFlow);
      await screen.findByText(/243 ml/);
      expect(screen.queryByRole("button", { name: "Save" })).toBeNull();
      await user.click(screen.getByRole("button", { name: "Go to Today" }));
      await waitFor(() => expect(completions).toBe(2));
      expect(adds).toBe(1);
      cleanup();
      mount(Today);
      await user.click(await screen.findByRole("button", { name: "View record" }));
      const correction = await screen.findByLabelText(/Value.*ml/);
      await user.clear(correction);
      await user.type(correction, "257");
      await user.click(screen.getByRole("button", { name: "Save correction" }));
      await screen.findByText("Entry updated");
      expect(entry).toMatchObject({ value: 257, id: 12 });
      expect(urls.some((url) => /243|257/.test(url))).toBe(false);
      cleanup();
      const { stageResult, receiptStatusKey } =
        await import("@openvalens/api/presenters/first-result");
      stageResult(client, data.session, {
        kind: "record",
        queued: true,
        queueId: "first-synthetic",
        title: "Water",
        value: "257 ml",
        when: "",
        path: "/nutrition",
      });
      mount(Today);
      await screen.findByText(/Waiting to sync/);
      expect(screen.queryByRole("button", { name: "View record" })).toBeNull();
      client.setQueryData(receiptStatusKey("another:org", "first-synthetic"), {
        kind: "water",
        id: 99,
      });
      expect(screen.queryByRole("button", { name: "View record" })).toBeNull();
      client.setQueryData(receiptStatusKey("user:org", "first-synthetic"), {
        kind: "water",
        id: 12,
      });
      await screen.findByRole("button", { name: "View record" });
      expect(screen.queryByText(/Waiting to sync/)).toBeNull();
      cleanup();
      client.clear();
      client = fresh();
      profile.setupStatus = "completed";
      entry = null;
      mount(Today);
      await screen.findByText("Add your first record");
      // The window can regain focus without a visibility change. The prompt and
      // the actual tiles must update together after a save in another session.
      await screen.findByText("No weight");
      weights = [{ date: "2027-01-02", weightKg: 68.2, source: "manual" }];
      latest = { code: "steps", provider: "health_connect", at: new Date().toISOString() };
      window.dispatchEvent(new window.Event("focus"));
      await screen.findByText(/Health Connect/);
      expect(screen.queryByText("Add your first record")).toBeNull();
      expect(screen.getByText("Steps")).toBeDefined();
      await screen.findByText("68.2");
    } finally {
      cleanup();
      client.clear();
      stopSyncEngine();
      Object.defineProperty(globalThis, "fetch", {
        configurable: true,
        writable: true,
        value: original,
      });
      mock.restore();
    }
  },
  15000,
);
