# `@auora/taste-api`

Status: unpublished workspace package. It supplies embeddable Fetch handlers; AUORA does not currently operate a hosted API.

```bash
pnpm --filter @auora/taste-api build
pnpm --filter @auora/taste-api test
```

## V1 legacy preview API

The root export exposes the V1 registry and deterministic design pipeline through a typed service and Web-standard Fetch adapter.

```ts
import { createAuoraService } from "@auora/taste-api";

const auora = createAuoraService();
const { items, total } = await auora.listArtifacts({
  family: "Components",
  q: "evidence",
});

const compiled = await auora.compileDesign({
  brief: {
    id: "release-page",
    artifact: "landing-page",
    name: "Release page",
    objective: "Explain what evidence is still required",
    audience: ["design engineers"],
    content: { blocks: [], callsToAction: [] },
  },
});

const evaluation = await auora.evaluateDesign(compiled);
console.log({ total, items, evaluation });
```

The V1 catalog contains local Preview/Lab records and has zero public installs. V1 evaluation checks declared contracts and interprets caller-supplied evidence shapes; it does not authenticate evidence or grant publication authority.

```ts
import { createAuoraApi } from "@auora/taste-api";

const { handle } = createAuoraApi({
  authorize(request) {
    return request.headers.get("authorization") ===
      `Bearer ${process.env.AUORA_API_TOKEN}`;
  },
  maxBodyBytes: 256 * 1024,
});
```

Implemented V1 routes:

- `GET /v1/artifacts`
- `GET /v1/artifacts/:slug`
- `POST /v1/design/compile`
- `POST /v1/design/evaluate`

The storefront currently mounts this V1 handler at `/api/v1/*`.

## V2 verified catalog API

The V2 adapter is Node-specific because it consumes the signature-verifying V2 catalog and release digests:

```ts
import { createAuoraCatalogApiV2 } from "@auora/taste-api/catalog-node";

const { handle } = createAuoraCatalogApiV2({ catalog });
```

Implemented canonical routes:

- `GET /v2/catalog`
- `GET /v2/catalog/search`
- `GET /v2/releases/:namespace/:slug/:version`
- `GET /v2/releases/:namespace/:slug/:version/deliveries`
- `GET /v2/artifacts/:namespace/:slug?channel=stable|preview`
- `POST /v2/design/validate`

The V2 router is not mounted by the storefront. Its default catalog is empty, and no signed V2 generation currently ships. A host must load a cryptographically verified catalog and mount the handler itself.

Both routers return `{ ok: true, data, requestId }` on success and safe typed error envelopes on failure. Before network exposure, add authorization, TLS, rate limiting, origin policy, request logging, and owned evidence verification at the deployment boundary.
