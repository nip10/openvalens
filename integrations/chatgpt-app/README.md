# OpenValens ChatGPT app

The package OpenAI's plugin directory takes for ChatGPT (#591, #592): an
[Agent Plugins](https://agent-plugins.org) 1.0.0 package that lists OpenValens
and points at OpenValens Cloud's MCP server, `https://app.openvalens.com/api/mcp`.
OpenAI's guides: [submit plugins](https://developers.openai.com/plugins/deploy/submission)
and the [guidelines](https://developers.openai.com/apps-sdk/app-submission-guidelines).
The whole checklist, including the domain check and the reviewer account, is in
[docs/mcp-directories.md](../../docs/mcp-directories.md).

| File          | What                                                                                                                                                                                                                                                         |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `plugin.json` | The manifest: identity, the listing (`extensions.com.openai.interface`), the review cases (`extensions.com.openai.review`) and the release notes                                                                                                             |
| `mcp.json`    | The one MCP server, Streamable HTTP, OAuth with dynamic client registration (`dcr`; see below), the authorization and token endpoints (the upload refuses OAuth without both) and the `records:read` and `offline_access` scopes. No headers, no credentials |
| `assets/`     | `logo.png` (1024 px) and `composer-icon.png` (256 px), from the app icon (`apps/native/assets/images/icon.png`)                                                                                                                                              |

Only `plugin.json`, `mcp.json` and `assets/` go into the ZIP, at its root.

`dcr`, not `cimd`: ChatGPT's client metadata document declares
`private_key_jwt`, so the server registers it for that method, but the
dashboard's code exchange authenticates with PKCE only (`none`) and is refused
(`client registered for private_key_jwt cannot use none`, #592). With `dcr`,
ChatGPT registers the method it uses.

`baseScopes` asks for `offline_access` beside `records:read`, so ChatGPT gets a
refresh token and the connection outlives the one-hour access token. The
consent screen still offers every other scope, sensitive and write scopes
unticked ([connected AI apps](../../docs/ai-apps.md#oauth-connections)).

The `description` is the one-liner from [docs/brand.md](../../docs/brand.md)
(`scripts/brand.test.ts` checks it).

## Check it

```bash
bun run chatgpt-app:check            # what CI runs, through scripts/chatgpt-app.test.ts
bun run chatgpt-app:check -- --urls  # also fetches every URL it names
```

It checks both files against the Agent Plugins shapes, then OpenAI's
submission rules: one of the 13 categories the upload takes (`Healthcare`
here), text lengths, https listing URLs, at most three default
prompts, brand colours with 2:1 contrast, square icons, exactly five positive
and three negative review cases, and none of the fields the upload rejects
(`test_credentials`, `reviewer_instructions`, `clientSecret`, `apps`, `hooks`,
server headers). Every tool a review case names must be a real MCP tool
(`packages/mcp/src/tools.ts`), so renaming a tool fails the check until the
case is updated. The listing text keeps the site's wording rules.

## Build the ZIP

From this directory:

```bash
rm -f openvalens-chatgpt-app.zip
zip -X -r openvalens-chatgpt-app.zip plugin.json mcp.json assets
unzip -l openvalens-chatgpt-app.zip   # plugin.json, mcp.json and assets/ at the root
```

Don't commit the ZIP. Bump `version` (and `publication.release_notes`) for
every new upload.

## Review cases

Five positive and three negative cases are in `plugin.json` under
`extensions.com.openai.review.test_cases`, which the upload imports. The
positive cases read the review account's synthetic records (labs with ferritin,
sleep, weight); the negative cases ask for a diagnosis, for data no tool can
reach (cycle data, progress photos) and for deleting the member's own lab
history. Run each against the review account before submitting.
