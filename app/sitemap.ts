import type { MetadataRoute } from "next";
import { allPages, allPosts } from "@/lib/content";
import { allGuides } from "@/lib/guides";
import { allPageSlugs } from "@/lib/nav";
import { SIGNOFF } from "@/lib/reviews/signoff";
import { SITE_ORIGIN } from "@/lib/site-config";

const ORIGIN = SITE_ORIGIN;
const SKIP = new Set(["/blog-post-title", "/thank-you/"]);

export default function sitemap(): MetadataRoute.Sitemap {
  const docs = new Map(allPages().map((p) => [p.url, p]));
  const guides = allGuides();
  for (const g of guides) docs.set(g.url, { ...g, hidden: false } as never);
  const answers = allPages().filter((p) => p.url.startsWith("/answers/")).map((p) => p.url);
  const urls = new Set<string>([...allPageSlugs, "/answers/", "/patient-guides/", "/penguin-families/", ...(SIGNOFF.publishReviews ? ["/reviews/"] : []), ...answers, ...guides.map((g) => g.url), ...allPosts().map((p) => p.url)]);
  return [...urls]
    .filter((u) => u.startsWith("/") && !SKIP.has(u) && !docs.get(u)?.hidden)
    .map((u) => ({
      url: `${ORIGIN}${u}`,
      lastModified: docs.get(u)?.lastReviewed,
      changeFrequency: "monthly" as const,
      priority: u === "/" ? 1 : u.split("/").length <= 2 ? 0.8 : 0.7,
    }));
}
