import { LibrarySurface, libraryPageData } from "@/components/LibrarySurface";

export const metadata = { title: "Agent kits" };
export default function Page() { return <LibrarySurface {...libraryPageData["agent-kits"]} />; }
