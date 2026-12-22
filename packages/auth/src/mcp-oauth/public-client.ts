import type { ClientMetadataResourceFetch } from "@better-auth/oauth-provider";

/**
 * #592: ChatGPT's Client ID Metadata Document declares
 * `token_endpoint_auth_method: private_key_jwt` and also lists `none` in
 * `token_endpoint_auth_methods_supported`, but its connector exchanges the
 * code with PKCE only. Better Auth registers a client for exactly one method,
 * so the exchange was refused (`client registered for private_key_jwt cannot
 * use none`).
 *
 * A document that lists `none` as supported is registered as a public client
 * (`none`, PKCE required, as OAuth 2.1 and MCP expect), the method its own
 * metadata allows. A document that supports only `private_key_jwt` is left
 * alone and keeps its signed assertions.
 */
export function preferPublicClient(
  fetchResource: ClientMetadataResourceFetch,
): ClientMetadataResourceFetch {
  return async (input, init) => {
    // Always fetch the full document: a 304 would keep a client registered
    // before this rewrite on its old method.
    const headers = new Headers(
      init?.headers ?? (input instanceof Request ? input.headers : undefined),
    );
    headers.delete("if-none-match");
    headers.delete("if-modified-since");
    const response = await fetchResource(input, { ...init, headers });
    if (response.status !== 200) return response;

    const text = await response.text();
    const rewritten = asPublicClientDocument(text);
    const out = new Headers(response.headers);
    out.delete("content-length");
    out.delete("content-encoding");
    return new Response(rewritten ?? text, {
      status: response.status,
      statusText: response.statusText,
      headers: out,
    });
  };
}

/** The document rewritten to `none`, or undefined when it stays as it is. */
export function asPublicClientDocument(text: string): string | undefined {
  let doc: unknown;
  try {
    doc = JSON.parse(text);
  } catch {
    return undefined;
  }
  if (typeof doc !== "object" || doc === null || Array.isArray(doc)) return undefined;
  const metadata = doc as Record<string, unknown>;
  const supported = metadata.token_endpoint_auth_methods_supported;
  if (
    typeof metadata.client_id !== "string" ||
    metadata.token_endpoint_auth_method !== "private_key_jwt" ||
    !Array.isArray(supported) ||
    !supported.includes("none")
  )
    return undefined;
  const {
    jwks: _jwks,
    jwks_uri: _jwksUri,
    token_endpoint_auth_signing_alg: _alg,
    ...rest
  } = metadata;
  return JSON.stringify({ ...rest, token_endpoint_auth_method: "none" });
}
