# @auora/taste-react

Status: unpublished V1 workspace adapter. Its deterministic attributes are implementation behavior, not rendered accessibility or release evidence.

React 19 bindings for applying a validated AUORA `DesignIntent` to a DOM subtree. The
adapter emits CSS custom properties and semantic data attributes; it does not require
Tailwind, a context provider, a browser runtime, or a styling library.

## Install

```sh
pnpm --filter @auora/taste-react build
```

This command builds the adapter from the AUORA workspace. `@auora/taste-react` is not currently presented as an available public npm release.

`react` is a peer dependency and must be version 19 or newer within the React 19 major.

## Use

Validate untrusted input with `@auora/taste-core`, then pass the result to the adapter:

```tsx
import { parseDesignIntent } from "@auora/taste-core";
import { TasteScope } from "@auora/taste-react";

const intent = parseDesignIntent(input);

export function Page() {
  return (
    <TasteScope as="main" intent={intent} className="product-page">
      <h1>Design intent is now available to this subtree.</h1>
    </TasteScope>
  );
}
```

`TasteScope` defaults to a `div`. Its `as` prop accepts intrinsic elements and carries
the matching React DOM props and ref type. Consumer styles are merged after generated
variables, so an explicit style can override a token for a local exception. Semantic
`data-taste-*` attributes always reflect the supplied intent.

## Helpers

The public conversion helpers are deterministic and return frozen objects:

```ts
import {
  designIntentToCssVariables,
  designIntentToDataAttributes,
  designIntentToScopeAttributes,
} from "@auora/taste-react";

const variables = designIntentToCssVariables(intent);
const data = designIntentToDataAttributes(intent);
const scope = designIntentToScopeAttributes(intent);
```

Color variables include stable semantic aliases (`--taste-color-primary`,
`--taste-color-secondary`, and `--taste-color-accent`) and every palette entry as a
one-indexed variable such as `--taste-color-1`. Typography, type scale, layout, and the
maximum planned motion duration are also exposed. Data attributes describe the intent
id, artifact, composition, density, motion strategy, and reduced-motion strategy.

The helpers accept the output `DesignIntent` type. They intentionally do not validate
at render time; use `parseDesignIntent` at the boundary where untrusted data enters an
application.
