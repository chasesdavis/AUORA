import { LibrarySurface, libraryPageData } from "@/components/LibrarySurface";

export const metadata = { title: "Templates" };
export default function Page() { return <LibrarySurface {...libraryPageData.templates} />; }
