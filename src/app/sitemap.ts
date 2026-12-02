import type { MetadataRoute } from "next";
import { getContent } from "@/lib/content";
import { absoluteUrl } from "@/lib/site";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const c = await getContent();
  const now = new Date();
  const entry = (path: string, priority: number, changeFrequency: "weekly" | "monthly" = "monthly") => ({
    url: absoluteUrl(path),
    lastModified: now,
    changeFrequency,
    priority,
  });
  return [
    entry("/", 1, "weekly"),
    entry("/services", 0.9),
    ...c.servicePages.map((p) => entry(`/services/${p.slug}`, 0.85)),
    entry("/pricing", 0.85),
    entry("/cases", 0.8),
    entry("/incubator", 0.7),
    entry("/about", 0.7),
    entry("/contact", 0.6),
    entry("/privacy", 0.2),
  ];
}
