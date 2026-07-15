export const prooflineHeroUsage = `import { ProoflineHero } from "@auora/artifacts-react/proofline-hero";
import "@auora/artifacts-react/proofline-hero.css";

export function ReleaseHero() {
  return (
    <ProoflineHero
      eyebrow="AUORA / Verified release"
      title="Design that arrives with its proof."
      description="Compose expressive interfaces from exact-source artifacts, then ship with verification evidence attached."
      primaryAction={{ label: "Explore the library", href: "#library" }}
      secondaryAction={{ label: "Read the framework", href: "#framework" }}
      status="Evidence current"
      evidence={[
        { label: "Source parity", value: "Exact", detail: "SHA-256" },
        { label: "Accessibility", value: "AA", detail: "WCAG 2.2" },
        { label: "Delivery", value: "3.8 kB", detail: "GZIP" },
      ]}
    />
  );
}`;
