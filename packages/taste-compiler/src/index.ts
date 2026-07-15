import {
  BackgroundSpecSchema,
  DesignIntentSchema,
  PromptArtifactSchema,
  chooseDeterministically,
  deterministicId,
  type BackgroundLayer,
  type BackgroundSpec,
  type CompiledArtifact,
  type DesignIntent,
  type PromptArtifact,
  type PromptArtifactKind,
} from "@auora/taste-core";

export const COMPILER_VERSION = "0.1.0";

export interface CompileOptions {
  title?: string;
}

function bullets(label: string, items: readonly string[]): string {
  return `${label}:\n${items.map((item) => `- ${item}`).join("\n")}`;
}

const executionDialects = [
  {
    name: "explanatory",
    grammar: "Let the audience's first unanswered question determine the opening hierarchy. Keep the governing claim beside its strongest proof and remove any element that does not improve comprehension or action.",
    interaction: "Preserve the user's context during state changes, name the input that caused the change, and replace progress with a concrete result or recovery action.",
    section: "Compose the section around one question, one explanatory mechanism, one proof, and one next action. Keep that order intact when the layout stacks.",
  },
  {
    name: "procedural",
    grammar: "Make the sequence of work visible through headings, proximity, and state—not decorative numbering. Give every step a clear input, action, outcome, and recovery path.",
    interaction: "Keep completed work visible, announce the active operation, retain valid input after failure, and return focus to the control that can move the task forward.",
    section: "Compose the section as a short procedure with an orientation, active step, observable result, and recovery behavior that remains usable on narrow screens.",
  },
  {
    name: "comparative",
    grammar: "Align comparable values, keep labels stable, and make the deciding difference visible without relying on color alone. De-emphasize secondary dimensions until requested.",
    interaction: "Retain the comparison baseline while inputs change, identify the source of each difference, and expose the consequence before the user commits.",
    section: "Compose the section around a stable comparison frame, the deciding difference, supporting context, and one action tied to that difference.",
  },
  {
    name: "editorial",
    grammar: "Use measure, spacing, and typographic contrast to support close reading. Let source material and product-specific content shape the composition instead of adding ornamental interface chrome.",
    interaction: "Keep the prior value available when revisions matter, identify the changed content in text, and make save, undo, and recovery consequences explicit.",
    section: "Compose the section as an authored reading sequence with a clear thesis, supporting detail, source context, and a closing action that becomes the final mobile block.",
  },
] as const;

const contextDecisions = [
  {
    name: "proof-proximity",
    visual: "Keep the primary claim and the evidence that supports it in the same visual field; avoid making users infer a relationship across unrelated regions.",
    responsive: "On narrow screens, place the supporting evidence immediately after the claim while preserving its source and interpretation.",
  },
  {
    name: "action-clarity",
    visual: "Give the primary action one unambiguous label, a predictable location, and enough surrounding quiet that it does not compete with secondary controls.",
    responsive: "Keep the primary action reachable without covering content or validation, and retain the same label across viewport changes.",
  },
  {
    name: "state-continuity",
    visual: "Keep the object being changed visible through pending, error, and success states so feedback stays attached to the user's task.",
    responsive: "Preserve the same object, status text, and recovery action when regions stack or controls move.",
  },
  {
    name: "content-led-layout",
    visual: "Choose column count, measure, and density from the actual content and decision complexity rather than forcing a preset card grid.",
    responsive: "Reduce simultaneous columns before reducing legibility, and preserve a logical source order without horizontal overflow.",
  },
  {
    name: "exception-visibility",
    visual: "Show the normal path first, then keep exceptions and limitations close enough to the affected choice that they cannot be mistaken for footnotes.",
    responsive: "Move exceptions directly below the affected choice on narrow screens and keep recovery actions visible.",
  },
  {
    name: "density-by-task",
    visual: "Use compact density for repeated scanning and generous spacing for explanation or consequential decisions; do not apply one density to the entire surface.",
    responsive: "Increase vertical separation between unrelated controls while keeping repeated rows compact enough to scan.",
  },
  {
    name: "constrained-motion",
    visual: "Use motion only to reveal state, preserve spatial continuity, or confirm an action; keep the still composition complete without it.",
    responsive: "Reduce travel distance on smaller screens and provide a static reduced-motion treatment with identical information.",
  },
  {
    name: "source-clarity",
    visual: "Identify the source and freshness of consequential information in plain text without turning provenance into decorative interface chrome.",
    responsive: "Keep source, freshness, and uncertainty labels adjacent to the value they qualify when the layout stacks.",
  },
] as const;

