#!/usr/bin/env node
// IndexNow ping — run after a production deploy.
// Usage: node scripts/indexnow.mjs
import { readFileSync } from "node:fs";

const HOST = "https://www.penguinhospital.in";
const KEY = readFileSync("public/indexnow-key.txt", "utf8").trim();
const KEY_LOCATION = `${HOST}/indexnow-key.txt`;

const sitemap = await fetch(`${HOST}/sitemap.xml`).then((r) => r.text());
const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
const res = await fetch("https://api.indexnow.org/IndexNow", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ host: new URL(HOST).host, key: KEY, keyLocation: KEY_LOCATION, urlList: urls }),
});
console.log(`IndexNow: ${res.status} for ${urls.length} URLs`);
