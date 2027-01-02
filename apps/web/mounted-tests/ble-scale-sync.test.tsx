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
    let pause: Promise<void> | undefined;
    let userId = "member-a";
    mock.module("@/lib/auth-client", () => ({
      authClient: {
        useSession: () => ({
          data: { user: { id: userId }, session: { activeOrganizationId: "workspace" } },
        }),
      },
    }));
    mock.module("@/utils/orpc", () => ({
      client: {
        body: {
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
    } finally {
      cleanup();
      client.clear();
    }
  },
);
