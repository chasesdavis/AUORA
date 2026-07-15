import { ParameterSchema } from "@auora/catalog-contracts";

export const signalButtonParameters = ParameterSchema.parse({
  schemaVersion: "2.0",
  controls: [
    { id: "status", path: "status", label: "Status", group: "State", affects: ["state"], control: "enum", defaultValue: "idle", options: [{ value: "idle", label: "Ready" }, { value: "pending", label: "Working" }, { value: "success", label: "Complete" }, { value: "error", label: "Needs attention" }] },
    { id: "label", path: "children", label: "Action label", group: "Content", affects: ["content"], control: "text", defaultValue: "Compile design", minLength: 1, maxLength: 40, usage: "label" },
    { id: "disabled", path: "disabled", label: "Disabled", group: "State", affects: ["state"], control: "boolean", defaultValue: false },
  ],
  presets: [
    { id: "quiet", label: "Quiet", description: "Ready state with a stable evidence rail.", values: { status: "idle", label: "Compile design", disabled: false } },
    { id: "processing", label: "Processing", description: "Pending state that prevents duplicate activation.", values: { status: "pending", label: "Compile design", disabled: false } },
    { id: "confirmed", label: "Confirmed", description: "Completion state with a bounded edge trace.", values: { status: "success", label: "Compile design", disabled: false } },
  ],
});
