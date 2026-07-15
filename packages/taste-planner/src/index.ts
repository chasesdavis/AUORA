import {
  DesignBriefSchema,
  DesignIntentSchema,
  chooseDeterministically,
  deterministicHash,
  deterministicId,
  type AssetItem,
  type CompositionPlan,
  type DesignBrief,
  type DesignBriefInput,
  type DesignIntent,
  type MotionPlan,
} from "@auora/taste-core";

export const PLANNER_VERSION = "0.1.0";

export interface PlannerPolicy {
  seed?: string;
  variationKey?: string;
  composition?: CompositionPlan["strategy"];
  density?: CompositionPlan["density"];
  motion?: MotionPlan["strategy"];
}

const compositionChoices: Record<DesignBrief["artifact"], readonly CompositionPlan["strategy"][]> = {
  "landing-page": ["editorial-stack", "asymmetric-grid", "modular-grid"],
  section: ["asymmetric-grid", "focused-panel", "modular-grid"],
  "mobile-flow": ["focused-panel", "modular-grid", "editorial-stack"],
  background: ["spatial-canvas", "asymmetric-grid"],
};

const directionWords = [
  "quietly confident",
  "editorial and precise",
  "warmly technical",
  "bold but restrained",
] as const;

const spatialLanguage: Record<CompositionPlan["strategy"], string> = {
  "editorial-stack": "an editorial cascade",
  "asymmetric-grid": "a split tempo anchored to an offset spine",
  "modular-grid": "a modular runway with one deliberate break",
  "focused-panel": "a centered monolith inside a quiet field",
  "spatial-canvas": "a framed spatial field with protected contrast zones",
};

const typographyPairs = [
  { display: "characterful display sans", body: "high-legibility grotesk" },
  { display: "contemporary editorial serif", body: "neutral humanist sans" },
  { display: "compact neo-grotesk", body: "open-form text sans" },
] as const;

const defaultPalettes = [
  ["ink", "warm-white", "electric-cobalt", "mist-gray"],
  ["deep-navy", "paper", "signal-coral", "slate"],
  ["charcoal", "soft-cream", "acid-lime", "cool-gray"],
] as const;

function regionDefaults(artifact: DesignBrief["artifact"]): Array<[string, string, string]> {
  switch (artifact) {
    case "landing-page":
      return [
        ["hero", "orientation", "headline, value proposition, primary action"],
        ["proof", "credibility", "evidence and trust signals"],
        ["capabilities", "understanding", "benefits expressed through concrete details"],
        ["conversion", "decision", "objection handling and final action"],
      ];
    case "section":
      return [
        ["section-intro", "orientation", "eyebrow, heading, and supporting copy"],
        ["section-body", "understanding", "primary content and visual support"],
        ["section-action", "decision", "clear next action"],
      ];
    case "mobile-flow":
      return [
        ["flow-entry", "orientation", "current state and primary task"],
        ["flow-action", "interaction", "focused input and primary action"],
        ["flow-feedback", "confirmation", "progress, errors, and completion"],
        ["flow-navigation", "wayfinding", "back, close, and continuation controls"],
      ];
    case "background":
      return [
        ["atmosphere", "environment", "base field and depth"],
        ["focal-field", "emphasis", "controlled focal energy"],
        ["content-safe-zone", "legibility", "quiet area behind foreground content"],
      ];
  }
}

