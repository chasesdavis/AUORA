import { z } from "zod";
import { ArtifactFamilySchema, CATALOG_SCHEMA_VERSION, NonEmptyTextSchema, SlugSchema } from "./primitives.js";

export const IntentPlaneKindSchema = z.enum([
  "product",
  "content",
  "visual",
  "interaction",
  "accessibility",
  "responsive",
  "motion",
  "performance",
  "originality",
]);

export const REQUIRED_INTENT_PLANE_KINDS = Object.freeze([...IntentPlaneKindSchema.options]);

export const IntentPlaneSchema = z.strictObject({
  id: SlugSchema,
  kind: IntentPlaneKindSchema,
  priority: z.number().int().min(1).max(100),
  intent: NonEmptyTextSchema,
  rationale: z.string().trim().min(12),
  acceptance: z.array(z.string().trim().min(8)).min(1),
});

export const CompositionNodeSchema = z.strictObject({
  id: SlugSchema,
  role: NonEmptyTextSchema,
  order: z.number().int().nonnegative(),
  parentId: SlugSchema.optional(),
  layout: z.strictObject({
    mode: z.enum(["flow", "grid", "flex", "stack", "overlay", "canvas"]),
    container: NonEmptyTextSchema,
    columns: z.number().int().min(1).max(24).optional(),
    alignment: z.enum(["start", "center", "end", "stretch", "space-between"]).optional(),
  }),
  responsiveBehavior: z.string().trim().min(12),
});

export const CompositionEdgeSchema = z.strictObject({
  from: SlugSchema,
  to: SlugSchema,
  relation: z.enum(["contains", "precedes", "aligns", "anchors", "overlaps"]),
});

export const CompositionGraphSchema = z.strictObject({
  nodes: z.array(CompositionNodeSchema).min(1),
  edges: z.array(CompositionEdgeSchema).default([]),
  readingOrder: z.array(SlugSchema).min(1),
}).superRefine((graph, context) => {
  const ids = graph.nodes.map(({ id }) => id);
  const idSet = new Set(ids);
  if (idSet.size !== ids.length) context.addIssue({ code: "custom", path: ["nodes"], message: "Composition node ids must be unique." });
  if (new Set(graph.readingOrder).size !== graph.readingOrder.length || graph.readingOrder.some((id) => !idSet.has(id))) {
    context.addIssue({ code: "custom", path: ["readingOrder"], message: "Reading order must contain unique existing node ids." });
  }
  if (graph.readingOrder.length !== ids.length || ids.some((id) => !graph.readingOrder.includes(id))) {
    context.addIssue({ code: "custom", path: ["readingOrder"], message: "Reading order must include every composition node exactly once." });
  }
  for (const [index, node] of graph.nodes.entries()) {
    if (node.parentId && !idSet.has(node.parentId)) context.addIssue({ code: "custom", path: ["nodes", index, "parentId"], message: "Parent must reference an existing node." });
    if (node.parentId === node.id) context.addIssue({ code: "custom", path: ["nodes", index, "parentId"], message: "A composition node may not parent itself." });
    const visited = new Set<string>([node.id]);
    let current = node.parentId;
    while (current) {
      if (visited.has(current)) {
        context.addIssue({ code: "custom", path: ["nodes", index, "parentId"], message: "Composition parent relationships must be acyclic." });
        break;
      }
      visited.add(current);
      current = graph.nodes.find(({ id }) => id === current)?.parentId;
    }
  }
  const edgeKeys = new Set<string>();
  for (const [index, edge] of graph.edges.entries()) {
    if (!idSet.has(edge.from) || !idSet.has(edge.to)) context.addIssue({ code: "custom", path: ["edges", index], message: "Edges must reference existing nodes." });
    if (edge.from === edge.to) context.addIssue({ code: "custom", path: ["edges", index], message: "Composition edges may not reference the same node twice." });
    const key = `${edge.from}:${edge.relation}:${edge.to}`;
    if (edgeKeys.has(key)) context.addIssue({ code: "custom", path: ["edges", index], message: "Composition edges must be unique." });
    edgeKeys.add(key);
  }
});

export const BehaviorStateSchema = z.strictObject({
  id: SlugSchema,
  kind: z.enum(["default", "loading", "empty", "error", "success", "disabled", "offline", "custom"]),
  description: z.string().trim().min(8),
  retainedContext: z.array(NonEmptyTextSchema).default([]),
  availableActions: z.array(NonEmptyTextSchema).default([]),
});

export const BehaviorTransitionSchema = z.strictObject({
  id: SlugSchema,
  from: SlugSchema,
  to: SlugSchema,
  trigger: NonEmptyTextSchema,
  effect: z.string().trim().min(8),
  reversible: z.boolean(),
});

