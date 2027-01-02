# Listing the MCP server in directories

**Applies to:** OpenValens Cloud (`app.openvalens.com/api/mcp`) · Last updated: 2026-12-11

How OpenValens Cloud's MCP server gets listed where AI apps and their users find
connectors (#591, #592): the official MCP Registry, the Claude connectors
directory, the ChatGPT apps directory, Glama and mcp.so. Listings are also
mentions of OpenValens on other sites (#576).

A self-hosted server has its own URL (`https://<your-server>/api/mcp`) and is
not listed anywhere: its members connect it as a custom connector
([connect an AI app](help/ai-apps/README.md)). Every listing below points at
OpenValens Cloud.

## What the repository provides

| Piece                                                 | Where                                                                                      |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `serverInfo`: title, description, website, icons      | `packages/mcp/src/server-info.ts`; icons at `/api/brand/icon.svg` and `/icon-512.png`      |
| A title and read/write annotations on every tool      | `packages/mcp/src/tools.ts` (`mcpToolConfig`), checked by `packages/mcp/src/tools.test.ts` |
| The tool catalog (names, scopes, schemas)             | [reference/mcp-tools.json](reference/mcp-tools.json), `bun run mcp:catalog`                |
| The MCP Registry entry                                | `server.json` at the repository root                                                       |
| The ChatGPT app package                               | `integrations/chatgpt-app/`, checked by `bun run chatgpt-app:check`                        |
| OpenAI's domain check                                 | `GET /.well-known/openai-apps-challenge`, from `OPENAI_APPS_CHALLENGE`                     |
| The description every listing uses                    | [brand.md](brand.md)                                                                       |
| A reviewer account with synthetic data, reset nightly | The store review account ([store review account](store-review-account.md))                 |

Tool descriptions say what each tool does and nothing else. They never ask the
model to prefer these tools, never rank them against other apps, and never
claim to diagnose or give medical advice; `tools.test.ts` fails on such words
(and on the site's banned clinical terms). The server's `instructions` carry the
intended-purpose statement.

## Reviewer access

Every directory reviewer gets the store review account, the same one Apple and
Google use ([store review account](store-review-account.md)): synthetic records,
reset every night, signed in with the fixed code under **Use a pre-issued access code**
(no emailed link, no second factor). The OAuth consent screen signs in on the
web app, where the same link is shown. Give the reviewer:

- the review email and code (from the owner's password manager, never in this
  repository or in an upload);
- `https://app.openvalens.com/login`;
- that they tick the read scopes they need on the consent screen; write scopes
  start unticked.

Check before each submission that the account's trial or access is still
active (the nightly refresh keeps it), that **Members can connect AI apps** is
on for its workspace, and that the account has lab results with ferritin,
sleep, weight and workouts for the review cases.

## Official MCP Registry

The registry is in preview (API v0.1). Glama and PulseMCP read from it. The
entry is `server.json`: name `com.openvalens/openvalens`, the short description
from [brand.md](brand.md) (the registry allows 100 characters), the release
version, `websiteUrl`, the GitHub repository, the icons and one remote,
`streamable-http` at `https://app.openvalens.com/api/mcp`.

`bun run release:version X.Y.Z` bumps its `version` with the other release
files, and `bun run release:version --check` fails when it differs from
`package.json`. The registry refuses to publish the same version twice, so
publish once per release.

### Prove the domain (once)

The `com.openvalens/*` namespace needs proof that we control `openvalens.com`,
either by HTTP or by DNS. Both use an Ed25519 key pair; keep `key.pem` in the
owner's password manager, never in the repository. On macOS, use OpenSSL 3
(`brew install openssl@3`; LibreSSL has no Ed25519).

```bash
OPENSSL=/opt/homebrew/opt/openssl@3/bin/openssl
$OPENSSL genpkey -algorithm Ed25519 -out key.pem
PUBLIC_KEY="$($OPENSSL pkey -in key.pem -pubout -outform DER | tail -c 32 | base64)"
echo "v=MCPv1; k=ed25519; p=${PUBLIC_KEY}"
```

- **HTTP:** serve that line as plain text at
  `https://openvalens.com/.well-known/mcp-registry-auth` (the site, `apps/site`),
  `200` with no redirect. It is `apps/site/public/.well-known/mcp-registry-auth`
  (a public key, so it is in the repository); a new key pair means replacing
  that file and redeploying the site. The registry fetches it from Google Cloud with
  `User-Agent: mcp-registry/1.0`, so no bot rule may block it. Check with
  `curl -sS -H 'Accept: text/plain' -A 'mcp-registry/1.0' https://openvalens.com/.well-known/mcp-registry-auth`.
- **DNS:** add a TXT record on the apex, `openvalens.com. IN TXT "v=MCPv1; k=ed25519; p=<PUBLIC_KEY>"`,
  not under a selector. Check with `dig TXT openvalens.com +short`.

### Publish (each release)

```bash
brew install mcp-publisher                 # or the release binary from GitHub
mcp-publisher validate                     # from the repository root, reads server.json
PRIVATE_KEY="$($OPENSSL pkey -in key.pem -noout -text | grep -A3 'priv:' | tail -n +2 | tr -d ' :\n')"
mcp-publisher login http --domain openvalens.com --private-key "$PRIVATE_KEY"
#   or: mcp-publisher login dns --domain openvalens.com --private-key "$PRIVATE_KEY"
mcp-publisher publish
curl "https://registry.modelcontextprotocol.io/v0.1/servers?search=com.openvalens/openvalens"
```

`login` fails with `token exchange failed with status 401` when the registry
cannot read the proof: see the HTTP or DNS check above.

## Claude connectors directory

Submit at claude.ai/directory/manage. Anthropic scans the server and lists it as
a Community connector; it may later escalate it to Verified review, which
tests each tool with the reviewer account. Criteria:
https://claude.com/docs/connectors/building/review-criteria.

- [ ] OAuth 2.1 works from claude.ai as a custom connector, with consent (it does: [claude.ai](help/ai-apps/claude-ai.md)).
- [ ] Every tool has a `title` and `readOnlyHint` or `destructiveHint`; reads and writes are separate tools (`tools.test.ts`).
- [ ] Tool names are at most 64 characters; descriptions say what the tool does, with no instructions to Claude beyond the tool's input.
- [ ] Every tool answers valid input and returns a readable error for invalid input (`invalid_input` with the reason).
- [ ] Exercise every tool in the [MCP Inspector](https://modelcontextprotocol.io/docs/tools/inspector) and as a custom connector in Claude: the Inspector shows the title, icon and website from `serverInfo`.
- [ ] Privacy policy: https://openvalens.com/privacy.
- [ ] Public documentation by the publish date: the MCP reference page (#587) or [connect an AI app](help/ai-apps/README.md) on the wiki.
- [ ] Listing text: the description from [brand.md](brand.md).
- [ ] Reviewer access as above, sent when the reviewer asks.

Record the submission date and status on #592.

## ChatGPT apps directory

The owner decided to submit (#576, 2026-12-11). OpenAI's guidelines bar
"protected health information" and allow other sensitive data only when strictly
necessary and with explicit consent, so a rejection is possible; record the
outcome and the guideline version on #592. The custom MCP server guide
([ChatGPT](help/ai-apps/chatgpt.md)) keeps working either way.

The upload is an Agent Plugins package: `integrations/chatgpt-app/` (see its
README for the files, the check and building the ZIP). Guides:
https://developers.openai.com/plugins/deploy/submission and
https://developers.openai.com/apps-sdk/app-submission-guidelines.

- [ ] **Verified developer:** verify Radix Catch, Lda. in the OpenAI Platform dashboard (Settings → General) before uploading.
- [ ] **Package check:** `bun run chatgpt-app:check -- --urls` passes (every listing URL answers `200`, the MCP server answers `401` with OAuth metadata).
- [ ] **Privacy policy:** https://openvalens.com/privacy (in `plugin.json`). It must name what ChatGPT receives, why, who gets it, how long it is kept and how to revoke it.
- [ ] **Support:** https://openvalens.com/support and `hello@openvalens.com`.
- [ ] **Domain verification:** the dashboard shows a token under **MCPs → Connect**. Set it as `OPENAI_APPS_CHALLENGE` on the `openvalens-api` resource in Coolify, add `/.well-known/openai-apps-challenge` to that resource's domains (otherwise the web app answers it, see [cloud operations](cloud-operations.md)), deploy, and check that `curl https://app.openvalens.com/.well-known/openai-apps-challenge` prints the token alone.
- [ ] **Reviewer account:** enter the review email, the code and the sign-in steps under **Review information → Review details**, never in the package.
- [ ] **Review cases:** five positive and three negative cases are in `plugin.json`; run each against the review account before submitting.
- [ ] **Walkthrough video:** record one with the review account and add its URL in the dashboard.
- [ ] After approval, **Publish**. OpenAI rescans the server daily, so tool changes need no new upload; listing and review changes do (bump `version` in `plugin.json`).

## Glama and mcp.so

- **Glama** (glama.ai/mcp/servers) indexes public GitHub repositories and the
  MCP Registry. After the registry entry is live, claim the OpenValens entry
  with the GitHub account that owns `nip10/openvalens`, then check its
  description, icon and remote URL.
- **mcp.so:** submit the form at https://mcp.so/submit with the name
  "OpenValens", the GitHub URL, the remote URL
  `https://app.openvalens.com/api/mcp` and the description from
  [brand.md](brand.md).

Note the date and the listing link for each on #592.
