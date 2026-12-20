import { readdir } from "node:fs/promises";

import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { clearRegisteredAuth, setRegisteredAuth, type Auth } from "@openvalens/auth";
import {
  IMAGE_SANITIZATION_FIXTURE_CANARIES,
  jpegWithExif,
} from "@openvalens/body/sanitize-image.fixtures";
import { createDb, sql, type Database } from "@openvalens/db";
import { createORPCClient } from "@orpc/client";
import { RPCLink } from "@orpc/client/fetch";
import { RPCHandler } from "@orpc/server/fetch";
import {
  PDF_SANITIZATION_FIXTURE_CANARIES,
  reportPdfWithMetadata,
} from "@openvalens/labs/sanitize-pdf.fixtures";

import type { Context } from "../context";
import type {
  LabReportScanProvider,
  SaveLabReportInput,
  SaveLabReportOutput,
  ScanLabReportOutput,
} from "../contracts/lab-report-drafts";
import { createLabReportDraftService } from "../lab-report-drafts";
import { appRouter } from "./index";

/**
 * Lab report drafts (#654) over HTTP (oRPC `RPCHandler` and the real client,
 * so the file goes through the multipart encoding) against a disposable
 * PostgreSQL, with a stub in place of the AI provider: nothing leaves this
 * process. Covers the gates before a file is sent, what is sent (cleaned of
 * its metadata), that a scan stores nothing, and the save: the unit rule, a
 * new marker added on save, a catalog match, the report's range stored, and
 * a second save of the same result skipped. All data is synthetic.
 */

const url = process.env.LAB_REPORT_TEST_DATABASE_URL;
if (url) {
  const parsed = new URL(url);
  if (
    !["127.0.0.1", "localhost"].includes(parsed.hostname) ||
    parsed.pathname !== "/lab_report_test"
  )
    throw new Error("Empty disposable loopback lab_report_test database required.");
}

async function migrate(db: Database): Promise<void> {
  const root = new URL("../../../db/src/migrations/", import.meta.url);
  for (const directory of (await readdir(root)).sort()) {
    if (!/^\d/.test(directory)) continue;
    const text = await Bun.file(new URL(`${directory}/migration.sql`, root)).text();
    for (const statement of text.split("--> statement-breakpoint"))
      if (statement.trim()) await db.execute(sql.raw(statement));
  }
}

const MEMBERS: Record<string, { org: string; role: string }> = {
  "user-a": { org: "org-a", role: "owner" },
  "user-b": { org: "org-b", role: "owner" },
};

function actorOf(headers: Headers): string {
  return headers.get("x-test-user") ?? "user-a";
}

const fakeAuth = {
  api: {
    getSession: async ({ headers }: { headers: Headers }) => {
      const id = actorOf(headers);
      if (!MEMBERS[id]) return null;
      return {
        user: { id, email: `${id}@example.test`, name: null },
        session: {
          id: `s-${id}`,
          userId: id,
          activeOrganizationId: MEMBERS[id]!.org,
          expiresAt: new Date(Date.now() + 3_600_000),
        },
      };
    },
    getActiveMember: async ({ headers }: { headers: Headers }) => {
      const id = actorOf(headers);
      if (!MEMBERS[id]) return null;
      return { id: `m-${id}`, userId: id, organizationId: MEMBERS[id]!.org, role: "owner" };
    },
    getActiveMemberRole: async ({ headers }: { headers: Headers }) => ({
      role: MEMBERS[actorOf(headers)]?.role,
    }),
    hasPermission: async () => ({ success: true }),
  },
} as unknown as Auth;

const ANTHROPIC = { provider: "anthropic", host: "api.anthropic.com" };

