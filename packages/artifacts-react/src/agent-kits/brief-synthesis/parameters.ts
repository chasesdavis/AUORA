import { ParameterSchema } from "@auora/catalog-contracts";

export const briefSynthesisParameters = ParameterSchema.parse({
  schemaVersion: "2.0",
  controls: [
    {
      id: "surface",
      path: "surfaceHint",
      label: "Surface",
      description: "The delivery boundary the brief must resolve.",
      group: "Intent",
      affects: ["content", "layout", "state"],
      control: "enum",
      defaultValue: "landing-page",
      options: [
        { value: "landing-page", label: "Landing page" },
        { value: "section", label: "Standalone section" },
        { value: "mobile-flow", label: "Mobile flow" },
      ],
    },
    {
      id: "motion",
      path: "context.motionPreference",
      label: "Motion policy",
      description: "The strictest motion level the intent planes may permit.",
      group: "Constraints",
      affects: ["motion", "state"],
      control: "enum",
      defaultValue: "essential-only",
      options: [
        { value: "none", label: "None" },
        { value: "essential-only", label: "Essential only" },
        { value: "purposeful", label: "Purposeful" },
      ],
    },
    {
      id: "repair-pass",
      path: "repairPass",
      label: "Repair pass",
      description: "The completed repair count, bounded by the three-pass limit.",
      group: "Review",
      affects: ["state"],
      control: "number",
      defaultValue: 0,
      min: 0,
      max: 3,
      step: 1,
      unit: "unitless",
    },
  ],
  presets: [
    {
      id: "landing",
      label: "Landing",
      description: "Product narrative with purposeful state and orientation motion.",
      values: { surface: "landing-page", motion: "purposeful", "repair-pass": 0 },
    },
    {
      id: "section",
      label: "Section",
      description: "Self-contained section with motion limited to essential state changes.",
      values: { surface: "section", motion: "essential-only", "repair-pass": 0 },
    },
    {
      id: "mobile",
      label: "Mobile",
      description: "Focused mobile task with bounded motion and explicit recovery intent.",
      values: { surface: "mobile-flow", motion: "essential-only", "repair-pass": 0 },
    },
  ],
});