const choreographySignatures = [
  "Open with the governing constraint, expose its accountable owner, then unlock the action only after the adjacent proof reaches a named threshold.",
  "Stage a before-and-after hinge around one immutable baseline; let the user inspect the delta before committing and retain the prior reading afterward.",
  "Arrange input, transformation, and outcome as a three-beat handoff; label every transfer and make the final receipt point back to its originating input.",
  "Begin from a concrete specimen, widen into the governing rule, then return to the specimen with its changed status and provenance visibly attached.",
  "Use progressive disclosure as a measured aperture: summary first, evidence second, edge cases third, with focus returning to the exact control that opened it.",
  "Pair a live estimate with a frozen comparison anchor; announce recalculation, preserve the previous estimate, and identify which input caused the variance.",
  "Build a reversible commit sequence with preview, confirmation, durable receipt, and one bounded undo path that names what will and will not be restored.",
  "Treat uncertainty as structured content: show the unknown value, its reason, the next collection step, and the condition that converts it into verified evidence.",
  "Use a two-lane decision path where recommendation and exception remain parallel until one explicit choice joins them at a shared confirmation state.",
  "Anchor the interaction to a time-stamped snapshot, let edits branch visibly from it, and reconcile the branch only after validation names every conflict.",
  "Make the key comparison scannable by alternating claim and counter-evidence, then close with the selected option and deciding evidence rather than a promotional summary.",
  "Sequence the work as detect, isolate, repair, verify; keep the detected condition visible through repair and require a fresh verification signal before success.",
  "Expose the calculation spine with labeled operands, a human-readable formula, a bounded result, and an expandable note for policy or source assumptions.",
  "Let one persistent status rail carry progress, warnings, and completion; update it without layout shift and mirror every color change in precise text.",
  "Frame the primary action as a custody transfer: name the current holder, requested recipient, transferred payload, acceptance event, and recoverable refusal state.",
  "Use a checkpoint rhythm where each completed step yields a small verifiable artifact; the final state assembles those artifacts into one reviewable record.",
] as const;

const closureSignatures = [
  "Close with the verified condition, responsible actor, observation time, and safe next move in direct language.",
  "Close with expected value, observed value, allowed range, and the chosen response when a variance drives the decision.",
  "Close with sender, recipient, accepted content, refusal path, and a durable reference when ownership changes.",
  "Close with the decisive evidence, its source, confidence state, and a way to retrieve or inspect it.",
  "Close by preserving both prior and current values while identifying the accepted resolution.",
  "Close with satisfied checks, deferred checks, accountable owner, and the next review condition.",
  "Close with the exact measure, allowed range, measurement method, and a clear retest action.",
  "Close by linking the final claim to its input, transformation rule, and verification event in plain text.",
  "Close by separating the selected option, rejected alternative, deciding evidence, and reversible consequence.",
  "Close by naming retained work, corrected condition, retry outcome, and the remaining recovery path.",
  "Close by identifying changed content, the reason for the change, and the value or version it replaces.",
  "Close with the tested boundary, result, responsible role, and exception procedure.",
  "Close with the completed stage, next stage, blocking dependency, and receiving owner.",
  "Close with source, freshness, unresolved uncertainty, and the condition that requires a refresh.",
  "Close with granted scope, withheld scope, expiry condition, and the control that reverses consent.",
  "Close with included fields, omitted sensitive data, generation time, and a verifiable integrity reference.",
] as const;

function executionDialect(intent: DesignIntent) {
  const characters = intent.context.name.normalize("NFKC").toLocaleLowerCase("en-US").match(/[\p{L}\p{N}]/gu) ?? [];
  let hash = 2_166_136_261;
  for (const character of characters) hash = Math.imul(hash ^ (character.codePointAt(0) ?? 0), 16_777_619) >>> 0;
  const grammar = executionDialects[hash & 3]!;
  const interaction = executionDialects[(hash >>> 2) & 3]!;
  const section = executionDialects[(hash >>> 4) & 3]!;
  const contextDecision = contextDecisions[(hash >>> 6) & 7]!;
  const responsiveDecision = contextDecisions[(hash >>> 9) & 7]!;
  const choreography = choreographySignatures[(hash >>> 12) & 15]!;
  const closure = closureSignatures[(hash >>> 16) & 15]!;
  return {
    name: grammar.name,
    grammar: grammar.grammar,
    interaction: interaction.interaction,
    sectionName: section.name,
    section: section.section,
    decisionName: contextDecision.name,
    contextDecision: contextDecision.visual,
    responsiveDecision: responsiveDecision.responsive,
    choreography,
    closure,
  };
}

const numberWords: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };

function requestedScreenCount(intent: DesignIntent): number | null {
  const binding = intent.requirementBindings.find(({ role }) => role === "screen-count");
  const match = binding?.source.toLocaleLowerCase().match(/\b(one|two|three|four|five|six|seven|eight|nine|ten|\d+)(?:[- ]+(?:connected|distinct|total|required|step|stage))?[- ]screens?\b/);
  if (!match?.[1]) return null;
  const parsed = numberWords[match[1]] ?? Number.parseInt(match[1], 10);
  return Number.isFinite(parsed) ? Math.max(3, Math.min(10, parsed)) : null;
}

