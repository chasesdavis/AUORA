import Link from "next/link";
import {
  CodeProof,
  DeveloperNav,
  PlatformHero,
  PlatformSection,
  developerStyles as styles,
} from "@/components/DeveloperPlatform";

export const metadata = {
  title: "Command-line interface",
  description: "The local-first AUORA command line for deterministic compilation and quarantined research starters.",
};

const terminal = `$ auora compile ./brief.json > ./candidate.json

$ node -e '
  const r = require("./candidate.json");
  console.log(r.status);
  console.log(r.publicationBlockedBy);
'

draft
[
  "private-corpus originality scan",
  "rendered compatibility evidence",
  "human approval"
]`;

const commands = [
  ["auora compile <brief.json>", "DesignBrief JSON", "Writes a deterministic draft release object to stdout.", "Implemented"],
  ["auora generate-starters", "No arguments", "Writes the bounded starter set into the quarantined drafts tree.", "Implemented"],
  ["auora search", "Catalog query", "Search public registry artifacts from a terminal.", "Planned"],
  ["auora inspect", "Release JSON", "Summarize intent, gates, evidence, and unresolved blockers.", "Planned"],
  ["auora add", "Artifact slug", "Resolve and install registry delivery files into a consumer project.", "Planned"],
] as const;

const automation = `set -euo pipefail

auora compile ./brief.json > ./candidate.json

node --input-type=module <<'NODE'
import candidate from "./candidate.json" with { type: "json" };

if (!candidate.evaluation.draftReady) process.exit(1);

// Contract readiness queues render verification.
// It never publishes the candidate.
console.log(candidate.artifact.id);
NODE`;

const principles = [
  ["Machine-readable stdout", "Compile writes the complete JSON result to stdout so scripts can parse it without scraping status prose."],
  ["Diagnostics on stderr", "Usage and fatal errors stay separate from the result channel and return a non-zero exit code."],
  ["Local execution", "The implemented commands do not send briefs to an AUORA service or a model provider."],
  ["Quarantine by default", "Generated starters remain drafts and preserve explicit blockers for render evidence and human approval."],
] as const;

export default function CliPage() {
  return (
    <main className={styles.page}>
      <DeveloperNav active="/cli" />
      <PlatformHero
        status={<><strong>CLI 0.1</strong> · Local workspace · Two implemented commands</>}
        title={<>Run the design pipeline from a terminal.</>}
        description="Compile a bounded brief into structured design contracts for scripts, CI, and local agent runners. The command line stays narrow until registry installation has a stable contract."
        install="pnpm --filter @auora/taste-cli build"
        action={{ label: "Read the CLI guide", href: "/docs/cli" }}
        code={terminal}
        codeTitle="terminal"
        codeStatus="Local only"
      />

      <PlatformSection
        index="01 — Command reference"
        title="Implemented and planned commands are separated."
        description="The CLI does not advertise an installer, search command, or diagnostics workflow before those contracts exist."
      >
        <div className={styles.ruledList}>
          {commands.map(([name, input, description, maturity]) => (
            <div className={styles.ruledRow} key={name}>
              <code>{name}</code>
              <p><strong>{input}</strong><br />{description}</p>
              <span className={styles.maturity} data-state={maturity === "Implemented" ? "implemented" : "planned"}>{maturity}</span>
            </div>
          ))}
        </div>
      </PlatformSection>

      <PlatformSection
        index="02 — Automation"
        title="JSON is the composition seam."
        description="Persist the complete trace, check the process exit, and treat draft readiness as an input to rendered verification—not a release instruction."
      >
        <CodeProof code={automation} title="verify-contract.sh" />
      </PlatformSection>

      <PlatformSection
        index="03 — Operating principles"
        title="Structured, local, and fail-closed."
        description="The current implementation is intentionally smaller than the roadmap, but every documented behavior maps to executable source."
      >
        <div className={styles.twoColumn}>
          {principles.map(([title, description]) => (
            <article className={styles.plainPanel} key={title}>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </PlatformSection>

      <PlatformSection
        index="04 — Distribution status"
        title="The binary is built from the workspace."
        description="@auora/taste-cli is not presented as an available public npm release. Build the workspace package, then run its auora binary through pnpm."
      >
        <aside className={styles.callout}>
          <strong>Workspace command</strong>
          <p><code>pnpm --filter @auora/taste-cli build</code> compiles the binary. Public package-runner examples will be enabled after a verified registry release.</p>
        </aside>
      </PlatformSection>

      <section className={styles.final}>
        <div>
          <h2>Automate the contract. Keep release authority human.</h2>
          <p>The CLI can make the design trace repeatable today. Render verification, evidence authentication, and publication remain explicit downstream steps.</p>
        </div>
        <div className={styles.heroActions}>
          <Link className={styles.buttonPrimary} href="/docs/cli">Read the complete guide</Link>
          <Link className={styles.button} href="/studio">Open Studio</Link>
        </div>
      </section>
    </main>
  );
}
