import { digestV2 } from "./digest.js";
import type { EvaluationCaseV2, EvidenceReferenceV2, FixedCaseSetReferenceV2 } from "./types.js";

function freezeCases<const T extends readonly EvaluationCaseV2[]>(cases: T): T {
  for (const item of cases) {
    Object.freeze(item.preferences);
    Object.freeze(item.requiredEvidence);
    Object.freeze(item);
  }
  return Object.freeze(cases);
}

export const V2_DEV_CASES = freezeCases([
  { id: "dev-component-state", split: "dev", artifact: "component", objective: "Make state and recovery legible without moving the primary control.", preferences: { density: "compact", motion: "respond", recovery: "guided-retry", evidence: "inline-trace" }, requiredEvidence: ["exact-source", "state", "recovery", "reduced-motion"] },
  { id: "dev-section-proof", split: "dev", artifact: "section", objective: "Pair a concise promise with inspectable proof and a single next action.", preferences: { composition: "split-tempo", density: "balanced", evidence: "adjacent-ledger", contrast: "protected-zone" }, requiredEvidence: ["exact-source", "responsive"] },
  { id: "dev-motion-causality", split: "dev", artifact: "motion", objective: "Explain a state handoff with interruptible movement.", preferences: { motion: "explain", evidence: "inline-trace", recovery: "retained-context" }, requiredEvidence: ["exact-source", "state", "reduced-motion"] },
  { id: "dev-background-reading", split: "dev", artifact: "background", objective: "Keep atmosphere outside a declared reading zone.", preferences: { composition: "framed-field", density: "airy", motion: "pace", contrast: "protected-zone" }, requiredEvidence: ["exact-source", "responsive", "reduced-motion"] },
  { id: "dev-mobile-resume", split: "dev", artifact: "mobile", objective: "Resume interrupted work without hiding the offline queue.", preferences: { density: "balanced", motion: "respond", recovery: "retained-context", responsive: "stack-preserve-order" }, requiredEvidence: ["exact-source", "state", "responsive", "recovery"] },
  { id: "dev-template-narrative", split: "dev", artifact: "template", objective: "Move from promise to mechanism to evidence without repeating one module.", preferences: { composition: "editorial-cascade", density: "balanced", evidence: "adjacent-ledger", responsive: "stack-preserve-order" }, requiredEvidence: ["exact-source", "responsive"] },
  { id: "dev-agent-bounds", split: "dev", artifact: "agent-kit", objective: "Keep inputs, bounded decisions, and evidence outputs inspectable.", preferences: { composition: "modular-runway", density: "compact", evidence: "progressive-disclosure", recovery: "guided-retry" }, requiredEvidence: ["exact-source", "state"] },
  { id: "dev-collection-coherence", split: "dev", artifact: "collection", objective: "Compose distinct surfaces without losing a shared behavioral system.", preferences: { composition: "modular-runway", density: "balanced", evidence: "adjacent-ledger", responsive: "rail-to-strip" }, requiredEvidence: ["exact-source", "responsive"] },
] as const);

export const V2_HOLDOUT_CASES = freezeCases([
  { id: "holdout-mobile-legibility", split: "holdout", artifact: "mobile", objective: "Preserve large-text task ownership and recovery under interruption.", preferences: { density: "airy", motion: "none", contrast: "uniform-high", recovery: "retained-context", responsive: "stack-preserve-order" }, requiredEvidence: ["exact-source", "state", "responsive", "recovery"] },
  { id: "holdout-background-restraint", split: "holdout", artifact: "background", objective: "Support long-form technical reading without continuous distraction.", preferences: { composition: "framed-field", density: "airy", motion: "none", contrast: "protected-zone" }, requiredEvidence: ["exact-source", "responsive", "reduced-motion"] },
  { id: "holdout-component-error", split: "holdout", artifact: "component", objective: "Retain entered context when a compact action fails.", preferences: { density: "compact", motion: "respond", recovery: "retained-context", evidence: "inline-trace" }, requiredEvidence: ["exact-source", "state", "recovery"] },
  { id: "holdout-section-narrow", split: "holdout", artifact: "section", objective: "Preserve proof order and action clarity in a narrow container.", preferences: { composition: "split-tempo", density: "balanced", contrast: "uniform-high", evidence: "adjacent-ledger", responsive: "stack-preserve-order" }, requiredEvidence: ["exact-source", "responsive"] },
] as const);

function referenceFor(split: "dev" | "holdout", cases: readonly EvaluationCaseV2[]): FixedCaseSetReferenceV2 {
  const digest = digestV2(cases);
  const reference: EvidenceReferenceV2 = Object.freeze({
    kind: "exact-source",
    locator: `package:@auora/taste-learning/v2#fixed-${split}-cases`,
    digest,
    state: "recorded",
  });
  return Object.freeze({ split, caseIds: Object.freeze(cases.map(({ id }) => id)), reference });
}

export const V2_DEV_CASE_SET = Object.freeze(referenceFor("dev", V2_DEV_CASES));
export const V2_HOLDOUT_CASE_SET = Object.freeze(referenceFor("holdout", V2_HOLDOUT_CASES));
