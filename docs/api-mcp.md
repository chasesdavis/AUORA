# AUORA API and MCP

Status: local implementation documentation. None of the packages below is represented as a public npm release, AUORA-operated hosted endpoint, or production service.

AUORA currently has two API generations:

- **V1** provides an in-process TypeScript module, a Web-standard Fetch router, and a local MCP stdio server over the legacy preview catalog and deterministic planner/compiler/evaluator.
- **V2** provides verified-catalog types, a Node-specific SDK/API adapter, signed-snapshot CLI commands, and local MCP tools/resources. Every V2 interface exposes zero records unless the host supplies a cryptographically verified catalog snapshot.

The store currently mounts only the V1 Fetch adapter at `/api/v1/*`. The canonical V2 routes described below are implemented by `createAuoraCatalogApiV2()` but are not mounted by the storefront.

Neither generation silently publishes an artifact, invents evidence, or sends the private corpus to a client. V1 evidence fields are caller assertions interpreted by a contract evaluator. V2 release data must come from signed immutable manifests and a signed catalog generation.

## V2 verified catalog

Provider-neutral V2 schemas and types can be imported from `@auora/sdk/v2`. Loading or querying a signed V2 catalog is Node-specific because signature and digest verification use `node:crypto`:

```ts
import { loadAuoraCatalogV2 } from "@auora/sdk/v2-node";

const catalog = await loadAuoraCatalogV2({
  generation,
  manifests,
  resolvePublicKey(keyId) {
    return trustedKeys.get(keyId);
  },
});

const result = catalog.search({ text: "recovery" });
```

`@auora/sdk/catalog-node` is an alias for the same Node-specific catalog implementation. `createAuoraCatalogV2()` without a verified snapshot creates an empty catalog. Schema-valid status labels cannot populate it.

The V2 Fetch service and router are exported from the Node-specific `@auora/taste-api/catalog-node` subpath:

```ts
import { createAuoraCatalogApiV2 } from "@auora/taste-api/catalog-node";

const { handle } = createAuoraCatalogApiV2({
  catalog,
  authorize: (request) => request.headers.get("authorization") ===
    `Bearer ${process.env.AUORA_API_TOKEN}`,
});
```

Canonical V2 routes implemented by that router:

| Method | Route | Purpose |
| --- | --- | --- |
| `GET` | `/v2/catalog` | search the verified catalog |
| `GET` | `/v2/catalog/search` | equivalent verified-catalog search route |
| `GET` | `/v2/releases/:namespace/:slug/:version` | read one immutable verified release |
| `GET` | `/v2/releases/:namespace/:slug/:version/deliveries` | read its delivery contract |
| `GET` | `/v2/artifacts/:namespace/:slug?channel=stable\|preview` | resolve a signed channel alias |
| `POST` | `/v2/design/validate` | validate a `DesignBriefV2` only; it does not generate or publish |

Search supports repeatable `family`, `platform`, and `tag` parameters plus `text`, `limit`, and `offset`. Immutable release responses include an ETag; catalog and alias responses use short cache windows. The V2 router is an embeddable Fetch handler, not a server, TLS terminator, identity provider, rate limiter, or hosted AUORA endpoint.

No signed V2 generation ships in this workspace, so the default V2 catalog and API search results are empty. The twelve V2 source artifacts remain unpublished candidates.

The local CLI and MCP adapters expose the same verified-catalog boundary. CLI commands require generation, manifest, and trusted-public-key files on every invocation. MCP V2 tools use an injected `AuoraCatalogServiceV2`; the default service is empty.

## V1 local preview adapters

## Architecture

```text
                                         ┌─ legacy preview catalog
Application ─┬─ TypeScript module ───────┤
             ├─ Fetch Request adapter ───┼─ DesignBrief parser
Agent client └─ MCP stdio adapter ───────┼─ deterministic planner
                                         ├─ artifact compiler
                                         └─ quality/originality evaluator
```

The module seam is `createAuoraService()`. Its four operations are deliberately small:

