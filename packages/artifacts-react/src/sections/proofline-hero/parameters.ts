import { ParameterSchema } from "@auora/catalog-contracts";

export const prooflineHeroParameters = ParameterSchema.parse({
  schemaVersion: "2.0",
  controls: [
    {
      id: "accent",
      path: "accent",
      label: "Evidence accent",
      description: "Sets the proofline, type, and evidence witness color.",
      group: "Surface",
      affects: ["effect"],
      control: "color",
      defaultValue: "#f2f0e9",
      allowAlpha: false,
    },
    {
      id: "eyebrow",
      path: "eyebrow",
      label: "Context line",
      description: "Names the product and verification context above the promise.",
      group: "Content",
      affects: ["content"],
      control: "text",
      defaultValue: "AUORA / Verified release",
      minLength: 1,
      maxLength: 72,
      usage: "label",
    },
    {
      id: "status",
      path: "status",
      label: "Evidence status",
      description: "Reports the current state of the integrated evidence ledger.",
      group: "State",
      affects: ["content", "state"],
      control: "text",
      defaultValue: "Evidence current",
      minLength: 1,
      maxLength: 64,
      usage: "content",
    },
  ],
  presets: [
    {
      id: "release",
      label: "Verified release",
      description: "Warm-white release proof for an open-source design system.",
      values: {
        accent: "#f2f0e9",
        eyebrow: "AUORA / Verified release",
        status: "Evidence current",
      },
    },
    {
      id: "infrastructure",
      label: "Infrastructure",
      description: "Cool evidence treatment for a regional control plane.",
      values: {
        accent: "#e8f0e8",
        eyebrow: "Northstar / Edge control",
        status: "24 regions healthy",
      },
    },
    {
      id: "research",
      label: "Research platform",
      description: "Paper-toned evidence treatment for a research workspace.",
      values: {
        accent: "#eee9df",
        eyebrow: "Vela / Research workspace",
        status: "Review complete",
      },
    },
  ],
});
