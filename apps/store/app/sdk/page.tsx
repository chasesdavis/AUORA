import Link from "next/link";
import {
  CodeProof,
  DeveloperNav,
  PlatformHero,
  PlatformSection,
  developerStyles as styles,
} from "@/components/DeveloperPlatform";

export const metadata = {
  title: "TypeScript SDK",
  description: "The high-level AUORA SDK for compiling, evaluating, and discovering design artifacts.",
};

const quickStart = `import { createAuoraSdk } from "@auora/sdk";

const auora = createAuoraSdk({
  policy: {
    variationKey: "release-a",
    density: "balanced",
    motion: "subtle"
  }
});

const result = auora.run(brief);

console.log(result.intent);
console.log(result.artifact);
console.log(result.evaluation);`;

const directApi = [
  ["createAuoraSdk(options?)", "Create a configured, local SDK instance.", "AuoraSdk"],
  ["sdk.compile(brief, options?)", "Parse the brief, plan intent, and compile a surface contract.", "CompiledDesign"],
  ["sdk.evaluate(compiled, options?)", "Run contract gates without granting publication authority.", "ArtifactEvaluation"],
  ["sdk.run(brief, options?)", "Compile and evaluate while preserving every intermediate object.", "AuoraRun"],
  ["sdk.listArtifacts()", "Read defensive records from the public catalog.", "PublicLibraryItem[]"],
  ["sdk.getArtifact(slug)", "Resolve one public registry record by install-safe slug.", "PublicLibraryItem | undefined"],
] as const;

const boundaries = [
  ["Included", "Brief parsing, deterministic intent planning, surface compilation, contract evaluation, and registry discovery."],
  ["Not included", "A model provider, network transport, filesystem installer, hosted account system, or publication authority."],
  ["Kept visible", "The normalized brief, DesignIntent, compiled artifact, quality gates, dimensions, recommendations, and missing evidence."],
  ["Host-owned", "Rendered verification, evidence authentication, human approval, persistence, identity, and deployment policy."],
] as const;

const composition = `const compiled = auora.compile(brief, {
  policy: { composition: "editorial-stack" }
});

// Inspect or store the decision layer before implementation.
review(compiled.intent.requirementBindings);

const evaluation = auora.evaluate(compiled, {
  originality: measuredEvidence
});

// Passing contract gates is not a publication decision.
if (evaluation.quality.passed) {
  queueRenderedVerification(compiled);
}`;

export default function SdkPage() {
  return (
    <main className={styles.page}>
      <DeveloperNav active="/sdk" />
      <PlatformHero
        status={<><strong>SDK 0.1</strong> · Workspace alpha · npm publication pending</>}
        title={<>One typed interface for the complete design runtime.</>}
        description="Use the high-level SDK when you want the full AUORA pipeline without manually composing each package. Every intermediate contract remains available for inspection and testing."
        install="pnpm add ./packages/sdk"
        action={{ label: "Read the SDK guide", href: "/docs/sdk" }}
        code={quickStart}
        codeTitle="quick-start.ts"
      />

      <PlatformSection
        index="01 — Public interface"
        title="Small API. Complete trace."
        description="The SDK composes stable package boundaries. It does not hide intent or evaluation behind an opaque generate call."
      >
        <div className={styles.ruledList}>
          {directApi.map(([name, description, result]) => (
            <div className={styles.ruledRow} key={name}>
              <code>{name}</code>
              <p>{description}</p>
              <small>{result}</small>
            </div>
          ))}
        </div>
      </PlatformSection>

      <PlatformSection
        index="02 — Trust boundary"
        title="The SDK never decides to publish."
        description="Contract evaluation can identify readiness and missing evidence. Render verification and human release approval must stay in a system that can authenticate them."
      >
        <div className={styles.twoColumn}>
          {boundaries.map(([title, description]) => (
            <article className={styles.plainPanel} key={title}>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </PlatformSection>

      <PlatformSection
        index="03 — Composition"
        title="Stop at the boundary you need."
        description="Compile, inspect, evaluate, and hand off through explicit objects. Direct package exports remain available for lower-level integrations."
      >
        <CodeProof code={composition} title="review-pipeline.ts" />
      </PlatformSection>

      <PlatformSection
        index="04 — Package status"
        title="Implemented in the monorepo, not yet published to npm."
        description="The package builds and tests locally as @auora/sdk. Public installation documentation will switch to the registry command only after a verified npm release exists."
      >
        <aside className={styles.callout}>
          <strong>Current installation path</strong>
          <p>Clone the repository and add <code>./packages/sdk</code> as a local dependency, or consume the workspace package directly. The public package name is reserved in the source manifest but is not presented as an available npm release.</p>
        </aside>
      </PlatformSection>

      <section className={styles.final}>
        <div>
          <h2>Start high-level. Drop to a package when the seam matters.</h2>
          <p>The SDK and direct packages share the same contracts, so an integration can become more specialized without rewriting its design model.</p>
        </div>
        <div className={styles.heroActions}>
          <Link className={styles.buttonPrimary} href="/docs/sdk">Read the guide</Link>
          <Link className={styles.button} href="/framework">View the architecture</Link>
        </div>
      </section>
    </main>
  );
}
