import { allPages, allPosts } from "@/lib/content";
import { allGuides, guideShortTitle } from "@/lib/guides";
import { site, SITE_ORIGIN } from "@/lib/site-config";

export const dynamic = "force-static";

export function GET() {
  const parts: string[] = [
    `# ${site.name}: full site text`,
    `Generated at build time from the site's published content. Base URL: ${SITE_ORIGIN}`,
    "",
  ];
  for (const p of [...allPages(), ...allPosts()]) {
    if (p.hidden || p.url === "/thank-you/") continue;
    const title = p.title.replace(/\s*\|\s*Penguin Hospital\s*$/, "");
    const body = p.body
      .replace(/\*\*H1:[^*]+\*\*/g, "")
      .replace(/\[(Reviewer box|Related[^\]]*|CONFIRM[^\]]*)\]/g, "")
      .replace(/\r/g, "")
      .trim();
    parts.push(`## ${title}\nURL: ${SITE_ORIGIN}${p.url}\n`, body, "");
  }
  for (const g of allGuides()) {
    parts.push(`## ${guideShortTitle(g)}\nURL: ${SITE_ORIGIN}${g.url}\n`, g.body.replace(/\r/g, "").trim(), "");
  }
  return new Response(parts.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
