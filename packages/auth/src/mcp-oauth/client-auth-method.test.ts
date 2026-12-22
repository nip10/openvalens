import { describe, expect, test } from "bun:test";

import {
  alwaysFullDocument,
  describeAssertion,
  documentAuthMethods,
  fetchDocumentAuthMethods,
  requestClientId,
  requestedAuthMethod,
  switchedAuthMethod,
} from "./client-auth-method";

// ChatGPT's document shape (chatgpt.com/oauth/client.json), #592.
const chatgpt = {
  client_id: "https://chatgpt.com/oauth/client.json",
  token_endpoint_auth_method: "private_key_jwt",
  token_endpoint_auth_methods_supported: ["none", "private_key_jwt"],
  jwks_uri: "https://chatgpt.com/oauth/jwks.json",
};
const both = documentAuthMethods(chatgpt);
const base = {
  allowed: both,
  hasKeys: true,
  hasCodeVerifier: true,
  grantType: "authorization_code",
};

describe("CIMD client auth method (#592)", () => {
  test("reads the method a token request uses and the client it names", () => {
    expect(requestedAuthMethod({ client_assertion: "a.b.c" })).toBe("private_key_jwt");
    expect(requestedAuthMethod({ client_id: "x" })).toBe("none");
    expect(requestedAuthMethod({ client_secret: "s" })).toBeUndefined();

    const claims = Buffer.from(JSON.stringify({ iss: chatgpt.client_id })).toString("base64url");
    expect(requestClientId({ client_assertion: `h.${claims}.s` })).toBe(chatgpt.client_id);
    expect(requestClientId({ client_id: "https://a.example/c.json" })).toBe(
      "https://a.example/c.json",
    );
    expect(requestClientId({ client_assertion: "not-a-jwt" })).toBeUndefined();
  });

  test("a document allows its declared method and its supported list", () => {
    expect([...both].sort()).toEqual(["none", "private_key_jwt"]);
    expect([...documentAuthMethods({ token_endpoint_auth_method: "private_key_jwt" })]).toEqual([
      "private_key_jwt",
    ]);
    expect(documentAuthMethods(null).size).toBe(0);
  });

  test("switches to the request's method only within the document and with PKCE", () => {
    // PKCE-only exchange (plugin dashboard) for a client stored as private_key_jwt.
    expect(switchedAuthMethod({ ...base, stored: "private_key_jwt", requested: "none" })).toBe(
      "none",
    );
    // Signed assertion (web connector) for a client stored as none.
    expect(switchedAuthMethod({ ...base, stored: "none", requested: "private_key_jwt" })).toBe(
      "private_key_jwt",
    );
    // Unchanged, outside the document, without keys, or none without PKCE.
    expect(switchedAuthMethod({ ...base, stored: "none", requested: "none" })).toBeUndefined();
    expect(
      switchedAuthMethod({
        ...base,
        allowed: new Set(["private_key_jwt"]),
        stored: "private_key_jwt",
        requested: "none",
      }),
    ).toBeUndefined();
    expect(
      switchedAuthMethod({ ...base, hasKeys: false, stored: "none", requested: "private_key_jwt" }),
    ).toBeUndefined();
    expect(
      switchedAuthMethod({
        ...base,
        hasCodeVerifier: false,
        stored: "private_key_jwt",
        requested: "none",
      }),
    ).toBeUndefined();
    expect(
      switchedAuthMethod({ ...base, stored: "private_key_jwt", requested: undefined }),
    ).toBeUndefined();
  });

  test("fetches the document's methods, and always asks for the full document", async () => {
    const seen: Headers[] = [];
    const fetchResource = alwaysFullDocument(async (_input, init) => {
      seen.push(new Headers(init?.headers));
      return new Response(JSON.stringify(chatgpt), {
        headers: { "content-type": "application/json" },
      });
    });
    await fetchResource(chatgpt.client_id, { headers: { "if-none-match": '"v1"' } });
    expect(seen[0]!.get("if-none-match")).toBeNull();
    expect([...(await fetchDocumentAuthMethods(fetchResource, chatgpt.client_id))].sort()).toEqual([
      "none",
      "private_key_jwt",
    ]);
    const failing = async () => new Response("nope", { status: 404 });
    expect((await fetchDocumentAuthMethods(failing, chatgpt.client_id)).size).toBe(0);
  });

  test("describes an assertion's header and claims, never its signature", () => {
    const part = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");
    const jwt = `${part({ alg: "RS256", kid: "k1" })}.${part({
      iss: chatgpt.client_id,
      sub: chatgpt.client_id,
      aud: "https://app.openvalens.com/api/auth",
      exp: 2,
      iat: 1,
      jti: "j",
    })}.SIGNATURE`;
    const described = describeAssertion(jwt);
    expect(described).toMatchObject({
      alg: "RS256",
      kid: "k1",
      iss: chatgpt.client_id,
      aud: "https://app.openvalens.com/api/auth",
      exp: 2,
      hasJti: true,
    });
    expect(JSON.stringify(described)).not.toContain("SIGNATURE");
    expect(describeAssertion("nope")).toBeUndefined();
  });
});
