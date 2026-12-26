import type { NextConfig } from "next";

const CSP = [
  "default-src 'self'",
  // Next inline hydration + GA4 + Vercel Speed Insights, all consent-gated in code
  "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://va.vercel-scripts.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https:",
  "font-src 'self' data:",
  "media-src 'self'",
  // Google Maps (click-to-load embed), YouTube-nocookie
  "frame-src https://www.google.com https://maps.google.com https://www.youtube-nocookie.com",
  "connect-src 'self' https://www.google-analytics.com https://region1.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com https://va.vercel-scripts.com https://vitals.vercel-insights.com",
  "object-src 'none'",
  "base-uri 'self'",
  // wa.me: no-JS booking submit lands on the prefilled WhatsApp link
  "form-action 'self' https://wa.me",
  "frame-ancestors 'self'",
].join("; ");

const nextConfig: NextConfig = {
  experimental: {
    agentUpgrade: "security",
    optimizePackageImports: ["lucide-react", "@radix-ui/react-navigation-menu", "@radix-ui/react-accordion"],
  },
  trailingSlash: true,
  poweredByHeader: false,
  devIndicators: false,
  productionBrowserSourceMaps: false,
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async headers() {
    return [
      // Share images and Markdown copies are for link previews and AI tools,
      // not search results: keep them out of Google's index.
      ...[
        "/opengraph-image",
        "/:path*/opengraph-image",
        "/twitter-image",
        "/:path*/twitter-image",
        "/og/:path*",
        "/:path*.md",
      ].map((source) => ({
        source,
        headers: [{ key: "X-Robots-Tag", value: "noindex" }],
      })),
      {
        source: "/:path*",
        headers: [
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Content-Security-Policy", value: CSP },
        ],
      },
    ];
  },
  async redirects() {
    return [
      { source: "/health-library", destination: "/patient-guides/", statusCode: 301 },
      { source: "/health-library/signs-of-labour", destination: "/patient-guides/signs-of-labour/", statusCode: 301 },
      { source: "/health-library/chest-pain-heart", destination: "/patient-guides/chest-pain-heart/", statusCode: 301 },
      { source: "/about-us", destination: "/about/", statusCode: 301 },
      { source: "/contact-us", destination: "/contact/", statusCode: 301 },
      { source: "/obstetrics-care", destination: "/pregnancy-care/", statusCode: 301 },
      {
        source: "/polyendocrine-metabolic-ovarian-syndrome",
        destination: "/pcos/",
        statusCode: 301,
      },
      {
        source: "/dr-lakshmi-vijay-kalbande",
        destination: "/doctors/dr-lakshmi-vijay-kalbande/",
        statusCode: 301,
      },
    ];
  },
};

export default nextConfig;
