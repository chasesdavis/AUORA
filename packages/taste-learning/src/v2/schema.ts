import {
  DESIGN_GRAPH_AXES,
  V2_DEFAULT_PASSES,
  type DesignGraphAxis,
  type DesignGraphEdgeV2,
  type DesignGraphNodeV2,
  type DesignGraphParametersV2,
  type DesignGraphV2,
  type EvaluatorPolicyV2,
  type LearningOptionsV2,
  type StrictSchemaV2,
} from "./types.js";

const parameterValues = {
  composition: ["framed-field", "split-tempo", "editorial-cascade", "modular-runway"],
  density: ["airy", "balanced", "compact"],
  motion: ["none", "respond", "explain", "pace"],
  contrast: ["protected-zone", "edge-biased", "uniform-high"],
  recovery: ["retained-context", "guided-retry", "undo-window"],
  evidence: ["inline-trace", "adjacent-ledger", "progressive-disclosure"],
  responsive: ["stack-preserve-order", "rail-to-strip", "edge-reveal-scroll"],
} as const satisfies { [Axis in DesignGraphAxis]: readonly DesignGraphParametersV2[Axis][] };

export const DESIGN_GRAPH_PARAMETER_VALUES = parameterValues;

function fail(message: string): never { throw new Error(message); }
function record(input: unknown, label: string): Record<string, unknown> {
  if (!input || typeof input !== "object" || Array.isArray(input)) fail(`${label} must be an object`);
  return input as Record<string, unknown>;
}
function exactKeys(value: Record<string, unknown>, keys: readonly string[], label: string) {
  const actual = Object.keys(value).sort();
  const expected = [...keys].sort();
  if (actual.length !== expected.length || actual.some((key, index) => key !== expected[index])) fail(`${label} contains unknown or missing keys`);
}
function number(value: unknown, label: string): number {
  if (typeof value !== "number" || !Number.isFinite(value)) fail(`${label} must be a finite number`);
  return value;
}
function string(value: unknown, label: string): string {
  if (typeof value !== "string" || value.length === 0) fail(`${label} must be a non-empty string`);
  return value;
}
function literal<T extends string>(value: unknown, allowed: readonly T[], label: string): T {
  if (typeof value !== "string" || !allowed.includes(value as T)) fail(`${label} has an unsupported value`);
  return value as T;
}
function schema<T>(parse: (input: unknown) => T): StrictSchemaV2<T> {
  return {
    parse,
    safeParse(input) {
      try { return { success: true, data: parse(input) }; }
      catch (error) { return { success: false, error: error instanceof Error ? error : new Error("schema parse failed") }; }
    },
  };
}

function parseParameters(input: unknown): DesignGraphParametersV2 {
  const value = record(input, "parameters");
  exactKeys(value, DESIGN_GRAPH_AXES, "parameters");
  return {
    composition: literal(value.composition, parameterValues.composition, "parameters.composition"),
    density: literal(value.density, parameterValues.density, "parameters.density"),
    motion: literal(value.motion, parameterValues.motion, "parameters.motion"),
    contrast: literal(value.contrast, parameterValues.contrast, "parameters.contrast"),
    recovery: literal(value.recovery, parameterValues.recovery, "parameters.recovery"),
    evidence: literal(value.evidence, parameterValues.evidence, "parameters.evidence"),
    responsive: literal(value.responsive, parameterValues.responsive, "parameters.responsive"),
  };
}

function parseNode(input: unknown): DesignGraphNodeV2 {
  const value = record(input, "node");
  exactKeys(value, ["id", "role"], "node");
  return {
    id: literal(value.id, ["intent", "composition", "behavior", "evidence", "delivery"], "node.id"),
    role: literal(value.role, ["input", "generator", "constraint", "evaluation", "output"], "node.role"),
  };
}

function parseEdge(input: unknown): DesignGraphEdgeV2 {
  const value = record(input, "edge");
  exactKeys(value, ["from", "to", "relation"], "edge");
  return {
    from: literal(value.from, ["intent", "composition", "behavior", "evidence", "delivery"], "edge.from"),
    to: literal(value.to, ["intent", "composition", "behavior", "evidence", "delivery"], "edge.to"),
    relation: literal(value.relation, ["constrains", "produces", "measures", "references"], "edge.relation"),
  };
}

export const DesignGraphV2Schema = schema<DesignGraphV2>((input) => {
  const value = record(input, "design graph");
  exactKeys(value, ["schemaVersion", "graphId", "revision", "parameters", "nodes", "edges"], "design graph");
  if (!Array.isArray(value.nodes) || !Array.isArray(value.edges)) fail("design graph nodes and edges must be arrays");
  const revision = number(value.revision, "design graph revision");
  if (!Number.isInteger(revision) || revision < 0) fail("design graph revision must be a non-negative integer");
  return {
    schemaVersion: literal(value.schemaVersion, ["2.0"], "design graph schemaVersion"),
    graphId: literal(value.graphId, ["auora-design-graph-v2"], "design graph graphId"),
    revision,
    parameters: parseParameters(value.parameters),
    nodes: value.nodes.map(parseNode),
    edges: value.edges.map(parseEdge),
  };
});

export const EvaluatorPolicyV2Schema = schema<EvaluatorPolicyV2>((input) => {
  const value = record(input, "evaluator policy");
  exactKeys(value, ["schemaVersion", "policyId", "minDevelopmentGain", "maxHoldoutRegression", "minimumCaseScore"], "evaluator policy");
  const minDevelopmentGain = number(value.minDevelopmentGain, "minDevelopmentGain");
  const maxHoldoutRegression = number(value.maxHoldoutRegression, "maxHoldoutRegression");
  const minimumCaseScore = number(value.minimumCaseScore, "minimumCaseScore");
  if (minDevelopmentGain < 0 || maxHoldoutRegression < 0 || minimumCaseScore < 0 || minimumCaseScore > 100) fail("evaluator policy thresholds are out of range");
  return {
    schemaVersion: literal(value.schemaVersion, ["2.0"], "evaluator policy schemaVersion"),
    policyId: string(value.policyId, "evaluator policy policyId"),
    minDevelopmentGain,
    maxHoldoutRegression,
    minimumCaseScore,
  };
});

export const LearningOptionsV2Schema = schema<LearningOptionsV2>((input) => {
  if (input === undefined) return { passes: V2_DEFAULT_PASSES };
  const value = record(input, "learning options");
  exactKeys(value, ["passes"], "learning options");
  const passes = number(value.passes, "passes");
  if (!Number.isInteger(passes) || passes < 1 || passes > 560) fail("passes must be an integer from 1 to 560");
  return { passes };
});

export function changedParameterAxesV2(before: DesignGraphV2, after: DesignGraphV2): DesignGraphAxis[] {
  return DESIGN_GRAPH_AXES.filter((axis) => before.parameters[axis] !== after.parameters[axis]);
}
