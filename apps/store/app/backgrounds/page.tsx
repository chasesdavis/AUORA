import { LibrarySurface, libraryPageData } from "@/components/LibrarySurface";

export const metadata = { title: "Backgrounds" };
export default function Page() { return <LibrarySurface {...libraryPageData.backgrounds} />; }
