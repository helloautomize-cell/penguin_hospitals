# Penguin Hospital website

Marketing site for Dr. Lakshmi's Penguin Hospital, Chinchwad Gaon,
Pimpri-Chinchwad. Next.js App Router, static-first, deployed on Vercel.

## Commands

| Command | Purpose |
|---|---|
| `npm run dev` | Local dev server |
| `npm run build` / `npm start` | Production build / serve |
| `npm run lint` | ESLint |
| `npm test` | Playwright |
| `node scripts/link-crawl.mjs` | Crawl for broken links (set `BASE`) |
| `node scripts/indexnow.mjs` | IndexNow ping (launch only) |

## Layout

- `app/` — routes, metadata routes (robots, sitemap, llms, manifest, og)
- `components/` — shell, home, page templates
- `lib/` — content loader, site config (NAP source of truth), schema builders
- `resources/content/` — page copy (frontmatter + markdown)
- `scripts/` — build, image and launch tooling