function makeComposition(brief: DesignBrief, seed: string, policy: PlannerPolicy): CompositionPlan {
  const defaults = regionDefaults(brief.artifact);
  const sourceRegions = brief.content.blocks.length > 0
    ? brief.content.blocks.map(
        (block, index): [string, string, string] => [
          block.id,
          block.role,
          [block.heading, block.body, ...block.items].filter((item): item is string => Boolean(item)).join(", ") || block.role,
        ],
      )
    : defaults;
  const strategy = policy.composition
    ?? chooseDeterministically(compositionChoices[brief.artifact], seed, "composition");
  const density = policy.density
    ?? chooseDeterministically(["airy", "balanced", "dense"] as const, seed, "density");

  const regions = sourceRegions.map(([id, role, content], index) => ({
    id,
    role,
    priority: index + 1,
    layout: `${strategy}; ${index % 2 === 0 ? "lead-aligned" : "counter-aligned"}`,
    content: [content],
    responsiveBehavior:
      brief.artifact === "mobile-flow"
        ? "Preserve one-thumb reach and stack without hidden essential actions."
        : "Collapse to a single reading column while preserving hierarchy and source order.",
  }));

  return {
    strategy,
    density,
    container: brief.artifact === "mobile-flow" ? "edge-aware mobile viewport" : "centered fluid container with intentional full-bleed moments",
    grid: brief.artifact === "mobile-flow" ? "4-column mobile grid" : "12-column fluid grid",
    readingOrder: regions.map(({ id }) => id),
    regions,
    breakpoints: brief.requirements.breakpoints,
  };
}

function makeMotion(brief: DesignBrief, seed: string, policy: PlannerPolicy): MotionPlan {
  const primaryStaticRequested = brief.artifact === "background" && brief.mustInclude.some((item) => /static[- ]first|static only|fully static|no[- ]?motion|without (?:animation|motion)/i.test(item));
  const primaryMotionRequested = brief.artifact === "background" && brief.mustInclude.some((item) =>
    /loop|pulse|drift|parallax|refraction|animate|motion|transition/i.test(item)
    && !/fallback|reduced|static|\bno\b|without/i.test(item),
  );
  const strategy = primaryStaticRequested
    ? "none"
    : primaryMotionRequested
      ? policy.motion === "expressive" ? "expressive" : "subtle"
      : policy.motion ?? chooseDeterministically(["none", "subtle", "subtle", "expressive"] as const, seed, "motion");
  const primaryAction = brief.primaryAction ?? brief.content.callsToAction[0] ?? brief.objective;
  const steps: MotionPlan["steps"] = strategy === "none"
    ? []
    : [
        {
          id: "primary-reveal",
          trigger: "load",
          target: brief.content.headline ?? brief.name,
          behavior: `reveal the “${brief.name}” promise before its supporting proof, using opacity and one short-distance transform`,
          durationMs: strategy === "expressive" ? 520 : 280,
          essential: false,
        },
        {
          id: "interactive-feedback",
          trigger: "state-change",
          target: `the “${primaryAction}” control and its adjacent status region`,
          behavior: `move from ready to working to a plain-language result tied to “${brief.objective}”, without shifting layout`,
          durationMs: 160,
          essential: false,
        },
      ];

  return {
    strategy,
    reducedMotion: "static",
    steps,
    maxConcurrentAnimations: strategy === "none" ? 0 : 2,
    performanceNotes: [
      "Animate only transform and opacity where possible.",
      "Disable non-essential movement when prefers-reduced-motion is active.",
    ],
  };
}

function makeAssets(brief: DesignBrief): { items: AssetItem[]; unresolvedIds: string[] } {
  const requested = brief.mustInclude.filter((item) => {
    const authoredVisual = /image|photo|video|illustration|texture|icon/i.test(item);
    const runtimeCapture = brief.artifact === "mobile-flow" && /capture|camera|take|scan|record|upload/i.test(item);
    return authoredVisual && !runtimeCapture;
  });
  const items = requested.map((description, index): AssetItem => {
    const type: AssetItem["type"] = /video/i.test(description)
      ? "video"
      : /icon/i.test(description)
        ? "icon"
        : /illustration/i.test(description)
          ? "illustration"
          : /texture/i.test(description)
            ? "texture"
            : "image";
    const decorative = /decorative|texture|atmosphere/i.test(description);
    return {
      id: `asset-${index + 1}`,
      role: "requested visual",
      type,
      source:
        brief.assetPolicy === "provided-only"
          ? "provided"
          : brief.assetPolicy === "rights-safe-generated"
            ? "rights-safe-generated"
            : brief.assetPolicy === "system-only"
              ? "system"
              : "none",
      description,
      ...(decorative ? {} : { altText: `Describe the purpose of: ${description}` }),
      decorative,
      resolved: false,
    };
  });

  return { items, unresolvedIds: items.map(({ id }) => id) };
}

