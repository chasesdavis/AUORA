import { IntentPlaneSchema, type IntentPlane } from "@auora/catalog-contracts";

export type JsonPrimitive = boolean | number | string | null;
export type JsonValue = JsonPrimitive | readonly JsonValue[] | JsonObject;
export interface JsonObject {
  readonly [key: string]: JsonValue;
}

export type BriefSurface = "landing-page" | "section" | "mobile-flow";
export type TargetPlatform = "web" | "ios" | "android" | "figma";
export type AssetPolicy = "provided-only" | "rights-safe-generated" | "system-only" | "no-external-assets";
export type MotionPreference = "none" | "essential-only" | "purposeful";
export type RepairPass = 0 | 1 | 2 | 3;

export interface BriefSynthesisContext {
  readonly audience?: readonly string[];
  readonly primaryAction?: string;
  readonly successMeasure?: string;
  readonly contentRequirements?: readonly string[];
  readonly constraints?: readonly string[];
  readonly brandConstraints?: readonly string[];
  readonly targetPlatforms?: readonly TargetPlatform[];
  readonly assetPolicy?: AssetPolicy;
  readonly motionPreference?: MotionPreference;
}

export interface BriefSynthesisInput {
  readonly schemaVersion: "2.0";
  readonly request: string;
  readonly surfaceHint?: BriefSurface;
  readonly context?: BriefSynthesisContext;
  readonly repairPass?: RepairPass;
}

export interface NormalizedBrief {
  readonly surface: BriefSurface;
  readonly objective: string;
  readonly audience: readonly string[];
  readonly primaryAction: string;
  readonly successMeasure: string | null;
  readonly contentRequirements: readonly string[];
  readonly constraints: readonly string[];
  readonly brandConstraints: readonly string[];
  readonly targetPlatforms: readonly TargetPlatform[];
  readonly assetPolicy: AssetPolicy;
  readonly motionPreference: MotionPreference;
}

export interface BriefAssumption {
  readonly id: string;
  readonly field: string;
  readonly value: JsonValue;
  readonly rationale: string;
  readonly confidence: "low" | "medium";
}

export interface BriefUnknown {
  readonly id: string;
  readonly field: string;
  readonly question: string;
  readonly blocking: boolean;
}

export interface BriefSynthesisResult {
  readonly schemaVersion: "2.0";
  readonly kit: "brief-synthesis";
  readonly status: "draft";
  readonly requestDigest: string;
  readonly normalizedBrief: NormalizedBrief;
  readonly intentPlanes: readonly IntentPlane[];
  readonly assumptions: readonly BriefAssumption[];
  readonly unknowns: readonly BriefUnknown[];
  readonly privateCorpusBoundary: {
    readonly access: "none";
    readonly rawRequestRetained: false;
    readonly allowedInfluence: readonly ["aggregate-pattern-vocabulary", "numeric-similarity-results"];
    readonly forbiddenOutput: readonly ["source-text", "source-names", "source-urls", "source-media", "identifying-compositions"];
  };
  readonly repair: {
    readonly currentPass: RepairPass;
    readonly maxPasses: 3;
    readonly remainingPasses: number;
    readonly state: "available" | "exhausted";
    readonly rule: "repair-one-weakest-field-per-pass";
  };
  readonly evidence: {
    readonly textOriginality: "not-run";
    readonly visualOriginality: "not-run";
    readonly accessibility: "not-run";
    readonly performance: "not-run";
    readonly provenance: "not-run";
    readonly humanApproval: "not-run";
  };
  readonly outputPolicy: {
    readonly emitsCode: false;
    readonly publicationAllowed: false;
    readonly allowedOutputs: readonly ["normalized-brief", "intent-planes", "assumptions", "unknowns", "evidence-ledger"];
  };
}

const inputKeys = new Set(["schemaVersion", "request", "surfaceHint", "context", "repairPass"]);
const contextKeys = new Set([
  "audience",
  "primaryAction",
  "successMeasure",
  "contentRequirements",
  "constraints",
  "brandConstraints",
  "targetPlatforms",
  "assetPolicy",
  "motionPreference",
]);
const surfaces = new Set<BriefSurface>(["landing-page", "section", "mobile-flow"]);
const targetPlatforms = new Set<TargetPlatform>(["web", "ios", "android", "figma"]);
const assetPolicies = new Set<AssetPolicy>(["provided-only", "rights-safe-generated", "system-only", "no-external-assets"]);
const motionPreferences = new Set<MotionPreference>(["none", "essential-only", "purposeful"]);

