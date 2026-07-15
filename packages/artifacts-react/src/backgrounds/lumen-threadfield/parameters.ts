import { ParameterSchema } from "@auora/catalog-contracts";

export const lumenThreadfieldParameters = ParameterSchema.parse({
  schemaVersion: "2.0",
  controls: [
    {
      id: "safe-zone",
      path: "safeZone",
      label: "Reading zone",
      description: "Keeps the brightest thread density away from the primary content region.",
      group: "Composition",
      affects: ["layout", "effect"],
      control: "enum",
      defaultValue: "left",
      options: [
        { value: "left", label: "Left" },
        { value: "center", label: "Center" },
        { value: "right", label: "Right" },
      ],
    },
    {
      id: "intensity",
      path: "intensity",
      label: "Luminous intensity",
      description: "Adjusts the field energy without changing the protected reading zone.",
      group: "Surface",
      affects: ["effect"],
      control: "enum",
      defaultValue: "balanced",
      options: [
        { value: "subtle", label: "Subtle" },
        { value: "balanced", label: "Balanced" },
        { value: "luminous", label: "Luminous" },
      ],
    },
    {
      id: "palette",
      path: "palette",
      label: "Light mineral",
      description: "Selects a restrained tint for the otherwise neutral thread field.",
      group: "Surface",
      affects: ["effect"],
      control: "enum",
      defaultValue: "mineral",
      options: [
        { value: "mineral", label: "Mineral" },
        { value: "glacial", label: "Glacial" },
        { value: "ember", label: "Ember" },
      ],
    },
    {
      id: "motion",
      path: "motion",
      label: "Ambient breathing",
      description: "Allows a slow field drift; reduced-motion preferences always receive the static composition.",
      group: "Motion",
      affects: ["motion"],
      control: "boolean",
      defaultValue: true,
    },
  ],
  presets: [
    {
      id: "lateral-whisper",
      label: "Lateral whisper",
      description: "Mineral threads gather opposite a protected left reading zone.",
      values: { "safe-zone": "left", intensity: "balanced", palette: "mineral", motion: true },
    },
    {
      id: "central-veil",
      label: "Central veil",
      description: "A static glacial field recedes around centered editorial content.",
      values: { "safe-zone": "center", intensity: "subtle", palette: "glacial", motion: false },
    },
    {
      id: "warm-threshold",
      label: "Warm threshold",
      description: "Ember-toned threads trace the far edge of a right-hand reading zone.",
      values: { "safe-zone": "right", intensity: "luminous", palette: "ember", motion: true },
    },
  ],
});