function requirementRole(source: string): DesignIntent["requirementBindings"][number]["role"] {
  if (/\b(?:one|two|three|four|five|six|seven|eight|nine|ten|\d+)(?:[- ]+(?:connected|distinct|total|required|step|stage))?[- ]screens?\b/i.test(source)) return "screen-count";
  if (/capture|camera|photo|scan|record|upload|field input|manual .*(?:id|entry|input).*fallback/i.test(source)) return "capture";
  if (/offline|retry|recover|failure|sync|queue/i.test(source)) return "recovery";
  if (/permission|location access|camera access|microphone/i.test(source)) return "permission";
  if (/privacy|redact|consent|secure|sensitive/i.test(source)) return "privacy";
  if (/(?:child|seal|identity|consent|reviewer) confirmation/i.test(source)) return "validation";
  if (/receipt|confirmation|success|status/i.test(source)) return "receipt";
  if (/validate|validation|required|invalid/i.test(source)) return "validation";
  if (/safe[- ]area|keyboard|responsive|breakpoint|portrait|landscape/i.test(source)) return "responsive";
  if (/fallback|delivery|print|projector|low[- ]power|fps|kilobyte|\bkb\b|performance|budget|load/i.test(source)) return "performance";
  if (/static|motion|loop|animate|drift|flash|flicker|transition|reactiv|pulse|parallax/i.test(source)) return "motion";
  if (/texture|gradient|light|grid|particle|color|background|layer|luminance|grayscale|tone|motif|reading zone|form zone|safe[- ]?(?:zone|region|column|bay)|text[- ]safe|notice bay/i.test(source)) return "visual";
  if (/back|close|deep link|navigation|gesture/i.test(source)) return "navigation";
  if (/empty|error|loading|disabled|state/i.test(source)) return "state";
  if (/copy|headline|proof|comparison|content|story/i.test(source)) return "content";
  return "other";
}

function directionalSafeZoneGeometry(source: string): string | null {
  if (!/safe|reading|form|copy|data|departure|notice/i.test(source)) return null;
  if (/\b(?:left|west)\b/i.test(source)) return "set x from 6% to 42% (36% width), with a 6% left inset";
  if (/\b(?:right|east)\b/i.test(source)) return "set x from 58% to 94% (36% width), with a 6% right inset";
  if (/\b(?:upper|top|north)\b/i.test(source)) return "set y from 6% to 38% (32% height), with a 6% top inset";
  if (/\b(?:lower|bottom|south)\b/i.test(source)) return "set y from 62% to 94% (32% height), with a 6% bottom inset";
  if (/\b(?:center|central|middle)\b/i.test(source)) return "set x from 20% to 80% and y from 20% to 80% (60% width and height)";
  return null;
}

