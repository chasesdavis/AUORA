import { SpecimenAtlas } from "@/components/SpecimenAtlas";
import type { CatalogFamily } from "@/lib/catalog";

export const libraryPageData = {
  components: { family: "Components", title: "Components", description: "Useful controls, navigation, feedback, and data experiences with enough visual character to anchor a real product." },
  sections: { family: "Sections", title: "Sections", description: "Large, responsive moments for telling a story, proving a product, and moving a visitor toward action." },
  templates: { family: "Templates", title: "Templates", description: "Complete sites and product foundations with a coherent voice from the first screen to the final interaction." },
  motion: { family: "Motion", title: "Motion", description: "Purposeful transitions and interactive effects that make state, focus, and progression easier to understand." },
  backgrounds: { family: "Backgrounds", title: "Backgrounds", description: "Atmospheric fields, materials, and visual systems designed to support content instead of fighting it." },
  mobile: { family: "Mobile", title: "Mobile", description: "Connected touch-first flows that feel composed at phone scale, including recovery and non-happy paths." },
  "agent-kits": { family: "Agent kits", title: "Agent kits", description: "Portable design workflows that help agents plan, build, critique, and improve interfaces with visible judgment." },
} as const satisfies Record<string, { family: CatalogFamily; title: string; description: string }>;

export function LibrarySurface({ family, title, description }: { family?: CatalogFamily; title?: string; description?: string }) {
  return <main className="v2-library-page"><header className="v2-shell v2-library-heading"><div><span>AUORA originals · Open source</span><h1>{title ?? "Library"}</h1><p>{description ?? "Original components, sections, templates, backgrounds, motion, mobile flows, and agent kits—designed as complete ideas and built to become unmistakably yours."}</p></div></header><section className="v2-shell v2-library-browser"><SpecimenAtlas initialFamily={family ?? "All"} /></section></main>;
}
