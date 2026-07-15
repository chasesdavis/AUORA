# Security policy

AUORA is pre-release software. No public package, hosted API, MCP service, or verified artifact release is currently claimed.

## Reporting

Do not open a public issue for credential exposure, signature bypass, path traversal, arbitrary file writes, private-corpus leakage, or dependency compromise. Send a private report to the security contact configured by the repository owner before public launch. Until that contact exists, keep the report local and contact the owner through a private channel.

Include the affected package and version, minimal public reproduction, impact, and any proposed mitigation. Do not include private prompt or media material.

## Security boundaries

- Generators, evaluators, the learning loop, API, MCP, and CLI cannot sign or publish releases.
- Private keys must never enter repository files, environment examples, logs, fixtures, browser storage, or model context.
- Public V2 discovery requires a cryptographically verified catalog snapshot.
- Delivery planning is read-only. A future installer must reverify digests, reject traversal and symlinks, detect collisions, and support dry-run and rollback.
- Private corpus material is unavailable to public packages and protocol surfaces.

## Supported versions

Until the first tagged release, only the current default branch receives security fixes. This statement will be replaced with a version support table before public package distribution.