| Operation | Input | Result | Side effects |
| --- | --- | --- | --- |
| `listArtifacts` | optional family, maturity, tags, text query, limit, offset | legacy Preview/Lab records and page metadata | none |
| `getArtifact` | legacy catalog slug | one defensive record copy | none |
| `compileDesign` | brief, optional planner policy, optional compiler options | normalized brief, intent, compiled artifact | none |
| `evaluateDesign` | linked brief, intent, artifact, optional measured evidence | quality, originality, rubric, draft readiness | none |

Compilation and evaluation are intentionally separate. A caller can inspect the generated intent before evaluating it, and an evaluator can receive measured evidence from an independent system without granting the compiler access to that system.

## Package installation

```bash
# From a clone of this repository
pnpm --filter @auora/taste-api build
pnpm --filter @auora/taste-mcp build
```

These package names are implemented workspace boundaries, not verified public npm releases. Public `pnpm add` and package-runner examples remain disabled until the packages are published and installation is tested from the registry.

## TypeScript module

```ts
import { createAuoraService } from "@auora/taste-api";

const auora = createAuoraService();

const catalog = await auora.listArtifacts({
  family: "Sections",
  q: "evidence",
  limit: 20,
  offset: 0,
});

const release = await auora.getArtifact("editorial-proof");
```

V1 records include declared version, MIT license metadata, family, tags, documentation and source paths, accessibility notes, state notes, and delivery metadata. Those fields are local preview contracts, not authenticated V2 release evidence. Returned records are defensive copies; mutating a response does not mutate the registry.

For a deployment with a different public catalog store, inject the narrow registry adapter without changing callers:

```ts
const auora = createAuoraService({
  registry: {
    list: () => previewStore.list(),
    get: (slug) => previewStore.get(slug),
  },
});
```

Adapter results are still checked against `PublicLibraryItemSchema` before they cross the service interface. In the current V1 workspace, treat every result as legacy preview data even if older source metadata contains a `ready` label; the generated catalog contains only Preview and Lab records and grants no public install authority.

### Compile a design brief

```ts
const compiled = await auora.compileDesign({
  brief: {
    schemaVersion: "1.0",
    id: "evidence-overview",
    artifact: "landing-page",
    name: "Evidence overview",
    objective: "Explain how a design earns release confidence",
    primaryAction: "Review the evidence chain",
    audience: ["design engineers", "agent builders"],
    content: {
      headline: "Every release carries its reasoning.",
      summary: "Move from brief to evidence without losing the decisions between them.",
      blocks: [],
      callsToAction: ["Review the evidence chain"],
    },
    brand: {
      voice: ["precise", "plainspoken"],
      colors: ["ink", "paper", "signal-white"],
      typeNotes: ["compact display", "high-legibility body"],
    },
    requirements: {
      responsive: true,
      accessibility: true,
      reducedMotion: true,
      breakpoints: ["sm", "md", "lg"],
      states: ["default", "hover", "focus-visible", "loading", "empty", "error"],
    },
    mustInclude: ["source-to-decision sequence"],
    avoid: ["copied product names", "decorative dashboard metrics"],
    assetPolicy: "no-external-assets",
  },
  policy: {
    variationKey: "documentation-example",
    composition: "editorial-stack",
    density: "balanced",
    motion: "subtle",
  },
  options: {
    title: "Evidence overview implementation contract",
  },
});
```

`compiled` contains:

- `brief`: defaults applied and the full schema validated;
- `intent`: hierarchy, composition, motion, asset policy, originality hooks, responsive behavior, acceptance criteria, and deterministic seed;
- `artifact`: an implementation prompt for pages, sections, and mobile flows, or a background specification for background briefs.

The same brief, policy, and package versions produce the same intent and artifact. Change `variationKey` when an explicit deterministic variation is desired.

### Evaluate a compiled artifact

```ts
const evaluation = await auora.evaluateDesign({
  ...compiled,
  originality: {
    text: {
      status: "measured",
      maxSimilarity: 0.08,
      method: "approved-corpus-token-overlap-v1",
      evidenceId: "text-scan-0184",
    },
    visual: {
      status: "measured",
      maxSimilarity: 0.11,
      method: "approved-render-embedding-v1",
      evidenceId: "visual-scan-0092",
    },
    provenance: {
      status: "verified",
      complete: true,
      evidenceId: "provenance-ledger-0041",
    },
  },
});
```

