import type { ArtifactFamily } from "@auora/catalog-contracts";

export type CandidateEvidenceStatus = "not-run" | "failed" | "passed";

export interface DraftArtifactCandidate {
  id: string;
  title: string;
  family: ArtifactFamily;
  platform: "react" | "css" | "json";
  status: "candidate";
  version: "0.0.0-draft";
  description: string;
  entryPath: string;
  fixturePath: string;
  parameterPath: string;
  presetIds: readonly [string, string, string];
  techniqueFamilies: readonly [string, string, ...string[]];
  taskSpecificDecisions: readonly [string, string, string, ...string[]];
  evidence: {
    textOriginality: CandidateEvidenceStatus;
    visualOriginality: CandidateEvidenceStatus;
    accessibility: CandidateEvidenceStatus;
    performance: CandidateEvidenceStatus;
    provenance: CandidateEvidenceStatus;
    humanApproval: CandidateEvidenceStatus;
  };
  publishable: false;
}

const noEvidence: DraftArtifactCandidate["evidence"] = {
  textOriginality: "not-run",
  visualOriginality: "not-run",
  accessibility: "not-run",
  performance: "not-run",
  provenance: "not-run",
  humanApproval: "not-run",
};

export const proofEightCandidates = [
  {
    id: "signal-button",
    title: "Signal Button",
    family: "components",
    platform: "react",
    status: "candidate",
    version: "0.0.0-draft",
    description: "An action control that keeps intent, progress, and completion legible without changing its accessible name.",
    entryPath: "components/signal-button/source.tsx",
    fixturePath: "components/signal-button/fixture.ts",
    parameterPath: "components/signal-button/parameters.ts",
    presetIds: ["quiet", "processing", "confirmed"],
    techniqueFamilies: ["boundary-signal", "evidence-relay"],
    taskSpecificDecisions: [
      "A fixed witness rail preserves the button width while state copy changes.",
      "Completion is written in text and reinforced by a bounded edge trace.",
      "Pending state blocks duplicate activation without replacing the primary label.",
    ],
    evidence: noEvidence,
    publishable: false,
  },
  {
    id: "proofline-hero",
    title: "Proofline Hero",
    family: "sections",
    platform: "react",
    status: "candidate",
    version: "0.0.0-draft",
    description: "An editorial opening section that binds its product promise to a compact evidence ledger.",
    entryPath: "sections/proofline-hero/source.tsx",
    fixturePath: "sections/proofline-hero/fixture.ts",
    parameterPath: "sections/proofline-hero/parameters.ts",
    presetIds: ["release", "infrastructure", "research"],
    techniqueFamilies: ["boundary-signal", "evidence-relay"],
    taskSpecificDecisions: [
      "The proof ledger shares the first viewport with the product promise instead of appearing as detached social proof.",
      "The primary action remains inside a protected reading zone while evidence occupies the opposing edge.",
      "A single boundary trace and evidence witness provide the only ambient motion.",
    ],
    evidence: noEvidence,
    publishable: false,
  },
  {
    id: "state-morph",
    title: "State Morph",
    family: "motion",
    platform: "react",
    status: "candidate",
    version: "0.0.0-draft",
    description: "A controlled state surface that preserves context and recovery checkpoints across transitions.",
    entryPath: "motion/state-morph/source.tsx",
    fixturePath: "motion/state-morph/fixture.ts",
    parameterPath: "motion/state-morph/parameters.ts",
    presetIds: ["active-handoff", "verified-handoff", "preserved-recovery"],
    techniqueFamilies: ["context-handoff", "recovery-memory"],
    taskSpecificDecisions: [
      "Persistent context and checkpoint regions never leave the DOM during a state transition.",
      "The handoff witness changes position and geometry while live text states the same change explicitly.",
      "Failure copy names the stable resume point instead of replacing the workflow with a generic error.",
    ],
    evidence: noEvidence,
    publishable: false,
  },
  {
    id: "offline-resume",
    title: "Offline Resume",
    family: "mobile",
    platform: "react",
    status: "candidate",
    version: "0.0.0-draft",
    description: "A mobile recovery flow that preserves local upload progress across connectivity failures.",
    entryPath: "mobile/offline-resume/source.tsx",
    fixturePath: "mobile/offline-resume/fixture.ts",
    parameterPath: "mobile/offline-resume/parameters.ts",
    presetIds: ["field-interruption", "retry-required", "verified-sync"],
    techniqueFamilies: ["recovery-memory", "evidence-relay"],
    taskSpecificDecisions: [
      "The retained local checkpoint remains visible in every network state.",
      "Connection and workspace recovery are presented as separate semantic checkpoints.",
      "Retry never discards progress and names exactly where the next attempt resumes.",
    ],
    evidence: noEvidence,
    publishable: false,
  },
  {
    id: "quiet-field",
    title: "Quiet Field",
    family: "backgrounds",
    platform: "css",
    status: "candidate",
    version: "0.0.0-draft",
    description: "A layered CSS contrast field that evacuates detail from the declared reading zone.",
    entryPath: "backgrounds/quiet-field/styles.css",
    fixturePath: "backgrounds/quiet-field/fixture.ts",
    parameterPath: "backgrounds/quiet-field/parameters.ts",
    presetIds: ["left-reading", "center-reading", "right-reading"],
    techniqueFamilies: ["quiet-field", "depth-ledger"],
    taskSpecificDecisions: [
      "Texture density falls away inside the selected reading zone.",
      "A ruled depth ledger remains visible only near the outer boundary.",
      "Reduced motion removes drift while retaining the same luminance map.",
    ],
    evidence: noEvidence,
    publishable: false,
  },
  {
    id: "developer-launch",
    title: "Developer Launch",
    family: "templates",
    platform: "react",
    status: "candidate",
    version: "0.0.0-draft",
    description: "An editorial developer-product template that carries typed intent into install proof, capability handoffs, compatibility evidence, and documentation.",
    entryPath: "templates/developer-launch/source.tsx",
    fixturePath: "templates/developer-launch/fixture.ts",
    parameterPath: "templates/developer-launch/parameters.ts",
    presetIds: ["balanced-proof", "editorial-protocol", "compact-evidence"],
    techniqueFamilies: ["context-handoff", "depth-ledger"],
    taskSpecificDecisions: [
      "Install and source proof occupy the opening viewport instead of appearing as a detached documentation card.",
      "The capability sequence names the artifact handed from each decision to the next stage.",
      "Compatibility is expressed as an inspectable evidence ledger without fabricated adoption or performance claims.",
    ],
    evidence: noEvidence,
    publishable: false,
  },
  {
    id: "brief-synthesis",
    title: "Brief Synthesis",
    family: "agent-kits",
    platform: "json",
    status: "candidate",
    version: "0.0.0-draft",
    description: "A provider-neutral agent kit that converts bounded requests into nine explicit intent planes, assumptions, unknowns, and evidence obligations.",
    entryPath: "agent-kits/brief-synthesis/contract.json",
    fixturePath: "agent-kits/brief-synthesis/fixture.ts",
    parameterPath: "agent-kits/brief-synthesis/parameters.ts",
    presetIds: ["landing-brief", "section-brief", "mobile-brief"],
    techniqueFamilies: ["intent-planes", "private-corpus-boundary"],
    taskSpecificDecisions: [
      "The kit emits a closed normalized contract rather than code or publication-ready output.",
      "Every assumption and blocking unknown is represented explicitly before visual generation begins.",
      "Repair is capped at three passes and changes only the weakest unresolved field per pass.",
    ],
    evidence: noEvidence,
    publishable: false,
  },
  {
    id: "product-launch",
    title: "Product Launch",
    family: "collections",
    platform: "json",
    status: "candidate",
    version: "0.0.0-draft",
    description: "A semantic launch-page collection that binds promise, proof, mechanism, recovery, and commitment through one responsive reading order.",
    entryPath: "collections/product-launch/collection.json",
    fixturePath: "collections/product-launch/fixture.ts",
    parameterPath: "collections/product-launch/parameters.ts",
    presetIds: ["developer-tool", "ai-workspace", "mobile-product"],
    techniqueFamilies: ["boundary-signal", "evidence-relay", "context-handoff", "recovery-memory"],
    taskSpecificDecisions: [
      "Proof immediately follows the opening promise so the headline never stands without an evidence obligation.",
      "Recovery is a first-class persuasion region connected to the mechanism rather than hidden in support copy.",
      "Narrow, medium, and wide viewports preserve one semantic and keyboard order while visual placement changes.",
      "The closing action repeats the opening verb and retains the last verified context.",
    ],
    evidence: noEvidence,
    publishable: false,
  },
] as const satisfies readonly DraftArtifactCandidate[];

