# AUORA governance

AUORA is currently maintainer-led while the open contracts and first verified release are being proven.

## Roles

- **Contributors** propose code, documentation, and candidate artifacts.
- **Reviewers** assess contracts, implementation, accessibility, originality boundaries, and evidence integrity.
- **Maintainers** merge changes, define compatibility policy, and manage repository releases.
- **Release approvers** are explicitly authorized humans who may approve an exact digest for signing. This role is separate from generation and evaluation.
- **Key custodians** operate signing keys outside the repository and automation logs.

One person may hold multiple human roles, but software authority remains separated: a generator or learning run cannot acquire reviewer, approver, or key-custodian powers.

## Decisions

Routine changes use reviewed pull requests. Contract-breaking changes require a written migration note and versioned interface. Release-policy, key-rotation, trademark, licensing, and governance changes require maintainer approval and a public decision record.

## Artifact status

Candidate, Lab, Preview, verified release, and yanked release are distinct states. Popularity, a passing build, an evaluator score, or a merged pull request cannot promote an artifact. Verified release requires the V2 evidence and signature protocol.

## Future evolution

After the first stable release and an active contributor base, governance may move to multiple maintainers, documented voting thresholds, and a published trademark policy. Until then, roadmap statements are intentions rather than promises.
