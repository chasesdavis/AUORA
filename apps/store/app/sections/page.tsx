import { LibrarySurface, libraryPageData } from "@/components/LibrarySurface";

export const metadata = { title: "Sections" };
export default function Page() { return <LibrarySurface {...libraryPageData.sections} />; }
