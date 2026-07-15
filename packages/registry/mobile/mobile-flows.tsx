"use client";

import { useMemo, useState } from "react";

const phone = "mx-auto min-h-[38rem] w-full max-w-sm overflow-hidden rounded-[2rem] border border-neutral-300 bg-white text-neutral-950 shadow-xl";

export function OnboardingFlow({ product = "AUORA", onComplete }: { product?: string; onComplete?: () => void }) {
  const screens = [{ title: "Choose what you are building", body: "This sets the first useful defaults without locking the project." }, { title: "Set the design constraints", body: "Choose density, motion, and accessibility expectations before generation." }, { title: "Your workspace is ready", body: "Start with a component, a section, or a complete template." }];
  const [step, setStep] = useState(0);
  const current = screens[step]!;
  return <section className={phone} aria-label={`${product} onboarding`}><header className="flex items-center justify-between px-6 py-5"><b>{product}</b><span className="font-mono text-xs text-neutral-500">{step + 1} / {screens.length}</span></header><div className="h-1 bg-neutral-100"><div className="h-full bg-neutral-950 transition-all" style={{ width: `${((step + 1) / screens.length) * 100}%` }} /></div><div className="flex min-h-[31rem] flex-col justify-end p-6"><div aria-hidden className="mb-auto mt-12 grid aspect-square place-items-center rounded-2xl border border-neutral-200 bg-neutral-50 text-7xl">{["□", "⌁", "✓"][step]}</div><h1 className="text-3xl font-semibold tracking-tight">{current.title}</h1><p className="mt-3 leading-7 text-neutral-600">{current.body}</p><button type="button" onClick={() => step === screens.length - 1 ? onComplete?.() : setStep((value) => value + 1)} className="mt-7 min-h-12 rounded-lg bg-neutral-950 px-4 font-medium text-white">{step === screens.length - 1 ? "Open workspace" : "Continue"}</button>{step > 0 ? <button type="button" onClick={() => setStep((value) => value - 1)} className="mt-2 min-h-11 text-sm text-neutral-600">Back</button> : null}</div></section>;
}

export interface SearchResult { id: string; title: string; category: string; description: string; }

export function MobileLibrarySearch({ results }: { results: SearchResult[] }) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string>();
  const visible = useMemo(() => results.filter((item) => `${item.title} ${item.category}`.toLowerCase().includes(query.toLowerCase())), [query, results]);
  return <section className={phone} aria-label="Search the library"><header className="sticky top-0 border-b border-neutral-200 bg-white p-5"><div className="flex items-center justify-between"><h1 className="text-xl font-semibold">Library</h1><button type="button" className="text-sm">Filters</button></div><label className="mt-4 flex min-h-11 items-center gap-2 rounded-lg border border-neutral-300 px-3"><span aria-hidden>⌕</span><span className="sr-only">Search artifacts</span><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search components and templates" className="w-full bg-transparent text-sm outline-none" /></label></header><ul className="divide-y divide-neutral-200 px-5">{visible.map((item) => <li key={item.id}><button type="button" aria-pressed={selected === item.id} onClick={() => setSelected(item.id)} className="w-full py-5 text-left"><span className="font-mono text-[0.65rem] uppercase tracking-wide text-neutral-500">{item.category}</span><span className="mt-1 flex items-center justify-between gap-4"><b>{item.title}</b><span aria-hidden>→</span></span><span className="mt-2 block text-sm leading-6 text-neutral-600">{item.description}</span></button></li>)}{visible.length === 0 ? <li className="py-20 text-center"><b>No results</b><p className="mt-2 text-sm text-neutral-500">Try a component job or clear the search.</p></li> : null}</ul></section>;
}

export interface QueuedChange { id: string; title: string; detail: string; }

export function OfflineQueueFlow({ initial, onRetry }: { initial: QueuedChange[]; onRetry?: () => Promise<boolean> }) {
  const [items, setItems] = useState(initial);
  const [state, setState] = useState<"offline" | "syncing" | "complete" | "error">("offline");
  async function retry() { setState("syncing"); try { const ok = await onRetry?.() ?? true; if (!ok) throw new Error("Retry failed"); setItems([]); setState("complete"); } catch { setState("error"); } }
  return <section className={phone} aria-label="Offline changes"><header className="border-b border-neutral-200 p-5"><span className="font-mono text-xs text-neutral-500">Connection status</span><h1 className="mt-2 text-2xl font-semibold">{state === "complete" ? "Everything is synced" : "Your work is stored locally"}</h1><p aria-live="polite" className="mt-2 text-sm leading-6 text-neutral-600">{state === "offline" ? "Reconnect when you are ready. No changes will be discarded." : state === "syncing" ? "Sending saved changes…" : state === "error" ? "The retry did not finish. Your local changes are still safe." : "All queued changes reached the workspace."}</p></header><ul className="divide-y divide-neutral-200 px-5">{items.map((item) => <li key={item.id} className="py-5"><div className="flex items-start justify-between gap-4"><div><b>{item.title}</b><p className="mt-1 text-sm text-neutral-600">{item.detail}</p></div><span className="font-mono text-xs text-amber-700">queued</span></div></li>)}</ul><footer className="p-5"><button type="button" disabled={state === "syncing" || state === "complete"} onClick={retry} className="min-h-12 w-full rounded-lg bg-neutral-950 px-4 font-medium text-white disabled:opacity-50">{state === "syncing" ? "Syncing…" : state === "error" ? "Try again" : state === "complete" ? "Synced" : `Sync ${items.length} changes`}</button></footer></section>;
}