function backgroundRequirementDecision(source: string, role: DesignIntent["requirementBindings"][number]["role"], target: DesignIntent["requirementBindings"][number]["target"]): string {
  if (role === "motion") {
    if (/no flash|no flicker|no pulse/i.test(source)) return `Keep “${source}” invariant by prohibiting luminance spikes, flashes, and unbounded pulse amplitude in every runtime and fallback frame.`;
    if (/reduced|static|still|resting frame|fallback/i.test(source)) {
      return `Separate “${source}” by mode: a named layer may move only in the default runtime; reduced-motion and static delivery use its non-animated resting frame with identical geometry, luminance, and information.`;
    }
    return `Implement “${source}” in the motion contract with a named moving layer, bounded amplitude, loop or transition timing, pause behavior, and an equivalent resting frame.`;
  }
  if (role === "performance") {
    const fps = source.match(/\b(\d{2,3})\s*fps\b/i)?.[1];
    if (fps) return `Set the authoritative runtime target for “${source}” to ${fps}fps and generate matching prompt prose, budget metadata, and a lower-power fallback test.`;
    if (/low[- ]power/i.test(source)) return `For “${source}”, reduce DPR to 1, halve moving-layer density, cap the frame rate, and fall back to the approved resting frame when the device misses budget.`;
    if (/print|projector|grayscale/i.test(source)) return `Produce “${source}” as a named delivery variant with remapped luminance, no runtime motion, preserved safe zones, and a snapshot acceptance test.`;
    return `Verify “${source}” through the structured ${target} contract with one authoritative numeric or snapshot threshold and a named fallback.`;
  }
  if (role === "visual") {
    const geometry = directionalSafeZoneGeometry(source);
    return geometry
      ? `Express “${source}” as named safe-zone geometry: ${geometry}; keep signature layers outside those bounds, hold predictable luminance behind content, and preserve the bounds through every crop.`
      : `Express “${source}” through a named layer or safe-zone geometry with explicit position, scale, density, luminance, and crop behavior.`;
  }
  if (role === "responsive") return `Lock “${source}” into the canvas contract with distinct narrow, square, and wide crop coordinates plus a text-safe invariant.`;
  if (/seam/i.test(source)) return `Verify “${source}” at every tile, display, and crop boundary; edge pixels and luminance must join without a visible discontinuity.`;
  return `Resolve “${source}” in the structured ${target} contract with named geometry, an observable state or delivery variant, and a measurable fallback.`;
}

function mobileRequirementDecision(source: string, role: DesignIntent["requirementBindings"][number]["role"], targetId: string): string {
  if (/reorder|drag|non[- ]gesture|gesture alternative|move (?:up|down)/i.test(source)) {
    return `Implement “${source}” in ${targetId} with a drag handle plus persistent Move up and Move down controls; update logical focus order after every move, retain focus on the moved item, and announce its new position through a polite live region.`;
  }
  if (/duplicate|merge|conflict|version/i.test(source)) {
    return `Resolve “${source}” in ${targetId} by showing local and remote values side by side, letting the user keep local, keep remote, or choose per field, previewing the merged record, then retrying sync and confirming the accepted version without discarding the draft.`;
  }
  if (/platform.*(?:change|closed|unavailable|replacement)|replacement.*platform/i.test(source)) {
    return `Resolve “${source}” in ${targetId} by naming the unavailable platform, offering a filtered replacement-platform selector, showing changed route or timing details, requiring renewed staff acknowledgment, and retrying only after the replacement is confirmed.`;
  }
  if (role === "screen-count") return "Use the requested screen count as the graph size; do not append a parallel generic flow.";
  if (role === "capture") return `Place “${source}” on the work screen with permission, validation, persistence, and retry behavior.`;
  if (role === "recovery") return `Route “${source}” through a recovery transition that identifies the blocking condition, preserves the latest valid local draft, offers one condition-specific repair action, retries only after that repair, and confirms the recovered outcome.`;
  if (role === "responsive") return `Apply “${source}” as a flow-wide layout invariant on every screen, keyboard state, orientation, and safe-area inset.`;
  if (role === "performance") return `Verify “${source}” as a flow-wide delivery budget with a named measurement and failure threshold.`;
  return `Bind “${source}” to ${targetId} with an explicit entry condition, visible status, concrete interaction mechanics, and verified next action.`;
}

