import type { ProoflineHeroProps } from "./source.js";

export type ProoflineHeroPreset = {
  id: "release" | "infrastructure" | "research";
  label: string;
  props: ProoflineHeroProps;
};

export const prooflineHeroPresets = [
  {
    id: "release",
    label: "Verified release",
    props: {
      eyebrow: "AUORA / Verified release",
      title: "Design that arrives with its proof.",
      description:
        "Compose expressive interfaces from exact-source artifacts, then ship with accessibility, performance, and install evidence already attached.",
      primaryAction: { label: "Explore the library", href: "#library" },
      secondaryAction: { label: "Read the framework", href: "#framework" },
      status: "Evidence current",
      evidence: [
        { label: "Source parity", value: "Exact", detail: "SHA-256" },
        { label: "Accessibility", value: "AA", detail: "WCAG 2.2" },
        { label: "Delivery", value: "3.8 kB", detail: "GZIP" },
      ],
    },
  },
  {
    id: "infrastructure",
    label: "Infrastructure",
    props: {
      eyebrow: "Northstar / Edge control",
      title: "Every release, observed in context.",
      description:
        "A deployment control plane that connects code, runtime health, and rollback evidence without hiding the decisions between them.",
      primaryAction: { label: "Open the control plane", href: "#control-plane" },
      secondaryAction: { label: "Inspect reliability", href: "#reliability" },
      status: "24 regions healthy",
      accent: "#e8f0e8",
      evidence: [
        { label: "Availability", value: "99.997%", detail: "30 DAYS" },
        { label: "Cold start", value: "41 ms", detail: "P95" },
        { label: "Recovery", value: "Automatic", detail: "VERIFIED" },
      ],
    },
  },
  {
    id: "research",
    label: "Research platform",
    props: {
      eyebrow: "Vela / Research workspace",
      title: "Move from a claim to reproducible evidence.",
      description:
        "Keep questions, methods, findings, and review history in one legible chain so collaborators can challenge the work without reconstructing it.",
      primaryAction: { label: "Review the method", href: "#method" },
      secondaryAction: { label: "Browse findings", href: "#findings" },
      status: "Review complete",
      accent: "#eee9df",
      evidence: [
        { label: "Samples", value: "12,480", detail: "VERSIONED" },
        { label: "Confidence", value: "97.4%", detail: "POSTERIOR" },
        { label: "Reviewers", value: "6 / 6", detail: "SIGNED" },
      ],
    },
  },
] as const satisfies readonly ProoflineHeroPreset[];

export const prooflineHeroDefaultProps = prooflineHeroPresets[0].props;
