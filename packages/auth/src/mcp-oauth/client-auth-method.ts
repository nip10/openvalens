import type { ClientMetadataResourceFetch } from "@better-auth/oauth-provider";

/**
 * #592: one Client ID Metadata Document client can authenticate at the token
 * endpoint in more than one way. ChatGPT's documents declare
 * `token_endpoint_auth_method: private_key_jwt` and list
 * `token_endpoint_auth_methods_supported: ["none", "private_key_jwt"]`; its
 * web connector then signs a client assertion while the plugin dashboard
 * exchanges with PKCE only. Better Auth stores one method per client and
 * refuses the other (`client registered for X cannot use Y`).
 *
 * So before each token request from a CIMD client, the stored method follows
 * the method the request uses, but only to a method the client's own document
 * lists as supported, and only to `none` with a PKCE verifier. Better Auth
 * then authenticates the request exactly as for that method (assertion
 * signature against the client's `jwks_uri`, or PKCE).
 */

export type TokenAuthMethod = "none" | "private_key_jwt";

/** The method a token request authenticates with, or undefined for any other. */
export function requestedAuthMethod(body: Record<string, unknown>): TokenAuthMethod | undefined {
  if (typeof body.client_assertion === "string") return "private_key_jwt";
  if (typeof body.client_secret === "string") return undefined;
  return "none";
}

/** The client id a token request names: `client_id`, else the assertion's `iss`/`sub`. */
export function requestClientId(body: Record<string, unknown>): string | undefined {
  if (typeof body.client_id === "string") return body.client_id;
  if (typeof body.client_assertion !== "string") return undefined;
  const payload = body.client_assertion.split(".")[1];
  if (!payload) return undefined;
  try {
    const claims = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as Record<
      string,
      unknown
    >;
    const id = claims.iss ?? claims.sub;
    return typeof id === "string" ? id : undefined;
  } catch {
    return undefined;
  }
}

/** Every method a metadata document allows: its declared one and its supported list. */
export function documentAuthMethods(doc: unknown): Set<string> {
  const methods = new Set<string>();
  if (typeof doc !== "object" || doc === null) return methods;
  const metadata = doc as Record<string, unknown>;
  if (typeof metadata.token_endpoint_auth_method === "string")
    methods.add(metadata.token_endpoint_auth_method);
  const supported = metadata.token_endpoint_auth_methods_supported;
  if (Array.isArray(supported))
    for (const method of supported) if (typeof method === "string") methods.add(method);
  return methods;
}

/**
 * The method to store before this request, or undefined to leave the client
 * as it is (same method, a method the document does not allow, `none`
 * without PKCE, or an assertion for a client with no keys on file).
 */
export function switchedAuthMethod(input: {
  stored: string | null | undefined;
  requested: TokenAuthMethod | undefined;
  allowed: Set<string>;
  hasKeys: boolean;
  hasCodeVerifier: boolean;
  grantType: unknown;
}): TokenAuthMethod | undefined {
  const { stored, requested, allowed } = input;
  if (!requested || requested === stored || !allowed.has(requested)) return undefined;
  if (requested === "private_key_jwt" && !input.hasKeys) return undefined;
  if (requested === "none" && input.grantType === "authorization_code" && !input.hasCodeVerifier)
    return undefined;
  return requested;
}

/** Fetches a client's metadata document and returns the methods it allows. */
export async function fetchDocumentAuthMethods(
  fetchResource: ClientMetadataResourceFetch,
  clientId: string,
): Promise<Set<string>> {
  try {
    const response = await fetchResource(clientId, { headers: { accept: "application/json" } });
    if (response.status !== 200) return new Set();
    return documentAuthMethods(JSON.parse(await response.text()));
  } catch {
    return new Set();
  }
}

/**
 * Wraps the CIMD fetch so every metadata fetch returns the full document: a
 * 304 would leave a stored client out of step with its document.
 */
export function alwaysFullDocument(
  fetchResource: ClientMetadataResourceFetch,
): ClientMetadataResourceFetch {
  return async (input, init) => {
    const headers = new Headers(
      init?.headers ?? (input instanceof Request ? input.headers : undefined),
    );
    headers.delete("if-none-match");
    headers.delete("if-modified-since");
    return fetchResource(input, { ...init, headers });
  };
}

/**
 * The unverified header and claims of a client assertion, for a refusal log:
 * which key and algorithm it names, who it says it is and whom it is for.
 * Never the signature.
 */
export function describeAssertion(assertion: string): Record<string, unknown> | undefined {
  const [header, payload] = assertion.split(".");
  if (!header || !payload) return undefined;
  const decode = (part: string): Record<string, unknown> => {
    try {
      const value = JSON.parse(Buffer.from(part, "base64url").toString("utf8")) as unknown;
      return typeof value === "object" && value !== null ? (value as Record<string, unknown>) : {};
    } catch {
      return {};
    }
  };
  const h = decode(header);
  const c = decode(payload);
  const text = (value: unknown) => (typeof value === "string" ? value.slice(0, 200) : undefined);
  return {
    alg: text(h.alg),
    kid: text(h.kid),
    typ: text(h.typ),
    iss: text(c.iss),
    sub: text(c.sub),
    aud: Array.isArray(c.aud) ? c.aud.slice(0, 5).map(text) : text(c.aud),
    exp: typeof c.exp === "number" ? c.exp : undefined,
    iat: typeof c.iat === "number" ? c.iat : undefined,
    nbf: typeof c.nbf === "number" ? c.nbf : undefined,
    hasJti: typeof c.jti === "string",
  };
}
