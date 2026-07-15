"use client";

import { useId, useState } from "react";

export interface BriefPrismStage {
  id: string;
  label: string;
  summary: string;
  detail: string;
}

export interface BriefPrismProps {
  eyebrow?: string;
  title: string;
  stages: BriefPrismStage[];
  initialStage?: string;
}

export function BriefPrism({
  eyebrow = "Artifact brief",
  title,
  stages,
  initialStage,
}: BriefPrismProps) {
  const fallbackId = stages[0]?.id ?? "";
  const [activeId, setActiveId] = useState(initialStage ?? fallbackId);
  const instanceId = useId();
  const active = stages.find((stage) => stage.id === activeId) ?? stages[0];

  function moveFocus(index: number, direction: 1 | -1) {
    if (stages.length === 0) return;
    const nextIndex = (index + direction + stages.length) % stages.length;
    const next = stages[nextIndex];
    if (!next) return;
    setActiveId(next.id);
    document.getElementById(`${instanceId}-${next.id}-tab`)?.focus();
  }

  if (!active) {
    return (
      <section className="border border-dashed border-neutral-300 bg-neutral-50 p-6 text-neutral-700">
        No brief stages have been added yet.
      </section>
    );
  }

  return (
    <section className="overflow-hidden border border-neutral-300 bg-white text-neutral-950" aria-labelledby={`${instanceId}-title`}>
      <header className="grid gap-5 border-b border-neutral-300 px-5 py-6 md:grid-cols-[9rem_1fr] md:px-8">
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-neutral-500">{eyebrow}</p>
        <h2 id={`${instanceId}-title`} className="max-w-3xl text-3xl font-semibold tracking-[-0.045em] md:text-5xl">
          {title}
        </h2>
      </header>
      <div className="grid lg:grid-cols-[16rem_1fr]">
        <div role="tablist" aria-label="Brief stages" className="flex overflow-x-auto border-b border-neutral-300 lg:block lg:border-b-0 lg:border-r">
          {stages.map((stage, index) => {
            const selected = stage.id === active.id;
            return (
              <button
                key={stage.id}
                id={`${instanceId}-${stage.id}-tab`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={`${instanceId}-${stage.id}-panel`}
                tabIndex={selected ? 0 : -1}
                onClick={() => setActiveId(stage.id)}
                onKeyDown={(event) => {
                  if (event.key === "ArrowRight" || event.key === "ArrowDown") {
                    event.preventDefault();
                    moveFocus(index, 1);
                  }
                  if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
                    event.preventDefault();
                    moveFocus(index, -1);
                  }
                }}
                className={`min-h-14 min-w-40 border-neutral-300 px-5 py-4 text-left text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-neutral-950 lg:w-full lg:border-b ${selected ? "bg-neutral-950 text-white" : "bg-white text-neutral-600 hover:bg-neutral-50 hover:text-neutral-950"}`}
              >
                <span className="mr-3 font-mono text-xs opacity-60">{String(index + 1).padStart(2, "0")}</span>
                {stage.label}
              </button>
            );
          })}
        </div>
        <div
          id={`${instanceId}-${active.id}-panel`}
          role="tabpanel"
          tabIndex={0}
          aria-labelledby={`${instanceId}-${active.id}-tab`}
          className="grid min-h-72 gap-8 px-5 py-8 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-neutral-950 md:grid-cols-[1fr_1.4fr] md:px-8 md:py-12"
        >
          <p className="text-2xl font-medium leading-tight tracking-[-0.035em]">{active.summary}</p>
          <p className="max-w-2xl text-base leading-7 text-neutral-600">{active.detail}</p>
        </div>
      </div>
    </section>
  );
}
