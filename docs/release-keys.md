# Release-key procedure

This document defines the required boundary for future V2 signing. It does not create or authorize a production key.

## Key purposes

Use separate Ed25519 keys for release manifests and catalog generations. A key record has a stable key ID, purpose, activation time, retirement time when applicable, and public key. Unknown, retired-for-purpose, or wrong-purpose keys fail verification.

## Custody

- Generate and store private keys outside the repository and model context.
- Prefer hardware-backed or managed signing with audited human authentication.
- Never expose private key material to generators, evaluators, learning jobs, storefront builds, API/MCP processes, CI pull-request jobs, logs, or test fixtures.
- Tests generate ephemeral keys at runtime and discard them.

## Release ceremony

1. Build the candidate from a clean, pinned environment.
2. Derive every source and delivery digest from exact bytes.
3. Resolve every required evidence reference and verify its digest.
4. Record rights confirmation and authorized human approval against the manifest digest.
5. Sign the immutable release payload with a release-purpose key.
6. Assemble a generation containing only verified envelopes.
7. Verify the exact manifest set, sign the generation with a catalog-purpose key, and verify it again from public keys.
8. Exercise rollback to the prior signed generation before publication.

## Rotation and revocation

Publish a new public key record before activation. Overlap verification windows only when policy explicitly permits them. Key compromise requires immediate generation rollback, key revocation, audit of affected signatures, and new versions for rebuilt releases. Do not silently replace immutable manifests.