function closedRecord(value: unknown, allowed: ReadonlySet<string>, label: string): Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) throw new TypeError(`${label} must be an object.`);
  const record = value as Record<string, unknown>;
  const unknownKeys = Object.keys(record).filter((key) => !allowed.has(key));
  if (unknownKeys.length > 0) throw new TypeError(`${label} contains unsupported fields: ${unknownKeys.sort().join(", ")}.`);
  return record;
}

function boundedText(value: unknown, label: string, maxLength = 500): string {
  if (typeof value !== "string") throw new TypeError(`${label} must be text.`);
  const normalized = value.trim().replace(/\s+/g, " ");
  if (normalized.length < 1 || normalized.length > maxLength) throw new TypeError(`${label} must contain 1 to ${maxLength} characters.`);
  return normalized;
}

function textList(value: unknown, label: string, maxItems = 12): readonly string[] | undefined {
  if (value === undefined) return undefined;
  if (!Array.isArray(value) || value.length < 1 || value.length > maxItems) throw new TypeError(`${label} must contain 1 to ${maxItems} text items.`);
  return value.map((item, index) => boundedText(item, `${label}[${index}]`, 180));
}

function enumValue<T extends string>(value: unknown, values: ReadonlySet<T>, label: string): T | undefined {
  if (value === undefined) return undefined;
  if (typeof value !== "string" || !values.has(value as T)) throw new TypeError(`${label} is not supported.`);
  return value as T;
}

function enumList<T extends string>(value: unknown, values: ReadonlySet<T>, label: string): readonly T[] | undefined {
  if (value === undefined) return undefined;
  if (!Array.isArray(value) || value.length < 1 || value.length > values.size) throw new TypeError(`${label} must be a non-empty array.`);
  const parsed = value.map((item) => enumValue(item, values, label));
  if (parsed.some((item) => item === undefined)) throw new TypeError(`${label} contains an unsupported value.`);
  return [...new Set(parsed as T[])];
}

export function parseBriefSynthesisInput(value: unknown): BriefSynthesisInput {
  const input = closedRecord(value, inputKeys, "Brief synthesis input");
  if (input.schemaVersion !== "2.0") throw new TypeError("Brief synthesis input requires schemaVersion 2.0.");

  const request = boundedText(input.request, "request", 2_000);
  const surfaceHint = enumValue(input.surfaceHint, surfaces, "surfaceHint");
  let repairPass: RepairPass | undefined;
  if (input.repairPass !== undefined) {
    if (typeof input.repairPass !== "number" || !Number.isInteger(input.repairPass) || input.repairPass < 0 || input.repairPass > 3) {
      throw new TypeError("repairPass must be an integer from 0 through 3.");
    }
    repairPass = input.repairPass as RepairPass;
  }

  let context: BriefSynthesisContext | undefined;
  if (input.context !== undefined) {
    const raw = closedRecord(input.context, contextKeys, "Brief synthesis context");
    context = {
      ...(raw.audience === undefined ? {} : { audience: textList(raw.audience, "context.audience")! }),
      ...(raw.primaryAction === undefined ? {} : { primaryAction: boundedText(raw.primaryAction, "context.primaryAction", 120) }),
      ...(raw.successMeasure === undefined ? {} : { successMeasure: boundedText(raw.successMeasure, "context.successMeasure", 180) }),
      ...(raw.contentRequirements === undefined ? {} : { contentRequirements: textList(raw.contentRequirements, "context.contentRequirements")! }),
      ...(raw.constraints === undefined ? {} : { constraints: textList(raw.constraints, "context.constraints")! }),
      ...(raw.brandConstraints === undefined ? {} : { brandConstraints: textList(raw.brandConstraints, "context.brandConstraints")! }),
      ...(raw.targetPlatforms === undefined ? {} : { targetPlatforms: enumList(raw.targetPlatforms, targetPlatforms, "context.targetPlatforms")! }),
      ...(raw.assetPolicy === undefined ? {} : { assetPolicy: enumValue(raw.assetPolicy, assetPolicies, "context.assetPolicy")! }),
      ...(raw.motionPreference === undefined ? {} : { motionPreference: enumValue(raw.motionPreference, motionPreferences, "context.motionPreference")! }),
    };
  }

  return {
    schemaVersion: "2.0",
    request,
    ...(surfaceHint === undefined ? {} : { surfaceHint }),
    ...(context === undefined ? {} : { context }),
    ...(repairPass === undefined ? {} : { repairPass: repairPass as RepairPass }),
  };
}

