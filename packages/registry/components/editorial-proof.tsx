export interface EditorialProofProps {
  heading: string;
  story: string;
  before: string;
  after: string;
  source: string;
  href: string;
}

export function EditorialProof({ heading, story, before, after, source, href }: EditorialProofProps) {
  return (
    <section aria-labelledby="editorial-proof-heading" className="border-y border-neutral-300 bg-white px-6 py-20 text-neutral-950 md:px-12 md:py-28">
      <div className="mx-auto grid max-w-7xl gap-14 lg:grid-cols-[1.25fr_0.75fr] lg:gap-20">
        <div><h2 id="editorial-proof-heading" className="max-w-4xl text-5xl font-semibold leading-[0.92] tracking-[-0.06em] md:text-7xl">{heading}</h2><p className="mt-8 max-w-2xl text-lg leading-8 text-neutral-600">{story}</p></div>
        <div className="border-l border-neutral-300 pl-6 md:pl-10"><dl><div className="border-b border-neutral-300 py-6"><dt className="font-mono text-xs uppercase tracking-[0.08em] text-neutral-500">Before</dt><dd className="mt-3 text-2xl font-medium tracking-[-0.03em]">{before}</dd></div><div className="border-b border-neutral-300 py-6"><dt className="font-mono text-xs uppercase tracking-[0.08em] text-neutral-500">After</dt><dd className="mt-3 text-2xl font-medium tracking-[-0.03em]">{after}</dd></div></dl><a className="mt-8 inline-flex min-h-11 items-center border-b border-neutral-950 font-semibold hover:border-transparent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4" href={href}>Read the evidence <span aria-hidden className="ml-8">→</span><span className="sr-only">. Source: {source}</span></a></div>
      </div>
    </section>
  );
}
