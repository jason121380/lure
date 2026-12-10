import type { MetadataRoute } from "next";
import { caseStudies, casesHaveTodo, pagePath } from "@/content/data";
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
    entry("/ai-tools", 0.9),
    entry("/courses", 0.9),
    ...c.pages.map((p) => entry(pagePath(p), 0.85)),
    // 實績頁要有經同意且可查證的案例才進 sitemap
    ...(caseStudies.length > 0 && !casesHaveTodo ? [entry("/cases", 0.8)] : []),
    entry("/about", 0.7),
    entry("/contact", 0.6),
    entry("/privacy", 0.2),
  ];
}
