import { expect, mock, test } from "bun:test";
import { I18nProvider } from "@lingui/react";
import { englishI18n } from "@openvalens/i18n/testing";
import { importBleScaleSyncInput } from "@openvalens/api/contracts/ble-scale-sync";

const enabled = process.env.MOUNTED_SCALE_IMPORT_TEST === "1";
const mounted = enabled ? await import("@testing-library/react") : null;

test.skipIf(!enabled)(
  "preview stays local, switching profiles clears selection and only approved fields leave the browser",
  async () => {
    const calls: unknown[] = [];
    let grant: { timeZone: string; includeComposition: boolean; lastSyncedAt: null } | null = null;
    const token = "ovscale_synthetic_secret";
    let pause: Promise<void> | undefined;
    let userId = "member-a";
    mock.module("@/lib/auth-client", () => ({
      authClient: {
        useSession: () => ({
          data: { user: { id: userId }, session: { activeOrganizationId: "workspace" } },
        }),
      },
    }));
    const weights = [["body", "displayWeights"]];
    const today = [["timeline", "today"]];
    mock.module("@/utils/orpc", () => ({
      orpc: {
        body: { displayWeights: { key: () => weights } },
        timeline: { today: { key: () => today } },
      },
      client: {
        body: {
          scaleBridgeStatus: async () => grant,
          connectScaleBridge: async (input: {
            includeComposition: boolean;
            timeZone: string;
            expectedContext: { userId: string; organizationId: string };
          }) => {
            expect(input.expectedContext).toEqual({
              userId: "member-b",
              organizationId: "workspace",
            });
            grant = {
              includeComposition: input.includeComposition,
              timeZone: input.timeZone,
              lastSyncedAt: null,
            };
            return { token, targetId: "grant" };
          },
          disconnectScaleBridge: async () => {
            grant = null;
            return { disconnected: true };
          },
          importBleScaleSync: async (input: unknown) => {
            const parsed = importBleScaleSyncInput.parse(input);
            calls.push(parsed);
            await pause;
            return { imported: parsed.readings.length, duplicates: 0, conflicts: 0 };
          },
        },
      },
    }));
    if (!mounted) throw new Error("Missing mounted test setup");
    const { cleanup, render, screen, fireEvent } = mounted;
    const { QueryClient, QueryClientProvider } = await import("@tanstack/react-query");
    const { ScaleImportButton } = await import("../src/components/ble-scale-sync-import");
    const client = new QueryClient();
    const cachedKeys = [weights, today].map((prefix) => [
      ...prefix,
      { input: { timeZone: "UTC" }, offlineScope: "member-a" },
    ]);
    for (const key of cachedKeys) client.setQueryData(key, {});
    const view = () => (
      <I18nProvider i18n={englishI18n}>
        <QueryClientProvider client={client}>
          <ScaleImportButton />
        </QueryClientProvider>
      </I18nProvider>
    );
    const measuredAt = "2026-03-08T12:15:00.000Z";
    const first = {
      timestamp: measuredAt,
      weight: 72.51,
      user: "Name A",
      impedance: 510,
      bodyFatPercent: 21.3,
    };
    const text = [first, { ...first, user: "Name B", weight: 86.13 }]
      .map((r) => JSON.stringify(r))
      .join("\n");
    const preview = async (content = text) => {
      fireEvent.click(screen.getByRole("button", { name: "Import scale readings" }));
      const input = await screen.findByLabelText("BLE Scale Sync file");
      fireEvent.change(input, { target: { files: [new File([content], "test.jsonl")] } });
      const profiles = await screen.findByRole("combobox");
      expect(screen.queryByText("72.51 kg")).toBeNull();
      fireEvent.change(profiles, { target: { value: "0" } });
      return profiles;
    };
    try {
      const { rerender } = render(view());
      const profiles = await preview();
      expect(screen.queryByText("86.13 kg")).toBeNull();
      fireEvent.click(screen.getByText("72.51 kg"));
      fireEvent.click(screen.getByText(/Include body fat/));
      expect(screen.getByText("Body fat 21.3%")).toBeTruthy();
      fireEvent.change(profiles, { target: { value: "1" } });
      expect(screen.queryByText("72.51 kg")).toBeNull();
      const submit = screen.getByRole("button", { name: "Import selected" }) as HTMLButtonElement;
      expect(submit.disabled).toBe(true);
      fireEvent.click(screen.getByText("86.13 kg"));
      expect(calls).toEqual([]);
      fireEvent.click(submit);
      await screen.findByText(/Imported 1/);
      for (const key of cachedKeys) expect(client.getQueryState(key)?.isInvalidated).toBe(true);
      expect(calls).toEqual([
        {
          expectedContext: { userId, organizationId: "workspace" },
          timeZone: expect.any(String),
          readings: [{ measuredAt, weightKg: 86.13 }],
        },
      ]);
      fireEvent.click(screen.getByRole("button", { name: "Done" }));
      // Stopping a multi-batch import completes the inflight request only.
      const many = Array.from({ length: 101 }, (_, i) =>
        JSON.stringify({
          ...first,
          timestamp: new Date(Date.parse(measuredAt) + i * 1000).toISOString(),
        }),
      ).join("\n");
      await preview(many);
      fireEvent.click(screen.getByText("Select all 101"));
      fireEvent.click(screen.getByText(/Include body fat/));
      let finish!: () => void;
      pause = new Promise((resolve) => {
        finish = resolve;
      });
      fireEvent.click(screen.getByRole("button", { name: "Import selected" }));
      fireEvent.click(screen.getByRole("button", { name: "Stop after this batch" }));
      finish();
      await screen.findByText(/Import stopped/);
      expect(calls).toHaveLength(2);
      const second = importBleScaleSyncInput.parse(calls[1]);
      expect(second.readings).toHaveLength(100);
      expect(second.readings[0]?.bodyFatPercent).toBe(21.3);
      expect(JSON.stringify(second)).not.toMatch(/Name A|Name B|impedance/);
      fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
      await preview();
      userId = "member-b";
      rerender(view());
      expect(screen.queryByText("72.51 kg")).toBeNull();
      expect(screen.queryByRole("dialog")).toBeNull();

      fireEvent.click(screen.getByRole("button", { name: "Sync a scale" }));
      const create = await screen.findByRole("button", { name: "Create scale key" });
      expect(screen.getByText(/type: healthlog/).textContent).toContain("sync_measurements: false");
      fireEvent.click(screen.getByText(/Include body fat/));
      expect(screen.getByText(/type: healthlog/).textContent).toContain("sync_measurements: true");
      fireEvent.click(create);
      await screen.findByText(token);
      await screen.findByRole("button", { name: "Disconnect scale bridge" });
      expect(
        JSON.stringify(
          client
            .getQueryCache()
            .getAll()
            .map((q) => q.state.data),
        ),
      ).not.toContain(token);
      userId = "member-a";
      rerender(view());
      expect(screen.queryByText(token)).toBeNull();
      userId = "member-b";
      rerender(view());
      fireEvent.click(screen.getByRole("button", { name: "Sync a scale" }));
      const disconnect = await screen.findByRole("button", { name: "Disconnect scale bridge" });
      expect(screen.queryByText(token)).toBeNull();
      fireEvent.click(disconnect);
      await screen.findByRole("button", { name: "Create scale key" });
    } finally {
      cleanup();
      client.clear();
    }
  },
);
