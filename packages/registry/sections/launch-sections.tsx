import type { ReactNode } from "react";

export function ProductHero({ title, description, primaryAction, secondaryAction, preview }: { title: string; description: string; primaryAction: ReactNode; secondaryAction?: ReactNode; preview: ReactNode }) {
  return <section className="bg-neutral-950 px-5 py-20 text-white md:px-10 md:py-28"><div className="mx-auto grid max-w-7xl gap-14 lg:grid-cols-[0.82fr_1.18fr] lg:items-center"><div><h1 className="max-w-3xl text-5xl font-semibold leading-[0.95] tracking-[-0.055em] md:text-7xl">{title}</h1><p className="mt-7 max-w-xl text-lg leading-8 text-neutral-400">{description}</p><div className="mt-9 flex flex-wrap gap-3">{primaryAction}{secondaryAction}</div></div><div className="min-h-96 overflow-hidden rounded-lg border border-neutral-800 bg-neutral-900">{preview}</div></div></section>;
}

export interface FeatureRailItem { id: string; title: string; description: string; proof: string; }

export function FeatureRail({ heading, items }: { heading: string; items: FeatureRailItem[] }) {
  return <section className="bg-white px-5 py-20 text-neutral-950 md:px-10 md:py-28" aria-labelledby="feature-rail-heading"><div className="mx-auto max-w-7xl"><header className="grid gap-6 border-t border-neutral-300 pt-6 md:grid-cols-2"><h2 id="feature-rail-heading" className="text-4xl font-semibold tracking-[-0.045em] md:text-6xl">{heading}</h2><p className="max-w-lg text-neutral-600 md:justify-self-end">Each capability is paired with the evidence a team needs to trust it.</p></header><ol className="mt-16 divide-y divide-neutral-300 border-y border-neutral-300">{items.map((item, index) => <li key={item.id} className="grid gap-5 py-8 md:grid-cols-[4rem_1fr_1fr]"><span className="font-mono text-xs text-neutral-500">{String(index + 1).padStart(2, "0")}</span><div><h3 className="text-2xl font-semibold tracking-tight">{item.title}</h3><p className="mt-3 max-w-xl leading-7 text-neutral-600">{item.description}</p></div><p className="border-l border-neutral-300 pl-5 text-sm leading-6 text-neutral-600">{item.proof}</p></li>)}</ol></div></section>;
}

export function TestimonialStatement({ quote, person, role, detail }: { quote: string; person: string; role: string; detail?: string }) {
  return <figure className="bg-[#f1efe9] px-5 py-20 text-[#171714] md:px-10 md:py-28"><div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[1.4fr_0.6fr]"><blockquote className="max-w-5xl text-4xl font-medium leading-[1.05] tracking-[-0.045em] md:text-6xl">“{quote}”</blockquote><figcaption className="border-t border-[#aaa79d] pt-5 lg:self-end"><b className="block">{person}</b><span className="mt-1 block text-sm text-[#646158]">{role}</span>{detail ? <p className="mt-6 text-sm leading-6 text-[#646158]">{detail}</p> : null}</figcaption></div></figure>;
}

export interface Question { id: string; question: string; answer: string; }

export function FAQList({ heading = "Questions, answered", questions }: { heading?: string; questions: Question[] }) {
  return <section className="bg-white px-5 py-20 text-neutral-950 md:px-10 md:py-28" aria-labelledby="faq-heading"><div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[0.65fr_1.35fr]"><h2 id="faq-heading" className="text-4xl font-semibold tracking-[-0.045em] md:text-6xl">{heading}</h2><div className="border-t border-neutral-300">{questions.map((item) => <details key={item.id} className="group border-b border-neutral-300"><summary className="flex min-h-20 cursor-pointer list-none items-center justify-between gap-5 text-lg font-medium"><span>{item.question}</span><span aria-hidden className="transition group-open:rotate-45">+</span></summary><p className="max-w-2xl pb-7 pr-10 leading-7 text-neutral-600">{item.answer}</p></details>)}</div></div></section>;
}

export function IntegrationBand({ heading, integrations }: { heading: string; integrations: { name: string; detail: string }[] }) {
  return <section className="border-y border-neutral-800 bg-neutral-950 px-5 text-white md:px-10" aria-labelledby="integration-heading"><div className="mx-auto grid max-w-7xl lg:grid-cols-[0.7fr_1.3fr]"><h2 id="integration-heading" className="py-12 text-3xl font-semibold tracking-tight lg:border-r lg:border-neutral-800 lg:pr-12">{heading}</h2><ul className="grid sm:grid-cols-2">{integrations.map((integration) => <li key={integration.name} className="border-t border-neutral-800 p-6 first:border-t-0 sm:border-l sm:first:border-l-0 sm:[&:nth-child(2)]:border-t-0"><b>{integration.name}</b><p className="mt-2 text-sm leading-6 text-neutral-400">{integration.detail}</p></li>)}</ul></div></section>;
}

export function ClosingAction({ heading, description, action, note }: { heading: string; description: string; action: ReactNode; note?: string }) {
  return <section className="bg-neutral-950 px-5 py-24 text-white md:px-10 md:py-32"><div className="mx-auto max-w-7xl border-t border-neutral-700 pt-8"><h2 className="max-w-5xl text-5xl font-semibold leading-[0.98] tracking-[-0.055em] md:text-7xl">{heading}</h2><div className="mt-10 grid gap-8 md:grid-cols-2"><p className="max-w-xl text-lg leading-8 text-neutral-400">{description}</p><div className="md:justify-self-end">{action}{note ? <p className="mt-4 max-w-xs text-sm leading-6 text-neutral-500">{note}</p> : null}</div></div></div></section>;
}