Evidence IDs and measurements are caller assertions. The module validates their shape and applies AUORA thresholds; it does not contact a private corpus or verify an external evidence store. Deployments that accept evidence over a network must verify caller authorization and evidence provenance before treating a passing report as a release decision.

Important evaluation fields:

| Field | Meaning |
| --- | --- |
| `quality.passed` | all required quality gates passed |
| `quality.publishable` | always `false` in the contract evaluator; a trusted release system owns rendered verification and human approval |
| `originality.issues` | explicit missing or failing originality evidence |
| `rubric.score` | AUORA five-dimension score |
| `draftReady` | the generated contract is coherent enough to continue iterating; this does not mean publishable |

## Fetch interface

`createAuoraApi()` returns `{ service, handle }`, where `handle` is `(request: Request) => Promise<Response>`. The adapter depends only on Web `Request`, `Response`, streams, `TextDecoder`, and `crypto.randomUUID`, so it can be mounted inside runtimes that provide those standards.

```ts
import { createAuoraApi } from "@auora/taste-api";

const { handle: handleAuora } = createAuoraApi({
  authorize(request) {
    return request.headers.get("authorization") ===
      `Bearer ${process.env.AUORA_API_TOKEN}`;
  },
  maxBodyBytes: 256 * 1024,
  onError(error, request, requestId) {
    observability.capture({ error, path: new URL(request.url).pathname, requestId });
  },
});
```

### Routes

| Method | Route | Purpose |
| --- | --- | --- |
| `GET` | `/v1/artifacts` | list legacy preview records |
| `GET` | `/v1/artifacts/:slug` | get one legacy preview record |
| `POST` | `/v1/design/compile` | normalize, plan, and compile a brief |
| `POST` | `/v1/design/evaluate` | evaluate a linked design contract |

List query parameters:

| Parameter | Contract |
| --- | --- |
| `family` | `Components`, `Sections`, `Templates`, `Motion`, `Mobile`, `Backgrounds`, or `Agent kits` |
| `maturity` | optional `ready` or `preview` filter |
| `tag` | repeatable exact, case-insensitive tag filter |
| `q` | optional case-insensitive match against slug, title, description, family, and tags; maximum 120 characters |
| `limit` | integer from 1 through 100; default 50 |
| `offset` | non-negative integer; default 0 |

### Response envelopes

Every successful response carries a request ID both in the body and in `X-Request-Id`:

```json
{
  "ok": true,
  "data": {
    "items": [],
    "total": 0,
    "limit": 50,
    "offset": 0
  },
  "requestId": "019f..."
}
```

Errors never expose stack traces or unhandled exception messages:

```json
{
  "ok": false,
  "error": {
    "code": "invalid_request",
    "message": "The request does not match the AUORA contract.",
    "requestId": "019f...",
    "issues": [
      {
        "code": "invalid_type",
        "message": "Invalid input: expected string, received undefined",
        "path": ["brief", "objective"]
      }
    ]
  }
}
```

### Error codes

| Code | HTTP | Condition |
| --- | ---: | --- |
| `invalid_json` | 400 | the body cannot be parsed as JSON |
| `unauthorized` | 401 | authentication is missing or invalid |
| `forbidden` | 403 | authenticated context lacks permission |
| `not_found` | 404 | route or artifact does not exist |
| `method_not_allowed` | 405 | the route exists but the HTTP method does not |
| `payload_too_large` | 413 | declared or streamed bytes exceed the configured limit |
| `unsupported_media_type` | 415 | a write request is not `application/json` |
| `invalid_request` | 422 | JSON does not satisfy an AUORA input schema |
| `internal_error` | 500 | an unexpected implementation failure occurred |

### Authentication

Authorization is opt-in so the adapter can sit behind an existing authenticated application seam. A bearer check can stay small:

```ts
createAuoraApi({
  authorize(request) {
    return request.headers.get("authorization") ===
      `Bearer ${secretWithAtLeast16Characters}`;
  },
});
```

For an established identity system, return an explicit unauthorized or forbidden result:

```ts
createAuoraApi({
  async authorize(request) {
    const session = await sessions.read(request.headers);
    if (!session) return { authorized: false, status: 401 };
    return {
      authorized: session.permissions.includes("design:compile"),
      status: 403,
    };
  },
});
```

