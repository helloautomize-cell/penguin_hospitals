import type { MetadataRoute } from "next";
import { SITE_ORIGIN } from "@/lib/site-config";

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
  return {
    rules: [
      { userAgent: ALLOWED_BOTS, allow: "/", disallow: ["/thank-you", "/api/", "/*?_rsc="] },
      { userAgent: "*", allow: "/", disallow: ["/thank-you", "/api/", "/*?_rsc="] },
    ],
    sitemap: `${SITE_ORIGIN}/sitemap.xml`,
  };
}
