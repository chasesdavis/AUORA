import type { CausalTooltipProps } from "./source.js";

export interface CausalTooltipFixture {
  id: string;
  title: string;
  props: Pick<
    CausalTooltipProps,
    "align" | "cause" | "children" | "defaultOpen" | "effect" | "side"
  >;
}

export const causalTooltipDraft = {
  id: "causal-tooltip",
  title: "Causal Tooltip",
  status: "candidate",
  version: "0.0.0-draft",
  delivery: "exact-source",
  techniqueFamilies: ["cause-ledger", "responsive-evidence-slip"],
  taskSpecificDecisions: [
    "Cause and effect occupy separate labeled cells joined by one visible hinge.",
    "Pointer hover and keyboard focus reveal the same content while Escape dismisses it.",
    "Touch activation toggles a viewport-safe bottom slip on narrow screens.",
  ],
  evidence: {
    exactSource: "not-run",
    textOriginality: "not-run",
    visualOriginality: "not-run",
    accessibility: "not-run",
    performance: "not-run",
    provenance: "not-run",
    humanApproval: "not-run",
  },
  publishable: false,
} as const;

export const causalTooltipFixtures: readonly CausalTooltipFixture[] = [
  {
    id: "contrast-review",
    title: "Contrast review explanation",
    props: {
      children: "Why did this move?",
      cause: "The supporting text fell below the selected contrast floor.",
      effect: "Export paused and the draft returned to visual review.",
      side: "top",
      align: "center",
      defaultOpen: true,
    },
  },
  {
    id: "dependency-delay",
    title: "Dependency delay explanation",
    props: {
      children: "Explain the delay",
      cause: "One dependency digest changed after the preview was approved.",
      effect: "The release waits for a fresh source comparison.",
      side: "bottom",
      align: "start",
    },
  },
  {
    id: "token-shift",
    title: "Token change explanation",
    props: {
      children: "Trace this token",
      cause: "The compact density preset reduced the base spacing interval.",
      effect: "Dependent gaps contracted while their semantic order stayed intact.",
      side: "top",
      align: "end",
    },
  },
] as const;
