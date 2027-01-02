import { afterAll, expect, mock, test } from "bun:test";

// Better Auth captures fetch when the component modules load.
const original = globalThis.fetch;
const calls: string[] = [];
const attempts: unknown[] = [];
const intercept = async (input: RequestInfo | URL, init?: RequestInit) => {
  const request = new Request(input, init);
  const path = new URL(request.url).pathname;
  if (path.endsWith("/sign-in/social")) {
    const body = (await request.json()) as { additionalData: unknown };
    attempts.push(body.additionalData);
    return Response.json({ code: "UNAVAILABLE" }, { status: 503 });
  }
  calls.push(path);
  if (path.endsWith("/magic-link")) return Response.json({ status: true });
  return Response.json({ code: "INVALID_EMAIL_OR_CODE" }, { status: 401 });
};
if (process.env.MOUNTED_ACCESS_TEST === "1")
  Object.defineProperty(globalThis, "fetch", {
    configurable: true,
    writable: true,
    value: intercept,
  });

afterAll(() => {
  if (process.env.MOUNTED_ACCESS_TEST === "1") globalThis.fetch = original;
});

const mounted =
  process.env.MOUNTED_ACCESS_TEST === "1"
    ? await Promise.all([
        import("@testing-library/react"),
        import("@testing-library/user-event"),
        import("../src/lib/i18n"),
        import("../src/components/sign-up-form"),
        import("../src/components/magic-link-form"),
      ])
    : null;

test.skipIf(!mounted)(
  "policy links, checkboxes, provider gates, resend and address correction",
  async () => {
    if (!mounted) throw new Error("mounted suite setup not loaded");
    const [
      { cleanup, render, screen, waitFor },
      { default: user },
      { AppI18nProvider },
      { default: SignUpForm },
    ] = mounted;
    const document = { version: "v1", url: "https://legal.example/policy" };
    const sent: string[] = [];
    render(
      <AppI18nProvider>
        <SignUpForm
          terms={document}
          privacy={document}
          healthDataConsent={document}
          google
          apple
          onSubmit={async (email) => {
            sent.push(email);
          }}
        />
      </AppI18nProvider>,
    );
    try {
      const [legal, consent] = screen.getAllByRole<HTMLInputElement>("checkbox");
      const gated = () =>
        screen
          .getAllByRole<HTMLButtonElement>("button", { name: /Email me|Continue with/ })
          .map((button) => button.disabled);
      expect(gated()).toEqual([true, true, true]);
      await user.type(screen.getByRole("textbox"), "synthetic@example.test");
      await user.click(screen.getByText("I agree to the terms of service and the privacy policy."));
      expect(legal!.checked).toBe(true);
      expect(consent!.checked).toBe(false);
      expect(gated()).toEqual([true, true, true]);
      const links = screen.getAllByRole("link").filter((link) => link.hasAttribute("target"));
      expect(links).toHaveLength(4);
      expect(links.filter((link) => link.getAttribute("href") === document.url)).toHaveLength(3);
      expect(screen.getByRole("link", { name: "See current prices" }).getAttribute("href")).toBe(
        "https://openvalens.com/#pricing",
      );
      for (const link of links) {
        expect(link.closest("label")).toBeNull();
        link.addEventListener("click", (event) => event.preventDefault());
        await user.click(link);
        expect(legal!.checked).toBe(true);
        expect(consent!.checked).toBe(false);
      }
      consent!.focus();
      await user.keyboard(" ");
      expect(gated()).toEqual([false, false, false]);
      for (const name of ["Continue with Google", "Continue with Apple"]) {
        await user.click(screen.getByRole("button", { name }));
        await waitFor(() => expect(gated()).toEqual([false, false, false]));
      }
      expect(attempts).toEqual(
        Array(2).fill({
          acceptLegal: true,
          acceptedHealthDataConsent: true,
          healthDataConsentVersion: "v1",
        }),
      );
      await user.click(screen.getByRole("button", { name: /Email me/ }));
      await user.click(await screen.findByRole("button", { name: /Send a new email/ }));
      expect(sent).toEqual(["synthetic@example.test", "synthetic@example.test"]);
      await user.click(screen.getByRole("button", { name: /Use a different email/ }));
      expect(screen.getAllByRole<HTMLInputElement>("checkbox").every((box) => !box.checked)).toBe(
        true,
      );
      expect(gated()).toEqual([true, true, true]);
    } finally {
      cleanup();
    }
  },
);

