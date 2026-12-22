import { describe, expect, test } from "bun:test";

import { asPublicClientDocument, preferPublicClient } from "./public-client";

// The shape of ChatGPT's document (chatgpt.com/oauth/<id>/client.json), #592.
const chatgpt = {
  client_id: "https://chatgpt.com/oauth/abc/client.json",
  client_name: "ChatGPT",
  redirect_uris: ["https://chatgpt.com/connector/oauth/abc"],
  token_endpoint_auth_method: "private_key_jwt",
  token_endpoint_auth_methods_supported: ["none", "private_key_jwt"],
  token_endpoint_auth_signing_alg: "RS256",
  jwks_uri: "https://chatgpt.com/oauth/jwks.json",
  grant_types: ["authorization_code", "refresh_token"],
};

describe("preferPublicClient (#592)", () => {
  test("a document that also supports none registers as a public client", () => {
    const out = JSON.parse(asPublicClientDocument(JSON.stringify(chatgpt))!);
    expect(out.token_endpoint_auth_method).toBe("none");
    expect(out.jwks_uri).toBeUndefined();
    expect(out.token_endpoint_auth_signing_alg).toBeUndefined();
    expect(out.redirect_uris).toEqual(chatgpt.redirect_uris);
    expect(out.client_id).toBe(chatgpt.client_id);
  });

  test("a document that supports only private_key_jwt is left alone", () => {
    for (const doc of [
      { ...chatgpt, token_endpoint_auth_methods_supported: ["private_key_jwt"] },
      { ...chatgpt, token_endpoint_auth_methods_supported: undefined },
      { ...chatgpt, token_endpoint_auth_method: "none" },
    ])
      expect(asPublicClientDocument(JSON.stringify(doc))).toBeUndefined();
    expect(asPublicClientDocument("not json")).toBeUndefined();
    expect(asPublicClientDocument("[]")).toBeUndefined();
  });

  test("fetches the full document and passes everything else through", async () => {
    const seen: Headers[] = [];
    const fetchResource = preferPublicClient(async (input, init) => {
      seen.push(new Headers(init?.headers));
      return String(input).endsWith("jwks.json")
        ? new Response('{"keys":[]}', { headers: { "content-type": "application/json" } })
        : new Response(JSON.stringify(chatgpt), {
            headers: { "content-type": "application/json", "cache-control": "max-age=300" },
          });
    });

    const doc = await fetchResource(chatgpt.client_id, {
      headers: { "if-none-match": '"v1"', accept: "application/json" },
    });
    expect(seen[0]!.get("if-none-match")).toBeNull();
    expect(seen[0]!.get("accept")).toBe("application/json");
    expect(doc.headers.get("cache-control")).toBe("max-age=300");
    expect(
      ((await doc.json()) as { token_endpoint_auth_method: string }).token_endpoint_auth_method,
    ).toBe("none");

    const jwks = await fetchResource(chatgpt.jwks_uri);
    expect(await jwks.json()).toEqual({ keys: [] });
  });
});
