import type { MetadataRoute } from "next";

const INDEXABLE = process.env.SITE_INDEXABLE === "true";

// Search engines, AI assistants and link-preview crawlers are all welcome.
const ALLOWED_BOTS = [
  "Googlebot",
  "Googlebot-Image",
  "Googlebot-Video",
  "Google-Extended",
  "Bingbot",
  "Applebot",
  "Applebot-Extended",
  "DuckDuckBot",
  "DuckAssistBot",
  "YandexBot",
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "anthropic-ai",
  "PerplexityBot",
  "Perplexity-User",
  "Meta-ExternalAgent",
  "Meta-ExternalFetcher",
  "Amazonbot",
  "MistralAI-User",
  "cohere-ai",
  "YouBot",
  "CCBot",
  "DiffBot",
  "Bytespider",
  "facebookexternalhit",
  "WhatsApp",
  "LinkedInBot",
  "Twitterbot",
];

export default function robots(): MetadataRoute.Robots {
  if (!INDEXABLE) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: [
      { userAgent: ALLOWED_BOTS, allow: "/", disallow: ["/thank-you", "/api/"] },
      { userAgent: "*", allow: "/", disallow: ["/thank-you", "/api/"] },
    ],
    sitemap: "https://penguinhospitals.com/sitemap.xml",
  };
}