function webRequirementDecision(source: string, targetId: string): string {
  if (/timeline|journey|trail|sequence|chronology|rail|strip|timetable|progression/i.test(source)) return `Render “${source}” in ${targetId} as an ordered sequence with labeled steps, real example values, current/completed states, and a narrow-screen reading order.`;
  if (/comparison|matrix|before[- ]after|two[- ]route|dimension|cost range|price range/i.test(source)) return `Build “${source}” in ${targetId} as a labeled comparison with aligned attributes, explicit unknown values, keyboard-readable row order, and a visible decision outcome.`;
  if (/selector|toggle|choice|filter|slider|control|request|input/i.test(source)) return `Implement “${source}” in ${targetId} as a labeled control with accepted values or min/max/step, format validation, selected/disabled/loading/error states, keyboard behavior, and adjacent result feedback.`;
  if (/receipt|confirmation|success/i.test(source)) return `Implement “${source}” in ${targetId} as a persistent confirmed state showing what changed, a reference value, recovery or undo guidance, and the next safe action.`;
  if (/empty|expired|unsupported|error|invalid|state/i.test(source)) return `Model “${source}” in ${targetId} as a first-class state with cause, retained context, one recovery action, and a success exit condition.`;
  if (/method|formula|explanation|disclosure|disclaimer|source note|privacy|boundary|rule/i.test(source)) return `Make “${source}” in ${targetId} an adjacent evidence disclosure with named inputs, a worked example, source or policy context, and an expandable plain-language explanation that remains visible before action.`;
  if (/proof|reading|evidence|rate|availability|capacity|cost|wage|energy|moisture/i.test(source)) return `Represent “${source}” in ${targetId} with a labeled measure, unit, comparison baseline, source/status label, and one concrete specimen value.`;
  if (/print|export|offline copy|clinician list/i.test(source)) return `Provide “${source}” from ${targetId} as a semantic print/export view that preserves headings, evidence labels, dates, and a visible generated/success state.`;
  return `Create a named “${source}” component in ${targetId} with a concrete data model, visible example content, state behavior, responsive rule, and testable completion condition.`;
}

function requirementBindings(brief: DesignBrief): DesignIntent["requirementBindings"] {
  return brief.mustInclude.map((source, index) => {
    const role = requirementRole(source);
    const target: DesignIntent["requirementBindings"][number]["target"] = brief.artifact === "background"
      ? role === "motion" ? "motion" : role === "responsive" ? "canvas" : role === "performance" ? "test" : role === "visual" ? "layer" : "edge"
      : brief.artifact === "mobile-flow"
        ? role === "screen-count" || role === "capture" || role === "permission" ? "screen" : role === "recovery" || role === "navigation" ? "transition" : role === "responsive" || role === "performance" ? "test" : "state"
        : role === "state" || role === "validation" || role === "receipt" ? "state" : "region";
    const targetId = `${target}-${index + 1}`;
    const decision = brief.artifact === "mobile-flow"
      ? mobileRequirementDecision(source, role, targetId)
      : brief.artifact === "background"
        ? backgroundRequirementDecision(source, role, target)
        : webRequirementDecision(source, targetId);
    return {
      id: `requirement-${index + 1}`,
      source,
      role,
      target,
      targetId,
      decision,
      acceptance: `The delivered ${brief.artifact} exposes “${source}” in ${targetId} and its behavior can be verified without interpreting mood language.`,
    };
  });
}

