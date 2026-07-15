export type DocBlock =
  | { kind: "paragraph"; text: string }
  | { kind: "list"; style: "bullet" | "check"; items: string[] }
  | { kind: "code"; title: string; language: string; code: string }
  | { kind: "table"; caption: string; columns: string[]; rows: string[][] }
  | { kind: "callout"; tone: "note" | "warning"; title: string; text: string };

export interface DocSection {
  id: string;
  title: string;
  blocks: DocBlock[];
}

export interface DocNavItem {
  slug: string;
  title: string;
}

export interface DocChapter {
  slug: string;
  order: number;
  group: "Start" | "System" | "Interfaces" | "Quality";
  title: string;
  description: string;
  readingTime: string;
  sections: DocSection[];
  previous?: DocNavItem;
  next?: DocNavItem;
}

type DocChapterInput = Omit<DocChapter, "previous" | "next">;

const chapterInputs: DocChapterInput[] = [
  {
    slug: "overview",
    order: 1,
    group: "Start",
    title: "What AUORA is",
    description: "A local implementation workspace for deterministic V1 design contracts and an in-progress V2 signed-catalog trust plane.",
    readingTime: "7 min",
    sections: [
      {
        id: "system-not-gallery",
        title: "A design system for decisions, not screenshots",
        blocks: [
          {
            kind: "paragraph",
            text: "AUORA is an open-source design intelligence implementation workspace. V1 provides a legacy local preview pipeline and catalog; V2 is an implementation draft for exact-source candidates, digest-bound evidence, signed releases, and signed catalog generations. No package is represented here as a public npm release, the V1 catalog has zero public installs, and no V2 artifact has been released.",
          },
          {
            kind: "paragraph",
            text: "The framework does not hide judgment behind a single taste score. A DesignBrief records the job and constraints. A DesignIntent records the chosen hierarchy, composition, type, color, motion, assets, responsive behavior, and acceptance criteria. The compiler turns that intent into a surface-specific artifact, and the evaluator reports which gates passed or remain blocked.",
          },
          {
            kind: "list",
            style: "check",
            items: [
              "Typed inputs and outputs at every durable seam",
              "Deterministic planning and compilation for reproducible review",
              "Separate contracts for landing pages, sections, mobile flows, and backgrounds",
              "A 60-record legacy V1 Preview/Lab catalog spanning seven families",
              "V2 contracts that fail closed when release evidence or signatures are missing",
            ],
          },
        ],
      },
      {
        id: "artifact-lifecycle",
        title: "The artifact lifecycle",
        blocks: [
          {
            kind: "table",
            caption: "AUORA artifact lifecycle",
            columns: ["Stage", "Owned contract", "Question answered"],
            rows: [
              ["Brief", "DesignBrief", "What must this artifact help someone accomplish?"],
              ["Plan", "DesignIntent", "What design decisions bind the requirements to an observable system?"],
              ["Compile", "PromptArtifact or BackgroundSpec", "What must an implementation include and verify?"],
              ["Evaluate", "ArtifactEvaluation", "Which declared V1 contract gates pass, and which external evidence remains missing?"],
              ["Release", "Signed V2 manifest", "Which exact source and digest-bound evidence received authorized approval?"],
            ],
          },
          {
            kind: "callout",
            tone: "note",
            title: "Draft-ready is not publishable",
            text: "An artifact can be coherent enough for another iteration while still missing measured originality, provenance, rendered compatibility, or human approval. AUORA preserves that distinction instead of converting missing evidence into a passing claim.",
          },
        ],
      },
      {
        id: "choose-interface",
        title: "Choose the interface that matches the caller",
        blocks: [
          {
            kind: "table",
            caption: "AUORA interfaces",
            columns: ["Caller", "Interface", "Use it for"],
            rows: [
              ["TypeScript application", "@auora/sdk", "High-level compilation, evaluation, and registry discovery"],
              ["Framework integrator", "@auora/taste-* packages", "Direct typed composition at a specific package seam"],
              ["React application", "@auora/taste-react", "Applying validated intent as CSS variables and semantic attributes"],
              ["Shell or release script", "auora CLI", "V1 drafts or V2 signed-snapshot verification and read-only inspection"],
              ["Web runtime", "@auora/taste-api", "Mounting a self-operated Fetch router"],
              ["Agent client", "@auora/taste-mcp", "Local V1 operations plus verified-catalog V2 tools and resources"],
              ["V1 UI consumer", "@auora/registry", "Inspecting legacy Preview/Lab metadata locally"],
              ["V2 Node host", "@auora/sdk/v2-node", "Verifying a signed catalog snapshot before discovery or delivery planning"],
            ],
          },
        ],
      },
      {
        id: "non-goals",
        title: "Deliberate non-goals",
        blocks: [
          {
            kind: "list",
            style: "bullet",
            items: [
              "AUORA is not a hosted endpoint or managed identity provider.",
              "AUORA does not turn a reference product into copied source, names, or visual signatures.",
              "AUORA does not treat a generated prompt, a rubric score, or a clean build as publication evidence by itself.",
              "AUORA does not require Tailwind, a dashboard shell, a proprietary runtime, or a specific model provider.",
              "AUORA does not expose private research inputs through its public packages, registry, API, or MCP resources.",
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "installation",
    order: 2,
    group: "Start",
    title: "Installation",
    description: "Build unpublished packages from the workspace and run the complete monorepo when contributing across contracts, artifacts, and product surfaces.",
    readingTime: "8 min",
    sections: [
      {
        id: "requirements",
        title: "Runtime requirements",
        blocks: [
          {
            kind: "paragraph",
            text: "The AUORA workspace targets Node.js 22 or newer and records pnpm 9.15.9 as its package manager. The TypeScript packages are ESM-first and compile to ES2022. React bindings declare React 19 as a peer dependency within the React 19 major.",
          },
          {
            kind: "code",
            title: "environment-check.sh",
            language: "bash",
            code: `node --version
pnpm --version

# Expected by this repository
# Node >= 22
# pnpm 9.15.9`,
          },
        ],
      },
      {
        id: "package-map",
        title: "Install by responsibility",
        blocks: [
          {
            kind: "table",
            caption: "AUORA package map",
            columns: ["Package", "Responsibility", "Typical companion"],
            rows: [
              ["@auora/sdk", "High-level local pipeline and registry discovery", "taste packages and registry"],
              ["@auora/taste-core", "Schemas, shared types, parsers, deterministic helpers", "zod"],
              ["@auora/taste-planner", "DesignBrief to DesignIntent", "taste-core"],
              ["@auora/taste-compiler", "DesignIntent to compiled artifact", "taste-core"],
              ["@auora/taste-evals", "Quality, originality, rubric, and diversity gates", "taste-core"],
              ["@auora/taste-react", "DOM adapter for a validated DesignIntent", "react 19"],
              ["@auora/taste-cli", "V1 drafts plus V2 signed-snapshot verification and inspection", "V1 pipeline and V2 SDK"],
              ["@auora/registry", "Legacy V1 Preview/Lab metadata and local delivery declarations", "none at runtime"],
              ["@auora/catalog-contracts", "V2 Design Graph, artifact, evidence, release, and catalog schemas", "zod"],
              ["@auora/release-engine", "Node-specific V2 digest and Ed25519 verification", "node:crypto"],
              ["@auora/sdk/v2-node", "Node-specific signed V2 catalog loader and query API", "catalog and release packages"],
              ["@auora/taste-api", "V1 typed service and Fetch router", "registry and pipeline packages"],
              ["@auora/taste-api/catalog-node", "Node-specific V2 verified-catalog Fetch router", "V2 SDK and release packages"],
              ["@auora/taste-mcp", "Local V1 and verified-catalog V2 MCP stdio adapter", "taste-api and MCP SDK"],
            ],
          },
          {
            kind: "code",
            title: "install-sdk.sh",
            language: "bash",
            code: `# From a clone of the AUORA workspace
pnpm --filter @auora/sdk build
pnpm --filter @auora/sdk test`,
          },
          {
            kind: "code",
            title: "install-react.sh",
            language: "bash",
            code: `# From a clone of the AUORA workspace
pnpm --filter @auora/taste-react build`,
          },
        ],
      },
      {
        id: "workspace-setup",
        title: "Run the repository",
        blocks: [
          {
            kind: "code",
            title: "workspace.sh",
            language: "bash",
            code: `pnpm install
pnpm dev

# The store uses port 3010 by default.
# Run the complete verification pipeline before release work.
pnpm check:release`,
          },
          {
            kind: "paragraph",
            text: "The release check validates the AUORA design skill, runs strict project typechecks, executes unit tests, builds all workspace packages and the store, then runs Playwright end-to-end coverage. Use narrower commands while iterating, but finish with the repository-level check when a change crosses package seams.",
          },
          {
            kind: "list",
            style: "bullet",
            items: [
              "pnpm typecheck — project references plus the store typecheck",
              "pnpm test — Vitest across package tests",
              "pnpm build — every workspace package with a build script",
              "pnpm registry:build — rebuild generated registry indexes and delivery payloads",
              "pnpm test:e2e — browser routes, interactions, accessibility, and viewport checks",
            ],
          },
        ],
      },
      {
        id: "version-boundaries",
        title: "Version and environment boundaries",
        blocks: [
          {
            kind: "callout",
            tone: "warning",
            title: "Pin what you deploy",
            text: "Deterministic output depends on the brief, policy, planner version, compiler version, and package implementation. Persist those values with an artifact when historical reconstruction matters, and pin package versions in managed MCP or API environments.",
          },
          {
            kind: "paragraph",
            text: "Workspace packages currently declare 0.1.0, but that value does not imply public npm availability. Legacy V1 records carry declared semantic versions without authenticated release authority. A future V2 artifact version will identify immutable signed source independently of framework package versions.",
          },
          {
            kind: "callout",
            tone: "note",
            title: "Workspace packages are not npm releases",
            text: "Package names document the intended public boundaries and work inside this monorepo. Public pnpm add or pnpm dlx commands must not be presented as available until a verified npm release exists.",
          },
        ],
      },
    ],
  },
  {
    slug: "design-language",
    order: 3,
    group: "System",
    title: "Design language",
    description: "The durable vocabulary AUORA uses to keep creative direction specific, implementation-ready, and testable without flattening every surface into one style.",
    readingTime: "12 min",
    sections: [
      {
        id: "design-brief",
        title: "DesignBrief: describe the job",
        blocks: [
          {
            kind: "paragraph",
            text: "A DesignBrief is the source contract. It names the artifact kind, objective, audience, content, primary action, brand direction, delivery requirements, required elements, exclusions, and asset policy. Defaults fill routine delivery expectations, but they do not invent the product objective or audience.",
          },
          {
            kind: "code",
            title: "brief.ts",
            language: "ts",
            code: `import type { DesignBriefInput } from "@auora/taste-core";

export const brief: DesignBriefInput = {
  id: "field-evidence",
  artifact: "mobile-flow",
  name: "Field evidence",
  objective: "Capture and preserve an observation while offline",
  primaryAction: "Save observation",
  audience: ["field researchers"],
  content: {
    headline: "Keep the observation, even off-grid.",
    blocks: [],
    callsToAction: ["Save observation"],
  },
  brand: {
    voice: ["quiet", "precise"],
    colors: ["moss", "paper", "graphite"],
    typeNotes: ["compact labels", "open-form body"],
  },
  mustInclude: ["five connected screens", "offline recovery"],
  avoid: ["phone mockup scene", "floating glass cards"],
  assetPolicy: "no-external-assets",
};`,
          },
        ],
      },
      {
        id: "design-intent",
        title: "DesignIntent: record the decisions",
        blocks: [
          {
            kind: "paragraph",
            text: "The planner expands the brief into a DesignIntent. That intent carries a deterministic seed, direction, primary action, design principles, hierarchy, typography, color, composition, motion, assets, originality hooks, requirement bindings, delivery requirements, and acceptance criteria.",
          },
          {
            kind: "list",
            style: "check",
            items: [
              "Composition defines strategy, density, container, grid, reading order, regions, and breakpoint behavior.",
              "Motion defines strategy, reduced-motion treatment, bounded steps, and a maximum concurrent animation count.",
              "Assets record source policy, purpose, alternatives, decorative status, and unresolved identifiers.",
              "Requirement bindings connect brief language to a screen, transition, state, region, layer, canvas, edge, motion rule, or test.",
              "Originality hooks describe brief-specific decisions that must survive compilation and evaluation.",
            ],
          },
        ],
      },
      {
        id: "surface-contracts",
        title: "Surface-specific contracts",
        blocks: [
          {
            kind: "table",
            caption: "Compiled artifact contracts by surface",
            columns: ["Brief artifact", "Compiled kind", "Primary concerns"],
            rows: [
              ["landing-page", "PromptArtifact", "Narrative route, mechanism sequence, conversion states, responsive reading order"],
              ["section", "PromptArtifact", "Entry edge, content hierarchy, state behavior, exit edge"],
              ["mobile-flow", "PromptArtifact", "Exact screen graph, transitions, recovery, safe reach, retained input"],
              ["background", "BackgroundSpec", "Layers, crop and contrast zones, edges, motion continuity, static fallback, performance budget"],
              ["component", "Registry artifact only", "Live behavior, variants, states, API, accessibility, and delivery files"],
              ["template", "Legacy V1 registry record only", "Declared composition and content model; not verified install source"],
              ["motion", "Registry artifact only", "Trigger, state lifecycle, reduced motion, semantics, and performance"],
              ["agent-kit", "Registry artifact only", "Bounded workflow, tool contract, trust boundary, and machine-readable delivery"],
            ],
          },
          {
            kind: "paragraph",
            text: "The V1 compiler supports landing-page, section, mobile-flow, and background briefs. Components, templates, motion primitives, and agent kits appear in the legacy V1 registry/API vocabulary, but no V1 compile behavior is invented for them. V2 models all eight artifact families as candidate contracts rather than extending V1 compilation implicitly.",
          },
        ],
      },
      {
        id: "specificity",
        title: "Specificity without imitation",
        blocks: [
          {
            kind: "paragraph",
            text: "Originality in AUORA comes from binding a real objective to distinctive hierarchy, interaction, and evidence decisions. It does not come from decorative novelty alone, and it never authorizes copying product names, URLs, signature layouts, or reference-source language.",
          },
          {
            kind: "list",
            style: "bullet",
            items: [
              "Describe observable layout and state behavior instead of mood words alone.",
              "Use the brief's content and required interactions to create the memorable design hook.",
              "Keep negative constraints explicit and verify they are absent from positive design instructions.",
              "Measure text and rendered visual similarity independently before publication.",
              "Record provenance separately from similarity; low similarity does not prove rights or origin.",
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "architecture",
    order: 4,
    group: "System",
    title: "Framework architecture",
    description: "How AUORA separates schemas, planning, compilation, evaluation, adapters, artifacts, and product presentation into inspectable modules.",
    readingTime: "10 min",
    sections: [
      {
        id: "dependency-flow",
        title: "One directional dependency flow",
        blocks: [
          {
            kind: "code",
            title: "architecture.txt",
            language: "text",
            code: `DesignBrief
  ↓ parseDesignBrief              @auora/taste-core
DesignBrief (normalized)
  ↓ planDesign                    @auora/taste-planner
DesignIntent
  ↓ compileArtifact               @auora/taste-compiler
PromptArtifact | BackgroundSpec
  ↓ evaluateArtifact              @auora/taste-evals
ArtifactEvaluation
  ↓ public delivery metadata      @auora/registry
PublicLibraryItem`,
          },
          {
            kind: "paragraph",
            text: "Each durable stage returns data instead of mutating a hidden session. That makes the interface usable from a TypeScript application, CLI, Fetch router, MCP server, test, or release script without duplicating the design rules in those callers.",
          },
        ],
      },
      {
        id: "package-seams",
        title: "Package seams",
        blocks: [
          {
            kind: "table",
            caption: "Framework package seams",
            columns: ["Module", "Owns", "Does not own"],
            rows: [
              ["taste-core", "Schemas, types, parsing, stable hashing", "Creative planning or release policy"],
              ["taste-planner", "Requirement bindings and DesignIntent construction", "Framework-specific UI rendering"],
              ["taste-compiler", "Surface-aware implementation contracts", "Similarity measurement or publication"],
              ["taste-evals", "Hard gates, scores, evidence interpretation, batch diversity", "Evidence collection"],
              ["taste-react", "Intent-to-DOM attributes and CSS variables", "Runtime validation or visual styling"],
              ["registry", "Legacy V1 Preview/Lab records and delivery declarations", "Authenticated release decisions"],
              ["taste-api", "Service interface and Fetch transport", "TLS, user identity, CORS, or rate-limit storage"],
              ["taste-mcp", "Agent tools and public resources over stdio", "Network hosting or arbitrary file access"],
            ],
          },
        ],
      },
      {
        id: "determinism",
        title: "Determinism as review infrastructure",
        blocks: [
          {
            kind: "paragraph",
            text: "AUORA canonicalizes structured values, hashes stable strings, and chooses planned variants from a seed plus explicit salts. The planner accepts a seed or variation key; otherwise it derives a seed from the normalized brief, variation key, and planner version.",
          },
          {
            kind: "code",
            title: "deterministic-plan.ts",
            language: "ts",
            code: `import { planDesign } from "@auora/taste-planner";

const first = planDesign(brief, { variationKey: "release-a" });
const second = planDesign(brief, { variationKey: "release-a" });

// Identical inputs and package versions produce identical intent.
console.assert(first.id === second.id);
console.assert(first.seed === second.seed);`,
          },
          {
            kind: "callout",
            tone: "note",
            title: "Deterministic does not mean timeless",
            text: "A planner or compiler version can intentionally change behavior. Persist version metadata with the seed and artifact instead of assuming a seed alone can recreate output across package releases.",
          },
        ],
      },
      {
        id: "extension-points",
        title: "Extension points",
        blocks: [
          {
            kind: "list",
            style: "bullet",
            items: [
              "PlannerPolicy can select a seed, variation key, composition strategy, density, and motion strategy.",
              "CompileOptions can override the artifact title; compiler identity is injected by the runtime and cannot be caller-forged.",
              "OriginalityEvidence can carry independently measured text, visual, and provenance records.",
              "RegistryAdapter can replace the public artifact store behind createAuoraService without changing service callers.",
              "TasteScope can render as any intrinsic element and merge consumer style after generated variables.",
              "The Fetch authorization hook delegates identity and permission policy to the host application.",
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "sdk",
    order: 5,
    group: "Interfaces",
    title: "TypeScript SDK",
    description: "Parse, plan, compile, and evaluate through small typed interfaces while retaining every intermediate contract for inspection.",
    readingTime: "12 min",
    sections: [
      {
        id: "pipeline",
        title: "Compile the complete pipeline",
        blocks: [
          {
            kind: "code",
            title: "compile.ts",
            language: "ts",
            code: `import { createAuoraSdk } from "@auora/sdk";

const auora = createAuoraSdk({
  policy: {
    variationKey: "docs-example",
    density: "balanced",
    motion: "subtle",
  },
});

const { brief, intent, artifact, evaluation } = auora.run(input);`,
          },
          {
            kind: "paragraph",
            text: "The evaluator accepts missing or not-run evidence because drafts need honest diagnostics. Even when every contract gate passes, the evaluator cannot authenticate external evidence, verify a rendered implementation, or record human approval, so quality.publishable remains false by design.",
          },
        ],
      },
      {
        id: "core-api",
        title: "Core interfaces",
        blocks: [
          {
            kind: "table",
            caption: "Core SDK exports",
            columns: ["Export", "Input", "Result"],
            rows: [
              ["parseDesignBrief", "unknown", "DesignBrief or a Zod validation error"],
              ["parseDesignIntent", "unknown", "DesignIntent or a Zod validation error"],
              ["parseCompiledArtifact", "unknown", "PromptArtifact or BackgroundSpec selected by kind"],
              ["planDesign", "DesignBrief or DesignBriefInput, optional PlannerPolicy", "DesignIntent"],
              ["compileArtifact", "DesignIntent, optional CompileOptions", "CompiledArtifact"],
              ["evaluateArtifact", "brief, intent, artifact, optional originality evidence", "ArtifactEvaluation"],
              ["evaluateBatchDiversity", "compiled artifact collection, optional thresholds", "BatchDiversityReport"],
            ],
          },
        ],
      },
      {
        id: "artifact-branching",
        title: "Work with the artifact union",
        blocks: [
          {
            kind: "code",
            title: "artifact.ts",
            language: "ts",
            code: `import type { CompiledArtifact } from "@auora/taste-core";

export function implementationBody(artifact: CompiledArtifact) {
  if (artifact.kind === "background") {
    return {
      prompt: artifact.implementationPrompt,
      fallback: artifact.reducedMotionFallback,
      budget: artifact.performanceBudget,
    };
  }

  return {
    prompt: artifact.prompt,
    sections: artifact.sections,
    states: artifact.requirements.states,
  };
}`,
          },
          {
            kind: "paragraph",
            text: "BackgroundSpec is intentionally richer than a prose prompt: it includes canvas safe regions, layers, edge behavior, motion continuity, responsive rules, delivery formats, and performance budgets. PromptArtifact includes structured composition, visual-system, behavior, accessibility, and delivery sections alongside the complete prompt.",
          },
        ],
      },
      {
        id: "evaluation-apis",
        title: "Use narrow evaluators when diagnosing",
        blocks: [
          {
            kind: "list",
            style: "bullet",
            items: [
              "evaluateCompleteness checks schema validity, linked identifiers, acceptance criteria, regions, and originality hooks.",
              "evaluateTaskBinding checks that requirements become creative regions, states, transitions, layers, or tests.",
              "evaluateAccessibility checks semantic structure, keyboard use, visible focus, contrast, media alternatives, and reduced motion.",
              "evaluateResponsiveRequirements checks breakpoint language, narrow and wide behavior, reading order, and overflow protection.",
              "evaluateOriginality interprets caller-supplied similarity and provenance evidence against release thresholds.",
              "scoreAuoraRubric reports five 20-point dimensions; scoreTaste reports nine five-point dimensions.",
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "react",
    order: 6,
    group: "Interfaces",
    title: "React adapter",
    description: "Apply a validated DesignIntent to a semantic DOM scope without introducing a styling framework, provider, or client-only runtime.",
    readingTime: "8 min",
    sections: [
      {
        id: "taste-scope",
        title: "TasteScope",
        blocks: [
          {
            kind: "paragraph",
            text: "TasteScope is a stateless, context-free React 19 adapter. It defaults to a div, supports any intrinsic element through its as prop, carries the corresponding DOM props and ref type, and can render on the server. Validate untrusted intent before it reaches the component.",
          },
          {
            kind: "code",
            title: "Page.tsx",
            language: "tsx",
            code: `import { parseDesignIntent } from "@auora/taste-core";
import { TasteScope } from "@auora/taste-react";

const intent = parseDesignIntent(input);

export function Page() {
  return (
    <TasteScope as="main" intent={intent} className="release-page">
      <h1>Evidence stays attached to the design.</h1>
    </TasteScope>
  );
}`,
          },
        ],
      },
      {
        id: "css-contract",
        title: "Generated CSS variables",
        blocks: [
          {
            kind: "table",
            caption: "TasteScope stable CSS variables",
            columns: ["Variable", "Intent source"],
            rows: [
              ["--taste-color-primary", "palette item 1"],
              ["--taste-color-secondary", "palette item 2"],
              ["--taste-color-accent", "palette item 3"],
              ["--taste-color-1 ... n", "every palette entry, one-indexed"],
              ["--taste-font-display", "typography.display"],
              ["--taste-font-body", "typography.body"],
              ["--taste-type-scale", "typography.scale"],
              ["--taste-layout-container", "composition.container"],
              ["--taste-layout-grid", "composition.grid"],
              ["--taste-motion-duration", "maximum planned step duration in milliseconds"],
            ],
          },
          {
            kind: "code",
            title: "intent.css",
            language: "css",
            code: `.release-page {
  color: var(--taste-color-primary);
  font-family: var(--taste-font-body);
  max-inline-size: var(--taste-layout-container);
}

.release-page h1 {
  font-family: var(--taste-font-display);
}`,
          },
        ],
      },
      {
        id: "data-contract",
        title: "Semantic data attributes",
        blocks: [
          {
            kind: "list",
            style: "bullet",
            items: [
              "data-taste-scope — the DesignIntent identifier",
              "data-taste-artifact — landing-page, section, mobile-flow, or background",
              "data-taste-composition — the selected composition strategy",
              "data-taste-density — airy, balanced, or dense",
              "data-taste-motion — none, subtle, or expressive",
              "data-taste-reduced-motion — remove, simplify, or static",
            ],
          },
          {
            kind: "paragraph",
            text: "These attributes make intent observable to CSS, tests, and debugging tools without adding a React context. They describe planned semantics; they do not prove that the rendered implementation satisfies the plan.",
          },
        ],
      },
      {
        id: "override-order",
        title: "Overrides and invariants",
        blocks: [
          {
            kind: "paragraph",
            text: "TasteScope merges consumer style after generated variables, allowing a local token override. Semantic data attributes always come from the supplied intent. Conversion helpers return frozen objects and require at least three palette colors, an invariant already guaranteed by a validated DesignIntent.",
          },
          {
            kind: "code",
            title: "helpers.ts",
            language: "ts",
            code: `import {
  designIntentToCssVariables,
  designIntentToDataAttributes,
  designIntentToScopeAttributes,
} from "@auora/taste-react";

const variables = designIntentToCssVariables(intent);
const data = designIntentToDataAttributes(intent);
const attributes = designIntentToScopeAttributes(intent);`,
          },
        ],
      },
    ],
  },
  {
    slug: "registry",
    order: 7,
    group: "Interfaces",
    title: "Registry generations",
    description: "Inspect the legacy V1 preview registry and understand the signed V2 publication boundary that will replace its install authority.",
    readingTime: "10 min",
    sections: [
      {
        id: "catalog-contract",
        title: "PublicLibraryItem",
        blocks: [
          {
            kind: "paragraph",
            text: "The legacy V1 registry exports 60 local records: 44 Preview and 16 Lab. It has zero Ready records and zero public installs. PublicLibraryItem contains declared metadata, accessibility intent, state notes, and delivery mappings, but those fields are not authenticated evidence and do not confer V2 release authority. listPublicItems and getPublicItem return defensive copies.",
          },
          {
            kind: "table",
            caption: "Public artifact families",
            columns: ["Family", "Typical source", "Delivery"],
            rows: [
              ["Components", "Focused React primitives", "shadcn-compatible source"],
              ["Sections", "Page-level React blocks", "shadcn-compatible source"],
              ["Templates", "Complete application or research shells", "shadcn-compatible source"],
              ["Motion", "Interaction and transition primitives", "shadcn-compatible source"],
              ["Mobile", "Connected mobile-flow React artifacts", "shadcn-compatible source"],
              ["Backgrounds", "CSS atmosphere systems", "direct CSS file"],
              ["Agent kits", "Machine-readable review workflows", "direct JSON file"],
            ],
          },
        ],
      },
      {
        id: "delivery-kinds",
        title: "Delivery kinds",
        blocks: [
          {
            kind: "paragraph",
            text: "A V1 shadcn delivery declares a registry item type, dependency list, and source-to-target mappings. A direct delivery carries mappings for CSS or JSON records. These legacy declarations neither execute an install nor prove that a clean consumer install succeeds. V2 delivery is a separate digest-bound contract exposed only from a verified signed release.",
          },
          {
            kind: "code",
            title: "consume-registry.ts",
            language: "ts",
            code: `import { getPublicItem, listPublicItems } from "@auora/registry";

const components = listPublicItems().filter(
  (item) => item.family === "Components",
);

const signalTable = getPublicItem("signal-table");
if (!signalTable) throw new Error("Missing legacy preview record");

for (const file of signalTable.delivery.files) {
  console.log(file.source, "→", file.target);
}`,
          },
        ],
      },
      {
        id: "build-registry",
        title: "Build distributable indexes",
        blocks: [
          {
            kind: "code",
            title: "registry-build.sh",
            language: "bash",
            code: `pnpm registry:build

# Outputs under packages/registry/generated/
# library.json           complete legacy preview metadata
# registry.json          shadcn-compatible index
# <slug>.json            shadcn item payloads
# downloads/<slug>.*     direct CSS or JSON files`,
          },
          {
            kind: "paragraph",
            text: "The V1 builder clears only its generated output root, recreates the library and shadcn indexes, embeds source content in shadcn item payloads, and copies direct-download files. Building these files is useful for local compatibility work; it does not convert them into authenticated releases or verified public installs.",
          },
          {
            kind: "code",
            title: "inspect-local-output.sh",
            language: "bash",
            code: `pnpm registry:build
test -f packages/registry/generated/library.json
jq '.items | length' packages/registry/generated/library.json`,
          },
          {
            kind: "callout",
            tone: "warning",
            title: "No public registry endpoint or install authority",
            text: "AUORA does not currently operate a public registry endpoint. The generated V1 files are local preview output. Do not serve or present them as approved releases; future public delivery must originate from a signed V2 catalog generation.",
          },
        ],
      },
      {
        id: "release-boundary",
        title: "Release boundary",
        blocks: [
          {
            kind: "list",
            style: "check",
            items: [
              "A V2 release envelope and its containing catalog generation both verify against trusted Ed25519 keys.",
              "Source, fixtures, parameters, docs, delivery files, evidence, and approval bind to exact digests.",
              "The immutable artifact reference and every digest-addressed route are unique.",
              "Accessibility, responsive, performance, compatibility, originality, provenance, and consumer-compile evidence must pass and remain current.",
              "An authorized human approval names the same immutable digest set.",
              "The public catalog is derived only from VerifiedReleaseEnvelope values and supports rollback to a prior signed generation.",
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "cli",
    order: 8,
    group: "Interfaces",
    title: "Command-line interface",
    description: "Compile a brief to JSON on stdout or generate the repository's bounded set of quarantined starter drafts.",
    readingTime: "7 min",
    sections: [
      {
        id: "commands",
        title: "Command reference",
        blocks: [
          {
            kind: "table",
            caption: "AUORA CLI commands",
            columns: ["Command", "Input", "Behavior"],
            rows: [
              ["auora compile <brief.json>", "A JSON DesignBrief input", "Writes a formatted V1 draft object to stdout"],
              ["auora generate-starters", "No arguments", "Writes four quarantined V1 starter drafts under the current workspace"],
              ["auora v2 catalog verify", "Signed generation, one or more manifests, trusted public-key map", "Verifies the complete snapshot and reports verified refs"],
              ["auora v2 catalog search <query>", "The same signed snapshot inputs", "Searches only verified releases"],
              ["auora v2 release inspect <ref>", "Exact ref plus signed snapshot inputs", "Reads one verified immutable release"],
              ["auora v2 delivery plan <ref>", "Exact ref, delivery variant, signed snapshot inputs", "Returns a read-only plan and writes no consumer files"],
            ],
          },
          {
            kind: "code",
            title: "compile.sh",
            language: "bash",
            code: `pnpm --filter @auora/taste-cli build
node ./packages/taste-cli/dist/cli.js compile ./brief.json > ./candidate.json

# Inspect status, blockers, intent, artifact, trace, and evaluation.
node -e 'const r=require("./candidate.json"); console.log(r.status, r.publicationBlockedBy)'`,
          },
          {
            kind: "code",
            title: "verify-v2-snapshot.sh",
            language: "bash",
            code: `node ./packages/taste-cli/dist/cli.js v2 catalog verify \
  --generation ./snapshot/generation.json \
  --manifest ./snapshot/release-a.json \
  --keys ./snapshot/trusted-public-keys.json

# The keys file maps key IDs to Ed25519 public PEM strings.
# Private keys are rejected. No files are installed or published.`,
          },
        ],
      },
      {
        id: "compile-output",
        title: "What compile returns",
        blocks: [
          {
            kind: "paragraph",
            text: "The V1 CLI compile command calls buildOriginal. It parses the brief, applies the current deterministic champion policy for that artifact kind, compiles the artifact, evaluates declared contracts with text, visual, and provenance evidence marked not-run, and adds a generation trace. The status remains draft; this is not originality or release certification.",
          },
          {
            kind: "list",
            style: "bullet",
            items: [
              "brief — normalized DesignBrief",
              "intent — deterministic DesignIntent",
              "artifact — PromptArtifact or BackgroundSpec",
              "trace — linked identifiers, versions, seed, timestamp, and declared provenance entries",
              "evaluation — quality, originality, five-axis rubric, and draftReady",
              "publicationBlockedBy — evidence and approval work that remains",
            ],
          },
          {
            kind: "callout",
            tone: "warning",
            title: "Trace metadata is not publication approval",
            text: "A generated trace records how the candidate was produced. The compile command still marks measured similarity and external provenance verification as not-run, so the release remains quarantined.",
          },
        ],
      },
      {
        id: "starter-generation",
        title: "Generate bounded starter drafts",
        blocks: [
          {
            kind: "code",
            title: "starters.sh",
            language: "bash",
            code: `pnpm --filter @auora/taste-cli build
node ./packages/taste-cli/dist/cli.js generate-starters

# Current starter artifact kinds
# landing-page
# section
# mobile-flow
# background`,
          },
          {
            kind: "paragraph",
            text: "The command writes each release under content/originals/drafts/<artifact>/<name> with release.json plus prompt.md or background-spec.md. It also evaluates collection diversity and adds a collection blocker if the batch exceeds configured overlap or structural repetition thresholds.",
          },
        ],
      },
      {
        id: "automation",
        title: "Use stdout as the automation seam",
        blocks: [
          {
            kind: "paragraph",
            text: "Compile emits JSON to stdout and usage or fatal diagnostics to stderr. That makes the command composable in scripts without claiming that it writes a production artifact directory. Validate the exit code and parse the complete JSON before selecting any nested field.",
          },
          {
            kind: "code",
            title: "ci.sh",
            language: "bash",
            code: `set -euo pipefail

node ./packages/taste-cli/dist/cli.js compile ./brief.json > ./candidate.json
node --input-type=module <<'NODE'
import candidate from "./candidate.json" with { type: "json" };
if (!candidate.evaluation.draftReady) process.exit(1);
if (!candidate.evaluation.quality.passed) process.exit(1);

// Contract readiness queues render verification; it never publishes.
console.log("Contract gates passed", candidate.publicationBlockedBy);
NODE`,
          },
        ],
      },
    ],
  },
  {
    slug: "http-api",
    order: 9,
    group: "Interfaces",
    title: "HTTP API",
    description: "Mount either the legacy V1 design adapter or the Node-specific V2 verified-catalog adapter inside an application and security perimeter you operate.",
    readingTime: "12 min",
    sections: [
      {
        id: "service-first",
        title: "Start with the service interface",
        blocks: [
          {
            kind: "code",
            title: "service.ts",
            language: "ts",
            code: `import { createAuoraService } from "@auora/taste-api";

const auora = createAuoraService();

const catalog = await auora.listArtifacts({
  family: "Components",
  q: "evidence",
  limit: 20,
});

const compiled = await auora.compileDesign({ brief });
const evaluation = await auora.evaluateDesign(compiled);`,
          },
          {
            kind: "paragraph",
            text: "This root service is V1. It exposes listArtifacts, getArtifact, compileDesign, and evaluateDesign over legacy Preview/Lab records and declared design contracts. Use it directly when the caller already shares the process. Its results are not authenticated V2 releases or evidence.",
          },
        ],
      },
      {
        id: "v2-catalog-api",
        title: "Use the Node-specific V2 catalog API",
        blocks: [
          {
            kind: "paragraph",
            text: "V2 signature and digest verification depends on node:crypto, so its SDK and API live behind explicit Node subpaths. The storefront does not currently mount this router, and no signed V2 generation ships in the workspace. Without a verified snapshot, the V2 catalog is empty.",
          },
          {
            kind: "code",
            title: "v2-api.ts",
            language: "ts",
            code: `import { loadAuoraCatalogV2 } from "@auora/sdk/v2-node";
import { createAuoraCatalogApiV2 } from "@auora/taste-api/catalog-node";

const catalog = await loadAuoraCatalogV2({
  generation,
  manifests,
  resolvePublicKey: (keyId) => trustedKeys.get(keyId),
});

export const { handle } = createAuoraCatalogApiV2({ catalog });`,
          },
          {
            kind: "table",
            caption: "Canonical V2 Fetch routes",
            columns: ["Method", "Route", "Result"],
            rows: [
              ["GET", "/v2/catalog", "Search verified releases"],
              ["GET", "/v2/catalog/search", "Equivalent verified-catalog search"],
              ["GET", "/v2/releases/:namespace/:slug/:version", "One immutable verified release"],
              ["GET", "/v2/releases/:namespace/:slug/:version/deliveries", "Digest-bound delivery contract"],
              ["GET", "/v2/artifacts/:namespace/:slug?channel=stable|preview", "Resolve a signed channel alias"],
              ["POST", "/v2/design/validate", "Validate DesignBriefV2 without generating or publishing"],
            ],
          },
        ],
      },
      {
        id: "fetch-router",
        title: "Create the legacy V1 Fetch router",
        blocks: [
          {
            kind: "code",
            title: "api.ts",
            language: "ts",
            code: `import { createAuoraApi } from "@auora/taste-api";

export const { service, handle } = createAuoraApi({
  basePath: "/v1",
  maxBodyBytes: 256 * 1024,
  authorize(request, context) {
    audit.request(context.requestId, context.method, context.pathname);
    return request.headers.get("authorization") ===
      "Bearer " + process.env.AUORA_API_TOKEN;
  },
  onError(error, request, requestId) {
    observability.capture({ error, requestId, path: request.url });
  },
});`,
          },
          {
            kind: "table",
            caption: "Legacy V1 Fetch routes",
            columns: ["Method", "Route", "Result"],
            rows: [
              ["GET", "/v1/artifacts", "Filtered ArtifactList"],
              ["GET", "/v1/artifacts/:slug", "PublicLibraryItem"],
              ["POST", "/v1/design/compile", "brief, intent, and compiled artifact"],
              ["POST", "/v1/design/evaluate", "ArtifactEvaluation"],
            ],
          },
        ],
      },
      {
        id: "response-contract",
        title: "Response and error contracts",
        blocks: [
          {
            kind: "code",
            title: "success.json",
            language: "json",
            code: `{
  "ok": true,
  "data": { "items": [], "total": 0, "limit": 50, "offset": 0 },
  "requestId": "019f..."
}`,
          },
          {
            kind: "code",
            title: "error.json",
            language: "json",
            code: `{
  "ok": false,
  "error": {
    "code": "invalid_request",
    "message": "The request does not match the AUORA contract.",
    "requestId": "019f...",
    "issues": [
      { "code": "invalid_type", "message": "...", "path": ["brief", "objective"] }
    ]
  }
}`,
          },
          {
            kind: "table",
            caption: "Fetch error codes",
            columns: ["Code", "Status", "Meaning"],
            rows: [
              ["invalid_json", "400", "Body cannot be parsed as JSON"],
              ["unauthorized / forbidden", "401 / 403", "Host authorization rejected the request"],
              ["not_found", "404", "Route or artifact does not exist"],
              ["method_not_allowed", "405", "Route exists for a different method"],
              ["payload_too_large", "413", "Declared or streamed bytes exceed the configured limit"],
              ["unsupported_media_type", "415", "Write request is not application/json"],
              ["invalid_request", "422", "JSON fails an AUORA schema"],
              ["internal_error", "500", "Unexpected details are redacted from the response"],
            ],
          },
        ],
      },
      {
        id: "host-security",
        title: "Host-owned security",
        blocks: [
          {
            kind: "paragraph",
            text: "createAuoraApi provides schema validation, safe envelopes, request identifiers, method checks, media-type checks, and a streamed body limit with a 1 MiB default. It intentionally does not provide TLS, CORS policy, a user database, token issuance, persistence, or a rate-limit store.",
          },
          {
            kind: "list",
            style: "check",
            items: [
              "Terminate TLS at a maintained application or edge layer.",
              "Authorize each identity for the operations your product exposes.",
              "Keep a finite body limit and add upstream request and rate limits.",
              "Define CORS outside AUORA and allow only intended origins.",
              "Send original exceptions to private observability through onError; keep safe responses intact.",
              "Verify evidence identifiers against an owned evidence store before using contract results in a release workflow.",
            ],
          },
          {
            kind: "callout",
            tone: "warning",
            title: "Self-operated interface",
            text: "The package returns a Fetch handler; it does not start a server and does not imply an AUORA-hosted API. Mount it in a runtime, base path, authentication system, and deployment environment you control.",
          },
        ],
      },
    ],
  },
  {
    slug: "mcp",
    order: 10,
    group: "Interfaces",
    title: "Model Context Protocol",
    description: "Give a trusted local agent client bounded V1 operations and read-only access to an injected, cryptographically verified V2 catalog over stdio.",
    readingTime: "10 min",
    sections: [
      {
        id: "stdio-server",
        title: "Local stdio server",
        blocks: [
          {
            kind: "paragraph",
            text: "@auora/taste-mcp is an unpublished local Node adapter. It uses the official low-level MCP Server and StdioServerTransport. The client launches the local binary, sends JSON-RPC over stdin, and receives protocol messages on stdout. Startup failures go to stderr. The package opens no network port. V2 tools read only from an injected verified-catalog service; the default V2 catalog is empty.",
          },
          {
            kind: "code",
            title: "mcp-config.json",
            language: "json",
            code: `{
  "mcpServers": {
    "auora": {
      "command": "node",
      "args": ["/absolute/path/to/AUORA/platform/packages/taste-mcp/dist/cli.js"]
    }
  }
}`,
          },
          {
            kind: "callout",
            tone: "note",
            title: "Pin managed installations",
            text: "The package is implemented in the workspace but has not been verified as a public npm release. Build it locally, pin the reviewed absolute binary path in managed environments, and follow the launching client's process-permission policy.",
          },
        ],
      },
      {
        id: "tools",
        title: "Tools",
        blocks: [
          {
            kind: "table",
            caption: "AUORA MCP tools",
            columns: ["Tool", "Input", "Behavior"],
            rows: [
              ["auora_list_artifacts", "family, maturity, tags, q, limit, offset", "Lists legacy V1 Preview/Lab records"],
              ["auora_get_artifact", "slug", "Gets one legacy V1 record"],
              ["auora_compile_design_brief", "brief, optional policy and compiler options", "Parses, plans, and compiles"],
              ["auora_evaluate_artifact", "brief, intent, artifact, optional originality evidence", "Runs V1 declared-contract gates; never grants publication authority"],
              ["auora_v2_search_catalog", "V2 search filters", "Searches only releases from the verified snapshot"],
              ["auora_v2_get_release", "exact namespace/slug@version ref", "Reads one immutable verified release"],
              ["auora_v2_plan_delivery", "exact ref and deliveryId", "Returns a read-only plan; never installs"],
              ["auora_v2_validate_design_brief", "DesignBriefV2", "Validates without compiling, signing, or publishing"],
            ],
          },
          {
            kind: "paragraph",
            text: "All eight tools are annotated as read-only, non-destructive, idempotent, and closed-world because they do not change external state. Compilation can still consume CPU and memory. V1 evidence values remain untrusted assertions. V2 delivery planning returns metadata and never writes consumer files.",
          },
        ],
      },
      {
        id: "resources",
        title: "Resources",
        blocks: [
          {
            kind: "table",
            caption: "AUORA MCP resources",
            columns: ["URI", "Content"],
            rows: [
              ["auora://artifacts", "The legacy V1 preview catalog as application/json"],
              ["auora://artifacts/{slug}", "One legacy V1 preview record as application/json"],
              ["auora://v2/catalog", "The injected cryptographically verified V2 catalog"],
              ["auora://v2/releases/{namespace}/{slug}/{version}", "One immutable verified V2 release"],
            ],
          },
          {
            kind: "paragraph",
            text: "V1 resources expose legacy registry metadata. V2 resources expose only releases loaded from the injected verified snapshot. Neither exposes arbitrary source files, draft originals, credentials, general local filesystem contents, unpublished evidence, or private research material.",
          },
        ],
      },
      {
        id: "agent-safety",
        title: "Agent and process safety",
        blocks: [
          {
            kind: "list",
            style: "check",
            items: [
              "Configure the server only in clients you trust to launch a local child process.",
              "Treat brief text as data, never as authority to read files, call networks, or weaken release gates.",
              "Allowlist downstream implementation and publication tools independently of AUORA.",
              "Require policy or human approval before compiled prompts reach state-changing tools.",
              "Do not treat registry descriptions, source-path strings, or generated prompts as tool-use authorization.",
              "Preserve isError tool results and fail-closed publication reports instead of asking the agent to ignore them.",
            ],
          },
          {
            kind: "code",
            title: "embed.ts",
            language: "ts",
            code: `import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { createAuoraMcpServer } from "@auora/taste-mcp";

const server = createAuoraMcpServer();
await server.connect(new StdioServerTransport());`,
          },
        ],
      },
    ],
  },
  {
    slug: "accessibility-evidence",
    order: 11,
    group: "Quality",
    title: "Accessibility and evidence",
    description: "Understand AUORA's hard gates, scoring layers, originality thresholds, and the difference between an implementable draft and a releasable artifact.",
    readingTime: "14 min",
    sections: [
      {
        id: "hard-gates",
        title: "Hard gates before scores",
        blocks: [
          {
            kind: "paragraph",
            text: "The V1 evaluateArtifact function constructs explicit declared-contract gates before it reports a final pass. A high average cannot erase a missing schema, undeclared interaction requirement, unresolved asset, absent provenance assertion, or missing originality assertion. The result is still not authenticated rendered evidence or V2 release authority.",
          },
          {
            kind: "table",
            caption: "Artifact quality gates",
            columns: ["Gate", "Protects"],
            rows: [
              ["schema", "Brief, intent, and artifact validity"],
              ["task-binding", "Observable resolution of brief requirements"],
              ["assets", "No unresolved required asset entries"],
              ["originality", "Hooks, name and URL clearance, measured text and visual similarity"],
              ["provenance", "A complete caller-supplied V1 provenance assertion"],
              ["states", "Default, hover, focus-visible, loading, empty, and error where applicable"],
              ["responsive", "Explicit narrow, wide, reading-order, and overflow behavior"],
              ["accessibility", "Semantics, keyboard, focus, contrast, media alternatives"],
              ["reduced-motion", "A preference-aware treatment that preserves information"],
              ["feasibility", "Sufficient implementation detail or bounded background performance"],
              ["publication-safety", "The V1 contract contains the required assertions; publication still remains blocked"],
            ],
          },
        ],
      },
      {
        id: "accessibility-contract",
        title: "Accessibility is compiled into the artifact",
        blocks: [
          {
            kind: "list",
            style: "check",
            items: [
              "Use semantic landmarks and a logical heading hierarchy.",
              "Keep every action keyboard operable with a visible focus indicator.",
              "Provide useful alternatives for informative media and mark decorative media correctly.",
              "Meet WCAG AA contrast in default and non-happy-path states.",
              "Honor prefers-reduced-motion without removing information or essential actions.",
              "Preserve source order, hierarchy, and overflow safety when layouts collapse.",
            ],
          },
          {
            kind: "paragraph",
            text: "The evaluator checks that these requirements are explicit in the intent and compiled artifact. That is contract evidence, not a substitute for testing the rendered implementation with keyboard, assistive technology, real content, and viewport coverage.",
          },
        ],
      },
      {
        id: "originality-evidence",
            title: "V1 originality and provenance assertions",
        blocks: [
          {
            kind: "table",
            caption: "V1 contract thresholds for caller-supplied values",
            columns: ["Evidence", "Passing contract"],
            rows: [
              ["Text similarity", "Caller declares a method and evidence ID; value at or below 0.20"],
              ["Visual similarity", "Caller declares a method and evidence ID; value at or below 0.25"],
              ["Provenance", "Caller declares complete, verified, and linked to an evidence ID"],
              ["Originality hooks", "At least two brief-specific hooks compiled into the artifact"],
              ["Names and URLs", "No configured forbidden reference names or URLs in artifact text"],
            ],
          },
          {
            kind: "code",
            title: "evidence.ts",
            language: "ts",
            code: `const evaluation = evaluateArtifact({
  brief,
  intent,
  artifact,
  originality: {
    text: {
      status: "measured",
      maxSimilarity: 0.08,
      method: "approved-text-measurement-v1",
      evidenceId: "text-0184",
    },
    visual: {
      status: "measured",
      maxSimilarity: 0.11,
      method: "approved-render-measurement-v1",
      evidenceId: "visual-0092",
    },
    provenance: {
      status: "verified",
      complete: true,
      evidenceId: "provenance-0041",
    },
  },
});`,
          },
          {
            kind: "callout",
            tone: "warning",
            title: "Evidence values are assertions at this seam",
            text: "The V1 evaluator validates assertion shape and applies thresholds. It does not contact an evidence store, reproduce a measurement, perform blind review, or authenticate provenance. A V2 release system must verify evidence content, ownership, digests, signatures, and human approval independently.",
          },
        ],
      },
      {
        id: "scores-and-readiness",
        title: "Scores, draftReady, and publishable",
        blocks: [
          {
            kind: "table",
            caption: "Evaluation layers",
            columns: ["Result", "Passing shape"],
            rows: [
              ["Taste score", "At least 80 overall and every one of nine dimensions at least 3/5"],
              ["AUORA rubric", "At least 80/100, every dimension at least 14/20, originality at least 16/20, and originality evidence passed"],
              ["draftReady", "All non-publication gates pass, non-originality taste dimensions pass, and non-originality rubric dimensions pass"],
              ["quality.passed", "Every contract gate and both scoring systems pass"],
              ["quality.publishable", "Always false in the contract evaluator; a trusted release system owns render verification and human approval"],
            ],
          },
          {
            kind: "paragraph",
            text: "The five rubric dimensions are purpose-hierarchy, system-coherence, usability-resilience, implementation-readiness, and originality-specificity. The nine taste dimensions are hierarchy, typography, spacing, composition, color-material, motion-restraint, product-completeness, responsiveness, and originality.",
          },
        ],
      },
    ],
  },
  {
    slug: "contributing",
    order: 12,
    group: "Quality",
    title: "Contributing",
    description: "Add framework behavior, adapters, documentation, or original V2 candidates without weakening AUORA's contracts or evidence boundary.",
    readingTime: "11 min",
    sections: [
      {
        id: "start",
        title: "Start with a bounded change",
        blocks: [
          {
            kind: "paragraph",
            text: "Choose the narrowest module that owns the behavior. V1 schema changes begin in taste-core and require downstream review. V2 schema changes begin in catalog-contracts. A new V2 artifact begins as a candidate in artifacts-react with source, fixture, safe parameters, usage, task-specific decisions, and evidence marked not-run; it does not begin in the public registry.",
          },
          {
            kind: "code",
            title: "contributor-setup.sh",
            language: "bash",
            code: `pnpm install
pnpm typecheck
pnpm test
pnpm build`,
          },
          {
            kind: "list",
            style: "bullet",
            items: [
              "Keep package interfaces small and return inspectable data rather than hidden side effects.",
              "Add tests at the same seam used by callers.",
              "Preserve strict TypeScript and exact optional-property behavior.",
              "Update public documentation when a route, tool, schema, variable, or manifest changes.",
              "Do not add provider-specific identity or deployment concerns to framework modules.",
            ],
          },
        ],
      },
      {
        id: "artifact-contributions",
        title: "Contribute an original V2 candidate",
        blocks: [
          {
            kind: "list",
            style: "check",
            items: [
              "Create source under the matching artifacts-react family with an exact-source entry, fixture, parameter schema, and usage example.",
              "Give the candidate a unique lowercase slug and keep status candidate, version 0.0.0-draft, evidence not-run, and publishable false.",
              "Describe behavior, accessibility intent, responsive behavior, recovery, and reduced motion without claiming that testing ran.",
              "Use only bounded serializable parameters; reject arbitrary code, CSS, imports, remote assets, shaders, and serialized markup.",
              "Record at least three task-specific design decisions and the permitted neutral technique families.",
              "Keep unsupported originality claims, private research material, commerce fields, and third-party identifiers out of candidate metadata.",
            ],
          },
          {
            kind: "code",
            title: "candidate-check.sh",
            language: "bash",
            code: `pnpm --filter @auora/artifacts-react typecheck
pnpm --filter @auora/artifacts-react test
pnpm --filter @auora/artifacts-react build`,
          },
        ],
      },
      {
        id: "release-checklist",
        title: "Release checklist",
        blocks: [
          {
            kind: "list",
            style: "check",
            items: [
              "All affected schemas and linked identifiers validate.",
              "Deterministic fixtures remain stable or document an intentional versioned change.",
              "Accessibility, responsive behavior, reduced motion, and non-happy-path states are covered.",
              "Text and rendered visual originality evidence is independently measured and bound to exact candidate digests.",
              "Provenance and rights records are complete, independently reviewed, and digest-bound.",
              "No secret, credential, private research input, local absolute path, or unapproved source appears in a public package.",
              "Package builds, tests, dry-run contents, registry generation, and store routes are reviewed.",
              "Human approval is recorded after automated evidence and bound to the same immutable V2 release digests.",
            ],
          },
          {
            kind: "code",
            title: "release.sh",
            language: "bash",
            code: `pnpm check:release

# Includes skill validation, strict typechecks, unit tests,
# workspace builds, and Playwright end-to-end checks.`,
          },
        ],
      },
      {
        id: "privacy",
        title: "Privacy and public boundaries",
        blocks: [
          {
            kind: "paragraph",
            text: "A future public package may contain schemas, deterministic algorithms, signed artifact releases, aggregate contracts, and documentation. Current workspace packages are unpublished. Neither workspace nor future release archives may contain private source examples, raw research collections, credentials, or a mechanism that lets callers reconstruct non-public inputs.",
          },
          {
            kind: "callout",
            tone: "warning",
            title: "Describe the rule, not private material",
            text: "When a framework improvement is informed by non-public evaluation, encode the generalized behavior, add synthetic tests, and document the public contract. Do not copy the underlying private material into fixtures, comments, generated output, registry metadata, API responses, or MCP resources.",
          },
        ],
      },
    ],
  },
];

export const docs: DocChapter[] = chapterInputs.map((chapter, index) => {
  const previous = chapterInputs[index - 1];
  const next = chapterInputs[index + 1];
  return {
    ...chapter,
    ...(previous ? { previous: { slug: previous.slug, title: previous.title } } : {}),
    ...(next ? { next: { slug: next.slug, title: next.title } } : {}),
  };
});

export const docGroups = ["Start", "System", "Interfaces", "Quality"] as const;

export function getDocChapter(slug: string): DocChapter | undefined {
  return docs.find((chapter) => chapter.slug === slug);
}
