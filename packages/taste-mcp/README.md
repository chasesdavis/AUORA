# `@auora/taste-mcp`

Status: unpublished local Node.js workspace adapter. It is not an AUORA-hosted service.

```bash
pnpm --filter @auora/taste-mcp build
pnpm --filter @auora/taste-mcp test
node ./packages/taste-mcp/dist/cli.js
```

Configure the inspected local binary explicitly:

```json
{
  "mcpServers": {
    "auora": {
      "command": "node",
      "args": ["/absolute/path/to/AUORA/platform/packages/taste-mcp/dist/cli.js"]
    }
  }
}
```

The stdio transport reserves stdout for MCP messages. Startup failures are written to stderr. The server opens no network port and does not read AUORA's private corpus.

## Legacy V1 tools and resources

- `auora_list_artifacts` — filter and page legacy V1 Preview/Lab records.
- `auora_get_artifact` — read one legacy V1 record by slug.
- `auora_compile_design_brief` — parse, plan, and compile a deterministic V1 design contract.
- `auora_evaluate_artifact` — run the V1 declared-contract evaluator.
- `auora://artifacts` — the legacy local preview catalog.
- `auora://artifacts/{slug}` — one legacy local preview record.

V1 evaluation does not authenticate originality, provenance, rendered compatibility, or approval, and it cannot publish.

## V2 verified-catalog tools and resources

- `auora_v2_search_catalog` — search only releases loaded from a cryptographically verified V2 snapshot.
- `auora_v2_get_release` — inspect one exact `namespace/slug@version` release.
- `auora_v2_plan_delivery` — return a read-only delivery plan for an exact release and delivery ID; it never writes files.
- `auora_v2_validate_design_brief` — validate a provider-neutral `DesignBriefV2` without compiling, signing, or publishing.
- `auora://v2/catalog` — the injected verified V2 catalog.
- `auora://v2/releases/{namespace}/{slug}/{version}` — one immutable verified V2 release.

The default V2 service has an empty catalog. To expose release records, build an `AuoraCatalogServiceV2` over a cryptographically verified catalog and inject it:

```ts
import { createAuoraCatalogServiceV2 } from "@auora/taste-api/catalog-node";
import { createAuoraMcpServer } from "@auora/taste-mcp";

const v2Service = createAuoraCatalogServiceV2({ catalog });
const server = createAuoraMcpServer({ v2Service });
```

All eight tools are non-destructive and idempotent. V2 delivery planning does not install; no MCP operation signs or publishes.

## Embed in Node.js

```ts
import { createAuoraMcpServer } from "@auora/taste-mcp";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

const server = createAuoraMcpServer({ v2Service });
await server.connect(new StdioServerTransport());
```

Stdio security follows process-launch security. Configure the server only in clients you trust, pin the reviewed local path, and treat every brief and evidence value received from another client as untrusted input.
