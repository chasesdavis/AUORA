"use client";

import { useMemo, useState, type ReactNode } from "react";

export function ActionButton({ children, busy = false, onPress }: { children: ReactNode; busy?: boolean; onPress?: () => void }) {
  return <button type="button" disabled={busy} onClick={onPress} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-neutral-950 px-4 text-sm font-medium text-white outline-none transition hover:bg-neutral-800 focus-visible:ring-2 focus-visible:ring-neutral-950 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"><span>{children}</span>{busy ? <span aria-live="polite">Working…</span> : <span aria-hidden>→</span>}</button>;
}

export interface CommandAction { id: string; label: string; group: string; shortcut?: string; }

export function CommandMenu({ actions, title = "Search actions" }: { actions: CommandAction[]; title?: string }) {
  const [query, setQuery] = useState("");
  const matches = useMemo(() => actions.filter((action) => action.label.toLowerCase().includes(query.toLowerCase())), [actions, query]);
  return <section role="dialog" aria-modal="true" aria-labelledby="auora-command-title" className="w-full max-w-xl overflow-hidden rounded-lg border border-neutral-300 bg-white text-neutral-950 shadow-2xl"><h2 id="auora-command-title" className="sr-only">{title}</h2><label className="flex min-h-14 items-center gap-3 border-b border-neutral-200 px-4"><span aria-hidden>⌕</span><span className="sr-only">Search commands</span><input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search actions or type a command…" className="w-full bg-transparent text-sm outline-none" /></label><div className="max-h-80 overflow-y-auto p-2">{matches.map((action, index) => <button key={action.id} type="button" className={`flex min-h-11 w-full items-center justify-between rounded-md px-3 text-left text-sm ${index === 0 ? "bg-neutral-950 text-white" : "hover:bg-neutral-100"}`}><span><small className="mr-3 opacity-60">{action.group}</small>{action.label}</span>{action.shortcut ? <kbd className="font-mono text-xs opacity-70">{action.shortcut}</kbd> : null}</button>)}{matches.length === 0 ? <p className="px-3 py-8 text-center text-sm text-neutral-500">No matching actions.</p> : null}</div><footer className="flex gap-5 border-t border-neutral-200 px-4 py-3 text-xs text-neutral-500"><span>↑↓ navigate</span><span>↵ select</span><span>esc close</span></footer></section>;
}

export interface DataTableColumn<Row> { key: keyof Row; label: string; }

export function DataTable<Row extends { id: string }>({ caption, columns, rows }: { caption: string; columns: DataTableColumn<Row>[]; rows: Row[] }) {
  return <div className="w-full overflow-x-auto rounded-lg border border-neutral-300 bg-white text-neutral-950"><table className="w-full min-w-[38rem] border-collapse text-left text-sm"><caption className="border-b border-neutral-300 px-4 py-4 text-left text-base font-semibold">{caption}</caption><thead><tr>{columns.map((column) => <th key={String(column.key)} scope="col" className="border-b border-neutral-200 px-4 py-3 text-xs font-medium uppercase tracking-wide text-neutral-500">{column.label}</th>)}</tr></thead><tbody>{rows.map((row) => <tr key={row.id} className="border-b border-neutral-200 last:border-0 hover:bg-neutral-50">{columns.map((column, index) => index === 0 ? <th key={String(column.key)} scope="row" className="px-4 py-4 font-medium">{String(row[column.key])}</th> : <td key={String(column.key)} className="px-4 py-4 text-neutral-600">{String(row[column.key])}</td>)}</tr>)}</tbody></table></div>;
}

export function ConfirmDialog({ title, description, confirmLabel = "Confirm", onConfirm }: { title: string; description: string; confirmLabel?: string; onConfirm?: () => void }) {
  const [open, setOpen] = useState(true);
  if (!open) return <button type="button" onClick={() => setOpen(true)} className="rounded-md border border-neutral-300 px-4 py-2 text-sm">Open dialog</button>;
  return <div role="dialog" aria-modal="true" aria-labelledby="auora-dialog-title" aria-describedby="auora-dialog-description" className="w-full max-w-md rounded-lg border border-neutral-300 bg-white p-6 text-neutral-950 shadow-2xl"><h2 id="auora-dialog-title" className="text-xl font-semibold tracking-tight">{title}</h2><p id="auora-dialog-description" className="mt-3 leading-6 text-neutral-600">{description}</p><div className="mt-7 flex justify-end gap-2"><button type="button" onClick={() => setOpen(false)} className="min-h-10 rounded-md border border-neutral-300 px-4 text-sm">Cancel</button><button type="button" onClick={() => { onConfirm?.(); setOpen(false); }} className="min-h-10 rounded-md bg-neutral-950 px-4 text-sm font-medium text-white">{confirmLabel}</button></div></div>;
}

