import { forwardRef, type HTMLAttributes } from "react";
import "./styles.css";

export type DeveloperLaunchDensity = "compact" | "balanced" | "spacious";

export interface DeveloperLaunchLink {
  label: string;
  href: string;
}

export interface DeveloperLaunchCapability {
  index: string;
  title: string;
  description: string;
  handoff: string;
}

export interface DeveloperLaunchCompatibility {
  technology: string;
  support: string;
  evidence: string;
}

export interface DeveloperLaunchContent {
  productName: string;
  eyebrow: string;
  headline: string;
  summary: string;
  primaryAction: DeveloperLaunchLink;
  secondaryAction: DeveloperLaunchLink;
  releaseNote: string;
  installCommand: string;
  codeLabel: string;
  codeLines: readonly string[];
  proofCaption: string;
  capabilityEyebrow: string;
  capabilityTitle: string;
  capabilities: readonly DeveloperLaunchCapability[];
  compatibilityEyebrow: string;
  compatibilityTitle: string;
  compatibilitySummary: string;
  compatibility: readonly DeveloperLaunchCompatibility[];
  docsEyebrow: string;
  docsTitle: string;
  docsSummary: string;
  docsAction: DeveloperLaunchLink;
}

export interface DeveloperLaunchProps extends Omit<HTMLAttributes<HTMLDivElement>, "children" | "content"> {
  content?: DeveloperLaunchContent;
  density?: DeveloperLaunchDensity;
  mainId?: string;
  showQuickstart?: boolean;
}

export const defaultDeveloperLaunchContent: DeveloperLaunchContent = {
  productName: "Notation",
  eyebrow: "Typed interface runtime",
  headline: "Move from intent to interface without losing the decisions between.",
  summary:
    "Notation turns a product brief into a reviewable composition graph, then hands the same decisions to code, documentation, and your agent workflow.",
  primaryAction: { label: "Read the quickstart", href: "#notation-docs" },
  secondaryAction: { label: "Inspect capabilities", href: "#notation-capabilities" },
  releaseNote: "Example package · local-first workflow",
  installCommand: "pnpm add @example/notation",
  codeLabel: "app/brief.ts",
  codeLines: [
    'import { compose } from "@example/notation";',
    "",
    "const interfacePlan = await compose({",
    '  intent: "Explain the product, then prove the path",',
    '  audience: "Developer teams",',
    '  evidence: ["install", "compatibility", "docs"],',
    "});",
  ],
  proofCaption: "One brief is handed forward as typed, inspectable evidence.",
  capabilityEyebrow: "Capability sequence",
  capabilityTitle: "A continuous record from the first decision to the final handoff.",
  capabilities: [
    {
      index: "01",
      title: "Frame the intent",
      description: "Capture the audience, outcome, constraints, and evidence before selecting a surface treatment.",
      handoff: "Brief contract",
    },
    {
      index: "02",
      title: "Compose the system",
      description: "Turn those decisions into hierarchy, regions, responsive rules, and explicit interaction states.",
      handoff: "Composition graph",
    },
    {
      index: "03",
      title: "Deliver exact source",
      description: "Keep the specimen, install payload, and documented implementation on one source path.",
      handoff: "Source digest",
    },
    {
      index: "04",
      title: "Verify the result",
      description: "Attach accessibility, compatibility, and provenance checks before a candidate is considered ready.",
      handoff: "Evidence bundle",
    },
  ],
  compatibilityEyebrow: "Compatibility evidence",
  compatibilityTitle: "Support statements should point to something a developer can inspect.",
  compatibilitySummary:
    "This example uses declarations rather than invented performance figures. Replace each row with a tested range, fixture, or conformance result from your own release pipeline.",
  compatibility: [
    { technology: "React", support: "Peer adapter", evidence: "Declared in the package peer range" },
    { technology: "TypeScript", support: "Typed surface", evidence: "Public props are exported with the source" },
    { technology: "ES modules", support: "Native output", evidence: "Import example is exercised in the quickstart" },
    { technology: "Reduced motion", support: "Static path", evidence: "Nonessential transitions resolve without movement" },
  ],
  docsEyebrow: "Documentation handoff",
  docsTitle: "Start with the contract. Keep the implementation within reach.",
  docsSummary:
    "The quickstart explains the smallest working path; the reference follows every prop, state, fallback, and verification boundary.",
  docsAction: { label: "Open the documentation", href: "/docs" },
};