export const candidateBatchTwo = [
  {
    id: "continuity-dock",
    title: "Continuity Dock",
    family: "components",
    platform: "react",
    status: "candidate",
    version: "0.0.0-draft",
    description: "An asynchronous task surface that keeps progress, failures, and recovery actions attached to their originating workspace.",
    entryPath: "components/continuity-dock/source.tsx",
    fixturePath: "components/continuity-dock/fixture.ts",
    parameterPath: "components/continuity-dock/parameters.ts",
    presetIds: ["active-work", "compact-return", "minimized"],
    techniqueFamilies: ["context-handoff", "recovery-memory", "evidence-relay"],
    taskSpecificDecisions: [
      "One continuity surface preserves running, queued, paused, completed, and failed tasks across context changes.",
      "Live status remains available in every responsive mode without duplicating announcements.",
      "Task actions render only when a consumer supplies the corresponding callback.",
    ],
    evidence: noEvidence,
    publishable: false,
  },
  {
    id: "causal-tooltip",
    title: "Causal Tooltip",
    family: "components",
    platform: "react",
    status: "candidate",
    version: "0.0.0-draft",
    description: "A compact disclosure that explains the cause and consequence behind an interface decision with pointer, keyboard, and touch parity.",
    entryPath: "components/causal-tooltip/source.tsx",
    fixturePath: "components/causal-tooltip/fixture.ts",
    parameterPath: "components/causal-tooltip/parameters.ts",
    presetIds: ["contrast-review", "dependency-delay", "token-shift"],
    techniqueFamilies: ["causal-disclosure", "boundary-signal"],
    taskSpecificDecisions: [
      "Cause and effect remain separate named nodes instead of collapsing into generic helper copy.",
      "Hover, focus, keyboard activation, touch activation, Escape, and outside press share one controlled state contract.",
      "The trigger retains a forty-four pixel minimum target without inflating the disclosure panel.",
    ],
    evidence: noEvidence,
    publishable: false,
  },
  {
    id: "integration-flowline",
    title: "Integration Flowline",
    family: "sections",
    platform: "react",
    status: "candidate",
    version: "0.0.0-draft",
    description: "An integration narrative that connects source handoffs, code context, and pending evidence in one keyboard-navigable section.",
    entryPath: "sections/integration-flowline/source.tsx",
    fixturePath: "sections/integration-flowline/fixture.ts",
    parameterPath: "sections/integration-flowline/parameters.ts",
    presetIds: ["package-route", "contract-route", "verification-route"],
    techniqueFamilies: ["context-handoff", "evidence-relay", "narrative-progress"],
    taskSpecificDecisions: [
      "Every phase hands a named file, code excerpt, and explicitly pending evidence queue to the next step.",
      "A roving tab contract supports arrows, Home, and End while preserving one stable panel relationship.",
      "Visual motion explains the active handoff and resolves to a static composition under reduced motion.",
    ],
    evidence: noEvidence,
    publishable: false,
  },
  {
    id: "lumen-threadfield",
    title: "Lumen Threadfield",
    family: "backgrounds",
    platform: "react",
    status: "candidate",
    version: "0.0.0-draft",
    description: "A deterministic luminous field that moves texture away from a declared reading zone and retains a CSS-only static fallback.",
    entryPath: "backgrounds/lumen-threadfield/source.tsx",
    fixturePath: "backgrounds/lumen-threadfield/fixture.ts",
    parameterPath: "backgrounds/lumen-threadfield/parameters.ts",
    presetIds: ["lateral-whisper", "central-veil", "warm-threshold"],
    techniqueFamilies: ["quiet-field", "luminous-thread", "renderer-fallback"],
    taskSpecificDecisions: [
      "The safe-zone contract controls both the dark reading basin and the opposing light origin.",
      "Layered gradients and borders produce the field without randomness, canvas, WebGL, or runtime dependencies.",
      "Unsupported masks, narrow screens, reduced motion, and forced colors each retain an explicit fallback.",
    ],
    evidence: noEvidence,
    publishable: false,
  },
] as const satisfies readonly DraftArtifactCandidate[];

export const draftArtifactCandidates = [...proofEightCandidates, ...candidateBatchTwo] as const;