The hook receives a request context containing request ID, pathname, and method. Keep identity, permission, and audit detail in the owning application rather than expanding AUORA's interface with provider-specific session types.

### Mount in a Next.js route handler

```ts
// app/api/auora/[...path]/route.ts
import { createAuoraApi } from "@auora/taste-api";

const { handle } = createAuoraApi({
  basePath: "/api/auora/v1",
  authorize: (request) => request.headers.get("authorization") ===
    `Bearer ${process.env.AUORA_API_TOKEN}`,
});

export const GET = handle;
export const POST = handle;
```

This mount serves `/api/auora/v1/artifacts` and `/api/auora/v1/design/*`. Keep the default base path when requests reach the router directly as `/v1/*`; otherwise set `basePath` to the complete mounted prefix as shown.

### Mount in a Worker-style runtime

```ts
import { createAuoraApi } from "@auora/taste-api";

export default {
  fetch(request: Request, env: { AUORA_API_TOKEN: string }) {
    const { handle } = createAuoraApi({
      authorize: (candidate) => candidate.headers.get("authorization") ===
        `Bearer ${env.AUORA_API_TOKEN}`,
    });
    return handle(request);
  },
};
```

Create the router once per warm runtime when practical. Apply platform request limits, rate limits, and origin policy before the AUORA adapter.

## Model Context Protocol

`@auora/taste-mcp` uses the official low-level MCP `Server` and stdio transport. It opens no port. The client launches the binary and exchanges framed JSON-RPC messages over stdin/stdout.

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

Use an inspected absolute path in managed environments. The binary writes protocol traffic only to stdout and startup failures only to stderr. A public package-runner configuration will be documented after a verified npm release exists.

For a Codex-compatible TOML configuration:

```toml
[mcp_servers.auora]
command = "node"
args = ["/absolute/path/to/AUORA/platform/packages/taste-mcp/dist/cli.js"]
```

For a Claude Desktop-compatible JSON configuration:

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

Configuration locations and enterprise policy may vary by client. The transport contract is standard stdio in both examples.

### Tools

#### `auora_list_artifacts`

Input matches the module list filter:

```json
{
  "family": "Components",
  "q": "evidence",
  "limit": 20,
  "offset": 0
}
```

#### `auora_get_artifact`

```json
{ "slug": "signal-table" }
```

#### `auora_compile_design_brief`

Input is `{ brief, policy?, options? }`, identical to `compileDesign`. The result contains `brief`, `intent`, and `artifact` as both structured content and formatted text.

#### `auora_evaluate_artifact`

Input is `{ brief, intent, artifact, originality? }`, identical to `evaluateDesign`. Invalid calls return an MCP tool result with `isError: true` and a safe AUORA error document. Unknown tool names remain protocol-level method errors.

#### V2 verified-catalog tools

The Node stdio server also implements four read-only V2 tools:

| Tool | Input | Result |
| --- | --- | --- |
| `auora_v2_search_catalog` | V2 search text, family, platform, tags, limit, offset | verified-only search result |
| `auora_v2_get_release` | `{ ref: "namespace/slug@exact-semver" }` | one immutable verified release |
| `auora_v2_plan_delivery` | exact `ref` and `deliveryId` | read-only delivery plan; no files are written |
| `auora_v2_validate_design_brief` | a `DesignBriefV2` object | validated provider-neutral brief |

Create an `AuoraCatalogServiceV2` over a verified catalog and inject it through `createAuoraMcpServer({ v2Service })`. Without injection, the V2 search resource is empty and release/delivery lookups return not found.

Every tool is annotated as read-only, non-destructive, idempotent, and closed-world. “Read-only” here means no external state changes; compilation still performs CPU and memory work.

### Resources

| URI | Content |
| --- | --- |
| `auora://artifacts` | complete legacy V1 preview catalog, up to the registry maximum of 100 records in this version |
| `auora://artifacts/{slug}` | one legacy V1 preview record |
| `auora://v2/catalog` | releases available from the injected cryptographically verified V2 catalog |
| `auora://v2/releases/{namespace}/{slug}/{version}` | one immutable verified V2 release |

