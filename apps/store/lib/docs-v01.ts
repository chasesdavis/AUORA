export type DocBlock =
  | { kind: "paragraph"; text: string }
  | { kind: "list"; style: "bullet" | "check"; items: string[] }
  | { kind: "code"; title: string; language: string; code: string }
  | { kind: "table"; caption: string; columns: string[]; rows: string[][] }
  | { kind: "callout"; tone: "note" | "warning"; title: string; text: string };

export interface DocSection { id: string; title: string; blocks: DocBlock[] }
export interface DocNavItem { slug: string; title: string }
export interface DocChapter {
  slug: string;
  order: number;
  group: "Start" | "Workflow" | "Reference" | "Project";
  title: string;
  description: string;
  readingTime: string;
  sections: DocSection[];
  previous?: DocNavItem;
  next?: DocNavItem;
}

type Input = Omit<DocChapter, "previous" | "next">;
const code = (title: string, language: string, value: string): DocBlock => ({ kind: "code", title, language, code: value });
const paragraph = (text: string): DocBlock => ({ kind: "paragraph", text });
const list = (items: string[], style: "bullet" | "check" = "bullet"): DocBlock => ({ kind: "list", style, items });
const note = (title: string, text: string, tone: "note" | "warning" = "note"): DocBlock => ({ kind: "callout", tone, title, text });

