"use client";

import { useState } from "react";

type PocketState = "capture" | "review" | "syncing" | "failed" | "saved";

export interface PocketEvidenceFlowProps {
  prompt?: string;
  initialNote?: string;
  onSave?: (note: string) => Promise<void> | void;
}

export function PocketEvidenceFlow({ prompt = "What changed after the test?", initialNote = "", onSave }: PocketEvidenceFlowProps) {
  const [note, setNote] = useState(initialNote);
  const [state, setState] = useState<PocketState>("capture");
  const [message, setMessage] = useState("Draft stays on this device until you confirm.");

  async function save() {
    setState("syncing");
    setMessage("Saving evidence…");
    try {
      await onSave?.(note);
      setState("saved");
      setMessage("Evidence saved. Your draft is still available to edit.");
    } catch {
      setState("failed");
      setMessage("Save failed. Your draft is safe; try again when ready.");
    }
  }

  return (
    <section className="mx-auto w-full max-w-sm overflow-hidden rounded-[2rem] border border-neutral-300 bg-[#f8f7f2] text-neutral-950 shadow-[0_24px_70px_rgba(22,22,18,0.15)]" aria-labelledby="pocket-evidence-heading">
      <header className="flex items-center justify-between border-b border-neutral-300 px-5 py-4">
        <p className="font-mono text-xs uppercase tracking-[0.14em]">Pocket evidence</p>
        <span className="size-2 rounded-full bg-emerald-600" aria-label="Online" />
      </header>
      <div className="p-5">
        <p className="font-mono text-xs uppercase tracking-[0.12em] text-neutral-500">One field note</p>
        <h2 id="pocket-evidence-heading" className="mt-3 text-3xl font-semibold leading-tight tracking-[-0.045em]">{prompt}</h2>
        {state === "review" || state === "syncing" || state === "failed" || state === "saved" ? (
          <div className="mt-7 rounded-2xl border border-neutral-300 bg-white p-4">
            <p className="font-mono text-xs uppercase tracking-[0.1em] text-neutral-500">Review note</p>
            <p className="mt-3 min-h-28 whitespace-pre-wrap text-base leading-7">{note}</p>
          </div>
        ) : (
          <div className="mt-7">
            <label className="text-sm font-semibold" htmlFor="pocket-evidence-note">Observation</label>
            <textarea id="pocket-evidence-note" rows={7} value={note} onChange={(event) => setNote(event.target.value)} className="mt-2 w-full resize-y rounded-2xl border border-neutral-400 bg-white p-4 leading-7 outline-none focus:border-neutral-950 focus:ring-2 focus:ring-neutral-950/20" placeholder="Describe the observable change…" />
          </div>
        )}
        <p className={`mt-4 min-h-12 rounded-xl px-3 py-2 text-sm leading-6 ${state === "failed" ? "bg-rose-50 text-rose-800" : state === "saved" ? "bg-emerald-50 text-emerald-800" : "bg-neutral-100 text-neutral-600"}`} role="status" aria-live="polite">{message}</p>
        <div className="mt-5 grid grid-cols-2 gap-3">
          {state === "capture" && <button type="button" disabled={!note.trim()} onClick={() => { setState("review"); setMessage("Review the note before saving."); }} className="col-span-2 min-h-12 rounded-full bg-neutral-950 px-5 font-semibold text-white disabled:cursor-not-allowed disabled:bg-neutral-300">Review note</button>}
          {state === "review" && <><button type="button" onClick={() => { setState("capture"); setMessage("Draft stays on this device until you confirm."); }} className="min-h-12 rounded-full border border-neutral-400 px-5 font-semibold">Edit</button><button type="button" onClick={save} className="min-h-12 rounded-full bg-neutral-950 px-5 font-semibold text-white">Save</button></>}
          {state === "syncing" && <button type="button" disabled className="col-span-2 min-h-12 rounded-full bg-neutral-300 px-5 font-semibold text-neutral-600">Saving…</button>}
          {state === "failed" && <><button type="button" onClick={() => setState("capture")} className="min-h-12 rounded-full border border-neutral-400 px-5 font-semibold">Edit</button><button type="button" onClick={save} className="min-h-12 rounded-full bg-neutral-950 px-5 font-semibold text-white">Try again</button></>}
          {state === "saved" && <button type="button" onClick={() => { setState("capture"); setMessage("Draft stays on this device until you confirm."); }} className="col-span-2 min-h-12 rounded-full border border-neutral-400 px-5 font-semibold">Edit saved note</button>}
        </div>
      </div>
    </section>
  );
}