test.skipIf(!mounted)(
  "email code paste and retry use the email endpoint independently of review access",
  async () => {
    if (!mounted) throw new Error("mounted suite setup not loaded");
    const [
      { cleanup, render, screen, fireEvent },
      { default: user },
      { AppI18nProvider },
      ,
      { default: MagicLinkForm },
    ] = mounted;
    try {
      render(
        <AppI18nProvider>
          <MagicLinkForm />
        </AppI18nProvider>,
      );
      await user.click(screen.getByRole("button", { name: /Use a pre-issued/ }));
      expect(screen.getByLabelText("Pre-issued access code").getAttribute("autocomplete")).toBe(
        "off",
      );
      await user.click(screen.getByRole("button", { name: /Email me a link instead/ }));
      await user.type(screen.getByLabelText("Email"), "synthetic@example.test");
      await user.click(screen.getByRole("button", { name: /Email me a sign-in link/ }));
      const code = await screen.findByLabelText<HTMLInputElement>("6-digit sign-in code");
      expect(code.getAttribute("autocomplete")).toBe("one-time-code");
      fireEvent.change(code, { target: { value: "123 456" } });
      expect(code.value).toBe("123456");
      await user.click(screen.getByRole("button", { name: "Sign in" }));
      expect((await screen.findByRole("alert")).textContent).toContain("That code did not work");
      await user.click(screen.getByRole("button", { name: /Send a new email/ }));
      expect(code.value).toBe("");
      expect(calls).toEqual([
        "/api/auth/sign-in/magic-link",
        "/api/auth/sign-in/email-code",
        "/api/auth/sign-in/magic-link",
      ]);
    } finally {
      cleanup();
    }
  },
);

test.skipIf(!mounted)(
  "the web home page leads with registration only for signed-out visitors on ready Cloud",
  async () => {
    if (!mounted) throw new Error("mounted suite setup not loaded");
    const [{ cleanup, render, screen }, , { AppI18nProvider }] = mounted;
    const { QueryClient, QueryClientProvider } = await import("@tanstack/react-query");
    const { createMountedRouter } = await import("./router-fixture");
    const { signUpOptionsQueryOptions } = await import("../src/utils/sign-up");
    const { orpc } = await import("../src/utils/orpc");
    const { authClient } = await import("../src/lib/auth-client");
    const session: {
      data: { user: { id: string } } | null;
      isPending: boolean;
      error: Error | null;
    } = {
      data: null,
      isPending: false,
      error: null,
    };
    mock.module("../src/lib/auth-client", () => ({ authClient: { useSession: () => session } }));
    const previousLocale = localStorage.getItem("openvalens.locale");
    const doc = { url: "https://legal.example/policy", version: "v1" };
    const ready = { mode: "cloud", signUp: true, terms: doc, privacy: doc, healthDataConsent: doc };
    try {
      const { Route } = await import("../src/routes/index");
      const Home = Route.options.component!;
      async function links(options: unknown, failed = false) {
        const client = new QueryClient({ defaultOptions: { queries: { refetchOnMount: false } } });
        const { queryKey } = signUpOptionsQueryOptions();
        client.setQueryData(queryKey, options);
        // An unsuccessful refresh must override even previously valid Cloud options.
        if (failed) {
          await client.prefetchQuery({
            queryKey,
            retry: false,
            queryFn: async () => {
              throw new Error("offline");
            },
          });
        }
        client.setQueryData([...orpc.health.readiness.queryOptions({ input: {} }).queryKey], {
          status: "ok",
        });
        const { router, RouterProvider } = createMountedRouter(
          <QueryClientProvider client={client}>
            <Home />
          </QueryClientProvider>,
        );
        try {
          render(
            <AppI18nProvider>
              <RouterProvider router={router} />
            </AppI18nProvider>,
          );
          const actions = await screen.findAllByRole("link");
          expect(actions.filter((link) => link.classList.contains("bg-primary"))).toEqual([
            actions[0],
          ]);
          return actions.map((link) => [link.textContent, link.getAttribute("href")]);
        } finally {
          cleanup();
          client.clear();
        }
      }
      localStorage.setItem("openvalens.locale", "pt-PT");
      expect(await links(ready)).toEqual([
        ["Criar conta na Cloud", "/signup"],
        ["Iniciar sessão", "/login"],
        ["Usar convite", "/join"],
      ]);
      localStorage.setItem("openvalens.locale", "en");
      const access = [
        ["Sign in", "/login"],
        ["Redeem invitation", "/join"],
      ];
      expect(await links(ready)).toEqual([["Create a Cloud account", "/signup"], ...access]);
      expect(await links({ ...ready, mode: "self-hosted" })).toEqual(access);
      expect(await links({ ...ready, signUp: false })).toEqual(access);
      expect(await links({ ...ready, healthDataConsent: null })).toEqual(access);
      expect(await links(ready, true)).toEqual(access);
      session.isPending = true;
      expect(await links(ready)).toEqual(access);
      session.isPending = false;
      session.error = new Error("session unavailable");
      expect(await links(ready)).toEqual(access);
      session.error = null;
      session.data = { user: { id: "returning" } };
      expect(await links(ready)).toEqual([["Open your dashboard", "/dashboard"]]);
    } finally {
      if (previousLocale === null) localStorage.removeItem("openvalens.locale");
      else localStorage.setItem("openvalens.locale", previousLocale);
      mock.module("../src/lib/auth-client", () => ({ authClient }));
    }
  },
);
