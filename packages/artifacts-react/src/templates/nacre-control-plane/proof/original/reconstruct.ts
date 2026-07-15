function replaceMarkedBlock(input: string, label: string, replacement = ""): string {
  const startToken = `AUORA_APPROVAL_QUEUE_PATCH_START: ${label}`;
  const endToken = `AUORA_APPROVAL_QUEUE_PATCH_END: ${label}`;
  const tokenStart = input.indexOf(startToken);
  const tokenEnd = input.indexOf(endToken, tokenStart);

  if (tokenStart < 0 || tokenEnd < 0) throw new Error(`Missing reversible patch markers for ${label}`);

  let lineStart = input.lastIndexOf("\n", tokenStart) + 1;
  const lineEndIndex = input.indexOf("\n", tokenEnd);
  let lineEnd = lineEndIndex < 0 ? input.length : lineEndIndex + 1;
  if (!replacement && input[lineEnd] === "\n") lineEnd += 1;
  else if (!replacement && input[lineStart - 1] === "\n" && input[lineStart - 2] === "\n") lineStart -= 1;
  return `${input.slice(0, lineStart)}${replacement}${input.slice(lineEnd)}`;
}

export function reconstructOriginalFixture(currentFixture: string): string {
  let reconstructed = replaceMarkedBlock(currentFixture, "fixture-contract");
  reconstructed = replaceMarkedBlock(
    reconstructed,
    "fixture-navigation",
    [
      "  navigation: [",
      '    { label: "Product", href: "#product" },',
      '    { label: "Method", href: "#method" },',
      '    { label: "Evidence", href: "#evidence" },',
      '    { label: "Documentation", href: "#documentation" },',
      "  ],",
      "",
    ].join("\n"),
  );
  return `${reconstructed}\n`;
}

export function reconstructOriginalSource(currentSource: string): string {
  let reconstructed = currentSource;
  for (const label of [
    "queue-imports",
    "queue-type-imports",
    "queue-public-state",
    "queue-run-state",
    "queue-component",
    "queue-run-destructure",
    "queue-mount",
    "queue-navigation-focus",
    "queue-root-default",
  ]) {
    reconstructed = replaceMarkedBlock(reconstructed, label);
  }
  reconstructed = replaceMarkedBlock(reconstructed, "extensionless-fixture-import", '} from "./fixture.js";\n');
  reconstructed = replaceMarkedBlock(
    reconstructed,
    "extensionless-fixture-export",
    'export type { NacreContent, NacreRunState } from "./fixture.js";\n',
  );

  reconstructed = replaceMarkedBlock(
    reconstructed,
    "queue-navigation-link",
    [
      "          {content.navigation.map((item) => (",
      '            <a key={item.href} href={item.href} onClick={() => setNavOpen(false)}>',
      "              {item.label}",
      "            </a>",
      "          ))}",
      "",
    ].join("\n"),
  );
  reconstructed = reconstructed.replace("            initialApprovalQueueState={initialApprovalQueueState}\n", "");
  reconstructed = reconstructed.replace('      {...nacreSourceAttributes("run")}\n', "");
  reconstructed = reconstructed.replace('                {...nacreSourceAttributes("trace")}\n', "");
  reconstructed = reconstructed.replace(
    [
      "              <li",
      "                key={stage.id}",
      '                className={stage.id === "approval" ? "nacreControlPlane__traceStage nacreControlPlane__traceStage--approval" : "nacreControlPlane__traceStage"}',
    ].join("\n"),
    [
      "              <li",
      '                className={stage.id === "approval" ? "nacreControlPlane__traceStage nacreControlPlane__traceStage--approval" : "nacreControlPlane__traceStage"}',
      "                key={stage.id}",
    ].join("\n"),
  );
  reconstructed = reconstructed.replace('      <header {...nacreSourceAttributes("nav")} className=', "      <header className=");
  reconstructed = reconstructed.replace(
    '              {...(item.href === "#approvals" ? nacreSourceAttributes("navApprovals") : {})}\n',
    "",
  );
  return reconstructed;
}

export function reconstructOriginalStyles(currentStyles: string): string {
  let reconstructed = currentStyles;
  for (const label of [
    "queue-styles",
    "queue-tablet",
    "queue-fold-tablet",
    "queue-mobile",
    "queue-small-mobile",
    "queue-forced-colors",
  ]) {
    reconstructed = replaceMarkedBlock(reconstructed, label);
  }
  reconstructed = reconstructed.replace(
    "  grid-template-columns: repeat(4, minmax(0, 1fr));",
    "  grid-template-columns: repeat(2, minmax(0, 1fr));",
  );
  reconstructed = reconstructed.replace(
    "  border-inline-end: 1px solid var(--nacre-line);\n}\n\n.nacreControlPlane__runSummary > div:nth-last-child(-n + 2)",
    "  border-block-end: 1px solid var(--nacre-line);\n}\n\n.nacreControlPlane__runSummary > div:nth-last-child(-n + 2)",
  );
  reconstructed = reconstructed.replace(
    ".nacreControlPlane__runSummary > div:last-child {\n  border-inline-end: 0;\n}",
    ".nacreControlPlane__runSummary > div:nth-child(odd) {\n  border-inline-end: 1px solid var(--nacre-line);\n}",
  );
  reconstructed = reconstructed.replace("  padding: 12px 0 14px;", "  padding: 18px 0 20px;");
  reconstructed = replaceMarkedBlock(
    reconstructed,
    "zero-reduced-motion",
    [
      "    animation-duration: 0.01ms !important;",
      "    animation-iteration-count: 1 !important;",
      "    transition-duration: 0.01ms !important;",
      "",
    ].join("\n"),
  );
  return reconstructed;
}