describe.skipIf(!url)("lab report drafts against disposable PostgreSQL", () => {
  const db = createDb({ DATABASE_URL: url ?? "postgres://127.0.0.1/lab_report_test" });
  const rpc = new RPCHandler(appRouter);

  /** What the stub provider received. */
  const sent: {
    image?: { bytes: Uint8Array; mediaType: string };
    document?: { bytes: Uint8Array; mediaType: string };
    text: string;
  }[] = [];
  let reply: unknown = {
    status: "ok",
    attempts: 1,
    model: "test-model",
    data: {
      lab: "Laboratório Exemplo",
      collected_on: "2026-12-01",
      results: [
        { name: "Glicose", value: "92", unit: "mg/dL", range_low: 70, range_high: 100 },
        { name: "Glucose", value: "5.1", unit: "mmol/L" },
        { name: "PCR", value: "< 0.5", unit: "mg/L" },
        { name: "", value: "1" },
      ],
    },
  };
  const service = createLabReportDraftService({
    extract: (async (input: {
      text: string;
      image?: { bytes: Uint8Array; mediaType: string };
      document?: { bytes: Uint8Array; mediaType: string };
    }) => {
      sent.push({ image: input.image, document: input.document, text: input.text });
      if (reply instanceof Error) throw reply;
      return reply;
    }) as never,
  });
  let provider: "anthropic" | "openai-compatible" = "anthropic";

  function contextFor(headers: Headers): Context {
    const id = actorOf(headers);
    return {
      session: MEMBERS[id]
        ? {
            user: { id },
            session: {
              id: `s-${id}`,
              activeOrganizationId: MEMBERS[id]!.org,
              expiresAt: new Date(Date.now() + 3_600_000),
              impersonatedBy: headers.get("x-test-impersonated") ?? undefined,
            },
          }
        : null,
      db,
      correlationId: "corr-654",
      cronSecret: "cron-secret-long-enough-value",
      betterAuthSecretConfigured: true,
      capabilities: { telegram: false, anthropic: false, resend: false, mobilePairing: true },
      telegram: { connectTokenTtlSeconds: 600 },
      telegramClient: null,
      aiConfig:
        provider === "anthropic"
          ? {
              AI_PROVIDER: "anthropic",
              AI_API_KEY: "test-key",
              AI_BASE_URL: null,
              AI_MODEL: "test-model",
              AI_SUPPORTS_STRUCTURED_OUTPUTS: false,
              AI_RATE_LIMIT_PER_MINUTE: 10,
            }
          : {
              AI_PROVIDER: "openai-compatible",
              AI_API_KEY: null,
              AI_BASE_URL: "http://127.0.0.1:11434/v1",
              AI_MODEL: "test-model",
              AI_SUPPORTS_STRUCTURED_OUTPUTS: false,
              AI_RATE_LIMIT_PER_MINUTE: 10,
            },
      aiRateLimiter: { check: () => ({ allowed: true }) } as never,
      honoContext: { req: { raw: { headers } } },
      labReportDraftService: service,
    } as unknown as Context;
  }

  function clientFor(user: string, extra: Record<string, string> = {}) {
    const link = new RPCLink({
      url: "http://test.local/rpc",
      headers: { "x-test-user": user, ...extra },
      fetch: async (request) => {
        const { matched, response } = await rpc.handle(request as Request, {
          prefix: "/rpc",
          context: contextFor(new Headers((request as Request).headers)),
        });
        if (!matched || !response) throw new Error("unmatched lab report RPC path");
        return response;
      },
    });
    return createORPCClient<{
      labs: {
        reportScanProvider: (input: Record<string, never>) => Promise<LabReportScanProvider>;
        scanReport: (input: {
          file: Blob;
          sendToProvider?: { provider: string; host: string | null };
        }) => Promise<ScanLabReportOutput>;
        saveReport: (input: SaveLabReportInput) => Promise<SaveLabReportOutput>;
        latest: (input: Record<string, never>) => Promise<
          Array<{
            code: string;
            displayName: string;
            unit: string | null;
            latestValue: number | null;
            referenceRange: { low: number | null; high: number | null; text: string | null } | null;
          }>
        >;
      };
    }>(link as never);
  }

  async function status(promise: Promise<unknown>): Promise<number | "ok"> {
    try {
      await promise;
      return "ok";
    } catch (error) {
      return (error as { status?: number }).status ?? 0;
    }
  }
  const count = async (query: string) =>
    Number(((await db.execute(sql.raw(query))).rows[0] as { n: number }).n);
  const jpeg = async () => new File([await jpegWithExif()], "IMG_0001.jpg", { type: "image/jpeg" });
  const consent = async (on: boolean) => {
    await db.execute(
      on
        ? sql`update organization set metadata = '{"aiConsent":"full"}'::jsonb where id = 'org-a'`
        : sql`update organization set metadata = null where id = 'org-a'`,
    );
    await db.execute(sql`delete from user_ai_consent where user_id = 'user-a'`);
    if (on)
      await db.execute(
        sql`insert into user_ai_consent (user_id, granted, consent_version) values ('user-a', true, 'v1')`,
      );
  };

  beforeAll(async () => {
    const tables = await db.execute(
      sql`select tablename from pg_tables where schemaname = 'public'`,
    );
    if (tables.rows.length) throw new Error("Integration database must be empty.");
    await migrate(db);
    await db.execute(
      sql.raw(`
      insert into "user" (id, email) values ('user-a', 'a@example.test'), ('user-b', 'b@example.test');
      insert into organization (id, name, slug) values
        ('org-a', 'Record A', 'record-a'), ('org-b', 'Record B', 'record-b');
      insert into member (id, organization_id, user_id, role) values
        ('m-user-a', 'org-a', 'user-a', 'owner'), ('m-user-b', 'org-b', 'user-b', 'owner');
      insert into metric_definition (organization_id, code, display_name, category, unit, value_type, aggregation_default) values
        ('org-a', 'blood_marker_glucose', 'Glucose', 'labs', 'mg/dL', 'number', 'latest');
    `),
    );
    setRegisteredAuth(fakeAuth);
  });

  afterAll(() => clearRegisteredAuth());

  describe("scanReport", () => {
    test("names the provider and says whether it reads PDFs and whether AI is on", async () => {
      await consent(false);
      expect(await clientFor("user-a").labs.reportScanProvider({})).toEqual({
        available: true,
        provider: "anthropic",
        host: "api.anthropic.com",
        pdf: true,
        consented: false,
      });
      await consent(true);
      expect((await clientFor("user-a").labs.reportScanProvider({})).consented).toBe(true);
    });

    test("sends nothing without a matching confirmation, AI consent or the member's own session", async () => {
      sent.length = 0;
      const client = clientFor("user-a");
      await consent(true);
      expect(await status(client.labs.scanReport({ file: await jpeg() }))).toBe(400);
      expect(
        (
          await client.labs.scanReport({
            file: await jpeg(),
            sendToProvider: { provider: "anthropic", host: "proxy.example.test" },
          })
        ).status,
      ).toBe("consent_required");
      expect(
        await status(
          clientFor("user-a", { "x-test-impersonated": "admin-1" }).labs.scanReport({
            file: await jpeg(),
            sendToProvider: ANTHROPIC,
          }),
        ),
      ).toBe(403);
      await consent(false);
      expect(
        await status(client.labs.scanReport({ file: await jpeg(), sendToProvider: ANTHROPIC })),
      ).toBe(403);
      expect(
        await status(
          clientFor("nobody").labs.scanReport({ file: await jpeg(), sendToProvider: ANTHROPIC }),
        ),
      ).toBe(401);
      expect(sent).toEqual([]);
    });

    test("a photo is sent once without its metadata; the draft is returned and nothing stored", async () => {
      await consent(true);
      sent.length = 0;
      const before = await Promise.all([
        count("select count(*)::int as n from metric_sample"),
        count("select count(*)::int as n from metric_definition"),
        count("select count(*)::int as n from stored_object"),
      ]);

      const result = await clientFor("user-a").labs.scanReport({
        file: await jpeg(),
        sendToProvider: ANTHROPIC,
      });
      expect(result.status).toBe("ready");
      expect(result.labName).toBe("Laboratório Exemplo");
      expect(result.collectedOn).toBe("2026-12-01");
      // The malformed row is dropped; the rest keep what was printed.
      expect(
        result.rows.map((row) => [row.printedName, row.marker.kind, row.value, row.problem]),
      ).toEqual([
        ["Glicose", "existing", 92, null],
        ["Glucose", "existing", 5.1, "unit_mismatch"],
        ["PCR", "new", null, "censored"],
      ]);
      expect(result.rows[0]!.range).toEqual({ low: 70, high: 100, text: null });

      expect(sent).toHaveLength(1);
      expect(sent[0]!.image?.mediaType).toBe("image/jpeg");
      expect(sent[0]!.document).toBeUndefined();
      expect(sent[0]!.text).toBe("");
      const bytes = Buffer.from(sent[0]!.image!.bytes).toString("latin1");
      for (const canary of [...IMAGE_SANITIZATION_FIXTURE_CANARIES, "IMG_0001", "Exif"])
        expect(bytes).not.toContain(canary);

      const after = await Promise.all([
        count("select count(*)::int as n from metric_sample"),
        count("select count(*)::int as n from metric_definition"),
        count("select count(*)::int as n from stored_object"),
      ]);
      expect(after).toEqual(before);
    });

    test("a PDF goes to Anthropic as its pages only; an OpenAI-compatible server gets photos only", async () => {
      await consent(true);
      sent.length = 0;
      const pdf = new File([await reportPdfWithMetadata(1)], "relatorio-CANARY_FILE.pdf", {
        type: "application/pdf",
      });
      const result = await clientFor("user-a").labs.scanReport({
        file: pdf,
        sendToProvider: ANTHROPIC,
      });
      expect(result.status).toBe("ready");
      expect(sent).toHaveLength(1);
      expect(sent[0]!.document?.mediaType).toBe("application/pdf");
      const text = Buffer.from(sent[0]!.document!.bytes).toString("latin1");
      expect(text.startsWith("%PDF-")).toBe(true);
      for (const canary of [...PDF_SANITIZATION_FIXTURE_CANARIES, "CANARY_FILE", "Exif"])
        expect(text).not.toContain(canary);

      provider = "openai-compatible";
      try {
        sent.length = 0;
        const local = { provider: "openai-compatible", host: "127.0.0.1:11434" };
        expect((await clientFor("user-a").labs.reportScanProvider({})).pdf).toBe(false);
        expect(
          (await clientFor("user-a").labs.scanReport({ file: pdf, sendToProvider: local })).status,
        ).toBe("pdf_unsupported");
        expect(sent).toEqual([]);
      } finally {
        provider = "anthropic";
      }
    });

    test("an unreadable file or reply sends or guesses nothing", async () => {
      await consent(true);
      sent.length = 0;
      const junk = new File([new TextEncoder().encode("not an image")], "x.jpg", {
        type: "image/jpeg",
      });
      expect(
        (await clientFor("user-a").labs.scanReport({ file: junk, sendToProvider: ANTHROPIC }))
          .status,
      ).toBe("invalid_file");
      expect(sent).toEqual([]);

      const saved = reply;
      try {
        reply = { status: "unparseable", data: null, attempts: 2, model: "test-model" };
        expect(
          await clientFor("user-a").labs.scanReport({
            file: await jpeg(),
            sendToProvider: ANTHROPIC,
          }),
        ).toEqual({ status: "unparseable", labName: null, collectedOn: null, rows: [] });
        reply = new Error("provider down");
        expect(
          (
            await clientFor("user-a").labs.scanReport({
              file: await jpeg(),
              sendToProvider: ANTHROPIC,
            })
          ).status,
        ).toBe("provider_error");
        reply = { status: "ok", attempts: 1, model: "test-model", data: { results: [] } };
        expect(
          (
            await clientFor("user-a").labs.scanReport({
              file: await jpeg(),
              sendToProvider: ANTHROPIC,
            })
          ).status,
        ).toBe("unrecognized");
      } finally {
        reply = saved;
      }
    });
  });

  describe("saveReport", () => {
    const at = "2026-12-01T12:00:00.000Z";

    test("saves kept rows with the report's range, refuses another unit, adds new markers", async () => {
      const client = clientFor("user-a");
      const result = await client.labs.saveReport({
        rows: [
          // An existing marker in its own unit, with the printed range.
          {
            marker: { kind: "existing", code: "blood_marker_glucose" },
            value: 92,
            unit: "mg/dL",
            observedAt: at,
            range: { low: 70, high: 100, text: null },
          },
          // The same marker in another unit: refused, nothing converted.
          {
            marker: { kind: "existing", code: "blood_marker_glucose" },
            value: 5.1,
            unit: "mmol/L",
            observedAt: at,
            range: null,
          },
          // A catalog marker the member doesn't have: added in the unit printed.
          {
            marker: { kind: "catalog", code: "ferritin" },
            value: 45,
            unit: "ng/mL",
            observedAt: at,
            range: { low: null, high: null, text: "30 - 400" },
          },
          // A name the member typed that is a catalog marker becomes that marker.
          {
            marker: { kind: "custom", name: "Colesterol total" },
            value: 5.2,
            unit: "mmol/L",
            observedAt: at,
            range: null,
          },
          // A marker of their own, named as printed.
          {
            marker: { kind: "custom", name: "Fosfatase ácida" },
            value: 1.5,
            unit: "U/L",
            observedAt: at,
            range: null,
          },
          // The same new marker again in another unit: its first unit stands.
          {
            marker: { kind: "custom", name: "Fosfatase ácida" },
            value: 25,
            unit: "nkat/L",
            observedAt: at,
            range: null,
          },
        ],
      });
      expect(result).toEqual({
        saved: 4,
        results: [
          { status: "saved", code: "blood_marker_glucose" },
          { status: "unit_mismatch", code: "blood_marker_glucose" },
          { status: "saved", code: "blood_marker_ferritin" },
          { status: "saved", code: "blood_marker_total_cholesterol" },
          { status: "saved", code: "blood_marker_fosfatase_acida" },
          { status: "unit_mismatch", code: "blood_marker_fosfatase_acida" },
        ],
      });

      const markers = new Map((await client.labs.latest({})).map((m) => [m.code, m]));
      expect(markers.get("blood_marker_glucose")).toMatchObject({
        unit: "mg/dL",
        latestValue: 92,
        referenceRange: { low: 70, high: 100, text: null },
      });
      expect(markers.get("blood_marker_ferritin")).toMatchObject({
        displayName: "Ferritin",
        unit: "ng/mL",
        latestValue: 45,
        referenceRange: { low: null, high: null, text: "30 - 400" },
      });
      expect(markers.get("blood_marker_total_cholesterol")).toMatchObject({
        displayName: "Total cholesterol",
        unit: "mmol/L",
      });
      expect(markers.get("blood_marker_fosfatase_acida")).toMatchObject({
        displayName: "Fosfatase ácida",
        unit: "U/L",
        latestValue: 1.5,
      });

      const [stored] = (
        await db.execute(
          sql`select s.metadata_json as meta from metric_sample s join metric_definition d on d.id = s.metric_definition_id where d.code = 'blood_marker_glucose' and d.organization_id = 'org-a'`,
        )
      ).rows as { meta: Record<string, unknown> }[];
      expect(stored!.meta).toMatchObject({
        refRangeLow: 70,
        refRangeHigh: 100,
        refRangeSource: "report",
        ingestedByUserId: "user-a",
      });

      // Each saved reading and each added marker is audited.
      expect(
        await count(
          "select count(*)::int as n from access_audit_log where organization_id = 'org-a' and event_type = 'RECORD_CREATED' and target_type = 'metric_sample'",
        ),
      ).toBe(4);
      expect(
        await count(
          "select count(*)::int as n from access_audit_log where organization_id = 'org-a' and event_type = 'RECORD_CREATED' and target_type = 'metric_definition'",
        ),
      ).toBe(3);
    });

    test("saving the same report again saves nothing twice", async () => {
      const result = await clientFor("user-a").labs.saveReport({
        rows: [
          {
            marker: { kind: "existing", code: "blood_marker_glucose" },
            value: 92,
            unit: "mg/dL",
            observedAt: at,
            range: null,
          },
        ],
      });
      expect(result).toEqual({
        saved: 0,
        results: [{ status: "duplicate", code: "blood_marker_glucose" }],
      });
    });

    test("stays in the caller's workspace and refuses bad input", async () => {
      // Workspace B has no glucose marker: an existing code from A is not found.
      expect(
        await clientFor("user-b").labs.saveReport({
          rows: [
            {
              marker: { kind: "existing", code: "blood_marker_glucose" },
              value: 92,
              unit: "mg/dL",
              observedAt: at,
              range: null,
            },
          ],
        }),
      ).toEqual({ saved: 0, results: [{ status: "invalid", code: null }] });
      const client = clientFor("user-a");
      const bad = (row: Record<string, unknown>) =>
        status(
          client.labs.saveReport({
            rows: [
              {
                marker: { kind: "existing", code: "blood_marker_glucose" },
                value: 92,
                unit: "mg/dL",
                observedAt: at,
                range: null,
                ...row,
              } as never,
            ],
          }),
        );
      expect(await bad({ value: -1 })).toBe(400);
      expect(await bad({ organizationId: "org-b" })).toBe(400);
      expect(await bad({ observedAt: "yesterday" })).toBe(400);
      expect(await status(client.labs.saveReport({ rows: [] }))).toBe(400);
      expect(
        (
          await client.labs.saveReport({
            rows: [
              {
                marker: { kind: "existing", code: "blood_marker_glucose" },
                value: 93,
                unit: "mg/dL",
                observedAt: at,
                range: { low: 100, high: 70, text: null },
              },
            ],
          })
        ).results,
      ).toEqual([{ status: "invalid", code: "blood_marker_glucose" }]);
    });
  });
});