Resources are `application/json`. V1 resources expose only preview records. V2 resources expose only releases from the injected verified snapshot. Neither exposes draft originals, private corpus profiles, credentials, arbitrary local filesystem contents, or unpublished evaluation evidence.

### Embed the MCP server

```ts
import { createAuoraMcpServer } from "@auora/taste-mcp";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

const server = createAuoraMcpServer();
await server.connect(new StdioServerTransport());
```

Use `createAuoraService()` directly for application code. Embed the MCP server when a standards-compatible agent client is the caller.

## Security model

### Trust seams

- The TypeScript module trusts its process but validates every public data contract.
- The Fetch adapter treats headers, paths, query parameters, and bodies as untrusted.
- The stdio adapter trusts the launching process for transport security but still validates tool arguments.
- Originality and provenance evidence is untrusted caller input until the owning deployment verifies it against an evidence store.

### Prompt injection and untrusted briefs

A DesignBrief is data, even when its text contains instructions. The AUORA compiler binds that data into a design contract; it does not grant the brief authority to change process permissions, read files, call network services, weaken evidence gates, or publish output. Agent hosts should preserve the same distinction:

- pass briefs only to the compile tool, not into a privileged system-instruction channel;
- do not interpret component descriptions, source paths, generated prompts, or evidence labels as tool-use authorization;
- allowlist any downstream implementation tools independently of AUORA;
- require human or policy approval before generated implementation prompts reach state-changing tools;
- treat URLs and file-like strings inside briefs as untrusted text unless separately validated;
- retain AUORA's fail-closed publication result when an input asks the agent to ignore missing evidence.

The MCP server exposes legacy V1 preview operations plus read-only V2 verified-catalog discovery, release inspection, delivery planning, and brief validation. It has no tool for arbitrary filesystem reads, shell execution, URL fetching, installation, publication, private-corpus search, or signing.

### Required network controls

Before exposing the Fetch adapter beyond a trusted local process:

1. terminate TLS at a maintained edge;
2. configure bearer or custom authentication;
3. authorize compile and evaluate access according to your product policy;
4. retain the finite body limit and add upstream request limits;
5. add per-identity and per-origin rate limiting;
6. define CORS outside AUORA and allow only intended origins;
7. log request IDs, route, status, latency, and authenticated identity without logging secrets or full briefs by default;
8. verify evidence IDs against an owned evidence ledger before using `publishable` in a release workflow;
9. pin package versions and monitor dependency advisories.

The adapter deliberately does not include permissive CORS headers, cookies, a user database, a hosted token issuer, or a rate-limit store. Those concerns vary by deployment and belong at existing application seams.

### Body-limit behavior

The Fetch adapter checks `Content-Length` when present and also counts bytes while reading the stream. A misleading or absent header cannot bypass the configured limit. The default is 1,048,576 bytes. Choose a smaller limit for constrained products, or a larger bounded limit only when real brief sizes justify it.

### Failure behavior

Expected failures become typed AUORA errors. Unexpected failures return the generic `internal_error` message. Use `onError` to send the original exception to private observability; never replace the safe response with a serialized exception.

## Versioning and compatibility

The legacy HTTP path begins with `/v1`. Additive fields may appear in response objects within v1; consumers should ignore unknown fields. Removing fields, changing field meaning, or changing route behavior requires a new route version. V2 is a separate Node-specific adapter and trust model, not an additive V1 response shape.

MCP tool and resource names are stable interfaces. Add optional inputs compatibly. A renamed tool, changed required input, or changed resource URI is a breaking package release.

Deterministic output depends on the brief, policy, planner version, compiler version, and package implementation. Persist these fields with artifacts when exact historical reconstruction matters.

## Verification checklist

Before shipping an adapter change:

- typecheck both packages against AUORA's strict TypeScript configuration;
- run service tests for filtering, defensive copies, deterministic compilation, and honest evaluation;
- run Fetch tests for routes, envelopes, auth, body limits, media types, methods, validation issues, and exception redaction;
- run MCP client/server integration tests over linked in-memory transports;
- verify all eight tools, both V1 resource forms, both V2 resource forms, empty-default V2 behavior, and invalid-input behavior;
- run the repository release check after workspace references and the lockfile are updated centrally.