function mobileScreenContracts(intent: DesignIntent): { screens: string[]; transitions: string[]; invariants: string[] } {
  const requested = requestedScreenCount(intent);
  const count = requested ?? Math.max(5, intent.composition.regions.length);
  const recoveryIndex = Math.max(1, count - 2);
  const fallbackNames = count === 4
    ? [`${intent.context.name} entry`, `${intent.primaryAction} work`, `${intent.context.name} recovery`, `${intent.primaryAction} confirmation`]
    : [`${intent.context.name} entry`, `${intent.primaryAction} work`, `${intent.primaryAction} review`, `${intent.context.name} recovery`, `${intent.primaryAction} confirmation`];
  const assignments = new Map<number, DesignIntent["requirementBindings"]>();
  const assign = (index: number, binding: DesignIntent["requirementBindings"][number]) => assignments.set(index, [...(assignments.get(index) ?? []), binding]);
  for (const [index, binding] of intent.requirementBindings.entries()) {
    if (binding.role === "screen-count" || binding.role === "responsive" || binding.role === "performance") continue;
    const proposedTarget = binding.role === "capture" || binding.role === "permission" || binding.role === "privacy"
      ? Math.min(1, count - 1)
      : binding.role === "validation" ? Math.min(1, count - 1)
        : binding.role === "recovery" ? recoveryIndex
          : binding.role === "receipt" ? count - 1
            : index % count;
    const target = proposedTarget === recoveryIndex && binding.role !== "recovery"
      ? Math.min(1, Math.max(0, recoveryIndex - 1))
      : proposedTarget;
    assign(target, binding);
  }
  const names: string[] = [];
  const screens = Array.from({ length: count }, (_, index) => {
    const region = intent.composition.regions[index];
    const bound = assignments.get(index) ?? [];
    const genericRegion = !region || /^flow-(?:entry|action|feedback|navigation)$/.test(region.id);
    const recoveryBinding = bound.find(({ role }) => role === "recovery");
    const fallback = index === count - 1
      ? `${intent.primaryAction} confirmation`
      : index === recoveryIndex
        ? `${intent.context.name} recovery`
        : index === 0
          ? `${intent.context.name} start`
          : fallbackNames[index] ?? `${intent.primaryAction} detail ${index}`;
    const name = index === recoveryIndex
      ? recoveryBinding?.source.replace(/[-_]+/g, " ") ?? fallback
      : genericRegion
        ? bound[0]?.source.replace(/[-_]+/g, " ") ?? fallback
      : region.id.replace(/[-_]+/g, " ");
    names.push(name);
    const rawContent = bound.length
      ? bound.map(({ decision }) => decision).join(" ")
      : !genericRegion
        ? region.content.join("; ")
        : index === count - 1
          ? `confirmed “${intent.primaryAction}” outcome and a next action tied to ${intent.context.objective}`
          : index === recoveryIndex
            ? `retained ${intent.context.name} draft, failure cause, Retry, and Save for later`
            : intent.context.objective;
    const content = rawContent.replace(/[.\s]+$/u, "");
    const bindingText = bound.length
      ? ` Bound contracts: ${bound.map(({ source, targetId }) => `${targetId} implements “${source}”`).join("; ")}.`
      : "";
    return `Screen ${index + 1} — ${name}: map “${region?.id ?? `generated-${index + 1}`}” to one ${intent.context.name} surface with ${content}. Define its entry condition, visible ${name} content, “${intent.primaryAction}” or a named secondary action, inline validation or status rule, and exit condition.${bindingText}`;
  });
  const countBinding = intent.requirementBindings.find(({ role }) => role === "screen-count");
  if (countBinding) screens.unshift(`${countBinding.targetId} implements “${countBinding.source}”: emit exactly ${count} screens in this single graph; do not append an alternate or generic flow.`);
  const happyPath = Array.from({ length: count }, (_, index) => index).filter((index) => index !== recoveryIndex);
  const transitions = happyPath.slice(0, -1).map((fromPathIndex, pathIndex) => {
    const toPathIndex = happyPath[pathIndex + 1]!;
    const reachesSuccess = toPathIndex === count - 1;
    return `${names[fromPathIndex]} → ${names[toPathIndex]} ${reachesSuccess ? `after “${intent.primaryAction}” succeeds` : "only after local validation"}; Back returns to ${names[fromPathIndex]} without clearing accepted input.`;
  });
  const recoveryReturnIndex = happyPath[Math.max(0, happyPath.length - 2)]!;
  transitions.push(`Network, permission, or synchronization failure routes to Screen ${recoveryIndex + 1} — ${names[recoveryIndex]} with the latest valid draft intact; the normal success path bypasses this screen.`);
  transitions.push(`${names[recoveryIndex]} → ${names[recoveryReturnIndex]} on Retry after the blocking condition clears; Save for later exits without pretending “${intent.primaryAction}” succeeded.`);
  const invariants = intent.requirementBindings
    .filter(({ role }) => role === "responsive" || role === "performance")
    .map(({ source, targetId, decision, acceptance }) => `Flow invariant ${targetId} implements “${source}”: ${decision} Verify: ${acceptance}`);
  return { screens, transitions, invariants };
}

