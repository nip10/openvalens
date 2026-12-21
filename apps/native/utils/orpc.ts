import { shouldRetryQuery } from "@openvalens/api/query-retry";
import type { AppRouterClient } from "@openvalens/api/routers/index";
import { createORPCClient } from "@orpc/client";
import { RPCLink } from "@orpc/client/fetch";
import { createTanstackQueryUtils } from "@orpc/tanstack-query";
import { MutationCache, QueryCache, QueryClient } from "@tanstack/react-query";
import { Platform } from "react-native";

import { authClient } from "@/lib/auth-client";
import { requireServerUrl } from "@/lib/server/server-url";
import { requestBody } from "@/lib/upload-body";

export const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: shouldRetryQuery } },
  queryCache: new QueryCache({
    onError: (error) => {
      console.log(error);
    },
  }),
  // #298 — a write refused because the Cloud workspace is read-only: refresh
  // the access state so the notice shows and sync pauses.
  mutationCache: new MutationCache({
    onError: (error) => {
      if ((error as { code?: unknown } | null)?.code === "ACCESS_READ_ONLY")
        void queryClient.invalidateQueries({ queryKey: orpc.access.key() });
    },
  }),
});

async function expoFetch(request: Request, init?: RequestInit) {
  const { fetch } = await import("expo/fetch");

  return fetch(request.url, {
    // A photo upload is multipart FormData, which `request.blob()` cannot read.
    body: await requestBody(request),
    headers: request.headers,
    method: request.method,
    signal: request.signal,
    ...init,
  });
}

// TODO(#7 / #29): switch to mobile device-session auth (custom 3-token
// contract). Until then we use the Better-T-Stack default: Better Auth Expo
// session cookies forwarded manually on native via `authClient.getCookie()`.
// Issue #295 — the server is read per request, so a server change takes
// effect on the next call and a headless background run waits for the saved
// address instead of using a build-time one.
export const link = new RPCLink({
  url: async () => `${await requireServerUrl()}/rpc`,
  fetch(request, init) {
    return expoFetch(request, {
      ...init,
      // Better Auth Expo forwards the session cookie manually on native.
      credentials: Platform.OS === "web" ? "include" : "omit",
    });
  },
  async headers() {
    if (Platform.OS === "web") {
      return {};
    }
    // Marks the app on calls the server guards against cross-site browser
    // requests (sign-up, consent): a browser can never send this header
    // without an `Origin`, the app never sends an `Origin`.
    const headers = new Map<string, string>([["x-openvalens-client", "app"]]);
    await requireServerUrl();
    const cookies = await authClient.getCookie();
    if (cookies) {
      headers.set("Cookie", cookies);
    }
    return Object.fromEntries(headers);
  },
});

export const client: AppRouterClient = createORPCClient(link);

export const orpc = createTanstackQueryUtils(client);
