import { ParameterSchema } from "@auora/catalog-contracts";

export const quietFieldParameters = ParameterSchema.parse({
  schemaVersion: "2.0",
  controls: [
    { id: "safe-zone", path: "safeZone", label: "Reading zone", group: "Composition", affects: ["layout", "effect"], control: "enum", defaultValue: "left", options: [{ value: "left", label: "Left" }, { value: "center", label: "Center" }, { value: "right", label: "Right" }] },
    { id: "intensity", path: "intensity", label: "Field intensity", group: "Surface", affects: ["effect"], control: "enum", defaultValue: "medium", options: [{ value: "low", label: "Low" }, { value: "medium", label: "Medium" }, { value: "high", label: "High" }] },
    { id: "motion", path: "motion", label: "Ambient drift", group: "Motion", affects: ["motion"], control: "boolean", defaultValue: true },
  ],
  presets: [
    { id: "left-reading", label: "Left reading", description: "Quiet left zone with balanced outer detail.", values: { "safe-zone": "left", intensity: "medium", motion: true } },
    { id: "center-reading", label: "Center reading", description: "Low-energy field for centered editorial content.", values: { "safe-zone": "center", intensity: "low", motion: false } },
    { id: "right-reading", label: "Right reading", description: "Stronger boundary field with a protected right zone.", values: { "safe-zone": "right", intensity: "high", motion: true } },
  ],
});