function promptSections(intent: DesignIntent, kind: PromptArtifactKind) {
  const dialect = executionDialect(intent);
  const composition = intent.composition.regions.map(
    (region) => `${region.id}: ${region.layout}. ${region.responsiveBehavior} Content: ${region.content.join("; ")}`,
  );
  const visualSystem = [
    `Direction: ${intent.direction}.`,
    `Audience: ${intent.context.audience.join(", ")}; optimize the first scan for their decision about “${intent.primaryAction}”.`,
    `Product promise: ${intent.context.headline ?? intent.context.objective}.`,
    `Voice: ${intent.context.voice.length ? intent.context.voice.join(", ") : "direct, concrete, and restrained"}; express it in labels, status copy, and proof—not decorative adjectives.`,
    `Type direction: ${intent.context.typeNotes.length ? intent.context.typeNotes.join(", ") : "use the defined display/body roles without an ornamental third family"}.`,
    ...(intent.context.secondaryActions.length ? [`Secondary actions: ${intent.context.secondaryActions.join(", ")}; keep them visibly subordinate and define their destination or state effect.`] : []),
    `Primary action: ${intent.primaryAction}.`,
    `Typography: ${intent.typography.display} for display and ${intent.typography.body} for body; ${intent.typography.scale}.`,
    `Palette: ${intent.color.palette.join(", ")}; material is ${intent.color.material}.`,
    `Composition guidance — ${dialect.name}: ${dialect.grammar}`,
    `State guidance: ${dialect.interaction}`,
    `Context decision — ${dialect.decisionName}: ${dialect.contextDecision}`,
    `Narrow-screen decision: ${dialect.responsiveDecision}`,
    `Interaction sequence: ${dialect.choreography}`,
    `Completion behavior: ${dialect.closure}`,
    intent.color.contrastRule,
    ...intent.originalityHooks.map(({ description }) => `Originality hook: ${description}`),
  ];
  const behavior = [
    `Motion strategy: ${intent.motion.strategy}; show no more than ${intent.motion.maxConcurrentAnimations} animations concurrently.`,
    ...intent.motion.steps.map(
      (step) => `${step.id}: on ${step.trigger}, ${step.behavior} on ${step.target} in ${step.durationMs}ms.`,
    ),
    `For prefers-reduced-motion, use the ${intent.motion.reducedMotion} treatment and preserve all information and actions.`,
    `Model these states: ${intent.requirements.states.join(", ")}.`,
  ];
  const accessibility = [
    "Use semantic landmarks and a logical heading hierarchy.",
    "Keep every action keyboard operable with a visible focus indicator.",
    "Give informative media useful alternative text and mark purely decorative media accordingly.",
    "Meet WCAG AA color contrast in default, hover, focus-visible, disabled, loading, empty, and error states.",
    "Honor prefers-reduced-motion and do not rely on motion alone to communicate status.",
  ];
  const delivery = [
    `Build a ${kind} across ${intent.requirements.breakpoints.join(", ")} breakpoints.`,
    `Target stack: ${intent.requirements.framework ?? "semantic web components with framework-specific details left to the adapter"}.`,
    "Use fluid sizes and containers, then test narrow, intermediate, and wide viewports without horizontal overflow.",
    "Keep implementation provider-agnostic and avoid inaccessible or unresolved placeholder content.",
    ...intent.acceptanceCriteria,
  ];
  for (const binding of intent.requirementBindings) {
    const line = `${binding.targetId} [${binding.role}]: ${binding.decision} Verify: ${binding.acceptance}`;
    if (binding.target === "state" || binding.target === "transition" || binding.target === "motion") behavior.push(line);
    else composition.push(line);
  }

  switch (kind) {
    case "landing-page":
      composition.push(
        `First viewport: pair “${intent.context.headline ?? intent.context.name}” with “${intent.primaryAction}”; place the first proof for ${intent.context.audience[0]} at the fold rather than adding a decorative product mockup.`,
        `Mechanism sequence: unresolved “${intent.context.mustInclude[0] ?? intent.context.objective}” → active “${intent.primaryAction}” → resolved evidence that demonstrates “${intent.context.mustInclude[1] ?? intent.context.objective}”.`,
        `Narrative route: promise → ${intent.context.mustInclude.join(" → ") || "observable mechanism → specific proof"} → objection handling → “${intent.primaryAction}”. Each transition must answer the question raised immediately before it.`,
      );
      behavior.push(`Signature transition: when “${intent.primaryAction}” begins, keep the source content visible, mark the active mechanism step, then replace progress with a concrete outcome tied to “${intent.context.objective}”; keep all secondary feedback under 180ms.`);
      delivery.push("Output contract: concept, audience and primary action; ordered narrative; visual system; interaction; responsive behavior; implementation; acceptance checks.");
      break;
    case "section":
      composition.push(
        `Entry edge: begin with a ${intent.color.palette[2]} orientation rule and the phrase “${intent.context.headline ?? intent.context.name}”; the rule occupies one grid track wide and becomes a top border on narrow screens.`,
        `Exit edge: end only after the evidence for “${intent.context.mustInclude[0] ?? intent.context.objective}” and “${intent.primaryAction}”; return to ${intent.color.palette[0]} with no clipped decoration so an unknown next section can attach cleanly.`,
        `Use intrinsic content height, a self-contained ${intent.composition.container}, and explicit overflow behavior; the isolated preview must explain ${intent.context.mustInclude.join(", ") || intent.context.objective}.`,
        `Distinct section grammar — ${dialect.sectionName}: ${dialect.section}`,
      );
      behavior.push(`For “${intent.primaryAction}”, specify default, focus-visible, press, loading, error, and confirmed states; errors remain beside the control and never erase the evidence for “${intent.context.objective}”.`);
      delivery.push("Output contract: section job; content model; isolated layout; edge contract; visual system; states; responsive behavior; component boundary, props, assets, accessibility, budget; acceptance checks.");
      break;
    case "mobile-flow":
      {
        const graph = mobileScreenContracts(intent);
        composition.splice(0, composition.length, ...graph.screens, ...graph.transitions, ...graph.invariants, "Keep primary actions above the keyboard and inside safe-area insets; preserve one-thumb reach without obscuring validation feedback.");
      }
      behavior.push(
        `State matrix for “${intent.context.objective}”: for loading, empty, validation error, offline, permission denied, success, and recovery, name the affected screen, retained data, visible status, available action, and exit condition.`,
        `Keyboard avoidance, safe-area insets, back gesture, deep-link entry, and resume behavior preserve the latest “${intent.context.name}” draft and return to its mapped screen.`,
      );
      delivery.push("Output contract: goal and success signal; entry points; navigation model; ordered screen flow; full state matrix; keyboard, safe-area, gesture, deep-link and resume behavior; visual motion; implementation; happy-path and recovery acceptance tests.");
      break;
  }

  return { composition, visualSystem, behavior, accessibility, delivery };
}

