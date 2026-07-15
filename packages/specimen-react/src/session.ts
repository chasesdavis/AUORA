import { ParameterSchema, type ParameterContract } from "@auora/catalog-contracts";

export const specimenViewports = {
  mobile: 390,
  tablet: 768,
  desktop: 1440,
} as const;

export type SpecimenViewport = keyof typeof specimenViewports | "fluid";
export type SpecimenTheme = "dark" | "light" | "system";

export interface SpecimenSession {
  fixtureId: string;
  stateId: string;
  viewport: SpecimenViewport;
  theme: SpecimenTheme;
  reducedMotion: boolean;
  parameters: Readonly<Record<string, unknown>>;
}

export interface SpecimenDefinition {
  defaultFixtureId: string;
  defaultStateId: string;
  fixtureIds: readonly string[];
  stateIds: readonly string[];
  parameters: ParameterContract;
}

function defaultParameterValues(contract: ParameterContract): Record<string, unknown> {
  return Object.fromEntries(contract.controls.map((control) => [control.id, control.defaultValue]));
}

export function createSpecimenSession(definition: SpecimenDefinition): SpecimenSession {
  const parameters = ParameterSchema.parse(definition.parameters);
  if (!definition.fixtureIds.includes(definition.defaultFixtureId)) throw new Error("Default fixture must exist in the specimen definition.");
  if (!definition.stateIds.includes(definition.defaultStateId)) throw new Error("Default state must exist in the specimen definition.");
  return Object.freeze({
    fixtureId: definition.defaultFixtureId,
    stateId: definition.defaultStateId,
    viewport: "desktop",
    theme: "dark",
    reducedMotion: false,
    parameters: Object.freeze(defaultParameterValues(parameters)),
  });
}

export function updateSpecimenSession(
  definition: SpecimenDefinition,
  current: SpecimenSession,
  patch: Partial<Omit<SpecimenSession, "parameters">> & { parameters?: Readonly<Record<string, unknown>> },
): SpecimenSession {
  const next = { ...current, ...patch, parameters: { ...current.parameters, ...patch.parameters } };
  if (!definition.fixtureIds.includes(next.fixtureId)) throw new Error(`Unknown fixture: ${next.fixtureId}.`);
  if (!definition.stateIds.includes(next.stateId)) throw new Error(`Unknown state: ${next.stateId}.`);
  if (next.viewport !== "fluid" && !(next.viewport in specimenViewports)) throw new Error(`Unknown viewport: ${next.viewport}.`);
  if (!(["dark", "light", "system"] as const).includes(next.theme)) throw new Error(`Unknown theme: ${next.theme}.`);

  const contract = ParameterSchema.parse(definition.parameters);
  const controlIds = new Set(contract.controls.map(({ id }) => id));
  for (const id of Object.keys(next.parameters)) if (!controlIds.has(id)) throw new Error(`Unknown parameter: ${id}.`);
  const validatedValues = ParameterSchema.safeParse({
    ...contract,
    presets: [{
      id: "session-values",
      label: "Session values",
      description: "Validated specimen session parameter values.",
      values: next.parameters,
    }],
  });
  if (!validatedValues.success) throw new Error("A specimen parameter value violates its declared control contract.");
  for (const preset of contract.presets) {
    if (Object.keys(preset.values).every((id) => next.parameters[id] === preset.values[id])) break;
  }
  return Object.freeze({ ...next, parameters: Object.freeze(next.parameters) });
}
