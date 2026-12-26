import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { SITE_ORIGIN } from "@/lib/site-config";
import { doctors } from "@/lib/doctors";
import {
  IDS,
  breadcrumbNode,
  clinicNode,
  physicianNode,
  websiteNode,
} from "@/lib/schema";

/*
  Patient guides: long-form pregnancy guides kept in resources/content/guides.
  Each file is plain markdown (# H1, ## h2, ### h3) with a small frontmatter block.
*/

const GUIDES_DIR = path.join(process.cwd(), "resources", "content", "guides");

export type GuideGroupId =
  | "diet-lifestyle"
  | "common-problems"
  | "birth-preparation"
  | "newborn-postnatal"
  | "early-pregnancy-loss"
  | "womens-health"
  | "heart-health"
  | "coronary-heart-care"
  | "womens-heart-health"
  | "hysterectomy-care"
  | "leg-circulation";

export const GUIDE_GROUPS: { id: GuideGroupId; label: string; blurb: string }[] = [
  {
    id: "diet-lifestyle",
    label: "Diet and lifestyle",
    blurb: "What to eat, what to avoid and how to stay active through pregnancy.",
  },
  {
    id: "common-problems",
    label: "Common pregnancy problems",
    blurb: "Everyday discomforts, what is normal and when to call your doctor.",
  },
  {
    id: "birth-preparation",
    label: "Preparing for delivery",
    blurb: "Birth planning, hospital bag essentials and common delivery situations.",
  },
  {
    id: "newborn-postnatal",
    label: "Newborn and postnatal care",
    blurb: "Feeding, sleep, vaccines, recovery and emotional health after birth.",
  },
  {
    id: "early-pregnancy-loss",
    label: "Miscarriage and early pregnancy",
    blurb: "Understanding early pregnancy bleeding, miscarriage, ectopic pregnancy and trying again.",
  },
  {
    id: "womens-health",
    label: "Women's health and screening",
    blurb: "Age-wise check-ups, cervical and breast screening, vaginal infections and UTIs.",
  },
  {
    id: "heart-health",
    label: "Heart health",
    blurb: "Warning signs, emergencies and heart care explained in plain language.",
  },
  {
    id: "coronary-heart-care",
    label: "Coronary artery disease and heart blockage",
    blurb: "Causes, tests and treatment of heart blockage, from medicines to bypass.",
  },
  {
    id: "womens-heart-health",
    label: "Heart health for women",
    blurb: "How heart disease affects women across life stages, pregnancy and menopause.",
  },
  {
    id: "hysterectomy-care",
    label: "Hysterectomy and uterine health",
    blurb: "When a hysterectomy is needed, the alternatives, the types of surgery and life afterwards.",
  },
  {
    id: "leg-circulation",
    label: "Leg circulation and vein health",
    blurb: "Varicose veins, clots, swelling and leg artery problems explained, with advice on when to see a doctor.",
  },
];

export type Guide = {
  slug: string;
  title: string;
  url: string;
  description: string;
  excerpt: string;
  author: string;
  reviewer: string;
  published: string;
  lastReviewed: string;
  category: string;
  group: GuideGroupId;
  role: "pillar" | "supporting";
  pillar?: string;
  icon: string;
  readingTime: string;
  body: string;
};

function parse(file: string): Guide {
  const raw = readFileSync(path.join(GUIDES_DIR, file), "utf8").replace(/\r\n/g, "\n");
  const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error(`No frontmatter in ${file}`);
  const fm: Record<string, string> = {};
  for (const line of m[1].split("\n")) {
    const kv = line.match(/^(\w+):\s*(.*)$/);
    if (kv) fm[kv[1]] = kv[2].trim();
  }
  const need = (k: string) => {
    if (!fm[k]) throw new Error(`Guide ${file} is missing "${k}"`);
    return fm[k];
  };
  const slug = file.replace(/\.md$/, "");
  const title = need("title");
  return {
    slug,
    title: /\|\s*Penguin Hospital\s*$/.test(title) ? title : `${title} | Penguin Hospital`,
    url: need("url"),
    description: need("description"),
    excerpt: fm.excerpt || need("description"),
    author: need("author"),
    reviewer: need("reviewer"),
    published: need("published"),
    lastReviewed: need("lastReviewed"),
    category: need("category"),
    group: need("group") as GuideGroupId,
    role: need("role") as Guide["role"],
    pillar: fm.pillar || undefined,
    icon: need("icon"),
    readingTime: fm.readingTime || "5 min",
    body: m[2].trim(),
  };
}

let cache: Guide[] | null = null;