export const BehaviorGraphSchema = z.strictObject({
  initialStateId: SlugSchema,
  states: z.array(BehaviorStateSchema).min(1),
  transitions: z.array(BehaviorTransitionSchema).default([]),
}).superRefine((graph, context) => {
  const ids = graph.states.map(({ id }) => id);
  const idSet = new Set(ids);
  if (idSet.size !== ids.length) context.addIssue({ code: "custom", path: ["states"], message: "Behavior state ids must be unique." });
  if (!idSet.has(graph.initialStateId)) context.addIssue({ code: "custom", path: ["initialStateId"], message: "Initial state must reference an existing state." });
  const transitionIds = new Set<string>();
  for (const [index, transition] of graph.transitions.entries()) {
    if (transitionIds.has(transition.id)) context.addIssue({ code: "custom", path: ["transitions", index, "id"], message: "Transition ids must be unique." });
    transitionIds.add(transition.id);
    if (!idSet.has(transition.from) || !idSet.has(transition.to)) context.addIssue({ code: "custom", path: ["transitions", index], message: "Transitions must reference existing states." });
  }
  if (idSet.has(graph.initialStateId)) {
    const reachable = new Set<string>([graph.initialStateId]);
    let changed = true;
    while (changed) {
      changed = false;
      for (const transition of graph.transitions) {
        if (reachable.has(transition.from) && !reachable.has(transition.to)) {
          reachable.add(transition.to);
          changed = true;
        }
      }
    }
    const unreachable = ids.filter((id) => !reachable.has(id));
    if (unreachable.length > 0) context.addIssue({ code: "custom", path: ["states"], message: `Every behavior state must be reachable from the initial state: ${unreachable.join(", ")}.` });
  }
});

const HexColorSchema = z.string().regex(/^#[a-fA-F0-9]{6}(?:[a-fA-F0-9]{2})?$/);

export const SurfaceSystemSchema = z.strictObject({
  colors: z.array(z.strictObject({ token: SlugSchema, value: HexColorSchema, role: NonEmptyTextSchema })).min(1),
  typography: z.array(z.strictObject({ token: SlugSchema, familyRole: z.enum(["display", "body", "mono"]), scale: NonEmptyTextSchema })).min(1),
  spacing: z.array(z.strictObject({ token: SlugSchema, valueRem: z.number().nonnegative().max(64) })).min(1),
  radii: z.array(z.strictObject({ token: SlugSchema, valueRem: z.number().nonnegative().max(64) })).default([]),
  material: NonEmptyTextSchema,
  contrastRules: z.array(z.string().trim().min(8)).min(1),
}).superRefine((surface, context) => {
  const tokens = [
    ...surface.colors.map(({ token }) => token),
    ...surface.typography.map(({ token }) => token),
    ...surface.spacing.map(({ token }) => token),
    ...surface.radii.map(({ token }) => token),
  ];
  if (new Set(tokens).size !== tokens.length) context.addIssue({ code: "custom", message: "Surface token names must be unique across colors, typography, spacing, and radii." });
});

export const DesignBriefV2Schema = z.strictObject({
  schemaVersion: z.literal(CATALOG_SCHEMA_VERSION),
  id: SlugSchema,
  family: ArtifactFamilySchema,
  kind: SlugSchema,
  name: NonEmptyTextSchema,
  objective: z.string().trim().min(12),
  audience: z.array(NonEmptyTextSchema).min(1),
  primaryAction: NonEmptyTextSchema.optional(),
  contentRequirements: z.array(NonEmptyTextSchema).default([]),
  constraints: z.array(NonEmptyTextSchema).default([]),
  targetPlatforms: z.array(z.enum(["web", "ios", "android", "figma"])).min(1),
  assetPolicy: z.enum(["provided-only", "rights-safe-generated", "system-only", "no-external-assets"]),
});

export const DesignGraphSchema = z.strictObject({
  schemaVersion: z.literal(CATALOG_SCHEMA_VERSION),
  id: SlugSchema,
  briefId: SlugSchema,
  deterministicSeed: z.string().min(1).max(128),
  intentPlanes: z.array(IntentPlaneSchema).min(1),
  composition: CompositionGraphSchema,
  behavior: BehaviorGraphSchema,
  surface: SurfaceSystemSchema,
  accessibilityRequirements: z.array(z.string().trim().min(8)).min(1),
  responsiveRequirements: z.array(z.string().trim().min(8)).min(1),
  performanceRequirements: z.array(z.string().trim().min(8)).min(1),
  originalityHooks: z.array(z.string().trim().min(12)).min(2),
  acceptanceCriteria: z.array(z.string().trim().min(8)).min(3),
}).superRefine((graph, context) => {
  const ids = graph.intentPlanes.map(({ id }) => id);
  if (new Set(ids).size !== ids.length) context.addIssue({ code: "custom", path: ["intentPlanes"], message: "Intent plane ids must be unique." });
  const kinds = graph.intentPlanes.map(({ kind }) => kind);
  const duplicateKinds = REQUIRED_INTENT_PLANE_KINDS.filter((kind) => kinds.filter((candidate) => candidate === kind).length > 1);
  const missingKinds = REQUIRED_INTENT_PLANE_KINDS.filter((kind) => !kinds.includes(kind));
  if (duplicateKinds.length || missingKinds.length) {
    context.addIssue({
      code: "custom",
      path: ["intentPlanes"],
      message: `Design graphs require exactly one of every intent-plane kind. Missing: ${missingKinds.join(", ") || "none"}. Duplicated: ${duplicateKinds.join(", ") || "none"}.`,
    });
  }
});

export type DesignBriefV2 = z.infer<typeof DesignBriefV2Schema>;
export type IntentPlane = z.infer<typeof IntentPlaneSchema>;
export type CompositionGraph = z.infer<typeof CompositionGraphSchema>;
export type BehaviorGraph = z.infer<typeof BehaviorGraphSchema>;
export type SurfaceSystem = z.infer<typeof SurfaceSystemSchema>;
export type DesignGraph = z.infer<typeof DesignGraphSchema>;