export const DeveloperLaunch = forwardRef<HTMLDivElement, DeveloperLaunchProps>(function DeveloperLaunch(
  {
    className,
    content = defaultDeveloperLaunchContent,
    density = "balanced",
    mainId = "notation",
    showQuickstart = true,
    ...rootProps
  },
  ref,
) {
  const classes = ["auoraDeveloperLaunch", className].filter(Boolean).join(" ");
  const capabilityId = `${mainId}-capabilities`;
  const docsId = `${mainId}-docs`;

  return (
    <div {...rootProps} ref={ref} className={classes} data-density={density}>
      <a className="auoraDeveloperLaunch__skip" href={`#${mainId}`}>
        Skip to product overview
      </a>

      <header className="auoraDeveloperLaunch__header">
        <a className="auoraDeveloperLaunch__brand" href={`#${mainId}`} aria-label={`${content.productName} overview`}>
          <span className="auoraDeveloperLaunch__brandMark" aria-hidden="true" />
          <span>{content.productName}</span>
        </a>

        <nav className="auoraDeveloperLaunch__nav" aria-label="Product navigation">
          <a href={`#${capabilityId}`}>Capabilities</a>
          <a href={`#${docsId}`}>Documentation</a>
        </nav>

        <a className="auoraDeveloperLaunch__headerAction" href={content.primaryAction.href}>
          Quickstart <span aria-hidden="true">↗</span>
        </a>
      </header>

      <main id={mainId}>
        <section className="auoraDeveloperLaunch__hero" aria-labelledby={`${mainId}-title`}>
          <div className="auoraDeveloperLaunch__heroCopy">
            <p className="auoraDeveloperLaunch__eyebrow">
              <span aria-hidden="true">A/01</span> {content.eyebrow}
            </p>
            <h1 id={`${mainId}-title`}>{content.headline}</h1>
            <p className="auoraDeveloperLaunch__summary">{content.summary}</p>
            <div className="auoraDeveloperLaunch__actions">
              <a className="auoraDeveloperLaunch__primaryAction" href={content.primaryAction.href}>
                {content.primaryAction.label} <span aria-hidden="true">→</span>
              </a>
              <a className="auoraDeveloperLaunch__secondaryAction" href={content.secondaryAction.href}>
                {content.secondaryAction.label}
              </a>
            </div>
            <p className="auoraDeveloperLaunch__releaseNote">
              <span aria-hidden="true" /> {content.releaseNote}
            </p>
          </div>

          <div className="auoraDeveloperLaunch__proofColumn" aria-label="Install and code proof">
            <div className="auoraDeveloperLaunch__proofHeader">
              <span>Quickstart proof</span>
              <span>Exact source example</span>
            </div>
            <div className="auoraDeveloperLaunch__installRow">
              <span aria-hidden="true">$</span>
              <code>{content.installCommand}</code>
              <span className="auoraDeveloperLaunch__installStatus">ready</span>
            </div>
            <details className="auoraDeveloperLaunch__codeProof" open={showQuickstart || undefined}>
              <summary>
                <span>{content.codeLabel}</span>
                <span className="auoraDeveloperLaunch__summaryHint">View source</span>
              </summary>
              <pre tabIndex={0} aria-label={`${content.codeLabel} source`}>
                <code>{content.codeLines.join("\n")}</code>
              </pre>
            </details>
            <p className="auoraDeveloperLaunch__proofCaption">{content.proofCaption}</p>
            <span className="auoraDeveloperLaunch__handoffMarker" aria-hidden="true" />
          </div>
        </section>

        <section
          className="auoraDeveloperLaunch__capabilities"
          id={capabilityId}
          aria-labelledby={`${capabilityId}-title`}
        >
          <div className="auoraDeveloperLaunch__sectionLead">
            <p className="auoraDeveloperLaunch__eyebrow">
              <span aria-hidden="true">B/02</span> {content.capabilityEyebrow}
            </p>
            <h2 id={`${capabilityId}-title`}>{content.capabilityTitle}</h2>
          </div>

          <ol className="auoraDeveloperLaunch__sequence">
            {content.capabilities.map((capability) => (
              <li key={`${capability.index}-${capability.title}`}>
                <span className="auoraDeveloperLaunch__sequenceIndex" aria-hidden="true">
                  {capability.index}
                </span>
                <div>
                  <h3>{capability.title}</h3>
                  <p>{capability.description}</p>
                </div>
                <span className="auoraDeveloperLaunch__handoffLabel">{capability.handoff}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="auoraDeveloperLaunch__compatibility" aria-labelledby={`${mainId}-compatibility-title`}>
          <div className="auoraDeveloperLaunch__compatibilityIntro">
            <p className="auoraDeveloperLaunch__eyebrow">
              <span aria-hidden="true">C/03</span> {content.compatibilityEyebrow}
            </p>
            <h2 id={`${mainId}-compatibility-title`}>{content.compatibilityTitle}</h2>
            <p>{content.compatibilitySummary}</p>
          </div>

          <dl className="auoraDeveloperLaunch__evidenceLedger">
            {content.compatibility.map((item) => (
              <div key={`${item.technology}-${item.support}`}>
                <dt>{item.technology}</dt>
                <dd>
                  <strong>{item.support}</strong>
                  <span>{item.evidence}</span>
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="auoraDeveloperLaunch__docs" id={docsId} aria-labelledby={`${docsId}-title`}>
          <p className="auoraDeveloperLaunch__eyebrow">
            <span aria-hidden="true">D/04</span> {content.docsEyebrow}
          </p>
          <div className="auoraDeveloperLaunch__docsCopy">
            <h2 id={`${docsId}-title`}>{content.docsTitle}</h2>
            <p>{content.docsSummary}</p>
          </div>
          <a href={content.docsAction.href}>
            {content.docsAction.label} <span aria-hidden="true">↗</span>
          </a>
        </section>
      </main>

      <footer className="auoraDeveloperLaunch__footer">
        <span>{content.productName}</span>
        <span>Developer product landing template</span>
        <a href={`#${mainId}`}>Return to overview ↑</a>
      </footer>
    </div>
  );
});