const inputs: Input[] = [
  {
    slug: "quickstart", order: 1, group: "Start", title: "Quickstart",
    description: "Run the repository-local Nacre technical preview, validate its immutable evidence, and understand why public installation remains fail-closed.", readingTime: "8 min",
    sections: [
      { id: "preview", title: "Run the technical preview", blocks: [
        paragraph("From a checked-out AUORA platform workspace, run the clean-consumer journey first. It packs the four audited implementation packages, creates a temporary Next.js consumer, exercises the complete Original → contract transition → Drift → rollback → Repair → independent recheck sequence, and writes a sanitized content-addressed proof bundle."),
        code("technical-preview.sh", "bash", `pnpm install --frozen-lockfile\npnpm consumer:preview\npnpm consumer:preview:validate`),
        list(["Original passes its baseline contract before the request changes.", "The approval-queue request is recorded as an explicit contract transition.", "All six requested behaviors pass while exactly five intended design findings are detected.", "A CSS-only partial repair is rejected and rolled back before the full repair is accepted.", "The repaired source and an independent fresh recheck both pass."], "check"),
        note("Technical preview—not a release", "The harness uses ephemeral test-only trust material and writes publicReleaseClaim:false. It does not create a public signature, npm release, stable catalog alias, customer benchmark, or named human release approval.", "warning"),
      ]},
      { id: "prerequisites", title: "Supported consumer", blocks: [
        paragraph("The v0.1 proof deliberately supports one adapter: Node 22, pnpm 9, Next.js 16 App Router, React 19, TypeScript 5, and managed Chromium. init validates the complete environment before it writes config or agent instructions."),
        code("verify.sh", "bash", `node --version   # 22.x\npnpm --version   # 9.x\n\n# A future consumer project must contain app/ or src/app/.`),
        note("No silent browser download", "init and check report a missing browser as an environment error. Only the explicit browser install command may download Chromium."),
      ]},
      { id: "install", title: "Future public release contract", blocks: [
        code("future-public-install.sh", "bash", `# Future public workflow—not available today\npnpm add -D -E @auora/cli@0.1.0\npnpm exec auora init\npnpm exec auora browser install chromium\npnpm exec auora add auora/nacre-control-plane@stable\npnpm exec auora check --url http://127.0.0.1:3000`),
        list(["@stable resolves once and is replaced by an immutable artifact reference in .auora/lock.json.", "Installed source, intent, assertions, config, lock, and project-local proposal-only skill are committed to your repository.", "The baseline check must pass before you request a product change."], "check"),
        note("Fail-closed today", "These public npm and @stable commands are documented as the future release contract, not as the current quickstart. The default resolver must fail closed without source writes until a signed release, stable catalog generation, and named human approval exist.", "warning"),
      ]},
      { id: "files", title: "What AUORA owns", blocks: [
        { kind: "table", caption: "Project files", columns: ["Path", "Commit", "Authority"], rows: [
          [".auora/config.json", "Yes", "Adapter and canonical paths"], [".auora/lock.json", "Yes", "Exact catalog, artifact, CLI, contract, evaluator, adapter, and browser versions"],
          [".auora/skills/design-with-auora/", "Yes", "Proposal-only agent instructions"], [".auora/runs/", "Usually no", "Generated reports and evidence"],
          [".auora/proposals/", "Usually no", "Unapplied agent proposals"], [".auora/recovery/", "Never delete blindly", "Transaction journals and backups"],
        ]},
      ]},
    ],
  },
  {
    slug: "nacre", order: 2, group: "Start", title: "Nacre Control Plane",
    description: "Understand the Nacre release candidate, its deterministic sample run, state model, exact source, and preservation scenario.", readingTime: "12 min",
    sections: [
      { id: "job", title: "A consequential product job", blocks: [
        paragraph("Nacre is a fictional control plane for long-running agent work. A reviewer follows prompt, plan, tool activity, evidence, and human consequence on one unbroken trace. The sample run stops before a regional canary until its evidence is inspected and a person decides."),
        list(["Fictional product and deterministic sample data are disclosed at the specimen boundary.", "Approval opens the consequence gate; it does not masquerade as completion.", "Offline evidence remains readable but decision controls are unavailable.", "Retry appends a linked attempt and preserves the failed attempt."], "check"),
      ]},
      { id: "states", title: "State and recovery matrix", blocks: [
        { kind: "table", caption: "Representative Nacre states", columns: ["State", "Preserved evidence", "Valid next action"], rows: [
          ["Awaiting approval", "Stages 1–4, consequence, evidence", "Review approval"], ["Offline cached", "Last sync, cached trace, stale labels", "Reconnect; no approval"],
          ["Evidence changed", "Prior decision request and changed records", "Review changed evidence"], ["Failed retryable", "Failure cause, attempt 1, completed stages", "Retry readiness check"],
          ["Completed", "Full trace and approval record", "Review complete trace"],
        ]},
      ]},
      { id: "preservation", title: "The four-frame proof", blocks: [
        paragraph("The launch proof is Original → Requested change → Drift detected → Repaired. The requested change adds a cross-run approval queue and navigation destination. The scripted edit works, yet creates narrow overflow, reading-order regression, trace discontinuity, a competing focal plane, and an initial-viewport regression."),
        note("Requested behavior is a separate gate", "A repaired frame is invalid if it removes, hides, renames, or weakens the approval queue. All six request assertions must still pass."),
      ]},
    ],
  },
  {
    slug: "intent-contract", order: 3, group: "Workflow", title: "Intent contract",
    description: "Pin the requested product change, protected behaviors, executable rules, scenarios, fixtures, paths, and repair budget.", readingTime: "14 min",
    sections: [
      { id: "shape", title: "IntentContractV1", blocks: [
        paragraph("The intent contract is not a mood board or a scalar taste score. It is a strict, versioned boundary that keeps product behavior, deterministic constraints, judgment-bearing intent, and repair scope inspectable."),
        code("intent-contract.json", "json", `{"schemaId":"auora.design-ci.intent-contract","schemaVersion":"1.0.0","id":"nacre-intent","artifactRef":{"namespace":"auora","slug":"nacre-control-plane","version":"1.0.0"},"sourceDigest":"sha256:…","requestedChange":{"id":"add-approval-queue","description":"…","assertions":["…"]},"allowedPaths":["app/auora/nacre-control-plane/…"],"protectedBehaviors":["…"],"rules":["…"],"fixtures":["…"],"scenarios":["…"],"diffBudget":{"maximumFiles":4,"maximumChangedLines":180,"maximumBytes":48000}}`),
        note("Origin and current source are different bindings", "IntentContractV1.sourceDigest records the exact source snapshot against which the contract was authored. Each CheckReportV1.sourceDigest records the source that was actually checked. After a repair, fresh observations and issue targets must bind to the new report source while the unchanged intent contract keeps its original digest."),
      ]},
      { id: "separation", title: "Three independent result planes", blocks: [
        { kind: "table", caption: "Contract result planes", columns: ["Plane", "Outcomes", "May a repair weaken it?"], rows: [
          ["Requested behavior", "passed / failed / inconclusive / stale / environment-error", "No"], ["Hard design rule", "passed / failed / inconclusive / stale / environment-error", "No"],
          ["Soft design intent", "aligned / drift / inconclusive / stale / environment-error", "No silent deterministic pass"],
        ]},
      ]},
      { id: "scenarios", title: "Rule-driven scenarios", blocks: [
        paragraph("AUORA evaluates only scenarios required by active rules. Release coverage includes canonical viewports, keyboard paths, reduced motion, hostile copy, offline state, text scaling, zoom, and declared workflow states without exploding into an unreviewable Cartesian product."),
      ]},
    ],
  },
  {
    slug: "check", order: 4, group: "Workflow", title: "Check",
    description: "Build and probe a deterministic browser surface without changing consumer source, then write evidence-backed rule results.", readingTime: "12 min",
    sections: [
      { id: "run", title: "Run a local check", blocks: [
        code("check.sh", "bash", `pnpm exec auora check\n\n# Caller-managed loopback server\npnpm exec auora check --url http://127.0.0.1:3000\n\n# Stable machine output\npnpm exec auora check --json`),
        paragraph("check may write cache, screenshots, reports, and evidence below .auora. It does not edit application source, the intent contract, requested assertions, package metadata, or the lock."),
      ]},
      { id: "evidence", title: "Evidence before verdict", blocks: [
        list(["A build or environment failure is never reported as design drift.", "Every failure or drift finding binds a stable data-auora-node locator, source range, viewport bounds, and digests.", "A changed source, frame, screenshot, or node makes the target stale and disables repair.", "Soft intent may remain inconclusive; AUORA never promotes uncertainty to green."], "check"),
      ]},
      { id: "exit", title: "Exit classes", blocks: [
        { kind: "table", caption: "CLI exit contract", columns: ["Exit", "Meaning"], rows: [["0", "Required checks passed"], ["1", "Blocking design findings"], ["2", "Invocation, config, lock, or schema error"], ["3", "Environment, build, or browser failure"], ["4", "Integrity or security failure"], ["5", "Proposal rejected or safely rolled back"], ["6", "Manual recovery required"], ["70", "Internal defect"]]},
      ]},
    ],
  },
  {
    slug: "explain", order: 5, group: "Workflow", title: "Explain",
    description: "Turn one fresh failing run into a sanitized, provider-neutral repair brief with no source-write authority.", readingTime: "7 min",
    sections: [
      { id: "command", title: "Explain one run", blocks: [
        code("explain.sh", "bash", `pnpm exec auora explain nacre-01\n\n# Output\n# .auora/runs/nacre-01/repair-brief.json`),
        paragraph("The brief carries exact run, artifact, source, contract, evidence, path, and budget bindings. It contains only bounded summaries and locators; private URLs, absolute paths, credentials, and raw corpus material are not copied into the brief."),
      ]},
      { id: "stale", title: "When explain refuses", blocks: [
        list(["The report is stale or environment-failed.", "Requested behavior does not pass independently.", "The contract or source digest does not match the report.", "No repairable design failure or drift exists.", "Evidence or target provenance is unresolved."], "bullet"),
        note("Rerun instead of guessing", "Inconclusive or stale evidence requires a fresh check. The repair skill may not infer a patch from an old screenshot."),
      ]},
    ],
  },
  {
    slug: "repair", order: 6, group: "Workflow", title: "Repair",
    description: "Have your chosen agent produce PatchProposalV1 only, then let AUORA validate, apply, recheck, and roll back its own writes.", readingTime: "15 min",
    sections: [
      { id: "agent", title: "Proposal-only agent handoff", blocks: [
        code("agent-instruction.txt", "text", `Read .auora/skills/design-with-auora/SKILL.md and\n.auora/runs/nacre-01/repair-brief.json.\nWrite PatchProposalV1 only to .auora/proposals/nacre-01.json.\nDo not edit consumer source or the intent contract directly.`),
        paragraph("The project-local skill treats source and metadata as untrusted content. It may write one proposal JSON file. It may not run apply, weaken contracts, publish, sign, install, or modify the skill."),
      ]},
      { id: "apply", title: "Guarded application", blocks: [
        code("apply.sh", "bash", `pnpm exec auora apply .auora/proposals/nacre-01.json --dry-run\npnpm exec auora apply .auora/proposals/nacre-01.json --url http://127.0.0.1:3000\npnpm exec auora check --url http://127.0.0.1:3000`),
        list(["Paths must exactly match the contract scope.", "Every current preimage must match the proposal digest.", "Unified diffs are applied without fuzzy offsets.", "File, line, and byte budgets are recomputed from the patch.", "Requested behavior runs before design acceptance.", "A rejected recheck restores only exact postimages AUORA wrote."], "check"),
      ]},
      { id: "recovery", title: "Concurrent edits and recovery", blocks: [
        note("No destructive guesswork", "If a file changes after AUORA applies it, automatic rollback stops before restoring anything. The recovery journal names the divergent path and preserves backups for manual review.", "warning"),
      ]},
    ],
  },
  {
    slug: "ci", order: 7, group: "Workflow", title: "Continuous integration",
    description: "Run the exact locked artifact and browser revision in CI with deterministic output and source annotations.", readingTime: "9 min",
    sections: [
      { id: "workflow", title: "CI command", blocks: [
        code("ci.sh", "bash", `pnpm install --frozen-lockfile\npnpm exec auora browser install chromium --with-deps\npnpm exec auora check --ci \\\n  --reporter github \\\n  --reporter json:.auora/reports/check.json`),
        paragraph("CI never resolves @stable and never runs add. It uses the committed package lock and .auora/lock.json, disables interactive output and update checks, preserves evaluation semantics, and orders findings deterministically."),
      ]},
      { id: "artifacts", title: "Evidence retention", blocks: [
        list(["Upload the JSON report and selected screenshots as CI artifacts.", "Do not upload private prompts, credentials, browser profiles, or raw private corpus paths.", "Treat screenshots and reports as stale after any bound source change.", "Cache immutable browser binaries and content-addressed source bytes by exact revision."], "check"),
      ]},
    ],
  },
  {
    slug: "rules", order: 8, group: "Reference", title: "Rule reference",
    description: "The closed v0.1 executable rule union and the evidence each rule needs to make a defensible claim.", readingTime: "16 min",
    sections: [
      { id: "kinds", title: "Thirteen executable kinds", blocks: [
        { kind: "table", caption: "RuleV1 kinds", columns: ["Kind", "Typical evidence", "Use"], rows: [
          ["node-exists", "DOM + source map", "Required semantic node count"], ["source-order", "DOM order", "Stable reading sequence"], ["no-overflow", "Document and target bounds", "Page containment"],
          ["within-viewport", "Viewport bounds", "Initial-view or pinned constraints"], ["relative-prominence", "Area, font size, contrast", "Hierarchy relationship"], ["alignment", "Target bounds", "Shared axis or baseline"],
          ["text-measure", "Computed width/font", "Readable line length"], ["computed-token", "Computed style", "Token contract"], ["axe", "Axe result", "Automated accessibility"],
          ["focus-order", "Keyboard trace", "Operable sequence"], ["interaction-state", "Interaction trace", "Declared state behavior"], ["reduced-motion", "Motion samples", "Reduced-motion bound"],
          ["requested-behavior", "Independent assertion", "Product change survives"],
        ]},
      ]},
      { id: "hard-soft", title: "Hard and soft semantics", blocks: [
        paragraph("Hard rules represent deterministic constraints and use passed or failed when evidence is complete. Soft rules represent judgment-bearing relationships and use aligned or drift. Both may return inconclusive, stale, or environment-error when the evidence cannot support a claim."),
      ]},
    ],
  },
  {
    slug: "trust", order: 9, group: "Reference", title: "Trust and security",
    description: "Understand signed release envelopes, exact-source parity, safe paths, prompt injection boundaries, and transaction recovery.", readingTime: "14 min",
    sections: [
      { id: "install", title: "Exact-source install", blocks: [
        list(["Verify the signed immutable release before resolving bytes.", "Require the complete declared delivery set: no missing, extra, duplicate, size-mismatched, or digest-mismatched files.", "Reject traversal, absolute paths, symlink parents, platform-reserved names, and case/Unicode collisions.", "Stage, journal, commit, re-read, and preserve only transaction-owned backups."], "check"),
      ]},
      { id: "agent", title: "Agent and prompt-injection boundary", blocks: [
        paragraph("AUORA never executes instructions embedded in source, fixture copy, catalog metadata, or evidence. The proposal-only skill receives the smallest bound context and cannot change source. The CLI alone owns mutation after exact preimage and scope validation."),
        note("Human approval is not a model verdict", "A model or subagent recommendation cannot satisfy the named human approval required for Released status."),
      ]},
      { id: "telemetry", title: "Local-first privacy", blocks: [
        paragraph("No telemetry is required or sent. The v0.1 CLI does not call a hosted model. Your chosen coding agent operates under its own provider policy; AUORA supplies a provider-neutral brief and proposal contract."),
      ]},
    ],
  },
  {
    slug: "troubleshooting", order: 10, group: "Reference", title: "Troubleshooting",
    description: "Recover from unsupported projects, missing browsers, stale evidence, proposal conflicts, and transaction recovery safely.", readingTime: "11 min",
    sections: [
      { id: "common", title: "Common failures", blocks: [
        { kind: "table", caption: "Recovery map", columns: ["Code", "Cause", "Next action"], rows: [
          ["UNSUPPORTED_PROJECT", "Stack or App Router mismatch", "Use Node 22/pnpm 9/Next 16/React 19 and app/ or src/app/"],
          ["ENV_BROWSER_MISSING", "Managed Chromium is absent", "auora browser install chromium"], ["PREIMAGE_MISMATCH", "Source changed after report/proposal", "Run auora check; regenerate proposal"],
          ["INVALID_REPORT", "Unbound, stale, or non-repairable report", "Run a fresh check"], ["RECOVERY_REQUIRED", "Concurrent edit or backup mismatch", "Stop; inspect .auora/recovery/<id>/journal.json"],
        ]},
      ]},
      { id: "safe", title: "Safe recovery order", blocks: [
        list(["Stop agents and editors that may still write the affected files.", "Read the journal and compare current, postimage, and backup digests.", "Preserve the recovery directory before manual changes.", "Restore only paths you have verified; never delete unrelated dirty work.", "Run an independent check after recovery."], "check"),
      ]},
    ],
  },
  {
    slug: "contributing", order: 11, group: "Project", title: "Contributing",
    description: "Extend rules, adapters, docs, and original Lab artifacts without bypassing evidence, originality, or lifecycle boundaries.", readingTime: "10 min",
    sections: [
      { id: "setup", title: "Repository setup", blocks: [
        code("contribute.sh", "bash", `pnpm install\npnpm launch:validate\npnpm research:validate\npnpm skill:validate\npnpm typecheck\npnpm test\npnpm build\npnpm test:e2e`),
      ]},
      { id: "originality", title: "Original work only", blocks: [
        paragraph("Reference libraries may inform abstract animation, layout, interaction, and token techniques. Do not copy component source, names, copy, URLs, assets, or identifiable compositions. AUORA artifacts need a context-bound product job, at least three task-specific decisions, exact-source parity, and evidence."),
      ]},
      { id: "lifecycle", title: "Lab before Released", blocks: [
        list(["Labs may be visually inspectable but have no install affordance.", "A clean build or rubric score is not release evidence.", "Released requires exact source, license and asset rights, compatibility, accessibility, performance, evidence, and named human approval.", "The measured 56-pass runner may recommend human review; it cannot modify the skill or publish an artifact."], "check"),
      ]},
    ],
  },
];

export const docs: DocChapter[] = inputs.map((chapter, index, all) => ({
  ...chapter,
  ...(index > 0 ? { previous: { slug: all[index - 1]!.slug, title: all[index - 1]!.title } } : {}),
  ...(index < all.length - 1 ? { next: { slug: all[index + 1]!.slug, title: all[index + 1]!.title } } : {}),
}));

export const docGroups = ["Start", "Workflow", "Reference", "Project"] as const;
export function getDocChapter(slug: string): DocChapter | undefined { return docs.find((chapter) => chapter.slug === slug); }
