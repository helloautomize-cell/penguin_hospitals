// Builds lib/reviews/data.json (what the /reviews/ page ships) from the
// cleaned, redacted source in resources/data/reviews-and-videos.clean.json.
// The clean file is produced outside this repo; see
// resources/data/REVIEWS-CHANGES-AND-SIGNOFF.md for every redaction.
// Run: node scripts/build-reviews.mjs
import { readFileSync, writeFileSync } from "node:fs";

const src = JSON.parse(readFileSync("resources/data/reviews-and-videos.clean.json", "utf8"));
const DOCS = ["lakshmi", "ashish", "hospital"];
const SRC = { google_cloudnine_profile: "own", google_ashish_profile: "own", google_hospital_gmb: "gmb" };

const reviews = [];
const chorus = [];
for (const doc of DOCS) {
  for (const r of src[doc].reviews) {
    chorus.push([r.date, doc[0], (r.text || "").length, r.rating_only ? 1 : 0, r.display ? r.id : "", r.stars, r.names_other_hospital ? 1 : 0]);
    if (!r.display) continue;
    const o = { id: r.id, d: doc[0], src: SRC[r.source], n: r.reviewer, s: r.stars, dt: r.date, t: r.text, tags: r.treatments };
    if (r.translation_en) Object.assign(o, { en: r.translation_en, lang: r.language });
    if (r.owner_reply) o.rep = r.owner_reply;
    if (r.featured) o.f = r.featured;
    if (r.names_other_hospital) o.oh = true;
    reviews.push(o);
  }
}
chorus.sort((a, b) => a[0].localeCompare(b[0]));

const videos = [];
for (const doc of ["lakshmi", "ashish"]) {
  for (const v of src[doc].videos) {
    if (v.exclude_reason) continue;
    videos.push({
      id: v.id, d: doc[0], y: v.video_id, t: v.title_clean, ts: v.title_clean.split(" | ")[0].trim(),
      dur: v.duration, sec: v.duration_seconds, lang: v.lang_short, topic: v.topic, tl: v.topic_label,
      dt: v.upload_date, fr: v.featured_rank, fmt: v.format,
    });
  }
}

const counts = Object.fromEntries(DOCS.map((d) => [d, {
  all: src[d].reviews.length,
  starsOnly: src[d].reviews.filter((r) => r.rating_only).length,
  videos: (src[d].videos || []).length,
}]));

const out = { checked: src.meta.cleaned, reviews, chorus, videos, profiles: src.profiles, tags: src.tag_labels, channel: src.meta.youtube_channel, counts };
writeFileSync("lib/reviews/data.json", JSON.stringify(out));
console.log(`lib/reviews/data.json: ${reviews.length} reviews, ${videos.length} videos, ${chorus.length} bars`);