function compilePrompt(intentInput: DesignIntent, kind: PromptArtifactKind, options: CompileOptions): PromptArtifact {
  const intent = DesignIntentSchema.parse(intentInput);
  if (intent.artifact !== kind) {
    throw new Error(`Cannot compile ${intent.artifact} intent as ${kind}`);
  }

  const compilerVersion = COMPILER_VERSION;
  const sections = promptSections(intent, kind);
  const title = options.title ?? `${intent.context.name} — ${kind}`;
  const negativeConstraints = [
    "Do not copy names, URLs, prompt wording, layouts, or visual signatures from references or benchmark material.",
    "Do not use generic filler copy, unresolved image placeholders, or unlabeled icon-only controls.",
    "Do not hide essential content or primary actions at any breakpoint.",
    "Do not add continuous or decorative motion without a static reduced-motion equivalent.",
    ...intent.context.avoid.map((constraint) => `Do not use ${constraint}.`),
  ];
  const prompt = [
    `Create an implementation-ready ${kind} whose primary action is “${intent.primaryAction}”. Thesis: ${intent.direction}.`,
    bullets("COMPOSITION", sections.composition),
    bullets("VISUAL SYSTEM", sections.visualSystem),
    bullets("BEHAVIOR AND STATES", sections.behavior),
    bullets("ACCESSIBILITY", sections.accessibility),
    bullets("RESPONSIVE DELIVERY", sections.delivery),
    bullets("DO NOT", negativeConstraints),
  ].join("\n\n");
  const id = deterministicId("artifact", {
    intentId: intent.id,
    kind,
    compilerVersion,
    title,
    prompt,
  });

  return PromptArtifactSchema.parse({
    schemaVersion: "1.0",
    id,
    intentId: intent.id,
    briefId: intent.briefId,
    kind,
    format: "implementation-prompt",
    title,
    summary: `Implementation prompt for a ${kind} using ${intent.composition.strategy}.`,
    prompt,
    sections,
    requirements: intent.requirements,
    acceptanceCriteria: intent.acceptanceCriteria,
    negativeConstraints,
    metadata: { compilerVersion, deterministicSeed: intent.seed },
  });
}

export function compileLandingPage(intent: DesignIntent, options: CompileOptions = {}): PromptArtifact {
  return compilePrompt(intent, "landing-page", options);
}

export function compileSection(intent: DesignIntent, options: CompileOptions = {}): PromptArtifact {
  return compilePrompt(intent, "section", options);
}

export function compileMobileFlow(intent: DesignIntent, options: CompileOptions = {}): PromptArtifact {
  return compilePrompt(intent, "mobile-flow", options);
}

