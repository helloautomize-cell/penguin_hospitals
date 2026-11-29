import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import { allowed, data, needsConfirm, visibleReviews, type Profile, type Review } from "@/lib/reviews";
import { ReviewsRoot } from "./ReviewsRoot";
import { Chorus } from "./Chorus";
import { Confirm } from "./ui";

const cut = (s: string | undefined) => {
  if (!s) return s;
  const t = s.replace(/\s+/g, " ").trim();
  return t.length > 260 ? `${t.slice(0, t.lastIndexOf(" ", 250))}…` : t;
};

/** Ring showing the share of five-star reviews, with Google's rating in the middle. */
function Medal({ p, label, sub }: { p: Profile; label: string; sub: string }) {
  const share = p.stars["5"] / p.count;
  const R = 44;
  const C = 2 * Math.PI * R;
  return (
    <div className="rw-medal rv">
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r={R} className="rw-medal-bg" />
        <circle
          cx="50"
          cy="50"
          r={R}
          className="rw-medal-fg"
          style={{ strokeDasharray: `${(C * share).toFixed(1)} ${C.toFixed(1)}` } as React.CSSProperties}
        />
      </svg>
      <span className="rw-medal-n">
        <span className="rw-serif">{p.rating.toFixed(1)}</span>
        <small>{p.count} reviews</small>
      </span>
      <span className="rw-medal-t">
        <b>{label}</b>
        <span>
          {sub} · {Math.round(share * 100)}% five stars
        </span>
      </span>
    </div>
  );
}

/**
 * Home page reviews block: the review wave from /reviews/ plus the three
 * Google ratings as rings. Ships only shortened quotes; "Read every review"
 * goes to the full page. Hidden in production until the doctors sign off.
 */
export function HomeReviews() {
  if (!allowed("publishReviews")) return null;
  const p = data.profiles;
  const total = p.lakshmi.count + p.ashish.count + p.hospital.count;
  const shown = visibleReviews();
  const ids = new Set(shown.map((r) => r.id));
  const bars = data.chorus.map((b) => (b[4] && !ids.has(b[4]) ? ([...b.slice(0, 4), "", ...b.slice(5)] as typeof b) : b));
  const used = new Set(bars.filter((b) => b[4] && b[2] > 140).map((b) => b[4]));
  const slim: Review[] = shown
    .filter((r) => used.has(r.id))
    .map((r) => ({ ...r, t: cut(r.t) as string, en: cut(r.en), rep: undefined, f: undefined }));
  const showLakshmi = allowed("lakshmiProfileRating");

  return (
    <div className="rvw">
      <ReviewsRoot reviews={slim} tags={{}}>
        <section className="rw-chorus rw-night rw-home" id="reviews" aria-labelledby="rw-home-h">
          <div className="wrap">
            <div className="rw-home-head">
              <div>
                <p className="rw-kicker">Heard in Chinchwad</p>
                <h2 id="rw-home-h">
                  <span className="rw-serif">{total}</span> Google reviews.
                  <br />
                  One line each.
                </h2>
                <p className="rw-lead">
                  Every line is one review, oldest on the left. The taller the line, the more someone wrote.
                  Move along it, or tap a line, to read it.
                </p>
              </div>
              <div className="rw-medals">
                {showLakshmi && <Medal p={p.lakshmi} label="Dr Lakshmi Kalbande" sub="Her Google profile" />}
                <Medal p={p.ashish} label="Dr Ashish Baviskar" sub="His Google profile" />
                <Medal p={p.hospital} label="Penguin Hospital" sub="Google listing" />
              </div>
            </div>
            <Chorus bars={bars} low={total - data.chorus.length} total={total} readHref="/reviews/" />
            <div className="rw-home-ctas">
              <Link className="rw-btn rw-btn-coral" href="/reviews/">
                Read every review and watch the videos <ArrowRight className="rw-ico" aria-hidden="true" />
              </Link>
              <a className="rw-btn rw-btn-ghost" href={p.hospital.url} target="_blank" rel="noopener">
                Write a Google review <ExternalLink className="rw-ico" aria-hidden="true" />
              </a>
            </div>
            <Confirm show={needsConfirm("publishReviews")}>
              Preview only. This block and the reviews page stay hidden on the live site until the doctors
              approve showing patient reviews.
              {needsConfirm("lakshmiProfileRating") &&
                " Dr Lakshmi's rating comes from a Google listing titled Cloudnine Hospitals; it is hidden on the live site until confirmed."}
            </Confirm>
          </div>
        </section>
      </ReviewsRoot>
    </div>
  );
}
