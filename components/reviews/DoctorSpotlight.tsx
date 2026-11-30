"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { DOC_META, fmtDate, THEMES, type Profile, type Video } from "@/lib/reviews/shared";
import { Confirm, Snippet, Stars } from "./ui";
import { useReviews } from "./ReviewsRoot";
import { VideoPoster } from "./VideoPoster";

export type SpotTheme = { k: string; h: string; count: number; ids: string[] };

const STEP = 5600;

/**
 * "Ask N patients what they noticed": theme list on the left (count + bar),
 * a large quote on the right that shows the words behind the selected theme,
 * then three short videos. Auto-plays through themes while on screen until
 * the visitor picks one; reduced motion never auto-plays.
 */
export function DoctorSpotlight({
  doc,
  themes,
  films,
  written,
  total,
  videos,
  profile,
  docImg,
  speaker,
  confirm,
}: {
  doc: "l" | "a";
  themes: SpotTheme[];
  films: { v: Video; rid: string }[];
  written: number;
  total: number;
  videos: number;
  profile: Profile | null;
  docImg: string;
  speaker: boolean;
  confirm: { page: boolean; rating: boolean; speaker: boolean };
}) {
  const { byId, open } = useReviews();
  const d = DOC_META[doc];
  const [pos, setPos] = useState({ t: 0, q: 0 });
  const ti = pos.t;
  const qi = pos.q;
  const [auto, setAuto] = useState(true);
  const [playing, setPlaying] = useState<string | null>(null);
  const box = useRef<HTMLElement>(null);
  const seen = useRef(false);

  const th = themes[ti];
  const re = THEMES[doc].find((x) => x.k === th?.k)?.re ?? /$^/;
  const r = th ? byId[th.ids[qi % th.ids.length]] : undefined;

  /* auto-advance only while visible; stops for good once the visitor takes over */
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => (seen.current = e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    const off = matchMedia("(prefers-reduced-motion: reduce)").matches ? requestAnimationFrame(() => setAuto(false)) : 0;
    return () => {
      io.disconnect();
      cancelAnimationFrame(off);
    };
  }, []);
  useEffect(() => {
    if (!auto || !themes.length) return;
    const id = setInterval(() => {
      if (!seen.current) return;
      setPos((p) =>
        p.q + 1 < Math.min(themes[p.t]?.ids.length ?? 1, 2)
          ? { t: p.t, q: p.q + 1 }
          : { t: (p.t + 1) % themes.length, q: 0 },
      );
    }, STEP);
    return () => clearInterval(id);
  }, [auto, themes]);

  const pickTheme = (i: number) => {
    setAuto(false);
    setPos({ t: i, q: 0 });
  };

  if (!themes.length) return null;
  const max = themes[0].count;
  const explains = speaker ? `${d.name} explains` : "Watch";

  return (
    <section className="rw-spot" data-doc={doc} ref={box} aria-labelledby={`rw-spot-h-${doc}`}>
      <div className="wrap">
        <div className="rw-spot-head">
          <div>
            <p className="rw-kicker">In {d.pron} patients&rsquo; words</p>
            <h2 id={`rw-spot-h-${doc}`}>
              Ask <span className="rw-serif">{written}</span> patients what they noticed.
            </h2>
          </div>
          {profile ? (
            <a className="rw-score" href={profile.url} target="_blank" rel="noopener">
              <span className="rw-serif">{profile.rating.toFixed(1)}</span>
              <span>
                <Stars n={Math.round(profile.rating)} />
                <small>{profile.count} reviews on Google, low ones included</small>
              </span>
            </a>
          ) : (
            <p className="rw-score rw-score-n">
              <span className="rw-serif">{total}</span>
              <small>Google reviews</small>
            </p>
          )}
        </div>
        <Confirm show={confirm.rating}>
          This rating comes from a Google listing titled Cloudnine Hospitals, where she also consults. Until the
          doctors confirm it, the live site shows the review count instead.
        </Confirm>

        <div className="rw-spot-grid">
          <ol className="rw-themes" aria-label="What patients mention most">
            {themes.map((t, i) => (
              <li key={t.k}>
                <button aria-pressed={i === ti} onClick={() => pickTheme(i)}>
                  <span className="rw-serif">{t.count}</span>
                  <span className="rw-tl">
                    {t.h}
                    <i style={{ "--w": `${((t.count / max) * 100).toFixed(1)}%` } as React.CSSProperties} />
                  </span>
                </button>
              </li>
            ))}
          </ol>

          <figure className="rw-stage" aria-live="polite">
            <span className="rw-mark" aria-hidden="true">
              &ldquo;
            </span>
            {r && (
              <div className="rw-stage-in" key={r.id}>
                <p className="rw-stage-k">
                  {th.count} of {written} reviews mention this
                </p>
                <blockquote>
                  <Snippet r={r} re={re} />
                </blockquote>
                <figcaption>
                  <b>{r.n}</b>
                  <Stars n={r.s} />
                  <span>{fmtDate(r.dt)}</span>
                  {r.lang && r.lang !== "en" && <span>Translated from {r.lang === "mr" ? "Marathi" : "Hindi"}</span>}
                </figcaption>
              </div>
            )}
            <div className="rw-stage-ft">
              {r && (
                <button className="rw-linkbtn" onClick={() => open(r.id)}>
                  Read the whole review <ArrowRight className="rw-ico" aria-hidden="true" />
                </button>
              )}
              {th.ids.length > 1 && (
                <span className="rw-qdots" role="group" aria-label="More reviews on this">
                  {th.ids.map((id, i) => (
                    <button
                      key={id}
                      aria-label={`Review ${i + 1} of ${th.ids.length}`}
                      aria-pressed={i === qi % th.ids.length}
                      onClick={() => {
                        setAuto(false);
                        setPos({ t: ti, q: i });
                      }}
                    />
                  ))}
                </span>
              )}
            </div>
            {auto && <span className="rw-tick" key={`${ti}-${qi}`} aria-hidden="true" />}
          </figure>
        </div>

        {films.length > 0 && (
          <div className="rw-films">
            <h3>
              {doc === "l" ? "Short answers from her clinic" : "Short answers from his theatre"}
              <small>{videos} short videos in all</small>
            </h3>
            <div className="rw-film-row">
              {films.map(({ v }) => (
                <div className="rw-vc" key={v.id}>
                  <div className="rw-ar">
                    <VideoPoster v={v} eyebrow={explains} docImg={docImg} playing={playing === v.id} onPlay={(x) => setPlaying(x.id)} />
                  </div>
                </div>
              ))}
            </div>
            <Confirm show={confirm.speaker}>
              The cards say &ldquo;{d.name} explains&rdquo;. Confirm the doctor is the speaker; until then the live
              site says &ldquo;Watch&rdquo;.
            </Confirm>
          </div>
        )}

        <div className="rw-spot-cta">
          <a className="rw-btn rw-btn-acc" href={`/reviews/#${d.key}`}>
            Read all {total} reviews and watch {videos} videos <ArrowRight className="rw-ico" aria-hidden="true" />
          </a>
          <span>Shown as written on Google. Names of other hospitals and family members are removed.</span>
        </div>
        <Confirm show={confirm.page}>
          Preview only. This block stays hidden on the live site until the doctors approve showing patient reviews.
        </Confirm>
      </div>
    </section>
  );
}
