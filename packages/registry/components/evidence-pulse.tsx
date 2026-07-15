export interface EvidencePulseCheck {
  id: string;
  label: string;
  note: string;
  status: "ready" | "missing" | "blocked";
}

export interface EvidencePulseProps {
  title: string;
  checks: EvidencePulseCheck[];
}

const statusLabel: Record<EvidencePulseCheck["status"], string> = {
  ready: "Ready",
  missing: "Missing",
  blocked: "Blocked",
};

export function EvidencePulse({ title, checks }: EvidencePulseProps) {
  const readyCount = checks.filter((check) => check.status === "ready").length;
  const percent = checks.length === 0 ? 0 : Math.round((readyCount / checks.length) * 100);

  return (
    <section className="border border-neutral-300 bg-white p-5 text-neutral-950 md:p-7" aria-labelledby="evidence-pulse-heading">
      <div className="flex flex-col gap-5 border-b border-neutral-300 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-neutral-500">Evidence pulse</p>
          <h2 id="evidence-pulse-heading" className="mt-2 text-2xl font-semibold tracking-[-0.035em]">{title}</h2>
        </div>
        <p className="font-mono text-sm"><span className="text-3xl font-semibold">{percent}%</span> ready</p>
      </div>
      <label className="mt-6 block text-sm font-medium" htmlFor="evidence-progress">
        {readyCount} of {checks.length} checks ready
      </label>
      <progress id="evidence-progress" className="mt-2 h-2 w-full accent-neutral-950" max={checks.length || 1} value={readyCount}>
        {percent}%
      </progress>
      {checks.length === 0 ? (
        <p className="mt-6 border border-dashed border-neutral-300 bg-neutral-50 p-4 text-sm text-neutral-600">No checks have been defined.</p>
      ) : (
        <ul className="mt-6 divide-y divide-neutral-200 border-y border-neutral-300">
          {checks.map((check) => (
            <li key={check.id} className="grid gap-2 py-4 sm:grid-cols-[minmax(0,1fr)_7rem] sm:items-start">
              <div>
                <p className="font-medium">{check.label}</p>
                <p className="mt-1 text-sm leading-6 text-neutral-600">{check.note}</p>
              </div>
              <p className="inline-flex min-h-7 items-center gap-2 font-mono text-xs uppercase tracking-[0.08em] sm:justify-self-end">
                <span
                  aria-hidden="true"
                  className={`size-2.5 rounded-full ${check.status === "ready" ? "bg-emerald-600" : check.status === "missing" ? "bg-amber-500" : "bg-rose-600"}`}
                />
                {statusLabel[check.status]}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
