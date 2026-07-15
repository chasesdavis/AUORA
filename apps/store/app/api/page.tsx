import Link from "next/link";
import {
  CodeProof,
  DeveloperNav,
  PlatformHero,
  PlatformSection,
  developerStyles as styles,
} from "@/components/DeveloperPlatform";

export const metadata = {
  title: "HTTP API",
  description: "A typed, Fetch-native service boundary for AUORA artifacts, compilation, and contract evaluation.",
};

const fetchExample = `const response = await fetch("/api/v1/design/compile", {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({
    brief,
    policy: { variationKey: "api-example" }
  })
});

if (!response.ok) throw await response.json();

const { data, requestId } = await response.json();
console.log(data.intent, requestId);`;

const mountExample = `import { createAuoraApi } from "@auora/taste-api";

const api = createAuoraApi({
  basePath: "/v1",
  maxBodyBytes: 256 * 1024,
  authorize(request) {
    return request.headers.get("authorization") ===
      \`Bearer \${process.env.AUORA_API_TOKEN}\`;
  },
  onError(error, request, requestId) {
    observability.capture({ error, requestId, url: request.url });
  }
});

export function GET(request: Request) {
  return api.handle(request);
}`;

const routes = [
  ["GET", "/api/v1/artifacts", "Filter and page public catalog records.", "/api/v1/artifacts?limit=2"],
  ["GET", "/api/v1/artifacts/:slug", "Read one artifact metadata and delivery contract.", "/api/v1/artifacts/signal-table"],
  ["POST", "/api/v1/design/compile", "Parse, plan, and compile a bounded design brief.", null],
  ["POST", "/api/v1/design/evaluate", "Evaluate contracts. Never grants publication authority.", null],
] as const;

const responsibilities = [
  ["AUORA router", "Schema validation, safe error envelopes, request IDs, body limits, method checks, media-type checks, and an authorization hook."],
  ["Your host", "TLS, CORS, identity, token issuance, rate limiting, persistence, logs, abuse controls, and evidence verification."],
  ["Local demo", "The site mounts the same router at /api/v1 for catalog exploration and Studio. It is not a hosted production service."],
  ["Publication", "Evaluation reports contract gates only. A separate trusted release system must verify the render and record human approval."],
] as const;

export default function ApiPage() {
  return (
    <main className={styles.page}>
      <DeveloperNav active="/api" />
      <PlatformHero
        status={<><strong>Fetch API 0.1</strong> · Implemented · Self-operated</>}
        title={<>A web-standard boundary for the design runtime.</>}
        description="Mount AUORA in Next.js, Workers, Bun, Deno, or another Fetch-compatible runtime. The package supplies typed operations and safe envelopes; your application owns the security perimeter."
        install="pnpm add ./packages/taste-api"
        action={{ label: "Read the API guide", href: "/docs/http-api" }}
        code={fetchExample}
        codeTitle="compile-request.ts"
      />

      <PlatformSection
        index="01 — Routes"
        title="Four implemented operations."
        description="The current API is intentionally narrow. Discovery, compilation, and contract evaluation work today; installation and hosted accounts are not implied."
        id="routes"
      >
        <div className={styles.ruledList}>
          {routes.map(([method, path, description, href]) => (
            <div className={styles.routeRow} key={path}>
              <span className={styles.routeMethod}>{method}</span>
              <code>{path}</code>
              <p>{description}</p>
              {href ? <a href={href}>Try route</a> : <span className={styles.maturity} data-state="implemented">Implemented</span>}
            </div>
          ))}
        </div>
      </PlatformSection>

      <PlatformSection
        index="02 — Integration"
        title="Bring your own host and authorization."
        description="The adapter accepts a Web Request and returns a Web Response. No server process, database, or identity dependency is embedded in the package."
      >
        <CodeProof code={mountExample} title="api.ts" />
      </PlatformSection>

      <PlatformSection
        index="03 — Responsibility"
        title="The security boundary stays explicit."
        description="AUORA validates its own contracts. It does not pretend that validation replaces deployment security or trusted release governance."
      >
        <div className={styles.twoColumn}>
          {responsibilities.map(([title, description]) => (
            <article className={styles.plainPanel} key={title}>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </PlatformSection>

      <PlatformSection
        index="04 — Errors"
        title="Safe failures keep a request trace."
        description="Validation issues are structured. Unexpected errors are redacted before serialization and may be sent to host-owned observability through onError."
      >
        <CodeProof
          title="error.json"
          status="HTTP 422"
          code={`{
  "ok": false,
  "error": {
    "code": "invalid_request",
    "message": "The request does not match the AUORA contract.",
    "requestId": "019f...",
    "issues": [
      { "path": ["brief", "objective"], "message": "Too small" }
    ]
  }
}`}
        />
      </PlatformSection>

      <section className={styles.final}>
        <div>
          <h2>Use the service in-process before adding a network.</h2>
          <p>The same package exposes createAuoraService for callers that already share a runtime. Add HTTP only when the integration boundary requires it.</p>
        </div>
        <div className={styles.heroActions}>
          <Link className={styles.buttonPrimary} href="/docs/http-api">Read the full reference</Link>
          <Link className={styles.button} href="/mcp">Explore the MCP adapter</Link>
        </div>
      </section>
    </main>
  );
}