export function planDesign(briefInput: DesignBrief | DesignBriefInput, policy: PlannerPolicy = {}): DesignIntent {
  const brief = DesignBriefSchema.parse(briefInput);
  const variationKey = policy.variationKey ?? "baseline";
  const seed = policy.seed ?? deterministicHash({ brief, variationKey, planner: PLANNER_VERSION });
  const composition = makeComposition(brief, seed, policy);
  const typePair = chooseDeterministically(typographyPairs, seed, "type");
  const palette = brief.brand.colors.length >= 3
    ? brief.brand.colors
    : [...brief.brand.colors, ...chooseDeterministically(defaultPalettes, seed, "palette")].slice(0, 4);
  const direction = `${chooseDeterministically(directionWords, seed, "direction")} through ${spatialLanguage[composition.strategy]}, made memorable by a state transition tied to “${brief.objective}”`;
  const assets = makeAssets(brief);
  const intentId = deterministicId("intent", { brief, policy, seed });

  return DesignIntentSchema.parse({
    schemaVersion: "1.0",
    id: intentId,
    briefId: brief.id,
    artifact: brief.artifact,
    seed,
    direction,
    primaryAction: brief.primaryAction ?? brief.content.callsToAction[0] ?? brief.objective,
    context: {
      name: brief.name,
      objective: brief.objective,
      audience: brief.audience,
      ...(brief.content.headline ? { headline: brief.content.headline } : {}),
      ...(brief.content.summary ? { summary: brief.content.summary } : {}),
      callsToAction: brief.content.callsToAction,
      secondaryActions: brief.content.callsToAction.slice(1),
      voice: brief.brand.voice,
      typeNotes: brief.brand.typeNotes,
      mustInclude: brief.mustInclude,
      avoid: brief.avoid,
    },
    designPrinciples: [
      "Establish one unmistakable primary action and a calm hierarchy around it.",
      "Use contrast, space, and type before decoration to create emphasis.",
      "Make every responsive change preserve meaning, order, and operability.",
      `Express the brief through ${composition.strategy} rather than a generic component stack.`,
    ],
    hierarchy: [
      brief.content.headline ?? brief.name,
      brief.objective,
      ...composition.regions.map(({ role }) => role),
    ],
    typography: {
      display: typePair.display,
      body: typePair.body,
      scale: brief.artifact === "mobile-flow" ? "compact 1.2 modular scale" : "fluid 1.25 modular scale",
      rules: [
        "Limit primary display copy to a readable measure and use balanced wrapping intentionally.",
        "Keep body copy between 45 and 75 characters per line with a minimum 1.5 line-height.",
      ],
    },
    color: {
      palette,
      material: chooseDeterministically(["matte", "softly luminous", "paper-like"] as const, seed, "material"),
      contrastRule: "All text and controls must meet WCAG AA contrast in every state.",
    },
    composition,
    motion: makeMotion(brief, seed, policy),
    assets: {
      policy: brief.assetPolicy,
      items: assets.items,
      unresolvedIds: assets.unresolvedIds,
      licensingNotes: ["Use only provided, owned, licensed, or rights-safe generated assets; record provenance before publication."],
    },
    originalityHooks: [
      {
        id: "structural-hook",
        description: `Use a ${composition.strategy} rhythm whose deliberate break introduces “${brief.mustInclude[0] ?? brief.name}” at the decision point.`,
        rationale: "A brief-specific spatial rhythm creates recognition without borrowing source expression.",
      },
      {
        id: "interaction-hook",
        description: `Make “${brief.primaryAction ?? brief.content.callsToAction[0] ?? brief.objective}” visibly progress from ready to working to an outcome that proves “${brief.objective}”.`,
        rationale: "Product behavior tied to the actual objective is more distinctive than decorative novelty.",
      },
      {
        id: "material-hook",
        description: `Pair ${palette[0]} with a controlled ${palette[2]} focal field and quiet content-safe zones.`,
        rationale: "A repeatable material rule gives the artifact its own visual logic and protects legibility.",
      },
    ],
    requirementBindings: requirementBindings(brief),
    requirements: brief.requirements,
    acceptanceCriteria: [
      "Implement every named content region and required interaction state.",
      "Preserve semantic reading order and full keyboard operability at every breakpoint.",
      "Provide a static prefers-reduced-motion experience with no information loss.",
      "Resolve every asset and attach complete provenance before publication.",
      ...brief.mustInclude.map((item) => `Demonstrate “${item}” through a named region, state, or transition with an observable acceptance check.`),
    ],
  });
}
