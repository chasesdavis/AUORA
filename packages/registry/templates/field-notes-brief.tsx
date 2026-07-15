export interface FieldSource {
  id: string;
  label: string;
  kind: string;
  finding: string;
  status: "captured" | "unresolved" | "verified";
}

export interface FieldNotesBriefProps {
  project: string;
  question: string;
  audience: string;
  constraints: string[];
  sources: FieldSource[];
  nextDecision: string;
}

export function FieldNotesBrief({ project, question, audience, constraints, sources, nextDecision }: FieldNotesBriefProps) {
  return (
    <article className="mx-auto max-w-6xl bg-[#fffdf6] text-[#201f1a]" aria-labelledby="field-notes-title">
      <header className="grid border border-[#b9b4a7] md:grid-cols-[13rem_1fr]">
        <div className="border-b border-[#b9b4a7] p-5 md:border-b-0 md:border-r"><p className="font-mono text-xs uppercase tracking-[0.16em]">AUORA field notes</p><p className="mt-10 font-mono text-xs text-[#6c695f]">Research brief / 01</p></div>
        <div className="p-6 md:p-10"><p className="text-sm text-[#6c695f]">{project}</p><h1 id="field-notes-title" className="mt-4 max-w-4xl text-4xl font-semibold leading-[1] tracking-[-0.05em] md:text-6xl">{question}</h1></div>
      </header>
      <div className="grid border-x border-b border-[#b9b4a7] lg:grid-cols-[0.7fr_1.3fr]">
        <aside className="border-b border-[#b9b4a7] p-6 lg:border-b-0 lg:border-r md:p-8" aria-labelledby="brief-context-heading">
          <h2 id="brief-context-heading" className="font-mono text-xs uppercase tracking-[0.15em] text-[#6c695f]">Context</h2>
          <dl className="mt-6 space-y-8">
            <div><dt className="text-xs font-semibold uppercase tracking-[0.1em]">Audience</dt><dd className="mt-2 leading-7">{audience}</dd></div>
            <div><dt className="text-xs font-semibold uppercase tracking-[0.1em]">Constraints</dt><dd className="mt-3">{constraints.length ? <ul className="space-y-3">{constraints.map((constraint) => <li key={constraint} className="grid grid-cols-[1rem_1fr] gap-2 text-sm leading-6"><span aria-hidden>—</span>{constraint}</li>)}</ul> : <span className="text-sm text-[#6c695f]">No constraints recorded.</span>}</dd></div>
          </dl>
        </aside>
        <section className="p-6 md:p-8" aria-labelledby="source-register-heading">
          <div className="flex flex-wrap items-baseline justify-between gap-3"><h2 id="source-register-heading" className="font-mono text-xs uppercase tracking-[0.15em] text-[#6c695f]">Source register</h2><p className="text-xs text-[#6c695f]">{sources.length} entries</p></div>
          {sources.length ? <ol className="mt-6 border-t border-[#b9b4a7]">{sources.map((source, index) => <li key={source.id} className="grid gap-4 border-b border-[#b9b4a7] py-6 md:grid-cols-[3rem_1fr_8rem]"><span className="font-mono text-xs text-[#6c695f]">{String(index + 1).padStart(2, "0")}</span><div><h3 className="font-semibold">{source.label}</h3><p className="mt-1 font-mono text-xs uppercase tracking-[0.1em] text-[#6c695f]">{source.kind}</p><p className="mt-4 max-w-2xl text-sm leading-6">{source.finding}</p></div><span className="h-fit border border-[#7d796e] px-2 py-1 text-center font-mono text-[0.65rem] uppercase tracking-[0.1em]">{source.status}</span></li>)}</ol> : <p className="mt-6 border border-dashed border-[#b9b4a7] p-5 text-sm text-[#6c695f]">No sources captured.</p>}
        </section>
      </div>
      <footer className="grid border-x border-b border-[#b9b4a7] bg-[#d9ff70] md:grid-cols-[13rem_1fr]">
        <p className="border-b border-[#9fb951] p-5 font-mono text-xs uppercase tracking-[0.15em] md:border-b-0 md:border-r">Next decision</p>
        <p className="p-6 text-xl font-semibold tracking-[-0.025em] md:p-8">{nextDecision}</p>
      </footer>
    </article>
  );
}
