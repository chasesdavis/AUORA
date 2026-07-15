import { LibrarySurface, libraryPageData } from "@/components/LibrarySurface";

export const metadata = { title: "Motion" };
export default function Page() { return <LibrarySurface {...libraryPageData.motion} />; }
