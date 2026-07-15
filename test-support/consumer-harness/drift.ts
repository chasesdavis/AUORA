export const INTENTIONAL_DRIFT_CLASS = "nacreControlPlane--intentionalDrift" as const;

export const INTENTIONAL_DRIFT_CSS = `
/* AUORA_TECHNICAL_PREVIEW_INTENTIONAL_DRIFT_START */
.nacreControlPlane--intentionalDrift {
  overflow-x: visible;
}

.nacreControlPlane--intentionalDrift .nacreControlPlane__run {
  display: flex;
  flex-direction: column;
}

.nacreControlPlane--intentionalDrift .nacreControlPlane__runHeader { order: 0; }
.nacreControlPlane--intentionalDrift .nacreControlPlane__runStatus { order: 1; }
.nacreControlPlane--intentionalDrift .nacreControlPlane__liveRegion { order: 2; }
.nacreControlPlane--intentionalDrift .nacreControlPlane__runSummary { order: 3; }
.nacreControlPlane--intentionalDrift .nacreControlPlane__trace { order: 4; padding-block-start: 420px; }
.nacreControlPlane--intentionalDrift .nacreControlPlane__approvalQueue {
  inline-size: calc(100% + 320px);
  min-inline-size: 880px;
  min-block-size: 540px;
}

.nacreControlPlane--intentionalDrift .nacreControlPlane__trace::before {
  display: none;
}

.nacreControlPlane--intentionalDrift .nacreControlPlane__traceStage:nth-child(5) {
  margin-block-start: 48px;
}

.nacreControlPlane--intentionalDrift .nacreControlPlane__traceStage:nth-child(5) .nacreControlPlane__traceNode {
  translate: 20px 0;
}
/* AUORA_TECHNICAL_PREVIEW_INTENTIONAL_DRIFT_END */
` as const;

const QUEUE_MOUNT = [
  "      {/* AUORA_APPROVAL_QUEUE_PATCH_START: queue-mount */}",
  "      <NacreApprovalQueue idPrefix={idPrefix} initialState={initialApprovalQueueState} />",
  "      {/* AUORA_APPROVAL_QUEUE_PATCH_END: queue-mount */}",
  "",
].join("\n");

const TRACE_ITEM_END = [
  "                </div>",
  "              </li>",
  "            );",
].join("\n");

const DRIFT_TRACE_ITEM_END = [
  "                </div>",
  '                {stage.id === "request" ? (',
  "                  <NacreApprovalQueue idPrefix={idPrefix} initialState={initialApprovalQueueState} />",
  "                ) : null}",
  "              </li>",
  "            );",
].join("\n");

export interface NacreDeliveryFrames {
  readonly repaired: ReadonlyMap<string, string | Uint8Array>;
  readonly drift: ReadonlyMap<string, string | Uint8Array>;
}

function text(value: string | Uint8Array | undefined, filePath: string): string {
  if (value === undefined) throw new Error(`Nacre delivery is missing ${filePath}.`);
  return typeof value === "string" ? value : new TextDecoder("utf-8", { fatal: true }).decode(value);
}

function replaceOnce(value: string, needle: string, replacement: string, label: string): string {
  const first = value.indexOf(needle);
  if (first < 0 || value.indexOf(needle, first + needle.length) >= 0) throw new Error(`Nacre drift transform requires one exact ${label} boundary.`);
  return `${value.slice(0, first)}${replacement}${value.slice(first + needle.length)}`;
}

/**
 * Produces the behavior-complete requested frame with proof-only layout drift.
 * The queue remains the repaired runtime; only its placement and scoped CSS are
 * intentionally wrong. The repaired map is retained byte-for-byte for proposal
 * generation and independent recheck.
 */
export function createNacreDriftFrames(repairedInput: ReadonlyMap<string, string | Uint8Array>): NacreDeliveryFrames {
  const repaired = new Map(repairedInput);
  let source = text(repaired.get("source.tsx"), "source.tsx");
  let styles = text(repaired.get("styles.css"), "styles.css");
  source = replaceOnce(source, QUEUE_MOUNT, "", "queue mount");
  source = replaceOnce(source, TRACE_ITEM_END, DRIFT_TRACE_ITEM_END, "trace item");
  source = replaceOnce(
    source,
    '  const classes = ["nacreControlPlane", className].filter(Boolean).join(" ");',
    `  const classes = ["nacreControlPlane", "${INTENTIONAL_DRIFT_CLASS}", className].filter(Boolean).join(" ");`,
    "root class",
  );
  if (styles.includes("AUORA_TECHNICAL_PREVIEW_INTENTIONAL_DRIFT_START")) throw new Error("Nacre repaired styles already contain the drift fixture.");
  styles = `${styles.endsWith("\n") ? styles : `${styles}\n`}${INTENTIONAL_DRIFT_CSS}`;
  const drift = new Map(repaired);
  drift.set("source.tsx", source);
  drift.set("styles.css", styles);
  return { repaired, drift };
}
