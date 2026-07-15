import type { Route } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArtifactWorkbench } from "@/components/ArtifactWorkbench";
import { CopyCommand } from "@/components/CopyCommand";
import { getProduct, products } from "@/lib/catalog";

export function generateStaticParams() { return products.map(({ slug }) => ({ slug })); }

function componentName(slug: string) { return slug.split("-").map((part) => part[0]?.toUpperCase() + part.slice(1)).join(""); }
function familyHref(family: string) { return `/${family.toLowerCase().replace(" ", "-")}` as Route; }

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();
  const installAvailable = product.installAvailable;
  const extension = product.delivery.files[0]?.target.slice(product.delivery.files[0]?.target.lastIndexOf(".")) ?? "";
  const manifest = product.delivery.kind === "shadcn" ? `{origin}/r/${product.slug}.json` : `{origin}/r/downloads/${product.slug}${extension}`;
  const install = !installAvailable ? "Public install withheld until exact-source verification passes" : product.delivery.kind === "shadcn" ? `npx shadcn@latest add ${manifest}` : `mkdir -p "${product.delivery.files[0]?.target.split("/").slice(0, -1).join("/")}" && curl -L "${manifest}" -o "${product.delivery.files[0]?.target}"`;
  const usage = product.usage ?? (product.delivery.kind === "shadcn" ? `import { ${product.exportName ?? componentName(product.slug)} } from "@/components/auora/${product.delivery.files[0]?.target.split("/").at(-1)?.replace(/\.tsx$/, "")}";

export function Example() {
  return <${product.exportName ?? componentName(product.slug)} />;
}` : product.tags.includes("CSS") ? `@import "./${product.delivery.files[0]?.target}";

.product-hero {
  /* Keep the documented content-safe zone intact. */
}` : `{
  "extends": "./${product.delivery.files[0]?.target}",
  "policy": { "publication": "human-approved" }
}`);
  const related = products.filter((candidate) => candidate.family === product.family && candidate.slug !== product.slug).slice(0, 4);

  return <main className="v2-artifact-page"><div className="v2-shell"><nav className="v2-breadcrumb" aria-label="Breadcrumb"><Link href={familyHref(product.family)}>Library</Link><span>/</span><span>{product.family}</span><span>/</span><b>{product.title}</b></nav><div className="v2-artifact-layout"><article><header className="v2-artifact-heading"><div><span>{product.family} · {product.tags.includes("Flagship") ? "Flagship cohort" : "Catalog"}</span><h1>{product.title}</h1><p>{product.description}</p></div>{installAvailable ? <CopyCommand command={install} /> : <div className="install-command"><code>Public install withheld · {product.maturity === "lab" ? "Lab" : "Verification pending"}</code></div>}</header><ArtifactWorkbench product={product} install={install} usage={usage} /></article><aside className="v2-artifact-meta"><dl><div><dt>Version</dt><dd>{product.version}</dd></div><div><dt>Framework</dt><dd>{product.delivery.kind === "shadcn" ? "React" : product.tags[0]}</dd></div><div><dt>License</dt><dd>{product.license}</dd></div><div><dt>Dependencies</dt><dd>{product.delivery.kind === "shadcn" && product.delivery.dependencies.length ? product.delivery.dependencies.join(", ") : "None"}</dd></div><div><dt>Maturity</dt><dd><i /> {product.maturity === "ready" ? "Ready" : product.maturity === "preview" ? "Preview" : "Lab"}</dd></div><div><dt>Preview</dt><dd>{product.verification?.previewIdentity ?? "proxy"}</dd></div></dl><section><h2>Related {product.family.toLowerCase()}</h2>{related.map((item) => <Link href={`/product/${item.slug}`} key={item.slug}><b>{item.title}</b><span>{item.description}</span></Link>)}{related.length ? <Link className="v2-related-all" href={familyHref(product.family)}>View all <span aria-hidden>→</span></Link> : null}</section><section className="v2-meta-a11y"><header><h2>Accessibility</h2><b><i /> {product.verification?.accessibility ?? "Documented"}</b></header><p>Semantics, keyboard behavior, contrast, focus, and reduced-motion expectations remain visible while verification is pending.</p><Link href="#accessibility">Open accessibility notes <span aria-hidden>→</span></Link></section></aside></div></div></main>;
}
