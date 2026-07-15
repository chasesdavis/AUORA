import type { Route } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { libraryPageData } from "@/components/LibrarySurface";

const familyRoutes = {
  components: "/components",
  sections: "/sections",
  templates: "/templates",
  motion: "/motion",
  mobile: "/mobile",
  backgrounds: "/backgrounds",
  "agent-kits": "/agent-kits",
} as const satisfies Record<keyof typeof libraryPageData, Route>;

export function generateStaticParams() { return Object.keys(libraryPageData).map((family) => ({ family })); }

export default async function FamilyPage({ params }: { params: Promise<{ family: string }> }) {
  const { family } = await params;
  if (!(family in familyRoutes)) notFound();
  permanentRedirect(familyRoutes[family as keyof typeof familyRoutes]);
}