function backgroundLayers(intent: DesignIntent, technique: BackgroundSpec["technique"], animated: boolean): BackgroundLayer[] {
  const subject = intent.context.mustInclude[0] ?? intent.context.objective;
  const base: BackgroundLayer = {
    id: "base",
    kind: "base",
    description: `Use ${intent.color.palette[0]} as the stable luminance floor for “${intent.context.name}”, including before enhancement loads.`,
    blendMode: "normal",
    opacity: 1,
    animated: false,
  };
  const variants: Record<BackgroundSpec["technique"], BackgroundLayer[]> = {
    css: [
      { id: "directional-rule", kind: "grid", description: `Draw sparse ${intent.color.palette[2]} rules whose spacing compresses near ${subject} and opens behind copy.`, blendMode: "multiply", opacity: 0.18, animated: false },
      { id: "ambient-wash", kind: "gradient", description: `Place one off-axis ${intent.color.palette[1]} wash outside the protected text column; avoid a centered radial glow.`, blendMode: "screen", opacity: 0.42, animated },
    ],
    svg: [
      { id: "contour", kind: "shape", description: `Build three cropped contour paths from the visual idea of ${subject}; vary stroke width rather than duplicating the path.`, blendMode: "normal", opacity: 0.3, animated },
      { id: "paper-grain", kind: "noise", description: `Apply a seeded ${intent.color.palette[1]} grain mask at subpixel scale to support the ${intent.color.material} material.`, blendMode: "soft-light", opacity: 0.1, animated: false },
    ],
    canvas: [
      { id: "drift-field", kind: "particles", description: `Use fewer than 48 elongated marks to trace the direction of ${subject}; density falls to zero inside the copy-safe region.`, blendMode: "source-over", opacity: 0.34, animated },
      { id: "depth-band", kind: "gradient", description: `Sweep ${intent.color.palette[2]} through one shallow diagonal band that never crosses body copy.`, blendMode: "screen", opacity: 0.36, animated },
      { id: "grain", kind: "noise", description: "Use a deterministic monochrome grain buffer to prevent banding; do not animate the grain seed.", blendMode: "soft-light", opacity: 0.06, animated: false },
    ],
    webgl: [
      { id: "light-plane", kind: "glow", description: `Model ${subject} as a broad grazing light plane in ${intent.color.palette[2]}, clipped before the contrast-safe region.`, blendMode: "screen", opacity: 0.4, animated },
      { id: "flow-lines", kind: "particles", description: `Advect a restrained line field along one vector derived from “${intent.context.objective}”; recycle particles off-canvas without visible spawning.`, blendMode: "add", opacity: 0.22, animated },
      { id: "depth-grid", kind: "grid", description: `Use a low-frequency ${intent.color.palette[1]} grid only to reveal parallax depth near the outer edge.`, blendMode: "soft-light", opacity: 0.12, animated: false },
    ],
  };
  const avoidText = intent.context.avoid.join(" ").toLocaleLowerCase();
  const kindIsForbidden = (kind: BackgroundLayer["kind"]) => {
    if (kind === "particles") return /\bparticles?\b|\bspecks?\b|\bdot[- ]field\b/.test(avoidText);
    if (kind === "grid") return /\bgrids?\b/.test(avoidText);
    if (kind === "glow") return /\bglows?\b/.test(avoidText);
    if (kind === "noise") return /\bnoise\b|\bgrain\b/.test(avoidText);
    if (kind === "gradient") return /\bgradients?\b/.test(avoidText);
    return false;
  };
  const accentKinds = (["shape", "grid", "glow", "particles"] as const).filter((kind) => !kindIsForbidden(kind));
  const layerBindings = intent.requirementBindings.filter(({ target }) => target === "layer");
  const accentBindings: Array<DesignIntent["requirementBindings"][number] | undefined> = layerBindings.length
    ? layerBindings
    : [intent.requirementBindings[0]];
  const accents: BackgroundLayer[] = accentBindings.map((binding, index) => {
    const accentKind = chooseDeterministically(accentKinds.length ? accentKinds : (["shape"] as const), intent.seed, `requirement-accent-${index + 1}`);
    return {
      id: `requirement-accent-${index + 1}`,
      kind: accentKind,
      description: binding
        ? `${binding.targetId} implements “${binding.source}”: ${binding.decision} Express it as one bounded ${accentKind} system with explicit scale, density, and text-safe exclusion geometry.`
        : `Use one bounded ${accentKind} system to embody “${intent.context.objective}” without literal illustration.`,
      blendMode: accentKind === "glow" || accentKind === "particles" ? "screen" : "normal",
      opacity: Math.max(0.12, 0.2 - index * 0.03),
      animated: animated && (accentKind === "glow" || accentKind === "particles"),
    };
  });
  return [base, ...variants[technique].filter(({ kind }) => !kindIsForbidden(kind)), ...accents];
}

function safeZoneGeometry(source: string): string | null {
  if (!/safe|reading|form|copy|data|departure|notice/i.test(source)) return null;
  if (/\b(?:left|west)\b/i.test(source)) return "x 6%–42% (36% width; 6% left inset)";
  if (/\b(?:right|east)\b/i.test(source)) return "x 58%–94% (36% width; 6% right inset)";
  if (/\b(?:upper|top|north)\b/i.test(source)) return "y 6%–38% (32% height; 6% top inset)";
  if (/\b(?:lower|bottom|south)\b/i.test(source)) return "y 62%–94% (32% height; 6% bottom inset)";
  if (/\b(?:center|central|middle)\b/i.test(source)) return "x 20%–80% and y 20%–80% (60% width and height)";
  return null;
}