/** All guides, oldest first (the order they were published). */
export function allGuides(): Guide[] {
  if (!cache) {
    cache = readdirSync(GUIDES_DIR)
      .filter((f) => f.endsWith(".md"))
      .map(parse)
      .sort((a, b) => (a.published < b.published ? -1 : a.published > b.published ? 1 : 0));
  }
  return cache;
}

export function getGuide(slug: string): Guide | undefined {
  return allGuides().find((g) => g.slug === slug);
}

/** Resolve a guide from a /patient-guides/<slug>/ URL (used by the OG route). */
export function getGuideByUrl(url: string): Guide | undefined {
  const norm = url.endsWith("/") ? url : url + "/";
  return allGuides().find((g) => g.url === norm);
}

export function guideShortTitle(g: Guide) {
  return g.title.replace(/\s*\|\s*Penguin Hospital\s*$/, "");
}

/** The doctor whose name is on the guide. Defaults to Dr. Lakshmi for maternity guides. */
export function guideDoctor(g: Guide) {
  return doctors.find((d) => g.author.includes(d.name.replace("Dr. ", ""))) ?? doctors[0];
}

export type ParsedGuide = {
  h1: string;
  intro: string;
  quick: string;
  body: string;
  faqs: { q: string; a: string }[];
};

/** Split a guide body into H1, quick answer, main markdown and FAQ items. */
export function splitGuide(g: Guide): ParsedGuide {
  const lines = g.body.split("\n");
  let h1 = guideShortTitle(g);
  const main: string[] = [];
  const faqLines: string[] = [];
  const quick: string[] = [];
  const intro: string[] = [];
  let seenH2 = false;
  let mode: "main" | "quick" | "faq" = "main";

  for (const line of lines) {
    if (/^#\s+/.test(line)) {
      h1 = line.replace(/^#\s+/, "").trim();
      continue;
    }
    if (/^##\s+/.test(line)) {
      seenH2 = true;
      const t = line.replace(/^##\s+/, "").trim().toLowerCase();
      if (t === "quick answer") {
        mode = "quick";
        continue;
      }
      if (t === "frequently asked questions") {
        mode = "faq";
        continue;
      }
      mode = "main";
    }
    if (mode === "quick") quick.push(line);
    else if (mode === "faq") faqLines.push(line);
    else if (!seenH2) intro.push(line);
    else main.push(line);
  }

  const faqs: { q: string; a: string }[] = [];
  let cur: { q: string; a: string[] } | null = null;
  for (const line of faqLines) {
    const h = line.match(/^###\s+(.+)/);
    if (h) {
      if (cur) faqs.push({ q: cur.q, a: cur.a.join(" ").trim() });
      cur = { q: h[1].trim(), a: [] };
    } else if (cur && line.trim()) {
      cur.a.push(line.trim());
    }
  }
  if (cur) faqs.push({ q: cur.q, a: cur.a.join(" ").trim() });

  return {
    h1,
    intro: intro.join("\n").trim(),
    quick: quick.join(" ").replace(/\s+/g, " ").trim(),
    body: main.join("\n").trim(),
    faqs,
  };
}

/** Plain-text version of a markdown snippet, for JSON-LD answers. */
function plain(s: string) {
  return s.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\*\*?([^*]+)\*\*?/g, "$1");
}

export function guideGraph(g: Guide, parsed: ParsedGuide) {
  const author = guideDoctor(g);
  const authorId = author.slug.includes("lakshmi") ? IDS.lakshmi : IDS.ashish;
  const graph: Record<string, unknown>[] = [
    websiteNode(),
    clinicNode(),
    physicianNode(author),
    breadcrumbNode([
      { name: "Home", url: "/" },
      { name: "Patient guides", url: "/patient-guides/" },
      { name: parsed.h1, url: g.url },
    ]),
    {
      "@type": ["MedicalWebPage", "Article"],
      "@id": `${SITE_ORIGIN}${g.url}#article`,
      url: `${SITE_ORIGIN}${g.url}`,
      headline: parsed.h1,
      name: guideShortTitle(g),
      description: g.description,
      author: { "@id": authorId },
      reviewedBy: { "@id": authorId },
      datePublished: g.published,
      dateModified: g.lastReviewed,
      lastReviewed: g.lastReviewed,
      publisher: { "@id": IDS.clinic },
      about: { "@id": IDS.clinic },
      isPartOf: { "@id": IDS.website },
      inLanguage: "en-IN",
    },
  ];
  if (parsed.faqs.length) {
    graph.push({
      "@type": "FAQPage",
      mainEntity: parsed.faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: plain(f.a) },
      })),
    });
  }
  return { "@context": "https://schema.org", "@graph": graph };
}

export function fmtDate(d?: string) {
  if (!d) return "";
  return new Date(d + "T00:00:00").toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
