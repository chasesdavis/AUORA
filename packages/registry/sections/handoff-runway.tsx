export interface HandoffRunwayStage {
  id: string;
  label: string;
  owner: string;
  handoff: string;
  status: "complete" | "current" | "queued";
}

export interface HandoffRunwayProps {
  heading: string;
  summary: string;
  stages: HandoffRunwayStage[];
  action?: { label: string; href: string };
}

export function HandoffRunway({ heading, summary, stages, action }: HandoffRunwayProps) {
  return (
    <section className="overflow-hidden bg-[#111f1b] text-[#eef7e9]" aria-labelledby="handoff-runway-heading">
      <div className="mx-auto max-w-7xl px-5 py-16 md:px-10 md:py-24">
        <header className="grid gap-8 lg:grid-cols-[1.35fr_0.65fr] lg:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#a5c9ae]">Handoff runway</p>
            <h2 id="handoff-runway-heading" className="mt-5 text-5xl font-semibold leading-[0.92] tracking-[-0.06em] md:text-7xl">{heading}</h2>
          </div>
          <p className="max-w-xl text-base leading-7 text-[#b8c9be]">{summary}</p>
        </header>
        <ol className="mt-14 grid border-l border-t border-[#4c6659] sm:grid-cols-2 lg:grid-cols-4">
          {stages.map((stage, index) => (
            <li
              key={stage.id}
              aria-current={stage.status === "current" ? "step" : undefined}
              className={`relative min-h-64 border-b border-r border-[#4c6659] p-5 ${stage.status === "current" ? "bg-[#d7ff73] text-[#111f1b]" : "bg-[#162a23]"}`}
            >
              <div className="flex items-center justify-between gap-4 font-mono text-xs uppercase tracking-[0.12em]">
                <span>{String(index + 1).padStart(2, "0")}</span>
                <span>{stage.status}</span>
              </div>
              <h3 className="mt-10 text-2xl font-semibold tracking-[-0.035em]">{stage.label}</h3>
              <p className={`mt-3 text-sm ${stage.status === "current" ? "text-[#34402c]" : "text-[#a8bbb0]"}`}>{stage.owner}</p>
              <p className={`mt-8 text-sm leading-6 ${stage.status === "current" ? "text-[#34402c]" : "text-[#d4e2d7]"}`}>{stage.handoff}</p>
            </li>
          ))}
        </ol>
        {action && (
          <a href={action.href} className="mt-8 inline-flex min-h-11 items-center border-b border-[#d7ff73] font-semibold text-[#d7ff73] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d7ff73]">
            {action.label}<span aria-hidden className="ml-8">→</span>
          </a>
        )}
      </div>
    </section>
  );
}