export interface TimelineEvent { id: string; title: string; detail: string; time: string; }

export function EventTimeline({ events }: { events: TimelineEvent[] }) {
  return <ol className="relative space-y-0 border-l border-neutral-300 pl-6">{events.map((event) => <li key={event.id} className="relative pb-8 last:pb-0"><span aria-hidden className="absolute -left-[1.78rem] top-1.5 size-3 rounded-full border-2 border-white bg-neutral-950 ring-1 ring-neutral-300" /><div className="flex flex-wrap items-baseline justify-between gap-2"><h3 className="font-medium text-neutral-950">{event.title}</h3><time className="font-mono text-xs text-neutral-500">{event.time}</time></div><p className="mt-2 text-sm leading-6 text-neutral-600">{event.detail}</p></li>)}</ol>;
}

export function FileDrop({ accept = "PNG, JPG or PDF", onSelect }: { accept?: string; onSelect?: (files: FileList) => void }) {
  const [name, setName] = useState<string>();
  return <label className="grid min-h-48 cursor-pointer place-items-center rounded-lg border border-dashed border-neutral-400 bg-neutral-50 p-6 text-center outline-none focus-within:ring-2 focus-within:ring-neutral-950"><input type="file" className="sr-only" onChange={(event) => { const files = event.currentTarget.files; if (files?.[0]) { setName(files[0].name); onSelect?.(files); } }} /><span><b className="block text-sm text-neutral-950">{name ?? "Drop a file or browse"}</b><small className="mt-2 block text-neutral-500">{name ? "Ready to upload" : `${accept} up to 10MB`}</small></span></label>;
}

export interface NavigationItem { id: string; label: string; href: string; icon?: ReactNode; }

export function NavigationRail({ label = "Product", items, current }: { label?: string; items: NavigationItem[]; current?: string }) {
  return <nav aria-label={label} className="w-full max-w-64 border-r border-neutral-200 pr-3"><ul className="space-y-1">{items.map((item) => <li key={item.id}><a href={item.href} aria-current={item.id === current ? "page" : undefined} className={`flex min-h-10 items-center gap-3 rounded-md px-3 text-sm ${item.id === current ? "bg-neutral-950 text-white" : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950"}`}>{item.icon}<span>{item.label}</span></a></li>)}</ul></nav>;
}

export function EmptyState({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return <section className="grid min-h-72 place-items-center rounded-lg border border-dashed border-neutral-300 bg-white p-8 text-center text-neutral-950"><div className="max-w-sm"><div aria-hidden className="mx-auto mb-5 grid size-12 place-items-center rounded-full border border-neutral-300">□</div><h2 className="text-lg font-semibold">{title}</h2><p className="mt-2 text-sm leading-6 text-neutral-500">{description}</p>{action ? <div className="mt-5 flex justify-center">{action}</div> : null}</div></section>;
}

export interface Notice { id: string; title: string; detail?: string; tone?: "neutral" | "success" | "warning" | "error"; }

export function NoticeStack({ notices, onDismiss }: { notices: Notice[]; onDismiss?: (id: string) => void }) {
  const tones = { neutral: "border-neutral-300", success: "border-emerald-500", warning: "border-amber-500", error: "border-red-500" };
  return <aside aria-label="Notifications" className="grid w-full max-w-sm gap-2">{notices.map((notice) => <div key={notice.id} role="status" className={`rounded-lg border-l-4 bg-white p-4 text-neutral-950 shadow-lg ${tones[notice.tone ?? "neutral"]}`}><div className="flex items-start justify-between gap-4"><div><b className="text-sm">{notice.title}</b>{notice.detail ? <p className="mt-1 text-sm text-neutral-600">{notice.detail}</p> : null}</div><button type="button" aria-label={`Dismiss ${notice.title}`} onClick={() => onDismiss?.(notice.id)} className="text-neutral-500 hover:text-neutral-950">×</button></div></div>)}</aside>;
}

export function FieldGroup({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: ReactNode }) {
  return <fieldset className="grid gap-2"><legend className="text-sm font-medium text-neutral-950">{label}</legend>{children}{error ? <p role="alert" className="text-sm text-red-700">{error}</p> : hint ? <p className="text-sm text-neutral-500">{hint}</p> : null}</fieldset>;
}
