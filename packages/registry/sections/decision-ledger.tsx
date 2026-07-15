export interface DecisionLedgerEntry {
  id: string;
  decision: string;
  reason: string;
  consequence: string;
  evidence: string;
  status: "accepted" | "testing" | "reconsider";
}

export interface DecisionLedgerProps {
  eyebrow?: string;
  heading: string;
  introduction: string;
  entries: DecisionLedgerEntry[];
}

export function DecisionLedger({ eyebrow = "Decision ledger", heading, introduction, entries }: DecisionLedgerProps) {
  return (
    <section className="bg-[#f4f1e9] px-5 py-16 text-[#171713] md:px-10 md:py-24" aria-labelledby="decision-ledger-heading">
      <div className="mx-auto max-w-7xl">
        <header className="grid gap-8 border-t-2 border-[#171713] pt-5 lg:grid-cols-[1fr_1fr]">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.16em]">{eyebrow}</p>
            <h2 id="decision-ledger-heading" className="mt-8 max-w-3xl text-4xl font-semibold leading-[0.96] tracking-[-0.055em] md:text-7xl">
              {heading}
            </h2>
          </div>
          <p className="max-w-xl text-lg leading-8 text-[#55554e] lg:pt-12">{introduction}</p>
        </header>
        <ol className="mt-16 border-t border-[#8f8c82]">
          {entries.map((entry, index) => (
            <li key={entry.id} className="grid gap-6 border-b border-[#8f8c82] py-8 md:grid-cols-[5rem_minmax(0,1.2fr)_minmax(0,1fr)] md:gap-10">
              <p className="font-mono text-sm">{String(index + 1).padStart(2, "0")}</p>
              <div>
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <h3 className="max-w-xl text-2xl font-semibold tracking-[-0.035em]">{entry.decision}</h3>
                  <span className="border border-current px-2 py-1 font-mono text-[0.68rem] uppercase tracking-[0.12em]">{entry.status}</span>
                </div>
                <p className="mt-4 max-w-2xl leading-7 text-[#55554e]">{entry.reason}</p>
              </div>
              <dl className="grid gap-5 text-sm">
                <div>
                  <dt className="font-mono text-xs uppercase tracking-[0.12em] text-[#6d6a62]">Consequence</dt>
                  <dd className="mt-2 leading-6">{entry.consequence}</dd>
                </div>
                <div>
                  <dt className="font-mono text-xs uppercase tracking-[0.12em] text-[#6d6a62]">Evidence</dt>
                  <dd className="mt-2 leading-6">{entry.evidence}</dd>
                </div>
              </dl>
            </li>
          ))}
        </ol>
        {entries.length === 0 && <p className="mt-10 border border-dashed border-[#8f8c82] p-5">No decisions recorded.</p>}
      </div>
    </section>
  );
}
