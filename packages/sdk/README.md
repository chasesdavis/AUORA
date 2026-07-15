# `@auora/sdk`

Status: unpublished workspace package. Build and test it from this repository; no public npm availability is claimed.

```bash
pnpm --filter @auora/sdk build
pnpm --filter @auora/sdk test
```

## V1 local pipeline

The root export is the legacy high-level, provider-neutral pipeline. It composes the V1 brief, planner, compiler, declared-contract evaluator, and legacy preview registry without hiding intermediate contracts.

```ts
import { createAuoraSdk } from "@auora/sdk";

const auora = createAuoraSdk({
  policy: { density: "balanced", motion: "subtle" },
});

const result = auora.run(brief);
console.log(result.intent, result.artifact, result.evaluation);
```

The V1 evaluator reports declared-contract readiness. It does not authenticate rendered behavior, originality, provenance, or human approval. `quality.publishable` remains false.

## V2 types and signed catalogs

Provider-neutral V2 contracts are re-exported from the browser-safe types subpath:

```ts
import type {
  DesignBriefV2,
  DesignGraph,
  VerifiedReleaseManifestV2,
} from "@auora/sdk/v2";
```

Signed-catalog verification is Node-specific because it depends on `node:crypto`. Use either `@auora/sdk/v2-node` or its alias, `@auora/sdk/catalog-node`:

```ts
import { loadAuoraCatalogV2 } from "@auora/sdk/v2-node";

const catalog = await loadAuoraCatalogV2({
  generation,
  manifests,
  resolvePublicKey: (keyId) => trustedKeys.get(keyId),
});

const result = catalog.search({ text: "recovery" });
const release = catalog.resolve("auora/example@stable");
const delivery = catalog.planDelivery("auora/example@stable", "react-source");
```

Only a `VerifiedCatalogSnapshot` can populate this catalog. `createAuoraCatalogV2()` without one is valid but empty. No signed V2 generation or released V2 artifact currently ships in the workspace.
