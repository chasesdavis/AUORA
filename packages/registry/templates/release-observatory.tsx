export interface ReleaseEvidence {
  id: string;
  label: string;
  owner: string;
  updatedAt: string;
  status: "ready" | "attention" | "not-run";
}

export interface ReleaseObservatoryProps {
  product: string;
  releaseName: string;
  releaseWindow: string;
  evidence: ReleaseEvidence[];
  notes: string[];
}

export function ReleaseObservatory({ product, releaseName, releaseWindow, evidence, notes }: ReleaseObservatoryProps) {
  const readyCount = evidence.filter((item) => item.status === "ready").length;
  const attentionCount = evidence.filter((item) => item.status === "attention").length;

  return (
    <div className="min-h-screen bg-[#f7f7f2] text-[#171714]">
      <a href="#release-main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-white focus:p-3 focus:outline focus:outline-2">Skip to release evidence</a>
      <header className="border-b border-neutral-300 bg-white px-5 py-4 md:px-8">
        <div className="mx-auto flex max-w-[96rem] flex-wrap items-center justify-between gap-4">
          <p className="font-semibold tracking-[-0.03em]">AUORA / {product}</p>
          <nav aria-label="Release navigation">
            <ul className="flex gap-5 text-sm">
              <li><a className="font-semibold underline decoration-2 underline-offset-4" href="#overview">Overview</a></li>
              <li><a className="text-neutral-600 hover:text-neutral-950" href="#evidence">Evidence</a></li>
              <li><a className="text-neutral-600 hover:text-neutral-950" href="#notes">Notes</a></li>
            </ul>
          </nav>
        </div>
      </header>
      <main id="release-main" className="mx-auto grid max-w-[96rem] gap-0 border-x border-neutral-300 lg:grid-cols-[minmax(0,1fr)_21rem]">
        <div>
          <section id="overview" className="border-b border-neutral-300 px-5 py-12 md:px-10 md:py-16" aria-labelledby="release-heading">
            <p className="font-mono text-xs uppercase tracking-[0.15em] text-neutral-500">Release observatory · {releaseWindow}</p>
            <h1 id="release-heading" className="mt-5 max-w-5xl text-5xl font-semibold leading-[0.91] tracking-[-0.065em] md:text-8xl">{releaseName}</h1>
            <div className="mt-12 grid gap-px border border-neutral-300 bg-neutral-300 sm:grid-cols-3">
              <p className="bg-white p-5"><span className="block font-mono text-xs uppercase tracking-[0.12em] text-neutral-500">Ready</span><strong className="mt-3 block text-4xl">{readyCount}</strong></p>
              <p className="bg-white p-5"><span className="block font-mono text-xs uppercase tracking-[0.12em] text-neutral-500">Needs attention</span><strong className="mt-3 block text-4xl">{attentionCount}</strong></p>
              <p className="bg-white p-5"><span className="block font-mono text-xs uppercase tracking-[0.12em] text-neutral-500">Total signals</span><strong className="mt-3 block text-4xl">{evidence.length}</strong></p>
            </div>
          </section>
          <section id="evidence" className="px-5 py-10 md:px-10" aria-labelledby="evidence-heading">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div><p className="font-mono text-xs uppercase tracking-[0.15em] text-neutral-500">Verification layer</p><h2 id="evidence-heading" className="mt-2 text-3xl font-semibold tracking-[-0.04em]">Evidence register</h2></div>
              <p className="text-sm text-neutral-600">Status is explicit; silence is not approval.</p>
            </div>
            <div className="mt-8 overflow-x-auto border border-neutral-300 bg-white">
              <table className="w-full min-w-[42rem] border-collapse text-left text-sm">
                <caption className="sr-only">Evidence checks for {releaseName}</caption>
                <thead><tr className="border-b border-neutral-300 font-mono text-xs uppercase tracking-[0.1em] text-neutral-500"><th className="px-4 py-3">Signal</th><th className="px-4 py-3">Owner</th><th className="px-4 py-3">Updated</th><th className="px-4 py-3">Status</th></tr></thead>
                <tbody>{evidence.map((item) => <tr key={item.id} className="border-b border-neutral-200 last:border-0"><th scope="row" className="px-4 py-4 font-medium">{item.label}</th><td className="px-4 py-4 text-neutral-600">{item.owner}</td><td className="px-4 py-4 font-mono text-xs">{item.updatedAt}</td><td className="px-4 py-4"><span className="inline-flex items-center gap-2"><span aria-hidden className={`size-2.5 rounded-full ${item.status === "ready" ? "bg-emerald-600" : item.status === "attention" ? "bg-amber-500" : "bg-neutral-400"}`} />{item.status}</span></td></tr>)}</tbody>
              </table>
            </div>
          </section>
        </div>
        <aside id="notes" className="border-t border-neutral-300 bg-[#1b211d] p-6 text-[#eef4ef] lg:border-l lg:border-t-0" aria-labelledby="release-notes-heading">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#aebbb2]">Field notes</p>
          <h2 id="release-notes-heading" className="mt-3 text-2xl font-semibold tracking-[-0.035em]">Watch before release</h2>
          {notes.length ? <ul className="mt-8 divide-y divide-[#4b574f] border-y border-[#4b574f]">{notes.map((note, index) => <li key={`${index}-${note}`} className="grid grid-cols-[2rem_1fr] gap-3 py-5 text-sm leading-6"><span aria-hidden className="font-mono text-[#aebbb2]">{String(index + 1).padStart(2, "0")}</span><span>{note}</span></li>)}</ul> : <p className="mt-8 border border-dashed border-[#667269] p-4 text-sm text-[#c6d0c9]">No release notes yet.</p>}
        </aside>
      </main>
    </div>
  );
}
