import Link from "next/link";
import {
  CodeProof,
  DeveloperNav,
  PlatformHero,
  PlatformSection,
  developerStyles as styles,
} from "@/components/DeveloperPlatform";

export const metadata = {
  title: "MCP server",
  description: "AUORA's bounded local Model Context Protocol adapter for artifact discovery and design contracts.",
};

const config = `{
  "mcpServers": {
    "auora": {
      "command": "node",
      "args": [
        "/absolute/path/to/AUORA/platform/packages/taste-mcp/dist/cli.js"
      ]
    }
  }
}`;

const tools = [
  ["auora_list_artifacts", "Filter and page public artifacts by family, maturity, tag, or text.", "Read-only"],
  ["auora_get_artifact", "Resolve one public artifact manifest by install-safe slug.", "Read-only"],
  ["auora_compile_design_brief", "Parse, plan, and compile a deterministic design contract.", "Read-only"],
  ["auora_evaluate_artifact", "Evaluate linked contracts without granting publication authority.", "Read-only"],
] as const;

const resources = [
  ["auora://artifacts", "The complete public registry catalog. The resource walks pagination instead of truncating at 100 items."],
  ["auora://artifacts/{slug}", "One public artifact metadata and delivery manifest addressed through a URI template."],
] as const;

const trust = [
  ["Process boundary", "The server runs over stdio and inherits the permissions of the client process that launches it."],
  ["Closed-world tools", "Handlers call the local AUORA service. They do not read arbitrary files, open a network port, or expose the private research corpus."],
  ["Protocol channels", "MCP messages use stdout. Fatal startup diagnostics use stderr so protocol output stays parseable."],
  ["Release authority", "Tool results are contract evidence only. A trusted host must verify render evidence and obtain human approval before publication."],
] as const;

export default function McpPage() {
  return (
    <main className={styles.page}>
      <DeveloperNav active="/mcp" />
      <PlatformHero
        status={<><strong>MCP server 0.1</strong> · Implemented · Local stdio</>}
        title={<>Bounded design tools for agent runtimes.</>}
        description="Give a trusted local MCP client access to AUORA's public catalog, compiler, and contract evaluator without turning design text into filesystem or network authority."
        install="pnpm --filter @auora/taste-mcp build"
        action={{ label: "Read the MCP guide", href: "/docs/mcp" }}
        code={config}
        codeTitle="mcp.json"
        codeStatus="Local process"
      />

      <PlatformSection
        index="01 — Tools"
        title="Four tools with explicit verbs."
        description="Each current tool is non-destructive, idempotent, and closed-world. Installation and publication tools are intentionally absent."
      >
        <div className={styles.ruledList}>
          {tools.map(([name, description, status]) => (
            <div className={styles.ruledRow} key={name}>
              <code>{name}</code>
              <p>{description}</p>
              <span className={styles.maturity} data-state="implemented">{status}</span>
            </div>
          ))}
        </div>
      </PlatformSection>

      <PlatformSection
        index="02 — Resources"
        title="Public knowledge has a narrow URI space."
        description="Resources expose public registry metadata. Draft originals, credentials, arbitrary source files, and private research inputs stay outside the server."
      >
        <div className={styles.twoColumn}>
          {resources.map(([uri, description]) => (
            <article className={styles.plainPanel} key={uri}>
              <h3><code>{uri}</code></h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </PlatformSection>

      <PlatformSection
        index="03 — Configuration"
        title="Launch the reviewed workspace binary."
        description="The package is implemented locally but not presented as a published npm release. Managed environments should pin an inspected build by absolute path."
      >
        <CodeProof code={config} title="mcp.json" status="Workspace configuration" />
      </PlatformSection>

      <PlatformSection
        index="04 — Trust boundary"
        title="Local does not mean permissionless."
        description="The MCP client still controls process launch, downstream tools, and the authority attached to any compiled design output."
      >
        <div className={styles.twoColumn}>
          {trust.map(([title, description]) => (
            <article className={styles.plainPanel} key={title}>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </PlatformSection>

      <section className={styles.final}>
        <div>
          <h2>Give agents design contracts, not hidden authority.</h2>
          <p>The adapter makes AUORA discoverable to compatible clients while keeping filesystem access, network use, installation, and release decisions out of scope.</p>
        </div>
        <div className={styles.heroActions}>
          <Link className={styles.buttonPrimary} href="/docs/mcp">Read the protocol guide</Link>
          <Link className={styles.button} href="/api">Compare the HTTP boundary</Link>
        </div>
      </section>
    </main>
  );
}