export function compileBackground(intentInput: DesignIntent, options: CompileOptions = {}): BackgroundSpec {
  const intent = DesignIntentSchema.parse(intentInput);
  if (intent.artifact !== "background") {
    throw new Error(`Cannot compile ${intent.artifact} intent as background`);
  }

  const compilerVersion = COMPILER_VERSION;
  const requirementText = intent.context.mustInclude.join(" ").toLocaleLowerCase();
  const constraintText = [...intent.context.mustInclude, ...intent.context.avoid].join(" ").toLocaleLowerCase();
  const avoidText = intent.context.avoid.join(" ").toLocaleLowerCase();
  const staticRequested = /static[- ]first|static only|fully static|no[- ]?motion|without (?:animation|motion)/.test(requirementText);
  const requestedPrimaryMotion = intent.context.mustInclude.some((item) =>
    /loop|pulse|drift|parallax|refraction|animate|motion|transition/i.test(item)
    && !/fallback|reduced|static|\bno\b|without/i.test(item),
  );
  const forbidsParticles = /no particles?|avoid particles?/.test(constraintText) || /\bparticles?\b|\bspecks?\b|\bdot[- ]field\b/.test(avoidText);
  const forbidsGrid = /no grids?|avoid grids?/.test(constraintText) || /\bgrids?\b/.test(avoidText);
  const techniquePool = (staticRequested || intent.motion.strategy === "none" ? (["css", "svg"] as const) : (["css", "svg", "canvas", "webgl"] as const))
    .filter((candidate) => !(candidate === "css" && forbidsGrid)
      && !(candidate === "canvas" && forbidsParticles)
      && !(candidate === "webgl" && (forbidsParticles || forbidsGrid)));
  const technique = chooseDeterministically(
    techniquePool.length ? techniquePool : (["svg"] as const),
    intent.seed,
    "background-technique",
  );
  const animated = !staticRequested && (requestedPrimaryMotion || intent.motion.strategy !== "none");
  const layers = backgroundLayers(intent, technique, animated);
  const loopSeconds = chooseDeterministically([14, 18, 24] as const, intent.seed, "background-loop");
  const cropAnchor = chooseDeterministically([
    "upper outer third",
    "lower outer quadrant",
    "off-axis side rail",
  ] as const, intent.seed, "background-anchor");
  const defaultMaxInitialKb = technique === "webgl" ? 36 : technique === "canvas" ? 28 : technique === "svg" ? 18 : 12;
  const requestedKb = intent.context.mustInclude.join(" ").match(/\b(\d{1,3})\s*kb\b/i)?.[1];
  const maxInitialKb = requestedKb ? Math.min(defaultMaxInitialKb, Number.parseInt(requestedKb, 10)) : defaultMaxInitialKb;
  const requestedFps = intent.context.mustInclude.join(" ").match(/\b(\d{2,3})\s*fps\b/i)?.[1];
  const targetFps = requestedFps ? Number.parseInt(requestedFps, 10) : 60;
  const bindingText = (target: DesignIntent["requirementBindings"][number]["target"]) => intent.requirementBindings
    .filter((binding) => binding.target === target)
    .map(({ source, targetId, decision, acceptance }) => `${targetId} implements “${source}”: ${decision} Acceptance: ${acceptance}`)
    .join(" ");
  const directionalSafeZones = intent.requirementBindings
    .map(({ source, targetId }) => ({ source, targetId, geometry: safeZoneGeometry(source) }))
    .filter((entry): entry is { source: string; targetId: string; geometry: string } => entry.geometry !== null);
  const negativeConstraints = [
    "Do not place high-frequency detail, bright peaks, or interactive hit targets inside the contrast-safe region.",
    "Do not ship motion without an equivalent static frame or ignore offscreen/document-hidden pausing.",
    ...intent.context.avoid.map((constraint) => `Do not use ${constraint}.`),
  ];
  const responsive = [
    `At narrow viewports, move the ${layers[1]?.id ?? "accent"} toward the ${cropAnchor} and reserve the upper 58% for “${intent.context.headline ?? intent.context.name}”.`,
    directionalSafeZones.length
      ? `At intermediate and wide viewports, preserve ${directionalSafeZones.map(({ source, geometry }) => `“${source}” at ${geometry}`).join("; ")}; signature layers must remain outside each protected rectangle.`
      : /center|reading|text|safe|form zone/i.test(intent.context.mustInclude[0] ?? "")
        ? `At intermediate and wide viewports, keep ${intent.context.mustInclude[0]} inside the central 60% while signature layers remain in the outer 35%.`
      : `At intermediate and wide viewports, let ${intent.context.mustInclude[0] ?? "the signature field"} occupy the outer 35% while the central reading zone stays low-detail.`,
    ...intent.requirementBindings.filter(({ target }) => target === "canvas" || target === "test").map(({ source, targetId, decision }) => `${targetId} implements “${source}”: ${decision}`),
    "Clamp device-pixel-ratio and resize render targets without stretching or horizontal overflow.",
  ];
  const acceptanceCriteria = [
    ...intent.acceptanceCriteria,
    "Foreground text meets WCAG AA contrast over every part of the background.",
    "The static fallback preserves palette, depth, and content-safe zones when prefers-reduced-motion is active.",
  ];
  const implementationPrompt = [
    `Implement a ${technique} atmosphere for “${intent.context.name}” that makes “${intent.context.objective}” perceptible without illustrating it literally. Use ${intent.color.material} character and protect foreground reading first.`,
    bullets("CANVAS AND FOCUS", [
      `Crop anchor: ${cropAnchor}; decorative energy stays outside the central 60% contrast-safe region.`,
      `Foreground promise: “${intent.context.headline ?? intent.context.name}”; primary text and “${intent.primaryAction}” must remain readable over every sampled frame.`,
      ...intent.requirementBindings.map(({ source, targetId }) => `Binding record: ${targetId} is the authoritative structured implementation of “${source}”.`),
    ]),
    bullets("LAYERS", layers.map((layer) => `${layer.id}: ${layer.description} Blend ${layer.blendMode} at ${Math.round(layer.opacity * 100)}% opacity.`)),
    bullets("RESPONSIVE", responsive),
    bullets("ACCESSIBILITY AND MOTION", [
      "Keep decorative layers aria-hidden and non-interactive.",
      "Honor prefers-reduced-motion with a fully static composition and no information loss.",
      "Protect legibility with content-safe zones and WCAG AA contrast at all breakpoints.",
    ]),
    bullets("PERFORMANCE", [
      "Progressively enhance from a CSS fallback and avoid blocking first paint.",
      "Pause animation when offscreen or when the document is hidden.",
      `Target ${targetFps}fps, clamp DPR to 2, and keep initial background code under ${maxInitialKb}KB compressed.`,
    ]),
    bullets("ORIGINALITY", intent.originalityHooks.map(({ description }) => description)),
    bullets("DO NOT", negativeConstraints),
  ].join("\n\n");
  const id = deterministicId("background", {
    intentId: intent.id,
    compilerVersion,
    technique,
    layers,
  });

  return BackgroundSpecSchema.parse({
    schemaVersion: "1.0",
    id,
    intentId: intent.id,
    briefId: intent.briefId,
    kind: "background",
    role: `Create a depth stage for “${intent.context.name}” that supports ${intent.context.audience.join(", ")} while keeping “${intent.primaryAction}” visually dominant.`,
    technique,
    canvas: {
      aspectRatios: ["9:16 narrow portrait", "16:10 wide landscape", "1:1 isolated preview"],
      cropAnchor: `Anchor signature energy to the ${cropAnchor} and keep it away from the primary text column.`,
      focalSafeRegion: `Reserve the central 60% as a stable crop-safe region across aspect ratios. ${bindingText("canvas")}`.trim(),
      contrastSafeRegion: `Maintain a low-detail, predictable-luminance zone behind all body copy and controls.${directionalSafeZones.length ? ` Protected rectangles: ${directionalSafeZones.map(({ source, targetId, geometry }) => `${targetId} “${source}” = ${geometry}`).join("; ")}.` : ""}`,
    },
    palette: intent.color.palette,
    layers,
    edges: {
      crop: "Allow soft fields to crop beyond the viewport without exposing abrupt bounds.",
      bleed: "Bleed the base and texture past every edge by at least one texture period.",
      tile: "Tile only the micro-texture; never tile the focal gradient or signature field.",
      seams: `Overlap tile edges and verify that no seam appears at narrow, square, or ultra-wide crops. ${bindingText("edge")}`.trim(),
    },
    motion: {
      trigger: animated ? "Begin after first paint; pause while offscreen or when the document is hidden." : "No runtime animation.",
      loopSeconds: animated ? loopSeconds : null,
      continuity: `${animated ? `At ${loopSeconds}s, return velocity, field positions, and luminance to their starting values with no visible loop seam.` : "The composition is static; no runtime loop is permitted."} ${bindingText("motion")}`.trim(),
      reducedMotionFrame: "Use the resting frame with the same luminance map, focal balance, and contrast-safe zones.",
    },
    responsive,
    reducedMotionFallback: `Render ${layers.map(({ id }) => id).join(", ")} at their resting values as a static composition with all animation loops disabled and no information loss.`,
    implementationPrompt,
    acceptanceCriteria,
    negativeConstraints,
    delivery: {
      staticFormat: "AVIF fallback with PNG only when alpha support is required",
      runtimeFormat: technique,
      dimensions: "Render from the viewport with responsive backing-store dimensions and DPR clamped to 2.",
      colorSpace: "sRGB",
      transparency: false,
    },
    performanceBudget: { maxInitialKb, targetFps, maxDpr: 2 },
    metadata: { compilerVersion, deterministicSeed: intent.seed },
  });
}

export function compileArtifact(intent: DesignIntent, options: CompileOptions = {}): CompiledArtifact {
  switch (intent.artifact) {
    case "landing-page":
      return compileLandingPage(intent, options);
    case "section":
      return compileSection(intent, options);
    case "mobile-flow":
      return compileMobileFlow(intent, options);
    case "background":
      return compileBackground(intent, options);
  }
}
