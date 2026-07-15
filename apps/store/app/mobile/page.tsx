import { LibrarySurface, libraryPageData } from "@/components/LibrarySurface";

export const metadata = { title: "Mobile" };
export default function Page() { return <LibrarySurface {...libraryPageData.mobile} />; }
