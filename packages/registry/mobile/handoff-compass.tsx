"use client";

import { useState } from "react";

export interface HandoffCompassProps {
  artifactName: string;
  onComplete?: (handoff: { outcome: string; risk: string; nextOwner: string }) => void;
}

const steps = ["Outcome", "Risk", "Owner"] as const;

export function HandoffCompass({ artifactName, onComplete }: HandoffCompassProps) {
  const [step, setStep] = useState(0);
  const [outcome, setOutcome] = useState("");
  const [risk, setRisk] = useState("");
  const [nextOwner, setNextOwner] = useState("");
  const [complete, setComplete] = useState(false);
  const values = [outcome, risk, nextOwner];
  const setters = [setOutcome, setRisk, setNextOwner];

  function advance() {
    if (!values[step]?.trim()) return;
    if (step < steps.length - 1) {
      setStep((current) => current + 1);
      return;
    }
    setComplete(true);
    onComplete?.({ outcome, risk, nextOwner });
  }

  return (
    <section className="mx-auto w-full max-w-sm overflow-hidden rounded-[2rem] border border-[#33483e] bg-[#14231d] text-[#f0f7f2]" aria-labelledby="handoff-compass-heading">
      <header className="border-b border-[#33483e] px-5 py-5">
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#a8bcb0]">Handoff compass</p>
        <h2 id="handoff-compass-heading" className="mt-2 text-xl font-semibold tracking-[-0.03em]">{artifactName}</h2>
      </header>
      <ol className="grid grid-cols-3 border-b border-[#33483e]" aria-label="Handoff progress">
        {steps.map((label, index) => <li key={label} aria-current={!complete && step === index ? "step" : undefined} className={`border-r border-[#33483e] px-2 py-3 text-center font-mono text-[0.65rem] uppercase tracking-[0.08em] last:border-r-0 ${complete || step > index ? "bg-[#d8ff74] text-[#14231d]" : step === index ? "bg-[#294437] text-white" : "text-[#91a49a]"}`}>{label}</li>)}
      </ol>
      <div className="p-5">
        {complete ? (
          <div role="status" aria-live="polite">
            <p className="text-4xl" aria-hidden>✓</p>
            <h3 className="mt-4 text-3xl font-semibold tracking-[-0.045em]">Handoff is clear.</h3>
            <p className="mt-3 text-sm leading-6 text-[#b9c9c0]">The outcome, known risk, and next owner are recorded together.</p>
            <dl className="mt-6 divide-y divide-[#40564b] border-y border-[#40564b] text-sm"><div className="py-4"><dt className="font-mono text-xs uppercase text-[#91a49a]">Next owner</dt><dd className="mt-2">{nextOwner}</dd></div><div className="py-4"><dt className="font-mono text-xs uppercase text-[#91a49a]">Known risk</dt><dd className="mt-2">{risk}</dd></div></dl>
            <button type="button" onClick={() => { setComplete(false); setStep(0); }} className="mt-6 min-h-12 w-full rounded-full border border-[#71877b] font-semibold">Review answers</button>
          </div>
        ) : (
          <>
            <fieldset>
              <legend className="text-3xl font-semibold leading-tight tracking-[-0.045em]">{step === 0 ? "What should the next person preserve?" : step === 1 ? "What could still go wrong?" : "Who owns the next move?"}</legend>
              <label htmlFor={`handoff-${step}`} className="mt-7 block font-mono text-xs uppercase tracking-[0.12em] text-[#a8bcb0]">{steps[step]}</label>
              <textarea id={`handoff-${step}`} rows={5} value={values[step]} onChange={(event) => setters[step]?.(event.target.value)} className="mt-2 w-full resize-y rounded-2xl border border-[#587064] bg-[#1c3027] p-4 leading-7 text-white outline-none placeholder:text-[#7f9288] focus:border-[#d8ff74] focus:ring-2 focus:ring-[#d8ff74]/25" placeholder={step === 2 ? "Name or team…" : "Write a concise field note…"} />
            </fieldset>
            <p className="mt-3 min-h-6 text-sm text-[#a8bcb0]" aria-live="polite">{values[step]?.trim() ? "Ready to continue." : "A short answer is required."}</p>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <button type="button" onClick={() => setStep((current) => Math.max(0, current - 1))} disabled={step === 0} className="min-h-12 rounded-full border border-[#71877b] font-semibold disabled:cursor-not-allowed disabled:opacity-35">Back</button>
              <button type="button" onClick={advance} disabled={!values[step]?.trim()} className="min-h-12 rounded-full bg-[#d8ff74] font-semibold text-[#14231d] disabled:cursor-not-allowed disabled:bg-[#4c5b53] disabled:text-[#91a49a]">{step === steps.length - 1 ? "Complete" : "Continue"}</button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