function requestDigest(request: string): string {
  let hash = 0x811c9dc5;
  for (let index = 0; index < request.length; index += 1) {
    hash ^= request.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return `request-${(hash >>> 0).toString(16).padStart(8, "0")}`;
}

function inferSurface(request: string): BriefSurface {
  const words = request.toLowerCase();
  if (/\b(mobile|handheld|app screen|phone|ios|android)\b/.test(words)) return "mobile-flow";
  if (/\b(section|block|hero|feature rail|testimonial|call to action|cta)\b/.test(words)) return "section";
  return "landing-page";
}

function inferAction(request: string, surface: BriefSurface): string {
  const words = request.toLowerCase();
  if (/\b(search|find|browse|discover|explore)\b/.test(words)) return "Find the right option";
  if (/\b(upload|attach|submit)\b/.test(words)) return "Submit the required information";
  if (/\b(create|generate|build|compose)\b/.test(words)) return "Create the primary result";
  if (/\b(contact|book|schedule|request)\b/.test(words)) return "Request the next step";
  if (/\b(join|register|sign up|subscribe)\b/.test(words)) return "Begin the primary journey";
  if (/\b(buy|purchase|checkout)\b/.test(words)) return "Complete the primary purchase";
  if (surface === "section") return "Continue to the next decision";
  if (surface === "mobile-flow") return "Complete the current task";
  return "Begin the primary journey";
}

const defaultAudience: Readonly<Record<BriefSurface, readonly string[]>> = {
  "landing-page": ["prospective users evaluating whether the product fits their needs"],
  section: ["people deciding whether to continue through the surrounding experience"],
  "mobile-flow": ["people completing a focused task on a handheld device"],
};

const defaultContent: Readonly<Record<BriefSurface, readonly string[]>> = {
  "landing-page": ["A clear promise", "Concrete evidence", "A primary next step"],
  section: ["One self-contained claim", "Supporting evidence", "A transition to the next section"],
  "mobile-flow": ["Task context", "Progress feedback", "Recovery guidance"],
};

function assumption(id: string, field: string, value: JsonValue, rationale: string): BriefAssumption {
  return { id, field, value, rationale, confidence: "medium" };
}

function createIntentPlanes(brief: NormalizedBrief): readonly IntentPlane[] {
  const motionIntent = brief.motionPreference === "none"
    ? "Keep the experience static except for immediate state replacement."
    : brief.motionPreference === "essential-only"
      ? "Animate only transitions that clarify task state or spatial continuity."
      : "Use restrained, interruptible motion to clarify response, state, and orientation.";

  const planes: readonly IntentPlane[] = [
    {
      id: "product-intent",
      kind: "product",
      priority: 100,
      intent: brief.objective,
      rationale: "The product intent binds the surface to one audience job and one primary action.",
      acceptance: [
        `The primary action is stated as: ${brief.primaryAction}.`,
        brief.successMeasure ?? "The unresolved success measure remains explicitly marked as unknown.",
      ],
    },
    {
      id: "content-intent",
      kind: "content",
      priority: 92,
      intent: `Present ${brief.contentRequirements.join(", ").toLowerCase()} in a scan order that supports the primary action.`,
      rationale: "Content requirements must establish meaning before visual emphasis is introduced.",
      acceptance: brief.contentRequirements.map((item) => `The content accounts for ${item.toLowerCase()}.`),
    },
    {
      id: "visual-intent",
      kind: "visual",
      priority: 84,
      intent: "Use a quiet, evidence-led hierarchy with bounded emphasis and one recognizable spatial idea.",
      rationale: "A single spatial thesis keeps the result coherent without relying on borrowed compositions.",
      acceptance: ["Hierarchy remains legible without decorative effects.", "Emphasis is reserved for content or state changes."],
    },
    {
      id: "interaction-intent",
      kind: "interaction",
      priority: 90,
      intent: "Make the primary path, pending feedback, completion, failure, and retry behavior explicit.",
      rationale: "A usable design must explain what happens before, during, and after the primary action.",
      acceptance: ["The primary action has default, pending, success, and error behavior.", "Retryable failure preserves recoverable user context."],
    },
    {
      id: "accessibility-intent",
      kind: "accessibility",
      priority: 98,
      intent: "Preserve semantic order, visible focus, readable contrast, text status, and non-motion understanding.",
      rationale: "Accessibility requirements are release constraints rather than optional visual refinements.",
      acceptance: ["Keyboard order matches the visual and reading order.", "Meaning does not depend on color, pointer input, or motion."],
    },
    {
      id: "responsive-intent",
      kind: "responsive",
      priority: 88,
      intent: "Preserve priority and task continuity across narrow, medium, and wide layouts.",
      rationale: "Responsive behavior must recompute hierarchy rather than merely shrink the wide composition.",
      acceptance: ["The primary action remains visible and reachable at narrow widths.", "Content reflows without clipped controls or horizontal overflow."],
    },
    {
      id: "motion-intent",
      kind: "motion",
      priority: 72,
      intent: motionIntent,
      rationale: "Motion is permitted only when it explains response, state, progress, or orientation.",
      acceptance: ["Nonessential animation is removed under reduced motion.", "Every transition can be interrupted without losing task state."],
    },
    {
      id: "performance-intent",
      kind: "performance",
      priority: 76,
      intent: "Keep semantic content available before optional effects and provide a static fallback for every enhancement.",
      rationale: "The primary job must remain usable when rendering capability, bandwidth, or device power is limited.",
      acceptance: ["Optional effects do not block content or input.", "The surface remains complete when animation is unavailable."],
    },
    {
      id: "originality-intent",
      kind: "originality",
      priority: 86,
      intent: "Derive hierarchy and behavior from the brief while keeping private references abstract and non-identifying.",
      rationale: "Originality requires task-specific decisions and honest evidence rather than stylistic renaming.",
      acceptance: ["No source text, names, URLs, media, or identifying composition appears in the result.", "Originality and provenance remain not-run until independent evidence exists."],
    },
  ];

  return planes.map((plane) => IntentPlaneSchema.parse(plane));
}

export function synthesizeBrief(value: BriefSynthesisInput): BriefSynthesisResult {
  const input = parseBriefSynthesisInput(value);
  const context = input.context ?? {};
  const surface = input.surfaceHint ?? inferSurface(input.request);
  const audience = context.audience ?? defaultAudience[surface];
  const primaryAction = context.primaryAction ?? inferAction(input.request, surface);
  const contentRequirements = context.contentRequirements ?? defaultContent[surface];
  const target = surface === "mobile-flow" ? ["ios", "android"] as const : ["web"] as const;
  const targetForBrief = context.targetPlatforms ?? target;
  const assetPolicy = context.assetPolicy ?? "no-external-assets";
  const motionPreference = context.motionPreference ?? "essential-only";
  const constraints = context.constraints ?? ["Retain a usable semantic experience without optional effects"];
  const brandConstraints = context.brandConstraints ?? [];
  const repairPass = input.repairPass ?? 0;

  const normalizedBrief: NormalizedBrief = {
    surface,
    objective: `Create a ${surface.replace("-", " ")} that helps ${audience[0]?.toLowerCase() ?? "the intended audience"} ${primaryAction.toLowerCase()}, with explicit feedback and a recoverable path.`,
    audience,
    primaryAction,
    successMeasure: context.successMeasure ?? null,
    contentRequirements,
    constraints,
    brandConstraints,
    targetPlatforms: targetForBrief,
    assetPolicy,
    motionPreference,
  };

  const assumptions: BriefAssumption[] = [];
  if (!input.surfaceHint) assumptions.push(assumption("inferred-surface", "surface", surface, "The request vocabulary indicated the most likely delivery surface."));
  if (!context.audience) assumptions.push(assumption("default-audience", "audience", audience, "No explicit audience was provided, so a task-oriented audience was selected."));
  if (!context.primaryAction) assumptions.push(assumption("default-action", "primaryAction", primaryAction, "The request did not provide a bounded action label."));
  if (!context.contentRequirements) assumptions.push(assumption("default-content", "contentRequirements", contentRequirements, "Minimum content roles were added so the intent can be evaluated."));
  if (!context.targetPlatforms) assumptions.push(assumption("default-platforms", "targetPlatforms", targetForBrief, "The target follows the selected surface unless the caller states otherwise."));
  if (!context.assetPolicy) assumptions.push(assumption("safe-assets", "assetPolicy", assetPolicy, "External assets are disallowed until their rights and provenance are known."));
  if (!context.motionPreference) assumptions.push(assumption("bounded-motion", "motionPreference", motionPreference, "Essential-only motion is the safest useful default for an ambiguous request."));

  const unknowns: BriefUnknown[] = [];
  if (!input.surfaceHint) unknowns.push({ id: "confirm-surface", field: "surface", question: "Is the inferred surface the intended delivery boundary?", blocking: false });
  if (!context.audience) unknowns.push({ id: "confirm-audience", field: "audience", question: "Who must understand or complete this experience first?", blocking: false });
  if (!context.successMeasure) unknowns.push({ id: "define-success", field: "successMeasure", question: "What observable outcome will define success?", blocking: true });
  if (!context.contentRequirements) unknowns.push({ id: "confirm-content", field: "contentRequirements", question: "Which claims, data, and calls to action are mandatory?", blocking: false });
  if (!context.brandConstraints) unknowns.push({ id: "confirm-brand", field: "brandConstraints", question: "Which existing tokens, voice rules, or brand constraints must be retained?", blocking: false });

  return {
    schemaVersion: "2.0",
    kit: "brief-synthesis",
    status: "draft",
    requestDigest: requestDigest(input.request),
    normalizedBrief,
    intentPlanes: createIntentPlanes(normalizedBrief),
    assumptions,
    unknowns,
    privateCorpusBoundary: {
      access: "none",
      rawRequestRetained: false,
      allowedInfluence: ["aggregate-pattern-vocabulary", "numeric-similarity-results"],
      forbiddenOutput: ["source-text", "source-names", "source-urls", "source-media", "identifying-compositions"],
    },
    repair: {
      currentPass: repairPass,
      maxPasses: 3,
      remainingPasses: 3 - repairPass,
      state: repairPass === 3 ? "exhausted" : "available",
      rule: "repair-one-weakest-field-per-pass",
    },
    evidence: {
      textOriginality: "not-run",
      visualOriginality: "not-run",
      accessibility: "not-run",
      performance: "not-run",
      provenance: "not-run",
      humanApproval: "not-run",
    },
    outputPolicy: {
      emitsCode: false,
      publicationAllowed: false,
      allowedOutputs: ["normalized-brief", "intent-planes", "assumptions", "unknowns", "evidence-ledger"],
    },
  };
}

export const briefSynthesisKit = {
  schemaVersion: "2.0",
  id: "brief-synthesis",
  title: "Brief Synthesis",
  family: "agent-kits",
  version: "0.0.0-draft",
  status: "candidate",
  providerNeutral: true,
  purpose: "Turn an ambiguous design request into explicit intent inputs without generating implementation code.",
  closedInputFields: ["schemaVersion", "request", "surfaceHint", "context", "repairPass"],
  closedOutputFields: [
    "schemaVersion",
    "kit",
    "status",
    "requestDigest",
    "normalizedBrief",
    "intentPlanes",
    "assumptions",
    "unknowns",
    "privateCorpusBoundary",
    "repair",
    "evidence",
    "outputPolicy",
  ],
  stages: [
    { id: "bound", objective: "Validate a closed input and isolate caller-owned facts from reference material." },
    { id: "normalize", objective: "Choose explicit defaults while recording every consequential assumption." },
    { id: "intent", objective: "Express product, content, visual, interaction, accessibility, responsive, motion, performance, and originality intent." },
    { id: "questions", objective: "List unresolved decisions without silently treating them as verified facts." },
    { id: "handoff", objective: "Return JSON-safe planning data and a not-run evidence ledger, never code." },
  ],
  limits: {
    maxRepairPasses: 3,
    repairScope: "one-weakest-field-per-pass",
    emitsCode: false,
    accessesPrivateCorpus: false,
    allowsAutomaticPublication: false,
  },
  evidenceDefaults: {
    textOriginality: "not-run",
    visualOriginality: "not-run",
    accessibility: "not-run",
    performance: "not-run",
    provenance: "not-run",
    humanApproval: "not-run",
  },
} as const satisfies JsonObject;
