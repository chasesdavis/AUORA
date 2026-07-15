import type { MetadataRoute } from "next";
import { docs } from "@/lib/docs-v01";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3010";
  const paths = [
    "",
    "/library",
    "/library/nacre-control-plane",
    "/framework",
    "/docs",
    ...docs.map((doc) => `/docs/${doc.slug}`),
  ];
  return paths.map((path) => ({ url: `${base}${path}` }));
}
