import { LibrarySurface, libraryPageData } from "@/components/LibrarySurface";

export const metadata = { title: "Components" };
export default function Page() { return <LibrarySurface {...libraryPageData.components} />; }
